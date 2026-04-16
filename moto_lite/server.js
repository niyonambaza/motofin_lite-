// ================= IMPORTS =================
const express = require("express");
const mysql = require("mysql2/promise");
const cors = require("cors");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");

const app = express();
const PORT = 5000;
const JWT_SECRET = "motofin_secret_key_2024";

// ================= MIDDLEWARE =================
app.use(cors({ origin: "http://localhost:3000", credentials: true }));
app.use(express.json());

// ================= DB =================
const db = mysql.createPool({
  host: "localhost",
  user: "root",
  password: "",
  database: "motofin_lite",
  waitForConnections: true,
  connectionLimit: 10
});

// ================= TEST DB =================
(async () => {
  try {
    const conn = await db.getConnection();
    console.log("DB connected");
    conn.release();
  } catch (err) {
    console.error(err.message);
  }
})();

// ================= AUTH MIDDLEWARE =================
const verifyToken = (req, res, next) => {
  const header = req.headers.authorization;
  if (!header) return res.status(403).json({ error: "No token" });

  try {
    const token = header.split(" ")[1];
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch {
    return res.status(401).json({ error: "Invalid token" });
  }
};

// =====================================================
// ================= AUTH ENDPOINTS ====================
// =====================================================

app.post("/auth/register", async (req, res) => {
  try {
    const {
      full_name,
      email,
      phone_number,
      national_id,
      password
    } = req.body;

    // =========================
    // 1. VALIDATION (VERY IMPORTANT)
    // =========================
    if (!full_name || !email || !password) {
      return res.status(400).json({
        error: "Full name, email and password are required"
      });
    }

    // clean values
    const cleanEmail = email.trim().toLowerCase();

    // national_id optional check (based on your DB = NOT NULL)
    if (!national_id || national_id.trim() === "") {
      return res.status(400).json({
        error: "National ID is required"
      });
    }

    // =========================
    // 2. CHECK DUPLICATES (SAFE)
    // =========================
    const [existingEmail] = await db.execute(
      "SELECT user_id FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (existingEmail.length > 0) {
      return res.status(400).json({
        error: "Email already exists"
      });
    }

    const [existingNID] = await db.execute(
      "SELECT user_id FROM users WHERE national_id = ?",
      [national_id]
    );

    if (existingNID.length > 0) {
      return res.status(400).json({
        error: "National ID already exists"
      });
    }

    // =========================
    // 3. HASH PASSWORD
    // =========================
    const hash = await bcrypt.hash(password, 10);

    // =========================
    // 4. INSERT USER (SAFE)
    // =========================
    const [result] = await db.execute(
      `INSERT INTO users 
      (full_name, email, phone_number, national_id, password_hash, role, is_verified, is_active, registration_date)
      VALUES (?, ?, ?, ?, ?, 'rider', 0, 1, NOW())`,
      [
        full_name,
        cleanEmail,
        phone_number || null,
        national_id,
        hash
      ]
    );

    // =========================
    // 5. GENERATE TOKEN
    // =========================
    const token = jwt.sign(
      { user_id: result.insertId, email: cleanEmail },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    // =========================
    // 6. RESPONSE
    // =========================
    return res.status(201).json({
      message: "Registration successful",
      token,
      user_id: result.insertId
    });

  } catch (err) {
    console.error("REGISTER ERROR:", err);

    return res.status(500).json({
      error: "Internal server error",
      details: err.message
    });
  }
});
// LOGIN
app.post("/auth/login", async (req, res) => {
  try {
    const { email, password } = req.body;

    // =========================
    // 1. VALIDATION
    // =========================
    if (!email || !password) {
      return res.status(400).json({
        error: "Email and password are required"
      });
    }

    const cleanEmail = email.trim().toLowerCase();

    // =========================
    // 2. FIND USER
    // =========================
    const [rows] = await db.execute(
      "SELECT * FROM users WHERE email = ?",
      [cleanEmail]
    );

    if (rows.length === 0) {
      return res.status(400).json({
        error: "Invalid email or password"
      });
    }

    const user = rows[0];

    // =========================
    // 3. CHECK PASSWORD
    // =========================
    const isMatch = await bcrypt.compare(password, user.password_hash);

    if (!isMatch) {
      return res.status(400).json({
        error: "Invalid email or password"
      });
    }

    // =========================
    // 4. CHECK IF ACTIVE (optional but good)
    // =========================
    if (user.is_active === 0) {
      return res.status(403).json({
        error: "Account is deactivated"
      });
    }

    // =========================
    // 5. GENERATE JWT TOKEN
    // =========================
    const token = jwt.sign(
      {
        user_id: user.user_id,
        email: user.email,
        role: user.role
      },
      JWT_SECRET,
      { expiresIn: "24h" }
    );

    // =========================
    // 6. RESPONSE
    // =========================
    return res.status(200).json({
      message: "Login successful",
      token,
      user: {
        user_id: user.user_id,
        full_name: user.full_name,
        email: user.email,
        role: user.role
      }
    });

  } catch (err) {
    console.error("LOGIN ERROR:", err);

    return res.status(500).json({
      error: "Internal server error",
      details: err.message
    });
  }
});
// =====================================================
// ================= USERS ENDPOINTS ===================
// =====================================================

app.get("/users", verifyToken, async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM users");
  res.json(rows);
});

app.get("/users/:id", verifyToken, async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM users WHERE user_id=?", [req.params.id]);
  res.json(rows[0] || {});
});

app.put("/users/:id", verifyToken, async (req, res) => {
  const { full_name, email } = req.body;

  await db.execute(
    "UPDATE users SET full_name=?, email=? WHERE user_id=?",
    [full_name, email, req.params.id]
  );

  res.json({ message: "Updated" });
});

app.delete("/users/:id", verifyToken, async (req, res) => {
  await db.execute("DELETE FROM users WHERE user_id=?", [req.params.id]);
  res.json({ message: "Deleted" });
});

// =====================================================
// ================= MODELS ENDPOINTS ==================
// =====================================================

app.post("/models", verifyToken, async (req, res) => {
  const { brand, model_name, base_price } = req.body;

  const [result] = await db.execute(
    "INSERT INTO motorcycle_models (brand,model_name,base_price) VALUES (?,?,?)",
    [brand, model_name, base_price]
  );

  res.json({ id: result.insertId });
});

app.get("/models", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM motorcycle_models");
  res.json(rows);
});

app.get("/models/:id", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM motorcycle_models WHERE model_id=?", [req.params.id]);
  res.json(rows[0]);
});

app.put("/models/:id", verifyToken, async (req, res) => {
  const { brand, model_name, base_price } = req.body;

  await db.execute(
    "UPDATE motorcycle_models SET brand=?, model_name=?, base_price=? WHERE model_id=?",
    [brand, model_name, base_price, req.params.id]
  );

  res.json({ message: "Updated" });
});

app.delete("/models/:id", verifyToken, async (req, res) => {
  await db.execute("DELETE FROM motorcycle_models WHERE model_id=?", [req.params.id]);
  res.json({ message: "Deleted" });
});

// =====================================================
// ================= APPLICATIONS ======================
// =====================================================

app.post("/applications", async (req, res) => {
  try {
    const {
      user_id,
      motorcycle_model_id,
      loan_amount_requested,
      down_payment,
      interest_rate,
      repayment_frequency
    } = req.body;

    const [result] = await db.execute(
      `INSERT INTO loan_applications
      (user_id,motorcycle_model_id,loan_amount_requested,down_payment,interest_rate,repayment_frequency,status,application_date)
      VALUES (?,?,?,?,?,?,'pending',NOW())`,
      [
        user_id,
        motorcycle_model_id,
        loan_amount_requested,
        down_payment,
        interest_rate || 0,
        repayment_frequency || "monthly"
      ]
    );

    res.json({ id: result.insertId });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/applications", async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM loan_applications");
  res.json(rows);
});

app.get("/applications/:id", async (req, res) => {
  const [rows] = await db.execute(
    "SELECT * FROM loan_applications WHERE application_id=?",
    [req.params.id]
  );

  res.json(rows[0]);
});

app.put("/applications/:id", async (req, res) => {
  const { status } = req.body;

  await db.execute(
    "UPDATE loan_applications SET status=? WHERE application_id=?",
    [status, req.params.id]
  );

  res.json({ message: "Updated" });
});

app.delete("/applications/:id", async (req, res) => {
  await db.execute(
    "DELETE FROM loan_applications WHERE application_id=?",
    [req.params.id]
  );

  res.json({ message: "Deleted" });
});

// =====================================================
// ================= LOANS =============================
// =====================================================


//update method

app.put("/loans/:id", verifyToken, async (req, res) => {
  try {
    const loanId = req.params.id;

    const {
      application_id,
      user_id,
      principal_amount,
      installment_amount,
      repayment_frequency,
      start_date,
      expected_end_date,
      status
    } = req.body;

    // ✅ Validation
    if (!application_id || !user_id || !principal_amount) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ Convert to numbers
    const principal = Number(principal_amount);
    const interest = principal * 0.2;
    const total = principal + interest;

    if (isNaN(principal)) {
      return res.status(400).json({ error: "Invalid principal amount" });
    }

    // ✅ Check if loan exists
    const [loan] = await db.execute(
      "SELECT loan_id FROM active_loans WHERE loan_id = ?",
      [loanId]
    );

    if (loan.length === 0) {
      return res.status(404).json({ error: "Loan not found" });
    }

    // ✅ Update query
    await db.execute(
      `UPDATE active_loans SET
        application_id = ?,
        user_id = ?,
        principal_amount = ?,
        interest_amount = ?,
        total_amount = ?,
        installment_amount = ?,
        repayment_frequency = ?,
        start_date = ?,
        expected_end_date = ?,
        status = ?
      WHERE loan_id = ?`,
      [
        application_id,
        user_id,
        principal,
        interest,
        total,
        installment_amount,
        repayment_frequency,
        start_date,
        expected_end_date,
        status || "active",
        loanId
      ]
    );

    res.json({ message: "Loan updated successfully" });

  } catch (err) {
    console.error("🔥 UPDATE ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

//delete method

app.delete("/loans/:id", verifyToken, async (req, res) => {
  try {
    const loanId = req.params.id;

    // ✅ Check if loan exists
    const [loan] = await db.execute(
      "SELECT loan_id FROM active_loans WHERE loan_id = ?",
      [loanId]
    );

    if (loan.length === 0) {
      return res.status(404).json({ error: "Loan not found" });
    }

    // ✅ Delete loan
    await db.execute(
      "DELETE FROM active_loans WHERE loan_id = ?",
      [loanId]
    );

    res.json({ message: "Loan deleted successfully" });

  } catch (err) {
    console.error("🔥 DELETE ERROR:", err);

    res.status(500).json({ 
      error: err.message 
    });
  }
});

//post method
app.post("/loans", verifyToken, async (req, res) => {
  const {
    application_id,
    user_id,
    principal_amount,
    installment_amount,
    repayment_frequency,
    start_date,
    expected_end_date
  } = req.body;

  const interest = principal_amount * 0.2;
  const total = principal_amount + interest;

  const [result] = await db.execute(
    `INSERT INTO active_loans
    (application_id,user_id,principal_amount,interest_amount,total_amount,
     amount_paid,remaining_balance,installment_amount,repayment_frequency,
     start_date,expected_end_date,status,created_at)
     VALUES (?,?,?,?,?,?,?,?,?,?,?,'active',NOW())`,
    [
      application_id,
      user_id,
      principal_amount,
      interest,
      total,
      0,
      total,
      installment_amount,
      repayment_frequency,
      start_date,
      expected_end_date
    ]
  );

  res.json({ id: result.insertId });
});

app.get("/loans", verifyToken, async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM active_loans");
  res.json(rows);
});

// =====================================================
// ================= PAYMENTS ==========================
// =====================================================

app.post("/payments", verifyToken, async (req, res) => {
  const { loan_id, user_id, amount, payment_method } = req.body;

  const [result] = await db.execute(
    "INSERT INTO payments (loan_id,user_id,amount,payment_method) VALUES (?,?,?,?)",
    [loan_id, user_id, amount, payment_method]
  );

  res.json({ id: result.insertId });
});

app.get("/payments", verifyToken, async (req, res) => {
  const [rows] = await db.execute("SELECT * FROM payments");
  res.json(rows);
});

//put method on payments page

app.put("/payments/:id", verifyToken, async (req, res) => {
  try {
    const paymentId = req.params.id;

    const { loan_id, user_id, amount, payment_method } = req.body;

    // ✅ Validation
    if (!loan_id || !user_id || !amount) {
      return res.status(400).json({ 
        error: "loan_id, user_id and amount are required" 
      });
    }

    // ✅ Check if payment exists
    const [payment] = await db.execute(
      "SELECT id FROM payments WHERE id = ?",
      [paymentId]
    );

    if (payment.length === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // ✅ Update
    await db.execute(
      `UPDATE payments SET
        loan_id = ?,
        user_id = ?,
        amount = ?,
        payment_method = ?
      WHERE id = ?`,
      [loan_id, user_id, amount, payment_method, paymentId]
    );

    res.json({ message: "Payment updated successfully" });

  } catch (err) {
    console.error("🔥 UPDATE PAYMENT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});

// delete method on payment page

app.delete("/payments/:id", verifyToken, async (req, res) => {
  try {
    const paymentId = Number(req.params.id);

    if (isNaN(paymentId)) {
      return res.status(400).json({ error: "Invalid payment ID" });
    }

    // ✅ check existence
    const [payment] = await db.execute(
      "SELECT * FROM payments WHERE payment_id = ?",
      [paymentId]
    );

    if (payment.length === 0) {
      return res.status(404).json({ error: "Payment not found" });
    }

    // ✅ delete using correct column
    await db.execute(
      "DELETE FROM payments WHERE payment_id = ?",
      [paymentId]
    );

    res.json({ message: "Payment deleted successfully" });

  } catch (err) {
    console.error("🔥 DELETE PAYMENT ERROR:", err);
    res.status(500).json({ error: err.message });
  }
});


// ================= INVESTOR FUNDING =================
app.post("/investors", async (req, res) => {
  try {
    const { investor_id, loan_id, amount_invested, expected_return } = req.body;

    if (!investor_id || !loan_id || !amount_invested) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    // ✅ CHECK if user exists
    const [user] = await db.execute(
      "SELECT user_id FROM users WHERE user_id = ?",
      [investor_id]
    );

    if (user.length === 0) {
      return res.status(400).json({ error: "Investor does not exist" });
    }

    //  CHECK if loan exists (also important)
    const [loan] = await db.execute(
      "SELECT loan_id FROM loans WHERE loan_id = ?",
      [loan_id]
    );

    if (loan.length === 0) {
      return res.status(400).json({ error: "Loan does not exist" });
    }

    //  Insert now safely
    const [result] = await db.execute(
      `INSERT INTO investor_funding 
       (investor_id, loan_id, amount_invested, expected_return) 
       VALUES (?, ?, ?, ?)`,
      [investor_id, loan_id, amount_invested, expected_return || 0]
    );

    res.json({ id: result.insertId });

  } catch (err) {
    console.error(err);
    res.status(500).json({ error: err.message });
  }
});
// GET ALL INVESTORS
app.get("/investors", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM investor_funding");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});




// DELETE INVESTOR FUNDING
app.delete("/investors/:id", async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM investor_funding WHERE funding_id=?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Investor funding not found" });
    }

    res.json({ message: "Deleted" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});



// ================= ALERTS =================

app.post("/alerts", async (req, res) => {
  try {
    const { user_id, loan_id, alert_type, severity, message } = req.body;

    if (!user_id || !alert_type || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [result] = await db.execute(
      `INSERT INTO alerts
      (user_id, loan_id, alert_type, severity, message)
      VALUES (?, ?, ?, ?, ?)`,
      [user_id, loan_id, alert_type, severity || "medium", message]
    );

    res.json({ id: result.insertId });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL ALERTS
app.get("/alerts", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM alerts");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ONE ALERT
app.get("/alerts/:id", async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM alerts WHERE alert_id=?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "Alert not found" });
    }

    res.json(rows[0]);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE ALERT
app.delete("/alerts/:id", async (req, res) => {
  try {
    const [result] = await db.execute(
      "DELETE FROM alerts WHERE alert_id=?",
      [req.params.id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ error: "Alert not found" });
    }

    res.json({ message: "Deleted" });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});


// ================= SMS LOGS =================

app.post("/sms", async (req, res) => {
  try {
    const { user_id, phone_number, message, type } = req.body;

    if (!user_id || !phone_number || !message) {
      return res.status(400).json({ error: "Missing required fields" });
    }

    const [result] = await db.execute(
      `INSERT INTO sms_logs
      (user_id, phone_number, message, type)
      VALUES (?, ?, ?, ?)`,
      [user_id, phone_number, message, type || "general"]
    );

    res.json({ id: result.insertId });

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ALL SMS
app.get("/sms", async (req, res) => {
  try {
    const [rows] = await db.execute("SELECT * FROM sms_logs");
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// GET ONE SMS
app.get("/sms/:id", async (req, res) => {
  try {
    const [rows] = await db.execute(
      "SELECT * FROM sms_logs WHERE sms_id=?",
      [req.params.id]
    );

    if (rows.length === 0) {
      return res.status(404).json({ error: "SMS not found" });
    }

    res.json(rows[0]);

  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// =====================================================
// ================= START SERVER ======================
// =====================================================

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});