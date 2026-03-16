const { ipcMain } = require("electron");
const sppModel = require("../database/sppModel");

function registerSppIpc() {
  ipcMain.handle("spp:create", (event, data) => {
    return sppModel.createSpp(data);
  });

  ipcMain.handle("spp:list", () => {
    return sppModel.getAllSpp();
  });

  ipcMain.handle("spp:get", (event, id) => {
    return sppModel.getSppById(id);
  });

  ipcMain.handle("spp:update", (event, id, data) => {
    return sppModel.updateSpp(id, data);
  });

  ipcMain.handle("spp:delete", (event, id) => {
    return sppModel.deleteSpp(id);
  });

  ipcMain.handle("spp:checkDuplicate", (event, nomorSpp, excludeId) => {
    const existing = sppModel.checkDuplicateNomor(nomorSpp, excludeId);
    return existing ? true : false;
  });

  ipcMain.handle("spp:search", (event, params) => {
    return sppModel.searchSpp(params);
  });

  ipcMain.handle("spp:bidang", () => {
    return sppModel.getBidangList();
  });

  ipcMain.handle("spp:years", () => {
    return sppModel.getYears();
  });
}

module.exports = registerSppIpc;
