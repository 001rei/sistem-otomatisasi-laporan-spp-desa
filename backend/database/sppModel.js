const db = require("./db");

function createSpp(data) {
  const stmt = db.prepare(`
    INSERT INTO spp
    (nomor_spp, tanggal_spp, bidang, sub_bidang, kegiatan, pelaksana_kegiatan,
     tahun_anggaran, keperluan, jumlah_diminta, created_at, updated_at)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'), datetime('now'))
  `);

  return stmt.run(
    data.nomor_spp,
    data.tanggal_spp,
    data.bidang,
    data.sub_bidang,
    data.kegiatan,
    data.pelaksana_kegiatan || '',
    data.tahun_anggaran,
    data.keperluan,
    data.jumlah_diminta
  );
}

function getAllSpp() {
  return db.prepare(`SELECT * FROM spp ORDER BY id DESC`).all();
}

function getSppById(id) {
  return db.prepare(`SELECT * FROM spp WHERE id=?`).get(id);
}

function getSppByNomor(nomorSpp) {
  return db.prepare(`SELECT * FROM spp WHERE nomor_spp=?`).get(nomorSpp);
}

function checkDuplicateNomor(nomorSpp, excludeId = null) {
  if (excludeId) {
    return db.prepare(`SELECT id FROM spp WHERE nomor_spp=? AND id!=?`).get(nomorSpp, excludeId);
  }
  return db.prepare(`SELECT id FROM spp WHERE nomor_spp=?`).get(nomorSpp);
}

function updateSpp(id, data) {
  const stmt = db.prepare(`
    UPDATE spp SET
      nomor_spp=?,
      tanggal_spp=?,
      bidang=?,
      sub_bidang=?,
      kegiatan=?,
      pelaksana_kegiatan=?,
      tahun_anggaran=?,
      keperluan=?,
      jumlah_diminta=?,
      updated_at=datetime('now')
    WHERE id=?
  `);

  return stmt.run(
    data.nomor_spp,
    data.tanggal_spp,
    data.bidang,
    data.sub_bidang,
    data.kegiatan,
    data.pelaksana_kegiatan || '',
    data.tahun_anggaran,
    data.keperluan,
    data.jumlah_diminta,
    id
  );
}

function deleteSpp(id) {
  return db.prepare(`DELETE FROM spp WHERE id=?`).run(id);
}

function getStats() {
  const totalSpp = db.prepare(`SELECT COUNT(*) as count FROM spp`).get();
  const totalAnggaran = db.prepare(`SELECT SUM(jumlah_diminta) as total FROM spp`).get();
  const byYear = db.prepare(`SELECT tahun_anggaran, COUNT(*) as count, SUM(jumlah_diminta) as total FROM spp GROUP BY tahun_anggaran`).all();

  return {
    totalSpp: totalSpp.count,
    totalAnggaran: totalAnggaran.total || 0,
    byYear
  };
}

function searchSpp(params) {
  const { keyword, year, startDate, endDate, bidang, page = 1, limit = 10 } = params;
  const offset = (page - 1) * limit;

  let query = `SELECT * FROM spp WHERE 1=1`;
  const args = [];

  if (keyword) {
    query += ` AND (nomor_spp LIKE ? OR kegiatan LIKE ?)`;
    args.push(`%${keyword}%`, `%${keyword}%`);
  }

  if (year) {
    query += ` AND tahun_anggaran = ?`;
    args.push(year);
  }

  if (startDate) {
    query += ` AND tanggal_spp >= ?`;
    args.push(startDate);
  }

  if (endDate) {
    query += ` AND tanggal_spp <= ?`;
    args.push(endDate);
  }

  if (bidang) {
    query += ` AND bidang = ?`;
    args.push(bidang);
  }

  const countQuery = query.replace("SELECT *", "SELECT COUNT(*) as total");
  const totalResult = db.prepare(countQuery).get(...args);
  const total = totalResult.total;

  query += ` ORDER BY id DESC LIMIT ? OFFSET ?`;
  args.push(limit, offset);

  const data = db.prepare(query).all(...args);

  return {
    data,
    total,
    page,
    totalPages: Math.ceil(total / limit)
  };
}

function getBidangList() {
  const result = db.prepare(`SELECT DISTINCT bidang FROM spp WHERE bidang IS NOT NULL AND bidang != '' ORDER BY bidang ASC`).all();
  return result.map(row => row.bidang);
}

function getYears() {
  const result = db.prepare(`SELECT DISTINCT tahun_anggaran FROM spp ORDER BY tahun_anggaran DESC`).all();
  return result.map(row => row.tahun_anggaran);
}

module.exports = {
  createSpp,
  getAllSpp,
  getSppById,
  getSppByNomor,
  checkDuplicateNomor,
  updateSpp,
  deleteSpp,
  getStats,
  searchSpp,
  getBidangList,
  getYears
};
