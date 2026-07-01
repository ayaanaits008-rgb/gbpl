const fs = require('fs');
const path = require('path');
const { Client } = require('pg');

async function executeSqlFile(client, filePath) {
  const sql = fs.readFileSync(filePath, 'utf8');
  const cleanedSql = sql.replace(/--.*$/gm, '');
  const statements = cleanedSql
    .split(';')
    .map((statement) => statement.trim())
    .filter(Boolean);

  for (const statement of statements) {
    try {
      await client.query(statement);
    } catch (err) {
      const message = (err.message || '').toLowerCase();
      if (
        message.includes('already exists') ||
        message.includes('duplicate key') ||
        message.includes('duplicate') ||
        message.includes('violates unique constraint')
      ) {
        console.log(`Skipped existing object for ${path.basename(filePath)}`);
      } else {
        throw err;
      }
    }
  }
}

async function main() {
  const rootClient = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'postgres',
    password: 'root',
    port: 5432,
  });

  try {
    await rootClient.connect();
    const dbCheck = await rootClient.query("SELECT 1 FROM pg_database WHERE datname = 'isp_database'");
    if (dbCheck.rowCount === 0) {
      await rootClient.query('CREATE DATABASE isp_database');
      console.log('Database created: isp_database');
    } else {
      console.log('Database already exists: isp_database');
    }
  } catch (err) {
    if (err.message && err.message.includes('already exists')) {
      console.log('Database already exists: isp_database');
    } else {
      throw err;
    }
  } finally {
    await rootClient.end();
  }

  const appClient = new Client({
    user: 'postgres',
    host: 'localhost',
    database: 'isp_database',
    password: 'root',
    port: 5432,
  });

  try {
    await appClient.connect();

    const schemaFiles = ['schema.sql', 'master_schema.sql', 'product_schema.sql', 'ticket_schema.sql', 'report_schema.sql'];
    for (const file of schemaFiles) {
      const filePath = path.join(__dirname, file);
      await executeSqlFile(appClient, filePath);
      console.log(`Applied schema: ${file}`);
    }

    console.log('Database initialization complete.');
  } catch (err) {
    console.error('Error initializing database:', err);
    process.exit(1);
  } finally {
    await appClient.end();
  }
}

main();
