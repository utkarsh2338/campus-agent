import { CannotComplete } from "./errors.js";
import { crashPoint } from "./crashPoints.js";
// every search,booking, and release jayega throu object aur yaha return hoga
export const isHeld = (booking) => ['PENDING', 'BOOKED'].includes(booking.state);

// working of createTool functioon : it wraps every external calls search,book, release so it is counted, crash-safe and saved in MONGO DB.
export function createTools({ Event, services, maxCalls }) {
    // rule for callcount -> calls used+ this call + releases <= 10
    async function countCall(eventId, { reserve = 0, change = {} } = {}) {
        const event = await Event.findOneAndUpdate({
            _id: eventId, callsUsed: {
                $lte: maxCalls - 1 - reserve
            }
        },
            { $inc: { callsUsed: 1 }, ...change },
            { returnDocument: 'after' }
        ).lean();
        if (!event) {
            throw new CannotComplete(`the limit of ${maxCalls} tool calls was reached`);
        }
        return event;
    }
    // update one booking inside event 
    function saveBooking(eventId, type, fields) {
        const changes = {};
        for (const [name, value] of Object.entries(fields)) {
            changes[`bookings.$.${name}`] = value;
        }
        return Event.findOneAndUpdate(
            {
                _id: eventId,
                'bookings.type': type
            },
            { $set: changes },
            { returnDocument: 'after' }
        ).lean();
    }
    return {
        async search(event, type) {
            await countCall(event._id);
            const { date, slot, headcount } = event;
            let results;
            try {
                results = await services[type].search({ date, slot, headcount });
            }
            catch (error) {
                throw new CannotComplete(`the ${type} search failed: ${error.message}`);
            }
            return Event.findOneAndUpdate(
                { _id: event._id },
                {
                    $set: {
                        [
                            `searchResults.${type}`]: results
                    }
                }, {
                returnDocument: 'after'
            }
            ).lean();
        },
        // STEP 1-> kya booking pahle se diary me hai yani ki agent database me hai
        // agr nahi hai toh new booking warna purani key hi use hogi
        // STEP 2-> kya enough calls bache hain?
        async book(event, type) {
            let booking = event.bookings.find((b) => b.type === type);
            const isRepeat = Boolean(booking);
            if (!isRepeat) {
                const item = event.plan[type];
                booking = {
                    type,
                    key: `${event._id}:${type}`,
                    itemId: item.id,
                    itemName: item.name,
                    costPaise: item.costPaise,
                    state: 'PENDING',
                };
            }
            const held = event.bookings.filter(isHeld).length;
            const reserve = isRepeat ? held : held + 1;
            crashPoint(`${type}:before-pending`);
            await countCall(event._id, {
                reserve,
                change: isRepeat ? {} : {
                    $push: { bookings: booking }
                },
            });
            crashPoint(`${type}:after-pending`);
            let answer;
            try {
                answer = await services[type].book({
                    key: booking.key,
                    itemId: booking.itemId,
                    date: event.date,
                    slot: event.slot,
                    headcount: event.headcount,
                });
            } catch (error) {
                return saveBooking(event._id, type, {
                    lastError: error.message
                });
            }
            crashPoint(`${type}:after-service`);
            const saved = await saveBooking(
                event._id,
                type,
                answer.ok ? { state: 'BOOKED', serviceBookingId: answer.bookingId } :
                    {
                        state: 'REJECTED',
                        lastError: answer.reason
                    }
            );
            crashPoint(`${type}:after-result`);
            return saved;
        },
        async release(event, booking) {
            await countCall(event._id);
            try {
                await services[booking.type].release({
                    key: booking.key
                });
            }
            catch (error) {
                return saveBooking(event._id, booking.type, { lastError: error.message });
            }
            crashPoint(`${booking.type}:after-release`);
            return saveBooking(event._id, booking.type, { state: 'RELEASED' });
        },
    };
}