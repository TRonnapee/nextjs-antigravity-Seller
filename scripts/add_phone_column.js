const mysql = require('mysql2/promise');

async function main() {
    const connection = await mysql.createConnection({
        host: 'localhost',
        user: 'root',
        password: '',
        database: 'project_db'
    });

    try {
        console.log('Checking if phone column exists...');
        const [columns] = await connection.query("SHOW COLUMNS FROM users LIKE 'phone'");

        if (columns.length === 0) {
            console.log('Adding phone column...');
            await connection.query("ALTER TABLE users ADD COLUMN phone VARCHAR(20) NULL");
            console.log('Phone column added successfully.');
        } else {
            console.log('Phone column already exists.');
        }
    } catch (error) {
        console.error('Error adding phone column:', error);
    } finally {
        await connection.end();
    }
}

main();
