export default function StaffReport({ report }) {
    if (report.length === 0) return <p>Nothing to follow up</p>
    return (
        <ul>
            {report.map((row) => (
                <li key={row.key}>
                    <strong>
                        {row.action}
                    </strong>:{row.item} for {row.event} on {row.date}({row.slot}).
                    Booking ID:{row.serviceBookingId}.Error:{row.error}.
                </li>
            ))}
        </ul>
    );
}