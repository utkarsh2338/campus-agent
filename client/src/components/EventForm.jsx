import { useState } from "react";
import { createEvent } from "../api.js";
const emptyForm = { name: '', date: '', slot: 'evening', headcount: '30', budget: '10000' };
export default function EventForm({ onCreated }) {
    const [form, setForm] = useState(emptyForm);
    const [error, setError] = useState('');

    const update = (e) => setForm({
        ...form, [e.target.name]: e.target.value
    });
    async function handleSubmit(e) {
        e.preventDefault();
        try {
            await createEvent(form);
            setForm(emptyForm);
            setError('');
            onCreated();
        } catch (err) {
            setError(err.message);
        }
    }
    return (
        <form onSubmit={handleSubmit}>
            <label>
                Event name
                <input name="name" value={form.name} onChange={update} required />
            </label>
            <label>
                Date
                <input name="date" type="date" value={form.date} onChange={update} required />
            </label>
            <label>
                Slot
                <select name="slot" value={form.slot} onChange={update}>
                    <option value="morning">Morning</option>
                    <option value="afternoon">Afternoon</option>
                    <option value="evening">Evening</option></select>
            </label>
            <label>
                People
                <input name="headcount" type="number" min="1" value={form.headcount} onChange={update} required />
            </label>
            <label>
                Budget (rs)
                <input name="budget" type="number" min="0" value={form.budget} onChange={update} required />
            </label>
            <button type="submit"> Book event</button>
            {error && <p className="error">{error}</p>}
        </form >
    );
}