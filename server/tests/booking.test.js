import { afterAll, beforeAll, beforeEach, expect, test } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabases } from "../src/db.js";
import { createAgent } from "../src/agent/createAgent.js";
import { runEvent } from "../src/agent/runEvent.js";
import { staffReport } from "../src/agent/release.js";

let mongo, databases;

beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    databases = await connectDatabases(mongo.getUri());
});
afterAll(async () => {

    await databases?.close();
    await mongo?.stop();
})
beforeEach(async () => {
    await databases.agentConn.collection('events').deleteMany({});
    await databases.servicesConn.collection('servicebookings').deleteMany({});
});

async function runWith(options, details = {}) {
    const agent = await createAgent(databases, options);
    const created = await agent.Event.create({
        name: 'Tech Talk',
        date: '2027-01-15',
        slot: 'evening',
        headcount: 30,
        budgetPaise: 1000000,
        ...details,
    });
    return { agent, event: await runEvent(agent, created._id) };
}
const activeBookings = () =>
    databases.servicesConn.collection('servicebookings').find({ status: 'ACTIVE' }).toArray();
test('confirms when all three bookings succeed', async () => {
    const { event } = await runWith();
    expect(event.state).toBe('CONFIRMED');
    expect(event.callsUsed).toBe(6);
    expect(await activeBookings())
        .toHaveLength(3);
});

test('books nothing when the cost is over the budget', async () => {
    const { event } = await runWith({}, { budgetPaise: 100000 })

    expect(event.state).toBe('CANCELLED');
    expect(event.bookings).toHaveLength(0);
});

test('releasses the room and projector when cartering is rejected', async () => {
    const { event } = await runWith({
        faults: ['catering:reject']
    });
    expect(event.state).toBe('CANCELLED');
    expect(event.reason).toContain('catering could not be booked');
    expect(await activeBookings()).toHaveLength(0);
});

test('a timeout does not cause a second booking', async () => {
    const { event } = await runWith({
        faults: ['room:timeout']
    });
    expect(event.state).toBe('CONFIRMED');
    expect(await activeBookings()).toHaveLength(3);
});
test('reports a booking that could not be released', async () => {
    const { agent, event } = await runWith({
        faults: ['catering:reject', 'room:release-fail'],
    });
    expect(event.state).toBe('NEEDS_STAFF');
    expect(event.callsUsed).toBeLessThanOrEqual(10);
    const report = await staffReport(agent);
    expect(report).toHaveLength(1);
    expect(report[0].type).toBe('room');
    const active = await activeBookings();
    expect(active.map((b) => b.type)).toEqual(['room']);
});

test('stops at the call limit and still release everything', async () => {
    const { event } = await runWith({
        maxCalls: 7
    });
    expect(event.state).toBe('CANCELLED');
    expect(event.reason).toContain('limit of 7 tool calls');
    expect(event.callsUsed).toBeLessThanOrEqual(7);
    expect(await activeBookings()).toHaveLength(0);
});

test('two events cannot hold the same room at the same time', async () => {
    const [first, second] = await Promise.all([runWith({}, { headcount: 100, budgetPaise: 5000000 }),
    runWith({}, { headcount: 100, budgetPaise: 5000000 }),
    ]);
    const states = [first.event.state, second.event.state].sort();
    expect(states).toEqual(['CANCELLED', 'CONFIRMED']);
    expect(await activeBookings()).toHaveLength(3);
});