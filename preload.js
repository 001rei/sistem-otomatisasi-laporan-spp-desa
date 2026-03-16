const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("api", {
  // SPP
  createSpp: (data) => ipcRenderer.invoke("spp:create", data),
  listSpp: () => ipcRenderer.invoke("spp:list"),
  getSpp: (id) => ipcRenderer.invoke("spp:get", id),
  updateSpp: (id, data) => ipcRenderer.invoke("spp:update", id, data),
  deleteSpp: (id) => ipcRenderer.invoke("spp:delete", id),
  checkDuplicateSpp: (nomorSpp, excludeId) => ipcRenderer.invoke("spp:checkDuplicate", nomorSpp, excludeId),
  searchSpp: (params) => ipcRenderer.invoke("spp:search", params),
  getSppBidang: () => ipcRenderer.invoke("spp:bidang"),
  getSppYears: () => ipcRenderer.invoke("spp:years"),

  // Kwitansi
  createKwitansi: (data) => ipcRenderer.invoke("kwitansi:create", data),
  listKwitansiBySpp: (sppId) => ipcRenderer.invoke("kwitansi:listBySpp", sppId),
  getKwitansi: (id) => ipcRenderer.invoke("kwitansi:get", id),
  updateKwitansi: (id, data) => ipcRenderer.invoke("kwitansi:update", id, data),
  deleteKwitansi: (id) => ipcRenderer.invoke("kwitansi:delete", id),

  // Lampiran
  selectFile: () => ipcRenderer.invoke("lampiran:selectFile"),
  uploadLampiran: (data) => ipcRenderer.invoke("lampiran:upload", data),
  listLampiran: (kwitansiId) => ipcRenderer.invoke("lampiran:list", kwitansiId),
  deleteLampiran: (id) => ipcRenderer.invoke("lampiran:delete", id),

  // Laporan
  generateLaporan: (sppId) => ipcRenderer.invoke("laporan:generate", sppId),
  previewLaporan: (sppId) => ipcRenderer.invoke("laporan:preview", sppId),
  printSpp: (sppId) => ipcRenderer.invoke("print:spp", sppId),
});
