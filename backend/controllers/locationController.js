const pool = require('../db');

// --- COUNTRY ---
exports.getCountries = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM countries ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch countries' });
  }
};

exports.createCountry = async (req, res) => {
  const { code, name, is_default } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO countries (code, name, is_default) VALUES ($1, $2, $3) RETURNING *',
      [code, name, is_default || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Country code already exists' });
    res.status(500).json({ error: 'Failed to create country' });
  }
};

exports.updateCountry = async (req, res) => {
  const { code, name, is_default } = req.body;
  try {
    const result = await pool.query(
      'UPDATE countries SET code = $1, name = $2, is_default = $3 WHERE id = $4 RETURNING *',
      [code, name, is_default || false, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Country not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Country code already exists' });
    res.status(500).json({ error: 'Failed to update country' });
  }
};

exports.deleteCountry = async (req, res) => {
  try {
    await pool.query('DELETE FROM countries WHERE id = $1', [req.params.id]);
    res.json({ message: 'Country deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete country' });
  }
};

// --- STATE ---
exports.getStates = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, c.name as country_name 
      FROM states s
      JOIN countries c ON s.country_id = c.id
      ORDER BY s.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch states' });
  }
};

exports.createState = async (req, res) => {
  const { code, name, country_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO states (code, name, country_id) VALUES ($1, $2, $3) RETURNING *',
      [code, name, country_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create state' });
  }
};

exports.updateState = async (req, res) => {
  const { code, name, country_id } = req.body;
  try {
    const result = await pool.query(
      'UPDATE states SET code = $1, name = $2, country_id = $3 WHERE id = $4 RETURNING *',
      [code, name, country_id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'State not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update state' });
  }
};

exports.deleteState = async (req, res) => {
  try {
    await pool.query('DELETE FROM states WHERE id = $1', [req.params.id]);
    res.json({ message: 'State deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete state' });
  }
};

// --- DISTRICT ---
exports.getDistricts = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT d.*, s.name as state_name 
      FROM districts d
      JOIN states s ON d.state_id = s.id
      ORDER BY d.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch districts' });
  }
};

exports.createDistrict = async (req, res) => {
  const { code, name, state_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO districts (code, name, state_id) VALUES ($1, $2, $3) RETURNING *',
      [code, name, state_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create district' });
  }
};

exports.updateDistrict = async (req, res) => {
  const { code, name, state_id } = req.body;
  try {
    const result = await pool.query(
      'UPDATE districts SET code = $1, name = $2, state_id = $3 WHERE id = $4 RETURNING *',
      [code, name, state_id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'District not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update district' });
  }
};

exports.deleteDistrict = async (req, res) => {
  try {
    await pool.query('DELETE FROM districts WHERE id = $1', [req.params.id]);
    res.json({ message: 'District deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete district' });
  }
};

// --- CITY ---
exports.getCities = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT c.*, d.name as district_name 
      FROM cities c
      JOIN districts d ON c.district_id = d.id
      ORDER BY c.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch cities' });
  }
};

exports.createCity = async (req, res) => {
  const { code, name, district_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO cities (code, name, district_id) VALUES ($1, $2, $3) RETURNING *',
      [code, name, district_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create city' });
  }
};

exports.updateCity = async (req, res) => {
  const { code, name, district_id } = req.body;
  try {
    const result = await pool.query(
      'UPDATE cities SET code = $1, name = $2, district_id = $3 WHERE id = $4 RETURNING *',
      [code, name, district_id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'City not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update city' });
  }
};

exports.deleteCity = async (req, res) => {
  try {
    await pool.query('DELETE FROM cities WHERE id = $1', [req.params.id]);
    res.json({ message: 'City deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete city' });
  }
};

// --- AREA ---
exports.getAreas = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT a.*, c.name as city_name 
      FROM areas a
      JOIN cities c ON a.city_id = c.id
      ORDER BY a.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch areas' });
  }
};

exports.createArea = async (req, res) => {
  const { code, name, pincode, city_id } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO areas (code, name, pincode, city_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [code, name, pincode, city_id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create area' });
  }
};

exports.updateArea = async (req, res) => {
  const { code, name, pincode, city_id } = req.body;
  try {
    const result = await pool.query(
      'UPDATE areas SET code = $1, name = $2, pincode = $3, city_id = $4 WHERE id = $5 RETURNING *',
      [code, name, pincode, city_id, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Area not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update area' });
  }
};

exports.deleteArea = async (req, res) => {
  try {
    await pool.query('DELETE FROM areas WHERE id = $1', [req.params.id]);
    res.json({ message: 'Area deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete area' });
  }
};
