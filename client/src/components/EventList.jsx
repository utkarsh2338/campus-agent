export default function EventList({ events }) {
    if (events.length === 0) return <p>No events yet</p>
    return events.map((event) => (
        <article key={event._id}>
            <h3>
                {event.name} <span className={`state ${event.state}`}>{event.state}</span>
            </h3>
            <p>
                {event.date},{event.slot},{event.headcount} people, budget rs {event.budgetPaise / 100},{' '} {event.callsUsed} of 10 tool calls
            </p>
            {event.reason && <p> Reason: {event.reason}</p>}
            <ul>
                {event.bookings.map((booking) => (
                    <li key={booking.key}>
                        {booking.itemName} (rs {booking.costPaise / 100}):{booking.state}
                    </li>
                ))}
            </ul>
        </article>
    ));
}