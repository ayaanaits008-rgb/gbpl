const pool = require('../db');

// --- 1. BANDWIDTH MASTER ---
exports.getBandwidths = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM bandwidth_masters ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch bandwidths' });
  }
};

exports.createBandwidth = async (req, res) => {
  const { name, down_mbps, up_mbps, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO bandwidth_masters (name, down_mbps, up_mbps, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, down_mbps, up_mbps, status || 'Active']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bandwidth name already exists' });
    res.status(500).json({ error: 'Failed to create bandwidth' });
  }
};

exports.updateBandwidth = async (req, res) => {
  const { name, down_mbps, up_mbps, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE bandwidth_masters SET name = $1, down_mbps = $2, up_mbps = $3, status = $4 WHERE id = $5 RETURNING *',
      [name, down_mbps, up_mbps, status, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Bandwidth not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Bandwidth name already exists' });
    res.status(500).json({ error: 'Failed to update bandwidth' });
  }
};

exports.deleteBandwidth = async (req, res) => {
  try {
    await pool.query('DELETE FROM bandwidth_masters WHERE id = $1', [req.params.id]);
    res.json({ message: 'Bandwidth deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete bandwidth (may be in use)' });
  }
};

// --- 2. PROVIDER MASTER ---
exports.getProviders = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM provider_masters ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch providers' });
  }
};

exports.createProvider = async (req, res) => {
  const { product_type, code, name } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO provider_masters (product_type, code, name) VALUES ($1, $2, $3) RETURNING *',
      [product_type, code, name]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Provider code already exists' });
    res.status(500).json({ error: 'Failed to create provider' });
  }
};

exports.updateProvider = async (req, res) => {
  const { product_type, code, name } = req.body;
  try {
    const result = await pool.query(
      'UPDATE provider_masters SET product_type = $1, code = $2, name = $3 WHERE id = $4 RETURNING *',
      [product_type, code, name, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Provider not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Provider code already exists' });
    res.status(500).json({ error: 'Failed to update provider' });
  }
};

exports.deleteProvider = async (req, res) => {
  try {
    await pool.query('DELETE FROM provider_masters WHERE id = $1', [req.params.id]);
    res.json({ message: 'Provider deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete provider (may be in use)' });
  }
};

// --- 3. PLAN MASTER ---
exports.getPlans = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT p.*, b.name as bandwidth_name, pr.name as provider_name
      FROM plan_masters p
      LEFT JOIN bandwidth_masters b ON p.bandwidth_id = b.id
      LEFT JOIN provider_masters pr ON p.provider_id = pr.id
      ORDER BY p.id DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch plans' });
  }
};

exports.createPlan = async (req, res) => {
  const p = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO plan_masters (
        name, plan_type, bandwidth_id, provider_id, sac_code, plan_for,
        effective_date, validity_days, selling_price, tax_selection,
        is_demo, recharge_on_portal, renewable, auto_renewable, allow_reversal, status
      ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16) RETURNING *`,
      [
        p.name, p.plan_type, p.bandwidth_id, p.provider_id || null, p.sac_code, p.plan_for,
        p.effective_date || null, p.validity_days, p.selling_price, p.tax_selection,
        p.is_demo || false, p.recharge_on_portal !== false, p.renewable !== false, p.auto_renewable || false, p.allow_reversal !== false, p.status || 'Active'
      ]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Plan name already exists' });
    res.status(500).json({ error: 'Failed to create plan' });
  }
};

exports.updatePlan = async (req, res) => {
  const p = req.body;
  try {
    const result = await pool.query(
      `UPDATE plan_masters SET 
        name=$1, plan_type=$2, bandwidth_id=$3, provider_id=$4, sac_code=$5, plan_for=$6,
        effective_date=$7, validity_days=$8, selling_price=$9, tax_selection=$10,
        is_demo=$11, recharge_on_portal=$12, renewable=$13, auto_renewable=$14, allow_reversal=$15, status=$16
       WHERE id=$17 RETURNING *`,
      [
        p.name, p.plan_type, p.bandwidth_id, p.provider_id || null, p.sac_code, p.plan_for,
        p.effective_date || null, p.validity_days, p.selling_price, p.tax_selection,
        p.is_demo || false, p.recharge_on_portal !== false, p.renewable !== false, p.auto_renewable || false, p.allow_reversal !== false, p.status || 'Active',
        req.params.id
      ]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Plan not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Plan name already exists' });
    res.status(500).json({ error: 'Failed to update plan' });
  }
};

exports.deletePlan = async (req, res) => {
  try {
    await pool.query('DELETE FROM plan_masters WHERE id = $1', [req.params.id]);
    res.json({ message: 'Plan deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete plan (may be in use)' });
  }
};

// --- 4. ADDON CHARGES ---
exports.getAddonCharges = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM addon_charges ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch addon charges' });
  }
};

exports.createAddonCharge = async (req, res) => {
  const p = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO addon_charges (name, refundable, occurrence_type, effective_date, expiry_date, selling_price, tax_selection, disconnect_connection)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING *`,
      [p.name, p.refundable || false, p.occurrence_type, p.effective_date || null, p.expiry_date || null, p.selling_price, p.tax_selection, p.disconnect_connection || false]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to create addon charge' });
  }
};

exports.updateAddonCharge = async (req, res) => {
  const p = req.body;
  try {
    const result = await pool.query(
      `UPDATE addon_charges SET name=$1, refundable=$2, occurrence_type=$3, effective_date=$4, expiry_date=$5, selling_price=$6, tax_selection=$7, disconnect_connection=$8
       WHERE id=$9 RETURNING *`,
      [p.name, p.refundable || false, p.occurrence_type, p.effective_date || null, p.expiry_date || null, p.selling_price, p.tax_selection, p.disconnect_connection || false, req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Addon charge not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: 'Failed to update addon charge' });
  }
};

exports.deleteAddonCharge = async (req, res) => {
  try {
    await pool.query('DELETE FROM addon_charges WHERE id = $1', [req.params.id]);
    res.json({ message: 'Addon charge deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete addon charge' });
  }
};

// --- 5. DISCOUNT COUPONS ---
exports.getDiscountCoupons = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM discount_coupons ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch discount coupons' });
  }
};

exports.createDiscountCoupon = async (req, res) => {
  const { code_name, discount_value, discount_type, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO discount_coupons (code_name, discount_value, discount_type, status) VALUES ($1, $2, $3, $4) RETURNING *',
      [code_name, discount_value, discount_type || 'Percentage', status || 'Active']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Coupon code already exists' });
    res.status(500).json({ error: 'Failed to create discount coupon' });
  }
};

exports.updateDiscountCoupon = async (req, res) => {
  const { code_name, discount_value, discount_type, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE discount_coupons SET code_name=$1, discount_value=$2, discount_type=$3, status=$4 WHERE id=$5 RETURNING *',
      [code_name, discount_value, discount_type || 'Percentage', status || 'Active', req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Discount coupon not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Coupon code already exists' });
    res.status(500).json({ error: 'Failed to update discount coupon' });
  }
};

exports.deleteDiscountCoupon = async (req, res) => {
  try {
    await pool.query('DELETE FROM discount_coupons WHERE id = $1', [req.params.id]);
    res.json({ message: 'Discount coupon deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete discount coupon' });
  }
};

// --- 6. NOTE HEAD ---
exports.getNoteHeads = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM note_heads ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch note heads' });
  }
};

exports.createNoteHead = async (req, res) => {
  const { name, default_value, status } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO note_heads (name, default_value, status) VALUES ($1, $2, $3) RETURNING *',
      [name, default_value, status || 'Active']
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Note head already exists' });
    res.status(500).json({ error: 'Failed to create note head' });
  }
};

exports.updateNoteHead = async (req, res) => {
  const { name, default_value, status } = req.body;
  try {
    const result = await pool.query(
      'UPDATE note_heads SET name=$1, default_value=$2, status=$3 WHERE id=$4 RETURNING *',
      [name, default_value, status || 'Active', req.params.id]
    );
    if (result.rows.length === 0) return res.status(404).json({ error: 'Note head not found' });
    res.json(result.rows[0]);
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'Note head already exists' });
    res.status(500).json({ error: 'Failed to update note head' });
  }
};

exports.deleteNoteHead = async (req, res) => {
  try {
    await pool.query('DELETE FROM note_heads WHERE id = $1', [req.params.id]);
    res.json({ message: 'Note head deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete note head' });
  }
};
