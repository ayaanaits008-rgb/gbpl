const fs = require('fs');
const path = require('path');
const pool = require('../db');

async function runMasterMigration() {
  try {
    const schemaPath = path.join(__dirname, 'master_schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    console.log('Applying master schema to the database...');
    await pool.query(schemaSQL);
    console.log('Master Schema applied successfully!');
  } catch (err) {
    console.error('Error applying master schema:', err);
  } finally {
    await pool.end();
  }
}

runMasterMigration();
