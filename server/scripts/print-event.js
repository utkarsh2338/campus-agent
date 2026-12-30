export function printEvent(event) {
    console.log(`\n${event.name}:${event.state} (${event.callsUsed} tool calls)`);
    if (event.reason) console.log(`Reason: ${event.reason}`);
    if (event.bookings.length > 0) {
        console.table(
            event.bookings.map((b) => ({
                type: b.type,
                item: b.itemName,
                state: b.state,
                cost: `Rs. ${b.costPaise / 100}`,
            }))
        );
    }
}