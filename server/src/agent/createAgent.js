import { getEventModel } from "../storage/eventModel.js";
import { createServices } from "../services/index.js";
import { ruleChooser } from "../chooser/ruleChooser.js";
import { createTools } from "./callTool.js";

export async function createAgent(
    { agentConn, servicesConn },
    { chooser = ruleChooser, maxCalls = 10, faults = [] } = {}
) {
    const Event = getEventModel(agentConn);
    const services = await createServices(servicesConn, faults);
    return { Event, chooser, tools: createTools({ Event, services, maxCalls }) };
}
