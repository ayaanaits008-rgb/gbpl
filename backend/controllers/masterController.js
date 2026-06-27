const pool = require('../db');

// --- BANK MASTER ---
exports.getBanks = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM banks ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch banks' });
  }
};

exports.createBank = async (req, res) => {
  const { bank_code, bank_name } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO banks (bank_code, bank_name) VALUES ($1, $2) RETURNING *',
      [bank_code, bank_name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bank Code already exists' });
    res.status(500).json({ error: 'Failed to create bank' });
  }
};

exports.updateBank = async (req, res) => {
  const { bank_code, bank_name } = req.body;
  try {
    const result = await pool.query(
      'UPDATE banks SET bank_code = $1, bank_name = $2 WHERE id = $3 RETURNING *',
      [bank_code, bank_name, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bank not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bank Code already exists' });
    res.status(500).json({ error: 'Failed to update bank' });
  }
};

exports.deleteBank = async (req, res) => {
  try {
    await pool.query('DELETE FROM banks WHERE id = $1', [req.params.id]);
    res.json({ message: 'Bank deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete bank' });
  }
};

// --- DOCUMENT CATEGORIES ---
exports.getDocumentCategories = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM document_categories ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch document categories' });
  }
};

exports.createDocumentCategory = async (req, res) => {
  const { name } = req.body;
  const filePath = req.file ? req.file.filename : null;
  
  try {
    const result = await pool.query(
      'INSERT INTO document_categories (name, file_path) VALUES ($1, $2) RETURNING *',
      [name, filePath]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Category already exists' });
    res.status(500).json({ error: 'Failed to create category' });
  }
};

exports.updateDocumentCategory = async (req, res) => {
  const { name } = req.body;
  const filePath = req.file ? req.file.filename : null;

  try {
    let result;
    if (filePath) {
      result = await pool.query(
        'UPDATE document_categories SET name = $1, file_path = $2 WHERE id = $3 RETURNING *',
        [name, filePath, req.params.id]
      );
    } else {
      result = await pool.query(
        'UPDATE document_categories SET name = $1 WHERE id = $2 RETURNING *',
        [name, req.params.id]
      );
    }
    if (result.rows.length === 0) return res.status(404).json({ error: 'Category not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Category already exists' });
    res.status(500).json({ error: 'Failed to update category' });
  }
};

exports.deleteDocumentCategory = async (req, res) => {
  try {
    await pool.query('DELETE FROM document_categories WHERE id = $1', [req.params.id]);
    res.json({ message: 'Category deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete category' });
  }
};

// --- DOCUMENT HEADS ---
exports.getDocumentHeads = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT dh.*, dc.name as category_name, dc.file_path as category_file_path
      FROM document_heads dh
      JOIN document_categories dc ON dh.category_id = dc.id
      ORDER BY dh.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch document heads' });
  }
};

exports.createDocumentHead = async (req, res) => {
  const { name, category_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO document_heads (name, category_id) VALUES ($1, $2) RETURNING *',
      [name, category_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create document head' });
  }
};

exports.updateDocumentHead = async (req, res) => {
  const { name, category_id } = req.body;
  try {
    const result = await pool.query(
      'UPDATE document_heads SET name = $1, category_id = $2 WHERE id = $3 RETURNING *',
      [name, category_id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Document head not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update document head' });
  }
};

exports.deleteDocumentHead = async (req, res) => {
  try {
    await pool.query('DELETE FROM document_heads WHERE id = $1', [req.params.id]);
    res.json({ message: 'Document head deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete document head' });
  }
};

// --- GST MASTER ---
exports.getGSTs = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM gst_masters ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch GST records' });
  }
};

exports.createGST = async (req, res) => {
  const { gstin, registration_date } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO gst_masters (gstin, registration_date) VALUES ($1, $2) RETURNING *',
      [gstin, registration_date]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'GSTIN already exists' });
    res.status(500).json({ error: 'Failed to create GST record' });
  }
};

exports.updateGST = async (req, res) => {
  const { gstin, registration_date } = req.body;
  try {
    const result = await pool.query(
      'UPDATE gst_masters SET gstin = $1, registration_date = $2 WHERE id = $3 RETURNING *',
      [gstin, registration_date, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'GST record not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'GSTIN already exists' });
    res.status(500).json({ error: 'Failed to update GST record' });
  }
};

exports.deleteGST = async (req, res) => {
  try {
    await pool.query('DELETE FROM gst_masters WHERE id = $1', [req.params.id]);
    res.json({ message: 'GST record deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete GST record' });
  }
};

// --- SALUTATION MASTER ---
exports.getSalutations = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM salutations ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch salutations' });
  }
};

exports.createSalutation = async (req, res) => {
  const { name } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO salutations (name) VALUES ($1) RETURNING *',
      [name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Salutation already exists' });
    res.status(500).json({ error: 'Failed to create salutation' });
  }
};

exports.updateSalutation = async (req, res) => {
  const { name } = req.body;
  try {
    const result = await pool.query(
      'UPDATE salutations SET name = $1 WHERE id = $2 RETURNING *',
      [name, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Salutation not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Salutation already exists' });
    res.status(500).json({ error: 'Failed to update salutation' });
  }
};

exports.deleteSalutation = async (req, res) => {
  try {
    await pool.query('DELETE FROM salutations WHERE id = $1', [req.params.id]);
    res.json({ message: 'Salutation deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete salutation' });
  }
};
