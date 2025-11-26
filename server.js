const express = require('express');
const mysql = require('mysql2/promise');
const path = require('path');

const app = express();
app.use(express.json());
app.use(express.static('public'));

const dbConfig = {
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'survey',
    password: process.env.DB_PASSWORD || 'survey123',
    database: process.env.DB_NAME || 'survey_db'
};

let pool;

async function initDB() {
    pool = mysql.createPool(dbConfig);

    const createTable = `
        CREATE TABLE IF NOT EXISTS votes (
            id INT AUTO_INCREMENT PRIMARY KEY,
            choice ENUM('yes', 'no', 'maybe') NOT NULL,
            reason TEXT,
            created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
    `;

    let retries = 10;
    while (retries > 0) {
        try {
            await pool.execute(createTable);
            console.log('Database connected and table created');
            return;
        } catch (err) {
            retries--;
            console.log(`DB connection failed, retrying... (${retries} left)`);
            await new Promise(r => setTimeout(r, 3000));
        }
    }
    console.error('Failed to connect to database');
}

// 투표하기
app.post('/api/vote', async (req, res) => {
    try {
        const { choice, reason } = req.body;
        if (!['yes', 'no', 'maybe'].includes(choice)) {
            return res.status(400).json({ error: 'Invalid choice' });
        }
        await pool.execute(
            'INSERT INTO votes (choice, reason) VALUES (?, ?)',
            [choice, reason || null]
        );
        res.json({ success: true });
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 결과 조회
app.get('/api/results', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT
                COUNT(*) as total,
                SUM(CASE WHEN choice = 'yes' THEN 1 ELSE 0 END) as yes_count,
                SUM(CASE WHEN choice = 'no' THEN 1 ELSE 0 END) as no_count,
                SUM(CASE WHEN choice = 'maybe' THEN 1 ELSE 0 END) as maybe_count
            FROM votes
        `);
        res.json(rows[0]);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

// 최근 의견 조회
app.get('/api/opinions', async (req, res) => {
    try {
        const [rows] = await pool.execute(`
            SELECT choice, reason, created_at
            FROM votes
            WHERE reason IS NOT NULL AND reason != ''
            ORDER BY created_at DESC
            LIMIT 20
        `);
        res.json(rows);
    } catch (err) {
        res.status(500).json({ error: err.message });
    }
});

const PORT = process.env.PORT || 3000;

initDB().then(() => {
    app.listen(PORT, () => {
        console.log(`Server running on port ${PORT}`);
    });
});
