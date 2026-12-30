import { spawnSync } from 'node:child_process';
import { afterAll, beforeAll, beforeEach, expect, test } from 'vitest';
import { MongoMemoryServer } from 'mongodb-memory-server'
import { connectDatabases } from '../src/db.js';
import { CRASH_EXIT_CODE } from '../src/agent/crashPoints.js';


let mongo, databases;
beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    databases = await connectDatabases(mongo.getUri());
});

afterAll(async () => {
    await databases?.close();
    await mongo?.stop();
});

beforeEach(async () => {
    await databases.agentConn.dropDatabase();
    await databases.servicesConn.dropDatabase();
});

function runScript(script, ...args) {
    return spawnSync(process.execPath, [`scripts/${script}`, ...args], {
        env: { ...process.env, MONGO_URI: mongo.getUri() }, encoding: 'utf8',
    });
}

const getEvent = () => databases.agentConn.collection('events').findOne();
const activeTypes = async () => {
    const active = await databases.servicesConn.collection('servicebookings')
        .find({ status: 'ACTIVE' })
        .toArray();
    return active.map((b) => b.type).sort();
};
test('finishes correctly after stopping between the booking and the save', async () => {
    const crashed = runScript('run-event.js', '--crash-at', 'room:after-service');

    expect(crashed.status).toBe(CRASH_EXIT_CODE);
    expect(await activeTypes()).toEqual(['room']);
    expect((await getEvent()).bookings[0].state).toBe('PENDING');
    const resumed = runScript('resume.js');
    expect(resumed.status).toBe(0);
    expect(await activeTypes()).toEqual(['catering', 'projector', 'room']);
    const event = await getEvent();
    expect(event.state).toBe('CONFIRMED');
    expect(event.callsUsed).toBeLessThanOrEqual(10);
});

const points = ['before-pending', 'after-pending', 'after-service', 'after-result'];
const everyPoint = ['room', 'projector', 'catering'].flatMap((type) => points.map((point) => `${type}:${point}`));

test.each(everyPoint)('confirms with no duplicates after a stop at %s', async (point) => {
    expect(runScript('run-event.js', '--crash-at', point).status).toBe(CRASH_EXIT_CODE);
    expect(runScript('resume.js').status).toBe(0);
    expect((await getEvent()).state).toBe('CONFIRMED');
    expect(await activeTypes()).toEqual(['catering', 'projector', 'room']);
});
test('keeps releasing after a stop during a release ', async () => {
    const crashed = runScript(
        'run-event.js', '--faults', 'catering:reject', '--crash-at', 'room:after-release'
    );
    expect(crashed.status).toBe(CRASH_EXIT_CODE);
    expect(runScript('resume.js').status).toBe(0);
    expect((await getEvent()).state).toBe('CANCELLED');
    expect(await activeTypes()).toEqual([]);
});