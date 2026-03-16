const db = require('./backend/database/db');
const sppModel = require('./backend/database/sppModel');
const kwitansiModel = require('./backend/database/kwitansiModel');

try {
    console.log("Testing SPP Create...");
    const createResult = sppModel.createSpp({
        nomor_spp: "TEST/001",
        tanggal_spp: "2024-01-01",
        bidang: "Bidang 1",
        sub_bidang: "Sub 1",
        kegiatan: "Kegiatan 1",
        tahun_anggaran: "2024",
        keperluan: "Test",
        jumlah_diminta: 1000000
    });
    console.log("Create Result:", createResult);
    const id = createResult.lastInsertRowid;
    console.log("New ID:", id);

    console.log("Testing SPP Update...");
    const updateResult = sppModel.updateSpp(id, {
        nomor_spp: "TEST/001-UPDATED",
        tanggal_spp: "2024-01-02",
        bidang: "Bidang 2",
        sub_bidang: "Sub 2",
        kegiatan: "Kegiatan 2",
        tahun_anggaran: "2025",
        keperluan: "Test Updated",
        jumlah_diminta: 2000000
    });
    console.log("Update Result:", updateResult);

    const updatedSpp = sppModel.getSppById(id);
    console.log("Updated SPP:", updatedSpp);
    if (updatedSpp.nomor_spp !== "TEST/001-UPDATED") throw new Error("Update failed for Nomor SPP");

    console.log("Testing Kwitansi Create...");
    const kwResult = kwitansiModel.createKwitansi({
        spp_id: id,
        nomor_kwitansi: "KW/001",
        sumber_dana: "DD",
        uraian: "Uraian 1",
        total: 500000
    });
    const kwId = kwResult.lastInsertRowid;
    console.log("New Kwitansi ID:", kwId);

    console.log("Testing Kwitansi Update...");
    const kwUpdateResult = kwitansiModel.updateKwitansi(kwId, {
        nomor_kwitansi: "KW/001-UPDATED",
        sumber_dana: "ADD",
        uraian: "Uraian Updated",
        total: 750000
    });
    console.log("Kwitansi Update Result:", kwUpdateResult);

    const updatedKw = kwitansiModel.getKwitansiById(kwId);
    console.log("Updated Kwitansi:", updatedKw);
    if (updatedKw.total !== 750000) throw new Error("Update failed for Kwitansi Total");

    // Clean up
    sppModel.deleteSpp(id);
    console.log("Test Success!");

} catch (err) {
    console.error("Test Failed:", err);
}
