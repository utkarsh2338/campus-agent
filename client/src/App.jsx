import { useEffect, useState } from "react";
import { request } from "./api.js";
import EventForm from "./components/EventForm.jsx";
import EventList from "./components/EventList.jsx";
import StaffReport from "./components/StaffReport.jsx";
import './App.css';
export default function App() {
  const [events, setEvents] = useState([]);
  const [report, setReport] = useState([]);
  const [error, setError] = useState('');
  async function refresh() {
    try {
      setEvents(await request('/events'));
      setReport(await request('/staff-report'));
      setError('');
    }
    catch (err) {
      setError(err.message);
    }
  }
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, 2000);
    return () => clearInterval(timer);
  }, []);
  return (
    <main>
      <h1> Campus event booking Agent</h1>
      {error && <p
        className="error">{error}</p>}
      <EventForm onCreated={refresh} />
      <h2>Staff follow-up</h2>
      <StaffReport report={report} />
      <h2>Events</h2>
      <EventList events={events} />
    </main>
  );
}
