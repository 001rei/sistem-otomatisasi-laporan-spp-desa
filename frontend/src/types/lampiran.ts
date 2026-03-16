export type JenisLampiran =
    | "nota"
    | "foto_kegiatan"
    | "daftar_hadir"
    | "daftar_terima_narasumber"
    | "daftar_terima_transport"

export interface Lampiran {
    id?: number
    kwitansi_id: number
    jenis_lampiran: JenisLampiran
    file_path: string
}
