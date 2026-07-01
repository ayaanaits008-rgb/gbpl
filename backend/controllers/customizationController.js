const pool = require('../db');

// --- GET ALL LAYOUTS FOR USER ---
exports.getLayouts = async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT sl.*, 
              fc.filters as filter_config, 
              cc.columns as column_config
       FROM saved_layouts sl
       LEFT JOIN filter_configurations fc ON sl.filter_config_id = fc.id
       LEFT JOIN column_configurations cc ON sl.column_config_id = cc.id
       WHERE sl.user_id = $1
       ORDER BY sl.created_at DESC`,
      [req.user.id]
    );

    // Also get the default layout from user_preferences
    const prefResult = await pool.query(
      `SELECT default_layout_id FROM user_preferences WHERE user_id = $1`,
      [req.user.id]
    );
    const defaultLayoutId = prefResult.rows.length > 0 ? prefResult.rows[0].default_layout_id : null;

    res.json({
      layouts: result.rows,
      defaultLayoutId
    });
  } catch (err) {
    console.error('Failed to fetch layouts:', err);
    res.status(500).json({ error: 'Failed to fetch layouts' });
  }
};

// --- CREATE A NEW LAYOUT ---
exports.createLayout = async (req, res) => {
  try {
    const { name, filters, columns, is_default } = req.body;
    
    // 1. Create Filter Config
    const filterRes = await pool.query(
      `INSERT INTO filter_configurations (name, user_id, filters) VALUES ($1, $2, $3) RETURNING id`,
      [`${name}_filters`, req.user.id, JSON.stringify(filters || {})]
    );
    const filterId = filterRes.rows[0].id;

    // 2. Create Column Config
    const columnRes = await pool.query(
      `INSERT INTO column_configurations (name, user_id, columns) VALUES ($1, $2, $3) RETURNING id`,
      [`${name}_columns`, req.user.id, JSON.stringify(columns || {})]
    );
    const columnId = columnRes.rows[0].id;

    // 3. Create Layout
    const layoutRes = await pool.query(
      `INSERT INTO saved_layouts (name, user_id, filter_config_id, column_config_id, is_default)
       VALUES ($1, $2, $3, $4, $5) RETURNING *`,
      [name, req.user.id, filterId, columnId, is_default || false]
    );
    const newLayout = layoutRes.rows[0];

    // 4. Update user preference if is_default
    if (is_default) {
      await pool.query(
        `INSERT INTO user_preferences (user_id, default_layout_id) 
         VALUES ($1, $2)
         ON CONFLICT (user_id) 
         DO UPDATE SET default_layout_id = EXCLUDED.default_layout_id`,
        [req.user.id, newLayout.id]
      );
    }

    res.status(201).json(newLayout);
  } catch (err) {
    console.error('Failed to create layout:', err);
    res.status(500).json({ error: 'Failed to create layout' });
  }
};

// --- UPDATE LAYOUT ---
exports.updateLayout = async (req, res) => {
  try {
    const { id } = req.params;
    const { name, filters, columns } = req.body;

    const layoutRes = await pool.query(`SELECT filter_config_id, column_config_id FROM saved_layouts WHERE id = $1 AND user_id = $2`, [id, req.user.id]);
    
    if (layoutRes.rows.length === 0) return res.status(404).json({ error: 'Layout not found' });
    const { filter_config_id, column_config_id } = layoutRes.rows[0];

    // Update filter config
    if (filters) {
      await pool.query(`UPDATE filter_configurations SET filters = $1 WHERE id = $2`, [JSON.stringify(filters), filter_config_id]);
    }
    // Update column config
    if (columns) {
      await pool.query(`UPDATE column_configurations SET columns = $1 WHERE id = $2`, [JSON.stringify(columns), column_config_id]);
    }
    // Update layout name
    if (name) {
      await pool.query(`UPDATE saved_layouts SET name = $1 WHERE id = $2`, [name, id]);
    }

    res.json({ message: 'Layout updated successfully' });
  } catch (err) {
    console.error('Failed to update layout:', err);
    res.status(500).json({ error: 'Failed to update layout' });
  }
};

// --- SET DEFAULT LAYOUT ---
exports.setDefaultLayout = async (req, res) => {
  try {
    const { id } = req.params;
    
    // reset all default flags for this user
    await pool.query('UPDATE saved_layouts SET is_default = false WHERE user_id = $1', [req.user.id]);
    // set the target layout default flag
    await pool.query('UPDATE saved_layouts SET is_default = true WHERE id = $1 AND user_id = $2', [id, req.user.id]);

    await pool.query(
      `INSERT INTO user_preferences (user_id, default_layout_id) 
       VALUES ($1, $2)
       ON CONFLICT (user_id) 
       DO UPDATE SET default_layout_id = EXCLUDED.default_layout_id`,
      [req.user.id, id]
    );

    res.json({ message: 'Default layout updated' });
  } catch (err) {
    console.error('Failed to set default layout:', err);
    res.status(500).json({ error: 'Failed to set default layout' });
  }
};

// --- DELETE LAYOUT ---
exports.deleteLayout = async (req, res) => {
  try {
    const { id } = req.params;
    // user_preferences default_layout_id will be SET NULL due to foreign key constraints.
    await pool.query(`DELETE FROM saved_layouts WHERE id = $1 AND user_id = $2`, [id, req.user.id]);
    res.json({ message: 'Layout deleted successfully' });
  } catch (err) {
    console.error('Failed to delete layout:', err);
    res.status(500).json({ error: 'Failed to delete layout' });
  }
};

// --- LIVE PREVIEW ---
exports.previewReport = async (req, res) => {
  try {
    const { filters } = req.body;
    
    // We reuse the product detail generation logic here, dynamically building conditions
    let query = `
      SELECT 
        pm.id as plan_id,
        pm.name as plan_name,
        pm.type as plan_type,
        pm.bandwidth,
        prov.name as provider,
        pm.selling_price,
        rp.name as policy,
        rc.name as composition,
        rst.name as share_type,
        o.name as organization,
        pm.created_at
      FROM plan_masters pm
      LEFT JOIN provider_masters prov ON pm.provider_id = prov.id
      LEFT JOIN report_plan_meta rpm ON pm.id = rpm.plan_id
      LEFT JOIN organizations o ON rpm.organization_id = o.id
      LEFT JOIN report_policies rp ON rpm.policy_id = rp.id
      LEFT JOIN report_compositions rc ON rpm.composition_id = rc.id
      LEFT JOIN report_share_types rst ON rpm.share_type_id = rst.id
      WHERE 1=1
    `;
    const params = [];
    let paramCount = 1;

    // Apply Filter Configurations
    if (filters) {
      if (filters.organization_id && filters.organization_id !== 'all') {
        query += ` AND o.id = $${paramCount++}`;
        params.push(filters.organization_id);
      }
      if (filters.policy_id && filters.policy_id !== 'all') {
        query += ` AND rp.id = $${paramCount++}`;
        params.push(filters.policy_id);
      }
      if (filters.plan_id && filters.plan_id !== 'all') {
        query += ` AND pm.id = $${paramCount++}`;
        params.push(filters.plan_id);
      }
      if (filters.composition_id && filters.composition_id !== 'all') {
        query += ` AND rc.id = $${paramCount++}`;
        params.push(filters.composition_id);
      }
      if (filters.share_type_id && filters.share_type_id !== 'all') {
        query += ` AND rst.id = $${paramCount++}`;
        params.push(filters.share_type_id);
      }
      // Note: Financial filters (e.g. min_revenue, min_agr) can be applied here. For now we use the basic ones to match the DB schema available.
    }

    query += ` ORDER BY pm.id DESC LIMIT 50`; // Live preview limits to 50

    const result = await pool.query(query, params);
    
    res.json({
      previewData: result.rows,
      totalCount: result.rows.length
    });
  } catch (err) {
    console.error('Preview error:', err);
    res.status(500).json({ error: 'Failed to generate preview' });
  }
};
