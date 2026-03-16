const { ipcMain } = require("electron");
const kwitansiModel = require("../database/kwitansiModel");

function registerKwitansiIpc() {
  ipcMain.handle("kwitansi:create", (event, data) => {
    return kwitansiModel.createKwitansi(data);
  });

  ipcMain.handle("kwitansi:listBySpp", (event, sppId) => {
    return kwitansiModel.getKwitansiBySpp(sppId);
  });

  ipcMain.handle("kwitansi:get", (event, id) => {
    return kwitansiModel.getKwitansiById(id);
  });

  ipcMain.handle("kwitansi:update", (event, id, data) => {
    return kwitansiModel.updateKwitansi(id, data);
  });

  ipcMain.handle("kwitansi:delete", (event, id) => {
    return kwitansiModel.deleteKwitansi(id);
  });
}

module.exports = registerKwitansiIpc;
