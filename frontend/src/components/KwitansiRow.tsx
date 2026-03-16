import { useState, useEffect } from "react"
import { api } from "../services/api"
import type { Kwitansi } from "../types/kwitansi"
import type { Lampiran, JenisLampiran } from "../types/lampiran"
import { Upload, Trash2, FileImage } from "lucide-react"

interface Props {
    kwitansi: Kwitansi
}

const JENIS_OPTIONS: { value: JenisLampiran; label: string }[] = [
    { value: "nota", label: "Nota" },
    { value: "foto_kegiatan", label: "Foto Kegiatan" },
    { value: "daftar_hadir", label: "Daftar Hadir" },
    { value: "daftar_terima_narasumber", label: "Daftar Narasumber" },
    { value: "daftar_terima_transport", label: "Daftar Transport" },
]

export default function KwitansiRow({ kwitansi }: Props) {
    const [jenis, setJenis] = useState<JenisLampiran>("nota")
    const [filePath, setFilePath] = useState<string | null>(null)
    const [fileName, setFileName] = useState("")
    const [lampiran, setLampiran] = useState<Lampiran[]>([])
    const [uploading, setUploading] = useState(false)
    const [error, setError] = useState("")

    useEffect(() => {
        if (kwitansi.id) loadLampiran()
    }, [kwitansi.id])

    async function loadLampiran() {
        try {
            const data = await api.listLampiran(kwitansi.id!) as Lampiran[]
            setLampiran(data)
        } catch (err) {
            console.error(err)
        }
    }

    async function handleSelect() {
        setError("")
        try {
            const path = await api.selectFile()
            if (path) {
                setFilePath(path)
                setFileName(path.split(/[/\\]/).pop() || "")
            }
        } catch (err) {
            setError("Jalankan via Electron")
        }
    }

    async function handleUpload() {
        if (!filePath || !kwitansi.id) return
        setUploading(true)
        setError("")
        try {
            await api.uploadLampiran({
                kwitansi_id: kwitansi.id,
                jenis_lampiran: jenis,
                originalPath: filePath
            })
            await loadLampiran()
            setFilePath(null)
            setFileName("")
        } catch (err) {
            setError("Gagal upload")
        } finally {
            setUploading(false)
        }
    }

    async function handleDelete(id: number) {
        if (!confirm("Hapus?")) return
        try {
            await api.deleteLampiran(id)
            await loadLampiran()
        } catch (err) {
            console.error(err)
        }
    }

    const formatCurrency = (num: number) => {
        return new Intl.NumberFormat("id-ID", {
            style: "currency",
            currency: "IDR",
            minimumFractionDigits: 0,
        }).format(num)
    }

    const getLabel = (val: JenisLampiran) => JENIS_OPTIONS.find(o => o.value === val)?.label || val

    return (
        <tr style={{ verticalAlign: "top" }}>
            <td className="font-medium">{kwitansi.nomor_kwitansi}</td>
            <td>{kwitansi.uraian}</td>
            <td className="text-right" title="Jumlah Dibayarkan">{formatCurrency(kwitansi.total)}</td>
            <td style={{ minWidth: 260 }}>
                {/* Existing */}
                {lampiran.length > 0 && (
                    <div className="lampiran-list">
                        {lampiran.map(l => (
                            <div key={l.id} className="lampiran-item">
                                <div className="lampiran-info">
                                    <FileImage size={14} style={{ color: "var(--gray-400)" }} />
                                    <span className="lampiran-badge">{getLabel(l.jenis_lampiran)}</span>
                                </div>
                                <button
                                    className="btn btn-ghost btn-icon btn-danger"
                                    style={{ width: 28, height: 28 }}
                                    onClick={() => l.id && handleDelete(l.id)}
                                >
                                    <Trash2 size={14} />
                                </button>
                            </div>
                        ))}
                    </div>
                )}

                {/* Upload */}
                <div className="upload-area">
                    <div className="upload-title">Upload Lampiran</div>
                    <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
                        <select
                            className="form-select"
                            value={jenis}
                            onChange={e => setJenis(e.target.value as JenisLampiran)}
                            style={{ fontSize: 13 }}
                        >
                            {JENIS_OPTIONS.map(o => (
                                <option key={o.value} value={o.value}>{o.label}</option>
                            ))}
                        </select>

                        <button
                            className="btn btn-secondary btn-sm"
                            style={{ justifyContent: "flex-start" }}
                            onClick={handleSelect}
                        >
                            <Upload size={14} />
                            {fileName || "Pilih File"}
                        </button>

                        {error && <p style={{ fontSize: 12, color: "var(--error)" }}>{error}</p>}

                        <button
                            className="btn btn-primary btn-sm"
                            onClick={handleUpload}
                            disabled={!filePath || uploading}
                        >
                            {uploading ? "Uploading..." : "Upload"}
                        </button>
                    </div>
                </div>
            </td>
        </tr>
    )
}
