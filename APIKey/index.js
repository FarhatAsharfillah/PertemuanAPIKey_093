const express = require('express')
const path = require('path')
const crypto = require('crypto')
const mysql = require('mysql2')
const app = express()
const port = 3000

// Middleware
app.use(express.json())
app.use(express.static(path.join(__dirname, 'public')))

// Koneksi ke database MySQL
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Asharf251003', // ubah sesuai password kamu
  database: 'apikey_db',
  port: 3309
})

// Tes koneksi
db.connect((err) => {
  if (err) {
    console.error('Gagal konek ke database:', err)
  } else {
    console.log('Terhubung ke database MySQL')
  }
})

// Halaman utama
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'))
})

// Endpoint untuk membuat dan menyimpan API key
app.post('/create', (req, res) => {
  const apiKey = crypto.randomBytes(16).toString('hex') // contoh: 32 karakter hex

  saveKey(apiKey, (err) => {
    if (err) {
      console.error('Gagal menyimpan API key:', err)
      return res.status(500).json({ error: 'Gagal menyimpan API key' })
    }
    res.json({ message: 'API key berhasil dibuat', apiKey })
  })
})

// Fungsi menyimpan API key ke database
function saveKey(key, callback) {
  const sql = 'INSERT INTO api_keys (key_value, created_at) VALUES (?, NOW())'
  db.query(sql, [key], (err) => {
    if (err) return callback(err)
    callback(null)
  })
}

// ✅ GET semua API key
app.get('/keys', (req, res) => {
  const sql = 'SELECT id, key_value, created_at FROM api_keys ORDER BY created_at DESC'
  db.query(sql, (err, results) => {
    if (err) {
      console.error('Gagal mengambil data:', err)
      return res.status(500).json({ error: 'Gagal mengambil data API key' })
    }
    res.json({ total: results.length, data: results })
  })
})

// ✅ GET satu API key spesifik
app.get('/keys/:key', (req, res) => {
  const key = req.params.key
  const sql = 'SELECT id, key_value, created_at FROM api_keys WHERE key_value = ?'
  db.query(sql, [key], (err, results) => {
    if (err) {
      console.error('Gagal mencari API key:', err)
      return res.status(500).json({ error: 'Terjadi kesalahan' })
    }

    if (results.length === 0) {
      return res.status(404).json({ message: 'API key tidak ditemukan' })
    }

    res.json({ message: 'API key ditemukan', data: results[0] })
  })
})

// Jalankan server
app.listen(port, () => {
  console.log(`Server berjalan di http://localhost:${port}`)
})