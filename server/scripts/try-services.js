import { connectDatabases } from "../src/db.js";
import { createServices } from "../src/services/index.js";

const databases = await connectDatabases();
const { room } = await createServices(databases.servicesConn);
const when = { date: '2027-02-01', slot: 'morning', headcount: 30 };
console.log('Free rooms:', await room.search(when));
const request = {
    key:
        'practice:room', itemId: 'room-101', ...when
};
console.log('First try: ', await room.book(request));
console.log('Same key: ', await room.book(request));
console.log('Other key: ', await room.book({ ...request, key: 'someone-else:room' }));

await room.release({
    key:
        'practice:room'
});
console.log('Released');
await databases.close();