const express = require('express');
const mysql = require('mysql2/promise');
const bodyParser = require('body-parser');
const cors = require('cors');


const app = express();
app.use(cors());
app.use(bodyParser.json());


const DB_HOST = process.env.DB_HOST || 'localhost';
const DB_USER = process.env.DB_USER || 'root';
const DB_PASSWORD = process.env.DB_PASSWORD || '';
const DB_NAME = process.env.DB_NAME || 'phone_app';
const PORT = process.env.PORT || 3000;


let pool;
(async function initDbPool() {
    pool = await mysql.createPool({
        host: DB_HOST,
        user: DB_USER,
        password: DB_PASSWORD,
        database: DB_NAME,
        waitForConnections: true,
        connectionLimit: 10,
        queueLimit: 0
    });
})();

function validatePhoneNumberFormat(number) {
if (typeof number !== 'string') return { ok: false, message: 'number must be a string of 6 digits' };
if (!/^\d{6}$/.test(number)) return { ok: false, message: 'number must be exactly 6 digits' };
return { ok: true };
}

function evaluateRules(number) {
    const digits = number.split('').map(d => parseInt(d, 10));
    const hasNonZeroDigit = digits.some(d => d !== 0);
    const sumFirst = digits[0] + digits[1] + digits[2];
    const sumLast = digits[3] + digits[4] + digits[5];
    const sumOdd = digits[0] + digits[2] + digits[4];
    const sumEven = digits[1] + digits[3] + digits[5];
    return {
        hasNonZeroDigit,
        sumFirstEqualsLast: sumFirst === sumLast,
        sumOddEqualsEven: sumOdd === sumEven
    };
}

function isValidAccordingToRules(evals) {
    return evals.hasNonZeroDigit && evals.sumFirstEqualsLast && evals.sumOddEqualsEven;
}

app.post('/api/phone/validate', (req, res) => {
    const { number } = req.body || {};
    const fmt = validatePhoneNumberFormat(number);
    if (!fmt.ok) return res.status(400).json({ error: fmt.message });

    const rules = evaluateRules(number);
    const valid = isValidAccordingToRules(rules);
    return res.json({ number, rules, isValid: valid });
});

app.post('/api/registration', async (req, res) => {
    try {
        const { name, email, phone } = req.body || {};
        if (!name || !email || phone === undefined) {
            return res.status(400).json({ status: 'denied', message: 'Eksik alan(lar). name, email ve phone gerekli.' });
        }

        const fmt = validatePhoneNumberFormat(String(phone));
        if (!fmt.ok) return res.status(400).json({ status: 'denied', message: fmt.message });

        const rules = evaluateRules(String(phone));
        const valid = isValidAccordingToRules(rules);

        if (!valid) {
            return res.status(422).json({ status: 'denied', message: 'Geçersiz telefon numarası. Lütfen yeni bir numara deneyin.', isValid: false });
        }

        const conn = await pool.getConnection();
        try {
            const [result] = await conn.query(
                'INSERT INTO registrations (name, email, phone) VALUES (?, ?, ?)',
                [name, email, String(phone)]
            );
                const inserted = {
                id: result.insertId,
                name,
                email,
                phone: String(phone),
                createdAt: new Date().toISOString()
            };
            return res.status(201).json({ status: 'accepted', message: 'Telefon numarası geçerli, kayıt başarıyla oluşturuldu.', data: inserted });
        } catch (err) {
            if (err && err.code === 'ER_DUP_ENTRY') {
            return res.status(409).json({ status: 'denied', message: 'Bu telefon numarası zaten kayıtlı.' });
            }
            console.error('DB insert error', err);
            return res.status(500).json({ status: 'denied', message: 'Sunucu hatası.' });
        } finally {
            conn.release();
        }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ status: 'denied', message: 'Sunucu hatası.' });
    }
});

let cachedCount = null;
let countComputedAt = null;

app.get('/api/phone/count', async (req, res) => {
    try {
        if (cachedCount !== null) {
            return res.json({ count: cachedCount, cachedAt: countComputedAt });
        }

        let count = 0;
        for (let n = 0; n <= 999999; n++) {
            const s = n.toString().padStart(6, '0');
            const digits = s.split('').map(d => parseInt(d, 10));
            const hasNonZeroDigit = digits.some(d => d !== 0);
            if (!hasNonZeroDigit) continue; // rule 1
            const sumFirst = digits[0] + digits[1] + digits[2];
            const sumLast = digits[3] + digits[4] + digits[5];
            if (sumFirst !== sumLast) continue;
            const sumOdd = digits[0] + digits[2] + digits[4];
            const sumEven = digits[1] + digits[3] + digits[5];
            if (sumOdd !== sumEven) continue;
            count++;
        }

        cachedCount = count;
        countComputedAt = new Date().toISOString();
        return res.json({ count, computedAt: countComputedAt });
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Sunucu hatası' });
    }
});

app.get('/api/registrations/recent', async (req, res) => {
try {
    const conn = await pool.getConnection();
    try {
        const [rows] = await conn.query('SELECT id, name, email, phone, created_at FROM registrations ORDER BY created_at DESC LIMIT 20');
        return res.json({ data: rows });
    } finally {
        conn.release();
    }
    } catch (err) {
        console.error(err);
        return res.status(500).json({ error: 'Sunucu hatası' });
    }
});


app.listen(PORT, () => {
    console.log(`Phone validator API running on port ${PORT}`);
});