const db = require("./db");

db.exec(`
CREATE TABLE IF NOT EXISTS spp (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  nomor_spp TEXT,
  tanggal_spp TEXT,
  bidang TEXT,
  sub_bidang TEXT,
  kegiatan TEXT,
  tahun_anggaran TEXT,
  keperluan TEXT,
  jumlah_diminta REAL,
  status TEXT DEFAULT 'draft',
  created_at TEXT DEFAULT CURRENT_TIMESTAMP,
  updated_at TEXT DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS kwitansi (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  spp_id INTEGER,
  nomor_kwitansi TEXT,
  sumber_dana TEXT,
  uraian TEXT,
  total REAL
);

CREATE TABLE IF NOT EXISTS lampiran (
  id INTEGER PRIMARY KEY AUTOINCREMENT,
  kwitansi_id INTEGER,
  jenis_lampiran TEXT,
  file_path TEXT
);
`);

// Add status column if it doesn't exist (for existing databases)
const columns = db.prepare("PRAGMA table_info(spp)").all();
const columnNames = columns.map(c => c.name);

if (!columnNames.includes('status')) {
  console.log("Adding status column...");
  db.exec(`ALTER TABLE spp ADD COLUMN status TEXT DEFAULT 'draft'`);
}

if (!columnNames.includes('created_at')) {
  console.log("Adding created_at column...");
  db.exec(`ALTER TABLE spp ADD COLUMN created_at TEXT`);
  db.exec(`UPDATE spp SET created_at = datetime('now')`);
}

if (!columnNames.includes('updated_at')) {
  console.log("Adding updated_at column...");
  db.exec(`ALTER TABLE spp ADD COLUMN updated_at TEXT`);
  db.exec(`UPDATE spp SET updated_at = datetime('now')`);
}

if (!columnNames.includes('pelaksana_kegiatan')) {
  console.log("Adding pelaksana_kegiatan column...");
  db.exec(`ALTER TABLE spp ADD COLUMN pelaksana_kegiatan TEXT`);
}

// Add potongan_pajak column to kwitansi if it doesn't exist
const kwitansiColumns = db.prepare("PRAGMA table_info(kwitansi)").all();
const kwitansiColumnNames = kwitansiColumns.map(c => c.name);

if (!kwitansiColumnNames.includes('potongan_pajak')) {
  console.log("Adding potongan_pajak column to kwitansi...");
  db.exec(`ALTER TABLE kwitansi ADD COLUMN potongan_pajak REAL DEFAULT 0`);
}

console.log("Database ready");
