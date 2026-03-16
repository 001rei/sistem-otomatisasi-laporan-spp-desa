const db = require("./db");

function createKwitansi(data) {
  const stmt = db.prepare(`
    INSERT INTO kwitansi
    (spp_id, nomor_kwitansi, sumber_dana, uraian, total, potongan_pajak)
    VALUES (?, ?, ?, ?, ?, ?)
  `);

  return stmt.run(
    data.spp_id,
    data.nomor_kwitansi,
    data.sumber_dana,
    data.uraian,
    data.total,
    data.potongan_pajak || 0
  );
}

function getKwitansiBySpp(sppId) {
  return db.prepare(`SELECT * FROM kwitansi WHERE spp_id=?`).all(sppId);
}

function getKwitansiById(id) {
  return db.prepare(`SELECT * FROM kwitansi WHERE id=?`).get(id);
}

function updateKwitansi(id, data) {
  const stmt = db.prepare(`
    UPDATE kwitansi SET
      nomor_kwitansi=?,
      sumber_dana=?,
      uraian=?,
      total=?,
      potongan_pajak=?
    WHERE id=?
  `);

  return stmt.run(
    data.nomor_kwitansi,
    data.sumber_dana,
    data.uraian,
    data.total,
    data.potongan_pajak || 0,
    id
  );
}

function deleteKwitansi(id) {
  // Also delete related lampiran
  db.prepare(`DELETE FROM lampiran WHERE kwitansi_id=?`).run(id);
  return db.prepare(`DELETE FROM kwitansi WHERE id=?`).run(id);
}

module.exports = {
  createKwitansi,
  getKwitansiBySpp,
  getKwitansiById,
  updateKwitansi,
  deleteKwitansi,
};
