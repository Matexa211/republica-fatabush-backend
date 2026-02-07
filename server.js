const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

const db = new sqlite3.Database("./votes.db");

db.run(`
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  name TEXT,
  choice TEXT
)
`);

app.post("/vote", (req, res) => {
  const { name, choice } = req.body;
  db.run(
    "INSERT INTO votes (name, choice) VALUES (?, ?)",
    [name, choice],
    () => res.json({ success: true })
  );
});

app.get("/votes", (req, res) => {
  db.all(
    "SELECT choice, COUNT(*) as count FROM votes GROUP BY choice",
    (err, rows) => res.json(rows)
  );
});

app.get("/admin/votes", (req, res) => {
  db.all("SELECT * FROM votes", (err, rows) => res.json(rows));
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Server running"));

