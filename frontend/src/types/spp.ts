export type SppStatus = "draft" | "diajukan" | "disetujui" | "ditolak"

export interface Spp {
    id?: number
    nomor_spp: string
    tanggal_spp: string
    bidang: string
    sub_bidang: string
    kegiatan: string
    pelaksana_kegiatan: string
    tahun_anggaran: string
    keperluan: string
    jumlah_diminta: number
    created_at?: string
    updated_at?: string
}
