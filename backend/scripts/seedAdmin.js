import { User, sequelize } from "../src/models/index.js";
import { hashPassword } from "../src/utils/hash.js";

const seed = async () => {
    try {
        await sequelize.authenticate();
        console.log("Database connected...");
        
        // Sync tables (Create if not exist)
        await sequelize.sync({ alter: true });
        console.log("Database tables synced...");

        // Admin
        const adminEmail = "admin@eventr.com";
        const adminPass = await hashPassword("admin123");
        
        const [admin, createdAdmin] = await User.findOrCreate({
            where: { email: adminEmail },
            defaults: {
                full_name: "Admin User",
                phone: "0000000000",
                password_hash: adminPass,
                role: "ADMIN",
                whatsapp_verified: true
            }
        });

        if (createdAdmin) {
            console.log("✅ Admin created: admin@eventr.com / admin123");
        } else {
            console.log("ℹ️ Admin already exists.");
            // Optional: Update role if needed
             admin.role = 'ADMIN';
             await admin.save();
             console.log("ℹ️ Admin role ensured.");
        }

        // Guard
        const guardEmail = "guard@eventr.com";
        const guardPass = await hashPassword("guard123");

        const [guard, createdGuard] = await User.findOrCreate({
            where: { email: guardEmail },
            defaults: {
                full_name: "Security Guard",
                phone: "1111111111",
                password_hash: guardPass,
                role: "GUARD",
                whatsapp_verified: true
            }
        });

        if (createdGuard) {
            console.log("✅ Guard created: guard@eventr.com / guard123");
        } else {
            console.log("ℹ️ Guard already exists.");
             guard.role = 'GUARD';
             await guard.save();
             console.log("ℹ️ Guard role ensured.");
        }

        process.exit(0);
    } catch (e) {
        console.error("Error seeding:", e);
        process.exit(1);
    }
};

seed();

// To create more admin/guard in the future:

// cd backend
// node scripts/seedAdmin.js