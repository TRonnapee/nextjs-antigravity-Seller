const mysql = require('mysql2/promise');
const fs = require('fs');
const path = require('path');
require('dotenv').config();

async function main() {
    const dbConfig = {
        host: process.env.DB_HOST || 'localhost',
        user: process.env.DB_USER || 'root',
        password: process.env.DB_PASSWORD || '',
        multipleStatements: true // Enable multiple statements for schema execution
    };

    let connection;

    try {
        connection = await mysql.createConnection(dbConfig);
        console.log('Connected to database server.');

        // Create database if it doesn't exist
        const dbName = process.env.DB_NAME || 'project_db';
        await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\``);
        console.log(`Database '${dbName}' created or already exists.`);

        await connection.changeUser({ database: dbName });

        // Read schema.sql
        const schemaPath = path.join(__dirname, '..', 'schema.sql');
        const schemaSql = fs.readFileSync(schemaPath, 'utf8');

        // Execute schema
        console.log('Executing schema.sql...');
        await connection.query(schemaSql);
        console.log('Schema executed successfully.');

    } catch (error) {
        console.error('Error setting up database:', error);
    } finally {
        if (connection) {
            await connection.end();
        }
    }
}

main();
