const { ipcMain, shell } = require("electron");
const { generateSppReport } = require("../services/pdfService");

function registerLaporanIpc() {
  ipcMain.handle("laporan:generate", async (event, sppId) => {
    return await generateSppReport(sppId);
  });

  ipcMain.handle("laporan:preview", async (event, sppId) => {
    const pdfPath = await generateSppReport(sppId);
    // Open PDF with default application
    shell.openPath(pdfPath);
    return pdfPath;
  });
}

module.exports = registerLaporanIpc;
