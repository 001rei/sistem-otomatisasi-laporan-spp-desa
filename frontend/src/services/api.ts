import type { Spp } from "../types/spp"
import type { Kwitansi } from "../types/kwitansi"
import type { JenisLampiran } from "../types/lampiran"

// Extend window for Electron API
declare global {
  interface Window {
    api: {
      createSpp: (data: Spp) => Promise<unknown>
      listSpp: () => Promise<Spp[]>
      getSpp: (id: number) => Promise<Spp>
      updateSpp: (id: number, data: Spp) => Promise<unknown>
      deleteSpp: (id: number) => Promise<unknown>
      checkDuplicateSpp: (nomorSpp: string, excludeId?: number) => Promise<boolean>
      searchSpp: (params: SearchParams) => Promise<SearchResult<Spp>>
      getSppBidang: () => Promise<string[]>
      getSppYears: () => Promise<string[]>

      createKwitansi: (data: Kwitansi) => Promise<unknown>
      listKwitansiBySpp: (sppId: number) => Promise<Kwitansi[]>
      getKwitansi: (id: number) => Promise<Kwitansi>
      updateKwitansi: (id: number, data: Kwitansi) => Promise<unknown>
      deleteKwitansi: (id: number) => Promise<unknown>

      selectFile: () => Promise<string | null>
      uploadLampiran: (data: { kwitansi_id: number; jenis_lampiran: JenisLampiran; originalPath: string }) => Promise<{ success: boolean; path: string; id: number }>
      listLampiran: (kwitansiId: number) => Promise<unknown[]>
      deleteLampiran: (id: number) => Promise<unknown>

      generateLaporan: (sppId: number) => Promise<string>
      previewLaporan: (sppId: number) => Promise<string>
      printSpp: (sppId: number) => Promise<unknown>
    }
  }
}

export interface SearchParams {
  keyword?: string
  year?: string
  startDate?: string
  endDate?: string
  bidang?: string
  page?: number
  limit?: number
}

export interface SearchResult<T> {
  data: T[]
  total: number
  page: number
  totalPages: number
}

export const api = {
  // SPP
  createSpp: (data: Spp) => window.api.createSpp(data),
  listSpp: () => window.api.listSpp(),
  getSpp: (id: number) => window.api.getSpp(id),
  updateSpp: (id: number, data: Spp) => window.api.updateSpp(id, data),
  deleteSpp: (id: number) => window.api.deleteSpp(id),
  checkDuplicateSpp: (nomorSpp: string, excludeId?: number) => window.api.checkDuplicateSpp(nomorSpp, excludeId),
  searchSpp: (params: SearchParams) => window.api.searchSpp(params),
  getSppBidang: () => window.api.getSppBidang(),
  getSppYears: () => window.api.getSppYears(),

  // Kwitansi
  createKwitansi: (data: Kwitansi) => window.api.createKwitansi(data),
  listKwitansiBySpp: (sppId: number) => window.api.listKwitansiBySpp(sppId),
  getKwitansi: (id: number) => window.api.getKwitansi(id),
  updateKwitansi: (id: number, data: Kwitansi) => window.api.updateKwitansi(id, data),
  deleteKwitansi: (id: number) => window.api.deleteKwitansi(id),

  // Lampiran
  selectFile: () => window.api.selectFile(),
  uploadLampiran: (data: { kwitansi_id: number; jenis_lampiran: JenisLampiran; originalPath: string }) =>
    window.api.uploadLampiran(data),
  listLampiran: (kwitansiId: number) => window.api.listLampiran(kwitansiId),
  deleteLampiran: (id: number) => window.api.deleteLampiran(id),

  // Laporan
  generateLaporan: (sppId: number) => window.api.generateLaporan(sppId),
  previewLaporan: (sppId: number) => window.api.previewLaporan(sppId),
  printSpp: (sppId: number) => window.api.printSpp(sppId),
}
