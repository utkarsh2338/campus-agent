import { afterAll, beforeAll, expect, test, vi } from "vitest";
import { MongoMemoryServer } from "mongodb-memory-server";
import { connectDatabases } from "../src/db.js";
import { createAgent } from "../src/agent/createAgent.js";
import { createApp } from "../src/app.js";

let mongo, databases, server, baseUrl;
beforeAll(async () => {
    mongo = await MongoMemoryServer.create();
    databases = await connectDatabases(mongo.getUri());
    const app = createApp(await createAgent(databases));
    await new Promise((resolve) => {
        server = app.listen(0, '127.0.0.1', resolve);
    });
    baseUrl = `http://127.0.0.1:${server.address().port}/api`;
});

afterAll(async () => {
    server?.close();
    await databases?.close();
    await mongo?.stop();
})

const postEvent = (body) =>
    fetch(`${baseUrl}/events`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body),
    });
const goodEvent = {
    name: 'Tech Talk', date: '2027-01-15', slot: 'evening', headcount: 30, budget: 10000,
};

test('refuses an event with missing details', async () => {
    const response = await postEvent({
        ...goodEvent, headcount: ''
    });
    expect(response.status).toBe(400);
});
test('creates an event and confirms it in background', async () => {
    const response = await postEvent(goodEvent);
    expect(response.status).toBe(201);
    await vi.waitFor(async () => {
        const [event] = await (await fetch(`${baseUrl}/events`)).json();
        expect(event.state).toBe('CONFIRMED');

    }, 5000);
});