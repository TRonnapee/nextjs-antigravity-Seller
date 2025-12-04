const mysql = require('mysql2/promise');
require('dotenv').config();

const dbConfig = {
    host: 'localhost',
    user: 'root',
    password: '',
    database: 'project_db',
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
};

async function main() {
    const connection = await mysql.createConnection(dbConfig);

    try {
        console.log('Checking if addresses table exists...');

        const createTableQuery = `
            CREATE TABLE IF NOT EXISTS addresses (
                id INT AUTO_INCREMENT PRIMARY KEY,
                user_id INT NOT NULL,
                name VARCHAR(255) NOT NULL,
                phone VARCHAR(20) NOT NULL,
                address TEXT NOT NULL,
                subdistrict VARCHAR(100),
                district VARCHAR(100),
                province VARCHAR(100),
                zipcode VARCHAR(10),
                label VARCHAR(50),
                is_default BOOLEAN DEFAULT FALSE,
                created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
                updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
                FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
            )
        `;

        await connection.query(createTableQuery);
        console.log('Addresses table created or already exists.');

    } catch (error) {
        console.error('Error creating addresses table:', error);
    } finally {
        await connection.end();
    }
}

main();
