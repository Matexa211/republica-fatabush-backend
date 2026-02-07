const express = require("express");
const cors = require("cors");
const sqlite3 = require("sqlite3").verbose();

const app = express();
app.use(cors());
app.use(express.json());

const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || "fatabush67";

const db = new sqlite3.Database("./votes.db");

db.run(`
CREATE TABLE IF NOT EXISTS votes (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  voterName TEXT,
  presidenteId TEXT,
  vicePresidenteId TEXT,
  timestamp INTEGER
)
`);

app.post("/vote", (req, res) => {
  const { voterName, presidenteId, vicePresidenteId } = req.body;

  if (!voterName || !presidenteId || !vicePresidenteId) {
    return res.status(400).json({ error: "Invalid data" });
  }

  db.get(
    "SELECT 1 FROM votes WHERE LOWER(voterName) = LOWER(?)",
    [voterName],
    (err, row) => {
      if (row) {
        return res.status(409).json({ error: "Already voted" });
      }

      db.run(
        "INSERT INTO votes (voterName, presidenteId, vicePresidenteId, timestamp) VALUES (?, ?, ?, ?)",
        [voterName, presidenteId, vicePresidenteId, Date.now()],
        () => res.json({ success: true })
      );
    }
  );
});

app.get("/votes", (req, res) => {
  db.all(
    `
    SELECT presidenteId as candidateId, COUNT(*) as votes
    FROM votes
    GROUP BY presidenteId
    `,
    (err, presidente) => {
      db.all(
        `
        SELECT vicePresidenteId as candidateId, COUNT(*) as votes
        FROM votes
        GROUP BY vicePresidenteId
        `,
        (err2, vicePresidente) => {
          res.json({ presidente, vicePresidente });
        }
      );
    }
  );
});

app.get("/admin/votes", (req, res) => {
  const password = req.headers["x-admin-password"];

  if (password !== ADMIN_PASSWORD) {
    return res.status(403).json({ error: "Forbidden" });
  }

  db.all("SELECT * FROM votes", (err, rows) => {
    res.json(rows);
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log("Backend running"));

