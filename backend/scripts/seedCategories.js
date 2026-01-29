
import { EventCategory, sequelize } from "../src/models/index.js";

const seedCategories = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected...");
        
        // Categories to seed
        const categories = [
            "Music",
            "Entertainment",
            "Workshops",
            "Standup Comedy",
            "Meetups"
        ];

        // 1. Sync: Remove categories not in the list
        const { Op } = sequelize.Sequelize; // Access Op from sequelize instance if needed, or import from Sequelize check model index.
        // Actually imports are: EventCategory, sequelize. sequelize has Sequelize property? No usually it's separate.
        // Let's check imports in models/index.js or just assume we need to import Op.
        // models/index.js exports db object usually.
        
        // Safer approach: Get all existing, delete those not in new list.
        const existing = await EventCategory.findAll();
        for (const cat of existing) {
            if (!categories.includes(cat.event_category_name)) {
                await cat.destroy();
                console.log(`Deleted category: ${cat.event_category_name}`);
            }
        }

        // 2. Add new ones
        for (const name of categories) {
             await EventCategory.findOrCreate({
                where: { event_category_name: name },
                defaults: { event_category_name: name }
            });
        }

        console.log("✅ Event Categories seeded successfully.");
        process.exit(0);
    } catch (e) {
        console.error("Error seeding categories:", e);
        process.exit(1);
    }
};

seedCategories();


// node backend/scripts/seedCategories.js