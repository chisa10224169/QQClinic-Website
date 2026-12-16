require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());

// sambungan ke database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// ---------- MIDDLEWARE ----------

// cek token JWT
function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Token tidak ada, silakan login' });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // isi: { id, role }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa' });
  }
}

// cek peran (RBAC), dipakai nanti: authorize('admin', 'super_admin')
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Peran Anda tidak punya akses' });
    }
    next();
  };
}

// catat aktivitas ke tabel activity_logs (tidak boleh membuat request gagal)
async function logActivity(userId, action, moduleName, status = 'Berhasil') {
  try {
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, module, status) VALUES ($1, $2, $3, $4)',
      [userId, action, moduleName, status]
    );
  } catch (error) {
    console.error('Gagal mencatat log:', error.message);
  }
}

// ---------- CEK SERVER ----------

app.get('/api/health', (req, res) => {
  res.json({ message: 'QQ CLINIC API berjalan' });
});

app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ message: 'Database terhubung', waktu: result.rows[0].now });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Gagal terhubung ke database' });
  }
});

// ---------- AUTENTIKASI ----------

// register pasien
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, nik } = req.body || {};
  if (!name || !email || !password || !nik) {
    return res.status(400).json({ message: 'Nama, email, password, dan NIK wajib diisi' });
  }

  let client;
  try {
    const hash = await bcrypt.hash(password, 10);
    client = await pool.connect();
    await client.query('BEGIN');

    const user = await client.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
      [name, email.toLowerCase(), hash]
    );
    await client.query(
      'INSERT INTO patients (user_id, nik) VALUES ($1, $2)',
      [user.rows[0].id, nik]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Registrasi berhasil' });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error(error.message);
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Email atau NIK sudah terdaftar' });
    }
    res.status(500).json({ message: 'Registrasi gagal' });
  } finally {
    if (client) client.release();
  }
});

// login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }
    if (!user.is_active) {
      return res.status(403).json({ message: 'Akun dinonaktifkan' });
    }

    await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    await logActivity(user.id, 'Login', 'Autentikasi');

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ message: 'Login berhasil', token, role: user.role });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Login gagal' });
  }
});

// profil user yang sedang login
app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, is_active FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Gagal mengambil profil' });
  }
});

// logout (JWT tidak disimpan di server, jadi cukup dicatat ke audit log)
app.post('/api/auth/logout', verifyToken, async (req, res) => {
  await logActivity(req.user.id, 'Logout', 'Autentikasi');
  res.json({ message: 'Logout berhasil' });
});

// ---------- DOKTER ----------

// daftar dokter (publik)
app.get('/api/doctors', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.id, u.name, d.specialty, d.room_name, d.phone
       FROM doctors d JOIN users u ON u.id = d.user_id
       WHERE u.is_active = true`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Gagal mengambil data dokter' });
  }
});

app.listen(5000, () => {
  console.log('Server jalan di http://localhost:5000');
});require('dotenv').config();
const express = require('express');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const app = express();

app.use(express.json());

// sambungan ke database
const pool = new Pool({
  connectionString: process.env.DATABASE_URL,
  ssl: { rejectUnauthorized: false },
});

// ---------- MIDDLEWARE ----------

// cek token JWT
function verifyToken(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) {
    return res.status(401).json({ message: 'Token tidak ada, silakan login' });
  }
  try {
    req.user = jwt.verify(token, process.env.JWT_SECRET); // isi: { id, role }
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Token tidak valid atau kedaluwarsa' });
  }
}

// cek peran (RBAC), dipakai nanti: authorize('admin', 'super_admin')
function authorize(...roles) {
  return (req, res, next) => {
    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Peran Anda tidak punya akses' });
    }
    next();
  };
}

// catat aktivitas ke tabel activity_logs (tidak boleh membuat request gagal)
async function logActivity(userId, action, moduleName, status = 'Berhasil') {
  try {
    await pool.query(
      'INSERT INTO activity_logs (user_id, action, module, status) VALUES ($1, $2, $3, $4)',
      [userId, action, moduleName, status]
    );
  } catch (error) {
    console.error('Gagal mencatat log:', error.message);
  }
}

// ---------- CEK SERVER ----------

app.get('/api/health', (req, res) => {
  res.json({ message: 'QQ CLINIC API berjalan' });
});

app.get('/api/db-test', async (req, res) => {
  try {
    const result = await pool.query('SELECT NOW()');
    res.json({ message: 'Database terhubung', waktu: result.rows[0].now });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Gagal terhubung ke database' });
  }
});

// ---------- AUTENTIKASI ----------

// register pasien
app.post('/api/auth/register', async (req, res) => {
  const { name, email, password, nik } = req.body || {};
  if (!name || !email || !password || !nik) {
    return res.status(400).json({ message: 'Nama, email, password, dan NIK wajib diisi' });
  }

  let client;
  try {
    const hash = await bcrypt.hash(password, 10);
    client = await pool.connect();
    await client.query('BEGIN');

    const user = await client.query(
      'INSERT INTO users (name, email, password) VALUES ($1, $2, $3) RETURNING id',
      [name, email.toLowerCase(), hash]
    );
    await client.query(
      'INSERT INTO patients (user_id, nik) VALUES ($1, $2)',
      [user.rows[0].id, nik]
    );

    await client.query('COMMIT');
    res.status(201).json({ message: 'Registrasi berhasil' });
  } catch (error) {
    if (client) await client.query('ROLLBACK');
    console.error(error.message);
    if (error.code === '23505') {
      return res.status(409).json({ message: 'Email atau NIK sudah terdaftar' });
    }
    res.status(500).json({ message: 'Registrasi gagal' });
  } finally {
    if (client) client.release();
  }
});

// login
app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body || {};
  if (!email || !password) {
    return res.status(400).json({ message: 'Email dan password wajib diisi' });
  }

  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email.toLowerCase()]);
    const user = result.rows[0];

    if (!user || !(await bcrypt.compare(password, user.password))) {
      return res.status(401).json({ message: 'Email atau password salah' });
    }
    if (!user.is_active) {
      return res.status(403).json({ message: 'Akun dinonaktifkan' });
    }

    await pool.query('UPDATE users SET last_login_at = NOW() WHERE id = $1', [user.id]);
    await logActivity(user.id, 'Login', 'Autentikasi');

    const token = jwt.sign({ id: user.id, role: user.role }, process.env.JWT_SECRET, { expiresIn: '8h' });
    res.json({ message: 'Login berhasil', token, role: user.role });
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Login gagal' });
  }
});

// profil user yang sedang login
app.get('/api/auth/me', verifyToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, email, role, is_active FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ message: 'User tidak ditemukan' });
    }
    res.json(result.rows[0]);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Gagal mengambil profil' });
  }
});

// logout (JWT tidak disimpan di server, jadi cukup dicatat ke audit log)
app.post('/api/auth/logout', verifyToken, async (req, res) => {
  await logActivity(req.user.id, 'Logout', 'Autentikasi');
  res.json({ message: 'Logout berhasil' });
});

// ---------- DOKTER ----------

// daftar dokter (publik)
app.get('/api/doctors', async (req, res) => {
  try {
    const result = await pool.query(
      `SELECT d.id, u.name, d.specialty, d.room_name, d.phone
       FROM doctors d JOIN users u ON u.id = d.user_id
       WHERE u.is_active = true`
    );
    res.json(result.rows);
  } catch (error) {
    console.error(error.message);
    res.status(500).json({ message: 'Gagal mengambil data dokter' });
  }
});

app.listen(5000, () => {
  console.log('Server jalan di http://localhost:5000');
});