import { runEvent } from "./runEvent.js";
export async function resumeAll(agent) {
    const unfinished = await agent.Event.find({
        state: { $in: ['BOOKING', 'RELEASING'] },
    }).lean();
    const finished = [];
    for (const event of unfinished) {
        finished.push(await runEvent(agent, event._id));
    }
    return finished;
}