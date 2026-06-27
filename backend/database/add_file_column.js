const pool = require('../db');

async function addFileColumn() {
  try {
    await pool.query('ALTER TABLE document_categories ADD COLUMN file_path VARCHAR(255);');
    console.log('Successfully added file_path column to document_categories.');
  } catch (err) {
    // Ignore error if column already exists
    if (err.code === '42701') {
      console.log('Column already exists.');
    } else {
      console.error('Error:', err);
    }
  } finally {
    await pool.end();
  }
}

addFileColumn();
