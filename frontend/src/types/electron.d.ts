import type { Spp } from "./spp"
import type { Kwitansi } from "./kwitansi"
import type { Lampiran } from "./lampiran"
import type { JenisLampiran } from "./lampiran"


export { }

declare global {
    interface Window {
        api: {
            createSpp: (data: Spp) => Promise<unknown>
            listSpp: () => Promise<Spp[]>
            getSpp: (id: number) => Promise<Spp>
            updateSpp: (id: number, data: Spp) => Promise<unknown>
            deleteSpp: (id: number) => Promise<unknown>

            createKwitansi: (data: Kwitansi) => Promise<unknown>
            listKwitansiBySpp: (sppId: number) => Promise<Kwitansi[]>

            createLampiran: (data: Lampiran) => Promise<unknown>
            listLampiran: (kwitansiId: number) => Promise<Lampiran[]>

            generateLaporan: (sppId: number) => Promise<string>

            uploadLampiran: (data: {
                kwitansi_id: number
                jenis_lampiran: JenisLampiran
                originalPath: string
            }) => Promise<string>
        }
    }
}
