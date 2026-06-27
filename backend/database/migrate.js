const fs = require('fs');
const path = require('path');
const pool = require('../db');

async function runMigration() {
  try {
    const schemaPath = path.join(__dirname, 'schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    console.log('Applying schema to the database...');
    await pool.query(schemaSQL);
    console.log('Schema applied successfully!');
  } catch (err) {
    console.error('Error applying schema:', err);
  } finally {
    await pool.end();
  }
}

runMigration();
