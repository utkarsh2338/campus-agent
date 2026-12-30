import { CannotComplete } from "./errors.js";
import { releaseAll } from "./release.js";
export const TYPES = ['room', 'projector', 'catering'];
const BOOK_TRIES = 2;
export async function runEvent(agent, eventId) {
    let event = await agent.Event.findById(eventId).lean();
    if (!event) throw new Error(`No event with id ${eventId}`);
    if (event.state === 'BOOKING') event = await bookEverything(agent, event);
    if (event.state === 'RELEASING') event = await releaseAll(agent, event);
    return event;
}

export async function bookEverything(agent, startEvent) {
    let event = startEvent;
    try {
        for (const type of TYPES) {
            if (!event.searchResults?.[type])
                event = await agent.tools.search(event, type);
            if (event.searchResults[type].length === 0) {
                throw new CannotComplete(`no ${type} is available for this date and headcount`);
            }
        }
        if (!event.plan) event = await makePlan(agent, event);
        for (const type of TYPES) {
            event = await bookOne(agent, event, type);
        }
        return await confirm(agent, event);
    }
    catch (error) {
        if (!(error instanceof CannotComplete)) throw error;
        return startReleasing(agent, event, error.message);
    }
}
async function makePlan(agent, event) {
    const choice = await agent.chooser(event);
    const plan = {};
    for (const type of TYPES) {
        plan[type] = event.searchResults[type].find((option) => option.id === choice[type]);
        if (!plan[type]) throw new CannotComplete(`the chosen ${type} was not in the search results`);
    }
    const total = TYPES.reduce((sum, type) => sum + plan[type].costPaise, 0);
    if (total > event.budgetPaise) {
        throw new CannotComplete(`the cost of Rs ${total / 100} is over the budget of Rs ${event.budgetPaise / 100}`);
    }
    return agent.Event.findOneAndUpdate(
        { _id: event._id },
        { $set: { plan } },
        { returnDocument: 'after' }
    ).lean();
}
async function bookOne(agent, startEvent, type) {
    let event = startEvent;
    const current = () => event.bookings.find((b) => b.type === type);
    for (let i = 0; i < BOOK_TRIES; i += 1) {
        if (current() && current().state !== 'PENDING') break;
        event = await agent.tools.book(event, type);
    }
    if (current().state === 'BOOKED') return event;
    throw new CannotComplete(`the ${type} could not be booked: ${current().lastError}`);
}
async function confirm(agent, event) {
    const allBooked = TYPES.map((type) => ({
        bookings: { $elemMatch: { type, state: 'BOOKED' } },

    }));
    const confirmed = await agent.Event.findOneAndUpdate(
        {
            _id: event._id, state: 'BOOKING', $and: allBooked
        },
        {
            $set: { state: 'CONFIRMED' },
        }, { returnDocument: 'after' }
    ).lean();
    if (!confirmed) throw new Error('The event was not ready to be confirmed');
    return confirmed;
}

function startReleasing(agent, event, reason) {
    return agent.Event.findOneAndUpdate(
        { _id: event._id },
        { $set: { state: 'RELEASING', reason } },
        { returnDocument: 'after' }
    ).lean();

}