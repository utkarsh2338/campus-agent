# Campus event booking agent

This is capus event booking agent which books a room, a projector and catering for campus event. If it can't get all of them within the budget, it gives back everything it booked with reason. If in-between the process dies it will pick everything where it left before.

Built with MongoDB, Express, React and Node. The room, projector and catering services are simulated. They stand in for real booking systems, with fixed sample prices.

## How to Run this

You need Node 22.12 or newer and a MongoDB server (local or Atlas).

Server:

```
cd server
npm install
cp .env.example .env
npm run check-db
npm run dev
```

Client, in a second terminal:

```
cd client
npm install
npm run dev
```

Then open http://localhost:5173.

To run the tests, use `npm test` inside `server`. They start their own temporary MongoDB, so your data isn't touched.

## Things to try

Run these inside `server`. Stop the dev server first, because it shouldn't run at the same time as `resume.js`.

A normal booking, which ends as CONFIRMED:

```
node scripts/run-event.js --date 2027-03-01
```

Catering says no, so the room and projector are released:

```
node scripts/run-event.js --date 2027-03-02 --faults catering:reject
```

The room can't be released either, so it goes on the staff report:

```
node scripts/run-event.js --date 2027-03-03 --faults "catering:reject,room:release-fail"
```

Crash right after the room is booked, then continue:

```
node scripts/run-event.js --date 2027-03-04 --crash-at room:after-service
node scripts/resume.js
```

Use a new date if you repeat one. Otherwise the cheaper room may already be taken and the event can go over budget.

## Design decisions

**Save first, then call.** Each booking is saved as PENDING before the service is called. After a crash, PENDING means "this may or may not have gone through".

**One fixed key per booking.** The key is the event ID plus the type, like `<eventId>:room`. If the agent asks again with the same key, the service returns the original booking. This is what makes retrying safe after a crash or a timeout.

**No separate recovery code.** `runEvent` reads the saved event and does the next missing step. New and interrupted events go through the same function. The server also finishes interrupted events before it accepts new ones.

**The 10 call limit leaves room for cleanup.** Every search, booking and release counts as a call. The agent won't make a booking unless enough calls are left to release everything it holds. I would rather cancel an event than leave a booking stuck.

**The code decides, not the chooser.** The chooser picks the cheapest option of each type and only returns IDs. The budget check and the final "are all three booked?" check are in normal code, so the chooser could be replaced by a language model later.

**Two databases.** The agent and the services don't share one, because real booking systems wouldn't either. The crash tests count bookings on the services side, since the agent's own records could be wrong.

## What I left out

- **A language model.** Picking the cheapest option didn't need one, so I spent the time on crash handling.
- **Trying another option.** If a booking is rejected, the event is cancelled. It doesn't try a second room.
- **Running several copies of the agent.** Two copies could pick up the same event. That would need a lock on each event.
- **Login and user roles.** Anyone who can open the page can book.
- **Closing staff follow-ups.** The report shows what to release by hand, but there is no button to mark it as done.
