const path = require("path");
const express = require("express");
const mysql = require("mysql2");
const bcrypt = require("bcrypt");
const bodyParser = require("body-parser");

const app = express();

// Middleware
app.use(express.static("views"));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(bodyParser.json());

// MySQL Connection
const db = mysql.createConnection({
  host: "localhost",
  user: "root",
  password: "ishita_123", // Put your MySQL password here
  database: "student_db"
});

db.connect((err) => {
  if (err) {
    console.log("Database connection failed:", err);
  } else {
    console.log("Connected to MySQL");
  }
});

// Email Validation Function
function isValidEmail(email) {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return regex.test(email);
}

// Home Route
app.get("/", (req, res) => {
  res.sendFile(path.join(__dirname, "views", "index.html"));
});

// Register Route
app.post("/register", async (req, res) => {
  const { fullName, rollNumber, email, password, address } = req.body;

  // Required field validation
  if (!fullName || !rollNumber || !email || !password || !address) {
    return res.send("All fields are required!");
  }

  // Email format validation
  if (!isValidEmail(email)) {
    return res.send("Invalid email format!");
  }

  try {
    const hashedPassword = await bcrypt.hash(password, 10);

    const sql =
      "INSERT INTO students (full_name, roll_number, email, password, address) VALUES (?, ?, ?, ?, ?)";

    db.query(
      sql,
      [fullName, rollNumber, email, hashedPassword, address],
      (err, result) => {
        if (err) {
          console.log(err);
          return res.send("Error saving data!");
        }

        res.send("Student Registered Successfully!");
      }
    );
  } catch (error) {
    console.log(error);
    res.send("Server Error!");
  }
});

// Start Server
app.listen(3000, () => {
  console.log("Server running on http://localhost:3000");
});
