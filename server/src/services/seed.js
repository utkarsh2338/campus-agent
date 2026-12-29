const items = [
    {
        _id: 'room-101', type: 'room', name: 'Seminar Room 101', capacity: 40, pricePaise: 200000
    },
    {
        _id: 'room-hall', type: 'room', name: 'Main Hall', capacity: 200, pricePaise: 800000
    },
    {
        _id: 'proj-basic', type: 'projector', name: 'Basic projector', capacity: 60, pricePaise: 50000
    },
    {
        _id: 'proj-large', type: 'projector', name: 'Large projector', capacity: 250, pricePaise: 150000
    },
    {
        _id: 'cat-snacks', type: 'catering', name: 'Tea and snacks', capacity: 150, pricePaise: 10000
    },
    {
        _id: 'cat-lunch', type: 'catering', name: 'Full lunch', capacity: 300, pricePaise: 25000
    }
];

export async function seedItems(Item) {
    for (const { _id, ...item } of items) {
        const isCatering = item.type === 'catering';
        await Item.updateOne(
            { _id },
            { $set: { ...item, perPerson: isCatering, exclusive: !isCatering } },
            { upsert: true }// update or create
        );
    }
}