const pool = require('../db');
const bcrypt = require('bcrypt');

async function seedAdmin() {
  try {
    // Check if Admin role exists
    const roleResult = await pool.query("SELECT id FROM roles WHERE name = 'Admin'");
    if (roleResult.rows.length === 0) {
      console.error("Admin role not found. Have you run the schema?");
      return;
    }
    const adminRoleId = roleResult.rows[0].id;

    // Check if a global organization exists
    let orgResult = await pool.query("SELECT id FROM organizations WHERE name = 'Global HQ'");
    let orgId;
    
    if (orgResult.rows.length === 0) {
      const newOrg = await pool.query(
        "INSERT INTO organizations (name, role_id) VALUES ($1, $2) RETURNING id",
        ['Global HQ', adminRoleId]
      );
      orgId = newOrg.rows[0].id;
    } else {
      orgId = orgResult.rows[0].id;
    }

    // Check if admin user exists
    const userResult = await pool.query("SELECT id FROM users WHERE username = 'admin'");
    if (userResult.rows.length > 0) {
      console.log("Admin user already exists.");
      return;
    }

    // Create admin user
    const saltRounds = 10;
    const passwordHash = await bcrypt.hash('admin123', saltRounds);

    await pool.query(
      `INSERT INTO users (username, email, password_hash, role_id, organization_id)
       VALUES ($1, $2, $3, $4, $5)`,
      ['admin', 'admin@isp.com', passwordHash, adminRoleId, orgId]
    );

    console.log("Admin user created successfully! Username: admin, Password: admin123");
  } catch (err) {
    console.error("Error seeding admin:", err);
  } finally {
    await pool.end();
  }
}

seedAdmin();
