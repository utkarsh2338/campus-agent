import mongoose from 'mongoose';
const { Schema } = mongoose;
// 1st schema  -> itmes 
const itemSchema = new Schema({
    _id: String,
    type: String,
    name: String,
    capacity: Number, // max people it can hold
    pricePaise: Number,
    perPerson: Boolean,
    exclusive: Boolean,// only one booking at a time
});

// 2nd model -> bookings (accepted)
const serviceBookingSchema = new Schema({
    key: {
        type: String, required: true, unique: true
    },// mandatory unique booking code
    type: String,
    itemId: String,
    date: String,
    slot: String,
    exclusive: Boolean,
    status: { type: String, enum: ['ACTIVE', 'RELEASED'], default: 'ACTIVE' },
});

// double booking rule: 
serviceBookingSchema.index(
    {
        itemId: 1, date: 1, slot: 1
    },
    {
        unique: true,
        partialFilterExpression: {
            status: 'ACTIVE', exclusive: true
        },
    }
);

export function getServiceModels(conn) {
    return {
        Item: conn.models.Item ?? conn.model('Item', itemSchema),
        ServiceBooking:
            conn.models.ServiceBooking ??
            conn.model('ServiceBooking', serviceBookingSchema),
    };
}

