import { getServiceModels } from "./model.js";
import { seedItems } from "./seed.js";
import { createBookingService } from "./bookingService.js";

export async function createServices(conn, faults = []) {
    const models = getServiceModels(conn);
    // tbtk wait karo jbtk unique indexes exist kr rahe koi bhi booing se pahle
    await models.Item.init();
    await models.ServiceBooking.init();
    await seedItems(models.Item);

    return {
        room: createBookingService('room', models, faults),
        projector: createBookingService('projector', models, faults),
        catering: createBookingService('catering', models, faults),
    };
}