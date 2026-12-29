const DUPLICATE_KEY = 11000;// MONGO DB error code

export function createBookingService(type, { Item, ServiceBooking }, faults) {
    const hasFault = (name) => faults.includes(`${type}:${name}`);
    // answer for key that has already seen
    function answerFor(booking) {
        return booking.status === 'ACTIVE' ? { ok: true, bookingId: String(booking._id) } : { ok: false, reason: 'this booking was already released' };
    }
    return {
        async search({ date, slot, headcount }) {
            const items = await Item.find({ type, capacity: { $gte: headcount } }).lean();
            const taken = await ServiceBooking.distinct('itemId', {
                type, date, slot, status: 'ACTIVE', exclusive: true,
            });
            return items
                .filter((item) => !taken.includes(item._id)).map((item) => ({
                    id: item._id,
                    name: item.name,
                    costPaise: item.perPerson ? item.pricePaise * headcount : item.pricePaise,
                }));
        },

        async book({ key, itemId, date, slot, headcount }) {
            if (hasFault('reject')) return {
                ok: false, reason: 'the service said no'
            };

            const existing = await ServiceBooking.findOne({ key }).lean();
            if (existing) return answerFor(existing);
            const item = await Item.findOne({ _id: itemId, type }).lean();
            if (!item || item.capacity < headcount) {
                return { ok: false, reason: 'no such item for this headcount' };
            }
            let booking;
            try {
                booking = await ServiceBooking.create({
                    key, type, itemId, date, slot, exclusive: item.exclusive,
                });
            }
            catch (error) {
                if (error.code !== DUPLICATE_KEY) throw error;// ya toh ye wali key abhi hi save hui ya fir slot is booked
                const sameKey = await ServiceBooking.findOne({
                    key
                }).lean();
                if (sameKey) return answerFor(sameKey)
                return { ok: false, reason: `${item.name} is already taken` };
            }
            if (hasFault('timeout')) throw new Error('the service timed out');
            return { ok: true, bookingId: String(booking._id) };
        },
        async release({ key }) {
            if (hasFault('release-fail')) throw new Error('the release was refused');
            await ServiceBooking.updateOne(
                { key, status: 'ACTIVE' },
                { $set: { status: 'RELEASED' } }
            );
        },
    };
}