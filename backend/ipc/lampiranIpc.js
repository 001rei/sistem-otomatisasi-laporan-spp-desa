const { ipcMain, app, dialog } = require("electron");
const path = require("path");
const fs = require("fs-extra");
const lampiranModel = require("../database/lampiranModel");

function registerLampiranIpc() {
  // Open file dialog and return selected file path
  ipcMain.handle("lampiran:selectFile", async () => {
    const result = await dialog.showOpenDialog({
      title: "Pilih Lampiran",
      filters: [
        { name: "Images", extensions: ["jpg", "jpeg", "png", "gif", "bmp", "webp"] },
        { name: "Documents", extensions: ["pdf"] },
        { name: "All Files", extensions: ["*"] }
      ],
      properties: ["openFile"]
    });

    if (result.canceled || result.filePaths.length === 0) {
      return null;
    }

    return result.filePaths[0];
  });

  // Upload lampiran using the selected file path
  ipcMain.handle("lampiran:upload", async (event, payload) => {
    if (!payload.originalPath) {
      throw new Error("originalPath undefined — file path tidak dikirim dari frontend");
    }

    // Verify file exists
    if (!await fs.pathExists(payload.originalPath)) {
      throw new Error("File tidak ditemukan: " + payload.originalPath);
    }

    const uploadDir = path.join(app.getPath("userData"), "lampiran");
    await fs.ensureDir(uploadDir);

    const fileName = Date.now() + "_" + path.basename(payload.originalPath);
    const newPath = path.join(uploadDir, fileName);

    await fs.copy(payload.originalPath, newPath);

    const result = await lampiranModel.createLampiran({
      kwitansi_id: payload.kwitansi_id,
      jenis_lampiran: payload.jenis_lampiran,
      file_path: newPath,
    });

    return { 
      success: true, 
      path: newPath,
      id: result.lastInsertRowid 
    };
  });

  // List lampiran by kwitansi
  ipcMain.handle("lampiran:list", async (event, kwitansiId) => {
    return lampiranModel.listLampiran(kwitansiId);
  });

  // Delete lampiran
  ipcMain.handle("lampiran:delete", async (event, id) => {
    const lampiran = lampiranModel.getLampiranById(id);
    if (lampiran && lampiran.file_path) {
      try {
        await fs.remove(lampiran.file_path);
      } catch (err) {
        console.error("Failed to delete file:", err);
      }
    }
    return lampiranModel.deleteLampiran(id);
  });
}

module.exports = registerLampiranIpc;
