const { ipcMain, BrowserWindow } = require("electron");
const { generateSppReport } = require("../services/pdfService");
const path = require("path");

function registerPrintIpc() {
  ipcMain.handle("print:spp", async (event, sppId) => {
    try {
      // 1. Generate PDF
      const pdfPath = await generateSppReport(sppId);
      
      // 2. Create hidden window
      let printWindow = new BrowserWindow({ 
        show: false,
        webPreferences: {
            nodeIntegration: true // Allow loading local files
        }
      });
      
      // 3. Load PDF
      await printWindow.loadFile(pdfPath);
      
      // 4. Print
      // silent: false opens the print dialog. silent: true prints to default printer immediately.
      // Usually "Direct Print" implies skipping the PDF viewer, but selecting printer is safer.
      printWindow.webContents.print({ silent: false, printBackground: true }, (success, errorType) => {
        if (!success) console.log("Print failed:", errorType);
        
        // Close window after a short delay to allow print job to spool
        setTimeout(() => {
            printWindow.close();
            printWindow = null;
        }, 10000); 
      });

      return { success: true, message: "Print dialog opened" };
    } catch (error) {
      console.error("Print error:", error);
      throw error;
    }
  });
}

module.exports = registerPrintIpc;
