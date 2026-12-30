import { CannotComplete } from "./errors.js";
import { isHeld } from "./callTool.js";

const RELEASE_ROUNDS = 2;
export async function releaseAll(agent, startEvent) {
    let event = startEvent;
    try {
        for (let round = 0; round < RELEASE_ROUNDS; round += 1) {
            for (const booking of event.bookings.filter(isHeld)) {
                event = await agent.tools.release(event, booking);
            }
        }
    } catch (error) {
        if (!(error instanceof CannotComplete)) throw error;
    }
    const bookings = event.bookings.map((booking) => isHeld(booking) ? {
        ...booking,
        state: 'RELEASE_FAILED',
        lastError: booking.lastError ?? 'no tool calls were left to release it',
    } : booking);
    const needsStaff = bookings.some((b) => b.state === 'RELEASE_FAILED');

    return agent.Event.findOneAndUpdate(
        { _id: event._id },
        { $set: { bookings, state: needsStaff ? 'NEEDS_STAFF' : 'CANCELLED' } },
        { returnDocument: 'after' }
    ).lean();
}

export async function staffReport(agent) {
    const events = await agent.Event.find({ state: 'NEEDS_STAFF' }).lean();
    return events.flatMap((event) => event.bookings
        .filter((booking) => booking.state === 'RELEASE_FAILED').map((booking) => ({
            event: event.name,
            date: event.date,
            slot: event.slot,
            type: booking.type,
            item: booking.itemName,
            serviceBookingId: booking.serviceBookingId ?? 'unknown, look it up by key',
            key: booking.key,
            error: booking.lastError,
            action: `Release this ${booking.type} booking by hand`,
        }))
    );
}