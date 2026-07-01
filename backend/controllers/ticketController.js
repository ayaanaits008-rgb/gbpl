const pool = require('../db');
const path = require('path');
const fs = require('fs').promises;

// --- GET ALL TICKETS ---
exports.getTickets = async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT 
        t.id, t.ticket_number, t.subject, t.description,
        tc.name as category, tt.name as type, tp.name as priority,
        ts.name as status, t.created_at, t.resolved_at,
        u.username as assigned_to_user,
        s.username as subscriber_name
      FROM tickets t
      LEFT JOIN ticket_categories tc ON t.category_id = tc.id
      LEFT JOIN ticket_types tt ON t.type_id = tt.id
      LEFT JOIN ticket_priorities tp ON t.priority_id = tp.id
      LEFT JOIN ticket_statuses ts ON t.status_id = ts.id
      LEFT JOIN users u ON t.assigned_to = u.id
      LEFT JOIN users s ON t.subscriber_id = s.id
      ORDER BY t.created_at DESC
    `);
    res.json(result.rows);
  } catch (err) {
    console.error('Error fetching tickets:', err);
    res.status(500).json({ error: 'Failed to fetch tickets' });
  }
};

// --- GET TICKET BY ID ---
exports.getTicketById = async (req, res) => {
  try {
    const { id } = req.params;
    const ticketResult = await pool.query(`
      SELECT 
        t.id, t.ticket_number, t.subject, t.description,
        t.category_id, t.type_id, t.priority_id, t.status_id,
        t.subscriber_id, t.assigned_to, t.resolution_notes,
        t.created_at, t.resolved_at,
        tc.name as category, tt.name as type, tp.name as priority,
        ts.name as status, u.username as assigned_to_user
      FROM tickets t
      LEFT JOIN ticket_categories tc ON t.category_id = tc.id
      LEFT JOIN ticket_types tt ON t.type_id = tt.id
      LEFT JOIN ticket_priorities tp ON t.priority_id = tp.id
      LEFT JOIN ticket_statuses ts ON t.status_id = ts.id
      LEFT JOIN users u ON t.assigned_to = u.id
      WHERE t.id = $1
    `, [id]);

    if (ticketResult.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    const attachmentResult = await pool.query(
      'SELECT id, file_name, file_path, uploaded_at FROM ticket_attachments WHERE ticket_id = $1',
      [id]
    );

    const ticket = ticketResult.rows[0];
    ticket.attachments = attachmentResult.rows;
    res.json(ticket);
  } catch (err) {
    console.error('Error fetching ticket:', err);
    res.status(500).json({ error: 'Failed to fetch ticket' });
  }
};

// --- CREATE TICKET ---
exports.createTicket = async (req, res) => {
  try {
    const { subscriber_id, category_id, type_id, priority_id, subject, description, assigned_to } = req.body;

    if (!subject || !category_id || !type_id || !priority_id) {
      return res.status(400).json({ error: 'Required fields missing' });
    }

    // Generate ticket number
    const ticketNumResult = await pool.query("SELECT COUNT(*) as count FROM tickets");
    const ticketNumber = `T#${String(ticketNumResult.rows[0].count + 1).padStart(4, '0')}`;

    // Get default "To Do" status
    const statusResult = await pool.query("SELECT id FROM ticket_statuses WHERE name = 'To Do'");
    const status_id = statusResult.rows[0]?.id || 1;

    const result = await pool.query(
      `INSERT INTO tickets 
        (ticket_number, subscriber_id, category_id, type_id, priority_id, status_id, subject, description, assigned_to, created_by, organization_id)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11)
       RETURNING *`,
      [ticketNumber, subscriber_id || null, category_id, type_id, priority_id, status_id, subject, description, assigned_to || null, req.user.id, req.user.organization_id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error creating ticket:', err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid Subscriber ID or Assigned User ID (User does not exist)' });
    }
    res.status(500).json({ error: 'Failed to create ticket' });
  }
};

// --- UPDATE TICKET ---
exports.updateTicket = async (req, res) => {
  try {
    const { id } = req.params;
    const { category_id, type_id, priority_id, status_id, subject, description, assigned_to, subscriber_id, resolution_notes } = req.body;

    const updateFields = [];
    const updateValues = [];
    let paramCount = 1;

    if (subscriber_id !== undefined) {
      updateFields.push(`subscriber_id = $${paramCount++}`);
      updateValues.push(subscriber_id === '' ? null : subscriber_id);
    }

    if (category_id !== undefined) {
      updateFields.push(`category_id = $${paramCount++}`);
      updateValues.push(category_id);
    }
    if (type_id !== undefined) {
      updateFields.push(`type_id = $${paramCount++}`);
      updateValues.push(type_id);
    }
    if (priority_id !== undefined) {
      updateFields.push(`priority_id = $${paramCount++}`);
      updateValues.push(priority_id);
    }
    if (status_id !== undefined) {
      updateFields.push(`status_id = $${paramCount++}`);
      updateValues.push(status_id);
    }
    if (subject !== undefined) {
      updateFields.push(`subject = $${paramCount++}`);
      updateValues.push(subject);
    }
    if (description !== undefined) {
      updateFields.push(`description = $${paramCount++}`);
      updateValues.push(description);
    }
    if (assigned_to !== undefined) {
      updateFields.push(`assigned_to = $${paramCount++}`);
      updateValues.push(assigned_to === '' ? null : assigned_to);
    }
    if (resolution_notes !== undefined) {
      updateFields.push(`resolution_notes = $${paramCount++}`);
      updateValues.push(resolution_notes);
    }

    updateFields.push(`updated_at = NOW()`);

    updateValues.push(id);

    const query = `UPDATE tickets SET ${updateFields.join(', ')} WHERE id = $${paramCount} RETURNING *`;
    const result = await pool.query(query, updateValues);

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    res.json(result.rows[0]);
  } catch (err) {
    console.error('Error updating ticket:', err);
    if (err.code === '23503') {
      return res.status(400).json({ error: 'Invalid Subscriber ID or Assigned User ID (User does not exist)' });
    }
    res.status(500).json({ error: 'Failed to update ticket' });
  }
};

// --- DELETE TICKET ---
exports.deleteTicket = async (req, res) => {
  try {
    const { id } = req.params;

    // Delete attachments
    await pool.query('DELETE FROM ticket_attachments WHERE ticket_id = $1', [id]);
    
    // Delete activities
    await pool.query('DELETE FROM ticket_activities WHERE ticket_id = $1', [id]);
    
    // Delete ticket
    const result = await pool.query('DELETE FROM tickets WHERE id = $1', [id]);

    res.json({ message: 'Ticket deleted successfully' });
  } catch (err) {
    console.error('Error deleting ticket:', err);
    res.status(500).json({ error: 'Failed to delete ticket' });
  }
};

// --- UPLOAD ATTACHMENT ---
exports.uploadAttachment = async (req, res) => {
  try {
    const { id } = req.params;
    
    if (!req.file) {
      return res.status(400).json({ error: 'No file provided' });
    }

    // Validate file type and size
    const allowedTypes = ['image/png', 'image/jpeg', 'application/pdf'];
    if (!allowedTypes.includes(req.file.mimetype)) {
      return res.status(400).json({ error: 'Invalid file type. Only PNG, JPG, PDF allowed' });
    }

    if (req.file.size > 5 * 1024 * 1024) { // 5 MB
      return res.status(400).json({ error: 'File size exceeds 5 MB limit' });
    }

    // Check ticket exists
    const ticketResult = await pool.query('SELECT id FROM tickets WHERE id = $1', [id]);
    if (ticketResult.rows.length === 0) {
      return res.status(404).json({ error: 'Ticket not found' });
    }

    // Save attachment record
    const filePath = path.join('tickets', req.file.filename);
    const result = await pool.query(
      `INSERT INTO ticket_attachments (ticket_id, file_name, file_path, file_size, file_type, uploaded_by)
       VALUES ($1, $2, $3, $4, $5, $6)
       RETURNING *`,
      [id, req.file.originalname, filePath, req.file.size, req.file.mimetype, req.user.id]
    );

    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error('Error uploading attachment:', err);
    res.status(500).json({ error: 'Failed to upload attachment' });
  }
};

// --- DELETE ATTACHMENT ---
exports.deleteAttachment = async (req, res) => {
  try {
    const { ticketId, attachmentId } = req.params;

    const result = await pool.query(
      'DELETE FROM ticket_attachments WHERE id = $1 AND ticket_id = $2 RETURNING file_path',
      [attachmentId, ticketId]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'Attachment not found' });
    }

    res.json({ message: 'Attachment deleted successfully' });
  } catch (err) {
    console.error('Error deleting attachment:', err);
    res.status(500).json({ error: 'Failed to delete attachment' });
  }
};

// --- GET TICKET CATEGORIES ---
exports.getCategories = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM ticket_categories ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch categories' });
  }
};

// --- GET TICKET TYPES ---
exports.getTypes = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM ticket_types ORDER BY name');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch types' });
  }
};

// --- GET TICKET PRIORITIES ---
exports.getPriorities = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM ticket_priorities ORDER BY level');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch priorities' });
  }
};

// --- GET TICKET STATUSES ---
exports.getStatuses = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM ticket_statuses ORDER BY id');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: 'Failed to fetch statuses' });
  }
};
