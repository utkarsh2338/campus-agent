export async function request(path, options) {
    const response = await fetch(`/api${path}`, options);
    const data = await response.json().catch(() => null);
    if (!response.ok) {
        throw new Error(data?.error ?? 'The server is not reachable');
    }
    return data;
}

export function createEvent(details) {
    return request('/events', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(details),
    });
}