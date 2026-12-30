import { Router } from 'express'
import { runEvent } from '../agent/runEvent.js'
import { staffReport } from '../agent/release.js'

export function createEventRoutes(agent) {
    const router = Router();
    router.post('/events', async (req, res) => {
        const { name, date, slot, headcount, budget } = req.body ?? {};
        let event;
        try {
            event = await agent.Event.create({
                name,
                date,
                slot,
                headcount: Number(headcount),
                budgetPaise: Math.round(Number(budget) * 100),
            });
        } catch (error) {
            if (error.name !== 'ValidationError') throw error;
            return res.status(400).json({
                error: error.message
            });
        }
        res.status(201).json(event);
        runEvent(agent, event._id).catch((error) => {
            console.log(`${event.name} stopped and will resume on restart:`, error.message);
        });
    });
    router.get('/events', async (req, res) => {
        const events = await agent.Event.find().sort({ createdAt: -1 }).limit(50).lean();
        res.json(events);
    });
    router.get('/staff-report', async (req, res) => {
        res.json(await staffReport(agent));
    });
    return router;
}