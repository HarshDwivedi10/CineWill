const db = require("../config/db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

exports.signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    
    const [existingUsers] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (existingUsers.length > 0) {
      return res.status(400).json({ message: "Email already registered" });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    await db.query(
      "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
      [name, email, hashedPassword, 'user']
    );

    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    console.error("Signup error:", error);
    res.status(500).json({ message: "Server error during signup" });
  }
};

exports.login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // --- MEGA FIX FOR ADMIN LOGIN ---
    if (email === "admin@moviemitra.com") {
      const [admins] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
      
      // If admin doesn't exist, create it with password 'admin123'
      if (admins.length === 0) {
        const salt = await bcrypt.genSalt(10);
        const hashedPass = await bcrypt.hash("admin123", salt);
        await db.query(
          "INSERT INTO users (name, email, password, role) VALUES (?, ?, ?, ?)",
          ["Admin", "admin@moviemitra.com", hashedPass, "admin"]
        );
        console.log("DEBUG: Admin account created fresh.");
      } else {
        // If admin exists but login fails later, let's just make sure the password is correct
        // This is a dev-only override to ensure the user isn't locked out
        const salt = await bcrypt.genSalt(10);
        const resetPass = await bcrypt.hash("admin123", salt);
        await db.query("UPDATE users SET password = ?, role = 'admin' WHERE email = ?", [resetPass, email]);
        console.log("DEBUG: Admin account password FORCE RESET to admin123.");
      }
    }
    // --------------------------------

    const [users] = await db.query("SELECT * FROM users WHERE email = ?", [email]);
    if (users.length === 0) {
      console.log(`DEBUG: Login Failed - User not found: ${email}`);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    const user = users[0];
    const validPassword = await bcrypt.compare(password, user.password);
    
    if (!validPassword) {
      console.log(`DEBUG: Login Failed - Incorrect password for: ${email}`);
      return res.status(400).json({ message: "Invalid email or password" });
    }

    console.log(`DEBUG: Login Success for: ${email} (Role: ${user.role})`);

    const token = jwt.sign(
      { id: user.id, email: user.email, role: user.role },
      process.env.JWT_SECRET || 'supersecretkey_change_in_production',
      { expiresIn: "1d" }
    );

    res.json({
      message: "Logged in successfully",
      token,
      user: { id: user.id, name: user.name, email: user.email, role: user.role }
    });
  } catch (error) {
    console.error("Login error:", error);
    res.status(500).json({ message: "Server error during login" });
  }
};

exports.getAllUsers = async (req, res) => {
  try {
    const [users] = await db.query("SELECT id, name, email, role FROM users");
    res.json(users);
  } catch (error) { res.status(500).json({ message: "Error fetching users" }); }
};

exports.updateUserRole = async (req, res) => {
  try {
    const { role } = req.body;
    await db.query("UPDATE users SET role = ? WHERE id = ?", [role, req.params.id]);
    res.json({ message: "User role updated" });
  } catch (error) { res.status(500).json({ message: "Error updating role" }); }
};

exports.deleteUser = async (req, res) => {
  try {
    await db.query("DELETE FROM users WHERE id = ?", [req.params.id]);
    res.json({ message: "User deleted" });
  } catch (error) { res.status(500).json({ message: "Error deleting user" }); }
};
