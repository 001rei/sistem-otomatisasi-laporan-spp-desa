const db = require("./db");

function createLampiran(data) {
  const stmt = db.prepare(`
    INSERT INTO lampiran
    (kwitansi_id, jenis_lampiran, file_path)
    VALUES (?, ?, ?)
  `);

  return stmt.run(data.kwitansi_id, data.jenis_lampiran, data.file_path);
}

function listLampiran(kwitansiId) {
  return db.prepare(`SELECT * FROM lampiran WHERE kwitansi_id=?`).all(kwitansiId);
}

function getLampiranById(id) {
  return db.prepare(`SELECT * FROM lampiran WHERE id=?`).get(id);
}

function deleteLampiran(id) {
  return db.prepare(`DELETE FROM lampiran WHERE id=?`).run(id);
}

module.exports = {
  createLampiran,
  listLampiran,
  getLampiranById,
  deleteLampiran,
};
