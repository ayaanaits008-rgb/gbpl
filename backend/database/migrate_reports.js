const fs = require('fs');
const path = require('path');
const pool = require('../db');

async function runReportMigration() {
  try {
    const schemaPath = path.join(__dirname, 'report_schema.sql');
    const schemaSQL = fs.readFileSync(schemaPath, 'utf8');

    console.log('Applying report schema to the database...');
    await pool.query(schemaSQL);
    console.log('Report Schema applied successfully!');
  } catch (err) {
    console.error('Error applying report schema:', err);
  } finally {
    await pool.end();
  }
}

runReportMigration();
