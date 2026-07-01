const pool = require('../db');

// --- GET REPORT TYPES ---
exports.getReportTypes = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM report_types ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch report types', err);
    res.status(500).json({ error: 'Failed to fetch report types' });
  }
};

// --- GET REPORT OPTIONS ---
exports.getReportOptions = async (req, res) => {
  try {
    const [orgs, policies, plans, compositions, shareTypes] = await Promise.all([
      pool.query('SELECT id, name FROM organizations ORDER BY name'),
      pool.query('SELECT id, name FROM report_policies ORDER BY name'),
      pool.query('SELECT id, name FROM plan_masters ORDER BY name'),
      pool.query('SELECT id, name FROM report_compositions ORDER BY name'),
      pool.query('SELECT id, name FROM report_share_types ORDER BY name')
    ]);

    res.json({
      organizations: orgs.rows,
      policies: policies.rows,
      plans: plans.rows,
      compositions: compositions.rows,
      shareTypes: shareTypes.rows
    });
  } catch (err) {
    console.error('Failed to fetch report options', err);
    res.status(500).json({ error: 'Failed to fetch report options' });
  }
};

// --- GET SAVED REPORT TEMPLATES ---
exports.getReportTemplates = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT rt.id, rt.name, rpt.name AS report_type, o.name AS organization_name,
        rp.name AS policy_name, pm.name AS plan_name, rc.name AS composition_name,
        rst.name AS share_type_name, rt.selected_columns, rt.date_range_type, rt.start_date, rt.end_date, rt.is_default, rt.created_at
      FROM report_templates rt
      LEFT JOIN report_types rpt ON rt.report_type_id = rpt.id
      LEFT JOIN organizations o ON rt.organization_id = o.id
      LEFT JOIN report_policies rp ON rt.policy_id = rp.id
      LEFT JOIN plan_masters pm ON rt.plan_id = pm.id
      LEFT JOIN report_compositions rc ON rt.composition_id = rc.id
      LEFT JOIN report_share_types rst ON rt.share_type_id = rst.id
      ORDER BY rt.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Failed to fetch report templates', err);
    res.status(500).json({ error: 'Failed to fetch report templates' });
  }
};

// --- CREATE REPORT TEMPLATE ---
exports.createReportTemplate = async (req, res) => {
  try {
    const {
      name,
      report_type_id,
      organization_id,
      policy_id,
      plan_id,
      composition_id,
      share_type_id,
      selected_columns,
      date_range_type,
      start_date,
      end_date,
      is_default
    } = req.body;

    if (is_default) {
      await pool.query('UPDATE report_templates SET is_default = false WHERE created_by = $1', [req.user.id]);
    }

    const result = await pool.query(
      `INSERT INTO report_templates (
        name, report_type_id, organization_id, policy_id, plan_id,
        composition_id, share_type_id, selected_columns, date_range_type, start_date, end_date, is_default, created_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12,$13) RETURNING *`,
      [
        name,
        report_type_id || null,
        organization_id || null,
        policy_id || null,
        plan_id || null,
        composition_id || null,
        share_type_id || null,
        JSON.stringify(selected_columns || {}),
        date_range_type || 'This Month',
        start_date || null,
        end_date || null,
        is_default || false,
        req.user.id
      ]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Failed to create report template', err);
    res.status(500).json({ error: 'Failed to create report template' });
  }
};

// --- UPDATE REPORT TEMPLATE ---
exports.updateReportTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    const {
      name,
      report_type_id,
      organization_id,
      policy_id,
      plan_id,
      composition_id,
      share_type_id,
      selected_columns,
      date_range_type,
      start_date,
      end_date,
      is_default
    } = req.body;

    if (is_default) {
      await pool.query('UPDATE report_templates SET is_default = false WHERE created_by = $1 AND id != $2', [req.user.id, id]);
    }

    const result = await pool.query(
      `UPDATE report_templates SET
         name = $1,
         report_type_id = $2,
         organization_id = $3,
         policy_id = $4,
         plan_id = $5,
         composition_id = $6,
         share_type_id = $7,
         selected_columns = $8,
         date_range_type = $9,
         start_date = $10,
         end_date = $11,
         is_default = $12
       WHERE id = $13 RETURNING *`,
      [
        name,
        report_type_id || null,
        organization_id || null,
        policy_id || null,
        plan_id || null,
        composition_id || null,
        share_type_id || null,
        JSON.stringify(selected_columns || {}),
        date_range_type || 'This Month',
        start_date || null,
        end_date || null,
        is_default || false,
        id
      ]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Report template not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Failed to update report template', err);
    res.status(500).json({ error: 'Failed to update report template' });
  }
};

// --- DELETE REPORT TEMPLATE ---
exports.deleteReportTemplate = async (req, res) => {
  try {
    const { id } = req.params;
    await pool.query('DELETE FROM report_templates WHERE id = $1', [id]);
    res.json({ message: 'Report template deleted successfully' });
  } catch (err) {
    console.error('Failed to delete report template', err);
    res.status(500).json({ error: 'Failed to delete report template' });
  }
};

// --- GENERATE REPORT ---
exports.generateReport = async (req, res) => {
  try {
    const {
      report_type,
      organization_id,
      policy_id,
      plan_id,
      composition_id,
      share_type_id,
      date_range_type,
      start_date,
      end_date
    } = req.body;

    if (report_type !== 'product_detail') {
      return res.status(400).json({ error: 'Unsupported report type' });
    }

    const filters = [];
    const values = [];

    let query = `
      SELECT
        p.id AS plan_id,
        p.name AS plan_name,
        p.plan_type,
        b.name AS bandwidth,
        pr.name AS provider,
        p.selling_price,
        rp.name AS policy,
        rc.name AS composition,
        rst.name AS share_type,
        o.name AS organization
      FROM plan_masters p
      LEFT JOIN bandwidth_masters b ON p.bandwidth_id = b.id
      LEFT JOIN provider_masters pr ON p.provider_id = pr.id
      LEFT JOIN report_plan_meta rpm ON rpm.plan_id = p.id
      LEFT JOIN report_policies rp ON rpm.policy_id = rp.id
      LEFT JOIN report_compositions rc ON rpm.composition_id = rc.id
      LEFT JOIN report_share_types rst ON rpm.share_type_id = rst.id
      LEFT JOIN organizations o ON rpm.organization_id = o.id
      WHERE 1=1
    `;

    if (organization_id) {
      values.push(organization_id);
      filters.push(`rpm.organization_id = $${values.length}`);
    }
    if (policy_id) {
      values.push(policy_id);
      filters.push(`rpm.policy_id = $${values.length}`);
    }
    if (plan_id) {
      values.push(plan_id);
      filters.push(`p.id = $${values.length}`);
    }
    if (composition_id) {
      values.push(composition_id);
      filters.push(`rpm.composition_id = $${values.length}`);
    }
    if (share_type_id) {
      values.push(share_type_id);
      filters.push(`rpm.share_type_id = $${values.length}`);
    }

    if (date_range_type && date_range_type !== 'Custom' && date_range_type !== 'All Time') {
      if (date_range_type === 'Today') {
        filters.push(`p.created_at >= CURRENT_DATE`);
      } else if (date_range_type === 'Yesterday') {
        filters.push(`p.created_at >= CURRENT_DATE - INTERVAL '1 day' AND p.created_at < CURRENT_DATE`);
      } else if (date_range_type === 'Last 7 Days') {
        filters.push(`p.created_at >= CURRENT_DATE - INTERVAL '7 days'`);
      } else if (date_range_type === 'Last 30 Days') {
        filters.push(`p.created_at >= CURRENT_DATE - INTERVAL '30 days'`);
      } else if (date_range_type === 'This Month') {
        filters.push(`date_trunc('month', p.created_at) = date_trunc('month', CURRENT_DATE)`);
      } else if (date_range_type === 'Last Month') {
        filters.push(`date_trunc('month', p.created_at) = date_trunc('month', CURRENT_DATE - INTERVAL '1 month')`);
      }
    } else if (date_range_type === 'Custom' && start_date && end_date) {
      values.push(start_date, end_date);
      filters.push(`p.created_at >= $${values.length - 1} AND p.created_at <= $${values.length}`);
    }

    if (filters.length) {
      query += ` AND ${filters.join(' AND ')}`;
    }

    query += ' ORDER BY p.id DESC LIMIT 200';

    const result = await pool.query(query, values);
    
    // Calculate summary metrics
    const rows = result.rows;
    let totalRevenue = 0;
    const uniquePolicies = new Set();
    const uniqueProducts = new Set();
    const uniqueOrgs = new Set();
    
    rows.forEach(r => {
      totalRevenue += Number(r.selling_price) || 0;
      if (r.policy) uniquePolicies.add(r.policy);
      if (r.plan_id) uniqueProducts.add(r.plan_id);
      if (r.organization) uniqueOrgs.add(r.organization);
    });

    const summary = {
      totalRevenue,
      commission: totalRevenue * 0.1, // mock 10% commission
      agr: totalRevenue * 0.9,
      policies: uniquePolicies.size,
      products: uniqueProducts.size,
      organizations: uniqueOrgs.size
    };

    // Log history (mocking report_type_id=1 for product_detail)
    await pool.query(
      `INSERT INTO report_history (report_type_id, generated_by, total_records) VALUES (1, $1, $2)`,
      [req.user.id, rows.length]
    ).catch(e => console.error("History log failed", e));

    res.json({ report: rows, summary, generated_at: new Date() });
  } catch (err) {
    console.error('Failed to generate report', err);
    res.status(500).json({ error: 'Failed to generate report' });
  }
};

// --- SCHEDULE REPORT ---
exports.createSchedule = async (req, res) => {
  try {
    const { name, template_id, schedule_type, timezone, start_date, end_date, email_delivery, emails } = req.body;
    const result = await pool.query(
      `INSERT INTO scheduled_reports (
        name, template_id, schedule_type, timezone, start_date, end_date, email_delivery, emails, created_by
      ) VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9) RETURNING *`,
      [name, template_id, schedule_type, timezone || 'UTC', start_date || null, end_date || null, email_delivery || false, emails || null, req.user.id]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Create schedule failed:', err);
    res.status(500).json({ error: 'Failed to create schedule' });
  }
};

exports.getSchedules = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT s.*, t.name as template_name 
      FROM scheduled_reports s
      LEFT JOIN report_templates t ON s.template_id = t.id
      ORDER BY s.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Get schedules failed:', err);
    res.status(500).json({ error: 'Failed to fetch schedules' });
  }
};

exports.deleteSchedule = async (req, res) => {
  try {
    await pool.query('DELETE FROM scheduled_reports WHERE id = $1', [req.params.id]);
    res.json({ message: 'Schedule deleted' });
  } catch (err) {
    res.status(500).json({ error: 'Failed to delete schedule' });
  }
};
