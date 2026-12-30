import mongoose from "mongoose";

const { Schema } = mongoose;
const bookingSchema = new Schema(
    {
        type: { type: String, required: true },
        key: { type: String, required: true },
        itemId: String,
        itemName: String,
        costPaise: Number,
        state: {
            type: String,
            enum: ['PENDING', 'BOOKED', 'REJECTED', 'RELEASED', 'RELEASE_FAILED'],
        },
        serviceBookingId: String,
        lastError: String,
    },
    { _id: false }
);
const eventSchema = new Schema(
    {
        name: { type: String, required: true }
        ,
        date: { type: String, required: true, match: /^\d{4}-\d{2}-\d{2}$/ },
        slot: { type: String, required: true, enum: ['morning', 'afternoon', 'evening'] },
        headcount: { type: Number, required: true, min: 1, validate: Number.isInteger },
        budgetPaise: { type: Number, required: true, min: 0, validate: Number.isInteger },
        state: {
            type: String,
            enum: ['BOOKING', 'RELEASING', 'CONFIRMED', 'CANCELLED', 'NEEDS_STAFF'],
            default: 'BOOKING',
        },
        callsUsed: { type: Number, default: 0 },
        searchResults: Schema.Types.Mixed,
        plan: Schema.Types.Mixed,
        bookings: [bookingSchema],
        reason: String,
    },
    { timestamps: true }
);
export function getEventModel(conn) {
    return conn.models.Event ?? conn.model('Event', eventSchema);
}