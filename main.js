const { app, BrowserWindow } = require("electron");
const path = require("path");
require("./backend/database/initDb");

const registerSppIpc = require("./backend/ipc/sppIpc");
const registerKwitansiIpc = require("./backend/ipc/kwitansiIpc");
const registerLampiranIpc = require("./backend/ipc/lampiranIpc");


function createWindow() {
  const win = new BrowserWindow({
    width: 1200,
    height: 800,
    webPreferences: {
      preload: path.join(__dirname, "preload.js"),
    },
  });

  win.maximize();

  win.loadURL("http://localhost:5173");
}

const registerLaporanIpc = require("./backend/ipc/laporanIpc");
const registerPrintIpc = require("./backend/ipc/printIpc");

app.whenReady().then(() => {
  registerSppIpc();
  registerKwitansiIpc();
  registerLampiranIpc();
  registerLaporanIpc();
  registerPrintIpc();
  createWindow();
});



