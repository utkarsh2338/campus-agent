import { connectDatabases } from "../src/db.js";
import { createAgent } from "../src/agent/createAgent.js";
import { resumeAll } from "../src/agent/resume.js";
import { staffReport } from "../src/agent/release.js";
import { printEvent } from "./print-event.js";
const databases = await connectDatabases();
const agent = await createAgent(databases);

const events = await resumeAll(agent);
console.log(`Resumed ${events.length} event(s)`);
events.forEach(printEvent);

const report = await staffReport(agent);
if (report.length > 0) console.log(`\n For staff to follow up:`, report);
await databases.close();