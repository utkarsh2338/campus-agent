import { parseArgs } from 'node:util';
import { connectDatabases } from '../src/db.js';
import { createAgent } from '../src/agent/createAgent.js';
import { runEvent } from '../src/agent/runEvent.js';
import { staffReport } from '../src/agent/release.js';
import { printEvent } from './print-event.js';

const { values } = parseArgs({
    options: {
        name: { type: 'string', default: 'Tech Talk' },
        date: { type: 'string', default: '2027-01-15' },
        slot: { type: 'string', default: 'evening' },
        headcount: { type: 'string', default: '30' },
        budget: { type: 'string', default: '10000' },
        faults: { type: 'string', default: '' },
        'crash-at': { type: 'string' },
    },
});
if (values['crash-at']) process.env.CRASH_AT = values['crash-at'];

const databases = await connectDatabases();
const agent = await createAgent(databases, {
    faults: values.faults.split(',').filter(Boolean),
});

const event = await agent.Event.create({
    name: values.name,
    date: values.date,
    slot: values.slot,
    headcount: Number(values.headcount),
    budgetPaise: Math.round(Number(values.budget) * 100),
});
printEvent(await runEvent(agent, event._id));
const report = await staffReport(agent);
if (report.length > 0) console.log('\nFor staff to follow up:', report);
await databases.close();
