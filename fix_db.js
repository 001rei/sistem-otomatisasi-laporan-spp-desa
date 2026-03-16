const db = require('./backend/database/db');

console.log("Checking database schema...");

try {
    const columns = db.prepare("PRAGMA table_info(spp)").all();
    console.log("Current columns:", columns.map(c => c.name));

    const hasUpdatedAt = columns.some(c => c.name === 'updated_at');
    const hasCreatedAt = columns.some(c => c.name === 'created_at');
    const hasStatus = columns.some(c => c.name === 'status');

    if (!hasUpdatedAt) {
        console.log("Column 'updated_at' is missing. Adding it...");
        db.exec("ALTER TABLE spp ADD COLUMN updated_at TEXT DEFAULT CURRENT_TIMESTAMP");
        console.log("Column 'updated_at' added successfully.");
    } else {
        console.log("Column 'updated_at' already exists.");
    }

    if (!hasCreatedAt) {
        console.log("Column 'created_at' is missing. Adding it...");
        db.exec("ALTER TABLE spp ADD COLUMN created_at TEXT DEFAULT CURRENT_TIMESTAMP");
        console.log("Column 'created_at' added successfully.");
    }

    if (!hasStatus) {
        console.log("Column 'status' is missing. Adding it...");
        db.exec("ALTER TABLE spp ADD COLUMN status TEXT DEFAULT 'draft'");
        console.log("Column 'status' added successfully.");
    }

    console.log("Database schema fix completed.");

} catch (err) {
    console.error("Error fixing database:", err);
}
