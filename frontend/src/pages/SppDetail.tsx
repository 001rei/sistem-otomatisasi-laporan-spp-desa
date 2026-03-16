import { useEffect, useState } from "react"
import { useParams, Link } from "react-router-dom"
import { api } from "../services/api"
import type { Spp } from "../types/spp"
import type { Kwitansi } from "../types/kwitansi"
import type { Lampiran, JenisLampiran } from "../types/lampiran"
import { formatCurrency, formatDate, terbilang } from "../utils/format"
import { useToast } from "../contexts/ToastContext"
import { ArrowLeft, Edit, Download, Plus, Eye, Trash2, X, Upload, FileImage, ChevronDown, ChevronUp, Printer } from "lucide-react"
import ConfirmModal from "../components/ConfirmModal"

const JENIS_LAMPIRAN_OPTIONS: { value: JenisLampiran; label: string }[] = [
    { value: "nota", label: "Nota" },
    { value: "foto_kegiatan", label: "Foto Kegiatan" },
    { value: "daftar_hadir", label: "Daftar Hadir" },
    { value: "daftar_terima_narasumber", label: "Daftar Narasumber" },
    { value: "daftar_terima_transport", label: "Daftar Transport" },
]

export default function SppDetail() {
    const { id } = useParams()
    const { addToast } = useToast()
    const [data, setData] = useState<Spp | null>(null)
    const [kwitansi, setKwitansi] = useState<Kwitansi[]>([])
    const [loading, setLoading] = useState(true)
    const [generating, setGenerating] = useState(false)
    const [previewing, setPreviewing] = useState(false)
    const [printing, setPrinting] = useState(false)
    const [dialogOpen, setDialogOpen] = useState(false)
    const [editDialogOpen, setEditDialogOpen] = useState(false)
    const [editingKwitansi, setEditingKwitansi] = useState<Kwitansi | null>(null)
    const [form, setForm] = useState({ nomor_kwitansi: "", sumber_dana: "", uraian: "", total: "" as string | number, potongan_pajak: "" as string | number })

    // Lampiran state
    const [expandedKwitansiId, setExpandedKwitansiId] = useState<number | null>(null)
    const [lampiranMap, setLampiranMap] = useState<Record<number, Lampiran[]>>({})
    const [lampiranForm, setLampiranForm] = useState<{ jenis: JenisLampiran; filePath: string | null; fileName: string }>({ jenis: "nota", filePath: null, fileName: "" })
    const [uploading, setUploading] = useState(false)

    // Delete confirmation modal state
    const [deleteKwitansiModalOpen, setDeleteKwitansiModalOpen] = useState(false)
    const [deleteKwitansiTarget, setDeleteKwitansiTarget] = useState<{ id: number; nomor: string } | null>(null)
    const [deleteLampiranModalOpen, setDeleteLampiranModalOpen] = useState(false)
    const [deleteLampiranTarget, setDeleteLampiranTarget] = useState<{ id: number; kwitansiId: number; jenis: string } | null>(null)

    useEffect(() => {
        if (id) loadData()
    }, [id])

    async function loadData() {
        try {
            const spp = await api.getSpp(Number(id))
            setData(spp)
            const kw = await api.listKwitansiBySpp(Number(id))
            setKwitansi(kw)
        } catch (err) {
            console.error("Load error:", err)
            addToast("Gagal memuat data", "error")
        } finally {
            setLoading(false)
        }
    }

    async function handlePreview() {
        if (!id) return
        setPreviewing(true)
        try {
            await api.previewLaporan(Number(id))
        } catch (err) {
            console.error(err)
            addToast("Gagal membuka preview", "error")
        } finally {
            setPreviewing(false)
        }
    }

    async function handleGenerate() {
        if (!id) return
        setGenerating(true)
        try {
            const path = await api.generateLaporan(Number(id))
            addToast(`Laporan tersimpan di: ${path}`, "success")
        } catch (err) {
            console.error(err)
            addToast("Gagal membuat laporan", "error")
        } finally {
            setGenerating(false)
        }
    }

    async function handlePrint() {
        if (!id) return
        setPrinting(true)
        try {
            await api.printSpp(Number(id))
            // No toast needed as the print dialog will open
        } catch (err) {
            console.error(err)
            addToast("Gagal mencetak laporan", "error")
        } finally {
            setPrinting(false)
        }
    }

    function openAddDialog() {
        setForm({ nomor_kwitansi: "", sumber_dana: "", uraian: "", total: "", potongan_pajak: "" })
        setDialogOpen(true)
    }

    async function handleAddKwitansi() {
        if (!form.nomor_kwitansi.trim()) {
            addToast("Nomor kwitansi wajib diisi", "error")
            return
        }

        // Validate budget
        const newTotal = Number(form.total) || 0
        const currentTotal = kwitansi.reduce((s, k) => s + k.total, 0)
        const remaining = (data?.jumlah_diminta || 0) - currentTotal

        if (newTotal > remaining) {
            addToast(`Jumlah melebihi sisa anggaran! Sisa: ${formatCurrency(remaining)}`, "error")
            return
        }

        try {
            await api.createKwitansi({
                nomor_kwitansi: form.nomor_kwitansi,
                sumber_dana: form.sumber_dana,
                uraian: form.uraian,
                total: newTotal,
                potongan_pajak: Number(form.potongan_pajak) || 0,
                spp_id: Number(id)
            })
            await loadData()
            setDialogOpen(false)
            addToast("Kwitansi berhasil ditambahkan", "success")
        } catch (err) {
            console.error(err)
            addToast("Gagal menambah kwitansi", "error")
        }
    }

    function openEditDialog(k: Kwitansi) {
        setEditingKwitansi(k)
        setForm({
            nomor_kwitansi: k.nomor_kwitansi,
            sumber_dana: k.sumber_dana || "",
            uraian: k.uraian,
            total: k.total || "",
            potongan_pajak: k.potongan_pajak || ""
        })
        setEditDialogOpen(true)
    }

    async function handleEditKwitansi() {
        if (!editingKwitansi?.id) return

        // Validate budget (exclude current kwitansi from total)
        const newTotal = Number(form.total) || 0
        const currentTotal = kwitansi
            .filter(k => k.id !== editingKwitansi.id)
            .reduce((s, k) => s + k.total, 0)
        const remaining = (data?.jumlah_diminta || 0) - currentTotal

        if (newTotal > remaining) {
            addToast(`Jumlah melebihi sisa anggaran! Sisa: ${formatCurrency(remaining)}`, "error")
            return
        }

        try {
            await api.updateKwitansi(editingKwitansi.id, {
                nomor_kwitansi: form.nomor_kwitansi,
                sumber_dana: form.sumber_dana,
                uraian: form.uraian,
                total: newTotal,
                potongan_pajak: Number(form.potongan_pajak) || 0,
                spp_id: editingKwitansi.spp_id
            })
            await loadData()
            setEditDialogOpen(false)
            setEditingKwitansi(null)
            addToast("Kwitansi berhasil diupdate", "success")
        } catch (err) {
            console.error(err)
            addToast("Gagal mengupdate kwitansi", "error")
        }
    }

    function openDeleteKwitansiModal(kwId: number, nomor: string) {
        setDeleteKwitansiTarget({ id: kwId, nomor })
        setDeleteKwitansiModalOpen(true)
    }

    async function handleDeleteKwitansi() {
        if (!deleteKwitansiTarget) return
        try {
            await api.deleteKwitansi(deleteKwitansiTarget.id)
            await loadData()
            addToast("Kwitansi dan lampiran terkait dihapus", "success")
        } catch (err) {
            console.error(err)
            addToast("Gagal menghapus kwitansi", "error")
        } finally {
            setDeleteKwitansiModalOpen(false)
            setDeleteKwitansiTarget(null)
        }
    }

    // Lampiran handlers
    async function loadLampiran(kwitansiId: number) {
        try {
            const data = await api.listLampiran(kwitansiId) as Lampiran[]
            setLampiranMap(prev => ({ ...prev, [kwitansiId]: data }))
        } catch (err) {
            console.error(err)
        }
    }

    function toggleExpand(kwitansiId: number) {
        if (expandedKwitansiId === kwitansiId) {
            setExpandedKwitansiId(null)
        } else {
            setExpandedKwitansiId(kwitansiId)
            if (!lampiranMap[kwitansiId]) {
                loadLampiran(kwitansiId)
            }
        }
        setLampiranForm({ jenis: "nota", filePath: null, fileName: "" })
    }

    async function handleSelectFile() {
        try {
            const path = await api.selectFile()
            if (path) {
                setLampiranForm(prev => ({
                    ...prev,
                    filePath: path,
                    fileName: path.split(/[/\\]/).pop() || ""
                }))
            }
        } catch (err) {
            addToast("Pilih file harus melalui Electron", "error")
        }
    }

    async function handleUploadLampiran(kwitansiId: number) {
        if (!lampiranForm.filePath) return
        setUploading(true)
        try {
            await api.uploadLampiran({
                kwitansi_id: kwitansiId,
                jenis_lampiran: lampiranForm.jenis,
                originalPath: lampiranForm.filePath
            })
            await loadLampiran(kwitansiId)
            setLampiranForm({ jenis: "nota", filePath: null, fileName: "" })
            addToast("Lampiran berhasil diupload", "success")
        } catch (err) {
            console.error(err)
            addToast("Gagal upload lampiran", "error")
        } finally {
            setUploading(false)
        }
    }

    function openDeleteLampiranModal(lampiranId: number, kwitansiId: number, jenis: string) {
        setDeleteLampiranTarget({ id: lampiranId, kwitansiId, jenis })
        setDeleteLampiranModalOpen(true)
    }

    async function handleDeleteLampiran() {
        if (!deleteLampiranTarget) return
        try {
            await api.deleteLampiran(deleteLampiranTarget.id)
            await loadLampiran(deleteLampiranTarget.kwitansiId)
            addToast("Lampiran dihapus", "success")
        } catch (err) {
            console.error(err)
            addToast("Gagal menghapus lampiran", "error")
        } finally {
            setDeleteLampiranModalOpen(false)
            setDeleteLampiranTarget(null)
        }
    }

    const getJenisLabel = (val: JenisLampiran) => JENIS_LAMPIRAN_OPTIONS.find(o => o.value === val)?.label || val

    if (loading) return <div className="empty-state"><p>Memuat...</p></div>
    if (!data) return <div className="empty-state"><p>Tidak ditemukan</p></div>

    const totalKwitansi = kwitansi.reduce((s, k) => s + (k.total - (k.potongan_pajak || 0)), 0)

    return (
        <>
            <div style={{ maxWidth: 1000 }}>
                <Link to="/spp" className="back-link">
                    <ArrowLeft size={14} />
                    Kembali
                </Link>

                {/* Single Card with All SPP Data */}
                <div className="card" style={{ marginBottom: 24 }}>
                    <div className="detail-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                        <div>
                            <div className="detail-header-label">Data SPP</div>
                            <div className="detail-header-title">{data.nomor_spp}</div>
                        </div>
                        <div style={{
                            background: "var(--gray-100)",
                            padding: "6px 12px",
                            borderRadius: 6,
                            fontSize: 13
                        }}>
                            <span style={{ color: "var(--gray-500)", marginRight: 6 }}>Tanggal:</span>
                            <span style={{ color: "var(--gray-700)", fontWeight: 500 }}>{formatDate(data.tanggal_spp)}</span>
                        </div>
                    </div>
                    <div className="detail-body">
                        {/* Bidang & Sub Bidang */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 16 }}>
                            <div className="detail-item">
                                <div className="detail-label">Bidang</div>
                                <div className="detail-value">{data.bidang}</div>
                            </div>
                            <div className="detail-item">
                                <div className="detail-label">Sub Bidang</div>
                                <div className="detail-value">{data.sub_bidang || "-"}</div>
                            </div>
                        </div>

                        {/* Kegiatan & Pelaksana Kegiatan */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 16 }}>
                            <div className="detail-item">
                                <div className="detail-label">Kegiatan</div>
                                <div className="detail-value">{data.kegiatan}</div>
                            </div>
                            <div className="detail-item">
                                <div className="detail-label">Pelaksana Kegiatan</div>
                                <div className="detail-value">{data.pelaksana_kegiatan || "-"}</div>
                            </div>
                        </div>

                        {/* Tahun Anggaran */}
                        <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 20, marginBottom: 16 }}>
                            <div className="detail-item">
                                <div className="detail-label">Tahun Anggaran</div>
                                <div className="detail-value">{data.tahun_anggaran}</div>
                            </div>
                        </div>

                        {/* Keperluan */}
                        {data.keperluan && (
                            <div className="detail-item" style={{ marginBottom: 16 }}>
                                <div className="detail-label">Keperluan</div>
                                <div className="detail-value">{data.keperluan}</div>
                            </div>
                        )}

                        {/* Jumlah Diminta - Highlight */}
                        <div style={{
                            background: "#f0f7ff",
                            border: "1px solid #d0e3ff",
                            borderRadius: 8,
                            padding: 16,
                            marginBottom: 20
                        }}>
                            <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 6 }}>
                                <div style={{ color: "var(--gray-600)", fontSize: 14, fontWeight: 500 }}>Jumlah Diminta</div>
                                <div style={{ fontSize: 22, fontWeight: 700, color: "var(--primary)" }}>
                                    {formatCurrency(data.jumlah_diminta)}
                                </div>
                            </div>
                            <div style={{ textAlign: "right", fontStyle: "italic", color: "var(--gray-500)", fontSize: 13 }}>
                                ({terbilang(data.jumlah_diminta)} rupiah)
                            </div>
                        </div>

                        {/* Actions */}
                        <div className="action-bar">
                            <Link to={`/spp/${id}/edit`} className="btn btn-secondary">
                                <Edit size={16} />
                                Edit
                            </Link>
                            <button className="btn btn-secondary" onClick={handlePrint} disabled={printing}>
                                <Printer size={16} />
                                {printing ? "Mencetak..." : "Print"}
                            </button>
                            <button className="btn btn-secondary" onClick={handlePreview} disabled={previewing}>
                                <Eye size={16} />
                                {previewing ? "Membuka..." : "Preview PDF"}
                            </button>
                            <button className="btn btn-primary" onClick={handleGenerate} disabled={generating}>
                                <Download size={16} />
                                {generating ? "Membuat..." : "Download PDF"}
                            </button>
                        </div>
                    </div>
                </div>

                {/* Kwitansi */}
                <div className="table-container">
                    <div className="table-header" style={{ flexDirection: "column", alignItems: "stretch", gap: 12 }}>
                        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center" }}>
                            <span className="table-title">Kwitansi</span>
                            <button className="btn btn-primary btn-sm" onClick={openAddDialog}>
                                <Plus size={14} />
                                Tambah
                            </button>
                        </div>

                        {/* Budget Summary */}
                        <div style={{
                            display: "grid",
                            gridTemplateColumns: "repeat(3, 1fr)",
                            gap: 12,
                            background: "var(--gray-50)",
                            padding: 12,
                            borderRadius: 8,
                            border: "1px solid var(--gray-200)"
                        }}>
                            <div style={{ textAlign: "center" }}>
                                <div style={{ fontSize: 11, color: "var(--gray-500)", marginBottom: 4 }}>Jumlah Diminta</div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-700)" }}>
                                    {formatCurrency(data?.jumlah_diminta || 0)}
                                </div>
                            </div>
                            <div style={{ textAlign: "center", borderLeft: "1px solid var(--gray-200)", borderRight: "1px solid var(--gray-200)" }}>
                                <div style={{ fontSize: 11, color: "var(--gray-500)", marginBottom: 4 }}>Total Dibayarkan ({kwitansi.length} item)</div>
                                <div style={{ fontSize: 14, fontWeight: 600, color: "var(--gray-700)" }}>
                                    {formatCurrency(totalKwitansi)}
                                </div>
                            </div>
                            <div style={{ textAlign: "center" }}>
                                <div style={{ fontSize: 11, color: "var(--gray-500)", marginBottom: 4 }}>Sisa Anggaran</div>
                                <div style={{
                                    fontSize: 14,
                                    fontWeight: 700,
                                    color: (data?.jumlah_diminta || 0) - totalKwitansi >= 0 ? "#2e7d32" : "#c62828"
                                }}>
                                    {formatCurrency((data?.jumlah_diminta || 0) - totalKwitansi)}
                                    {(data?.jumlah_diminta || 0) - totalKwitansi < 0 && (
                                        <span style={{ fontSize: 10, marginLeft: 4 }}>⚠️</span>
                                    )}
                                </div>
                            </div>
                        </div>
                    </div>

                    {kwitansi.length === 0 ? (
                        <div className="empty-state">
                            <p className="empty-title">Belum ada kwitansi</p>
                            <p className="empty-text">Tambahkan data kwitansi</p>
                        </div>
                    ) : (
                        <table>
                            <thead>
                                <tr>
                                    <th style={{ width: 40 }}></th>
                                    <th>Nomor</th>
                                    <th>Uraian</th>
                                    <th>Sumber Dana</th>
                                    <th className="text-right">Jumlah</th>
                                    <th className="text-right">Pot. Pajak</th>
                                    <th className="text-right">Netto</th>
                                    <th className="text-center">Aksi</th>
                                </tr>
                            </thead>
                            <tbody>
                                {kwitansi.map(k => (
                                    <>
                                        <tr key={k.id}>
                                            <td>
                                                <button
                                                    className="btn btn-ghost btn-icon"
                                                    onClick={() => k.id && toggleExpand(k.id)}
                                                    title="Lihat/Upload Lampiran"
                                                >
                                                    {expandedKwitansiId === k.id ? <ChevronUp size={16} /> : <ChevronDown size={16} />}
                                                </button>
                                            </td>
                                            <td className="font-medium">{k.nomor_kwitansi}</td>
                                            <td className="truncate">{k.uraian}</td>
                                            <td>{k.sumber_dana || "-"}</td>
                                            <td className="text-right">{formatCurrency(k.total)}</td>
                                            <td className="text-right" style={{ color: k.potongan_pajak ? "#c62828" : "var(--gray-400)" }}>
                                                {k.potongan_pajak ? `-${formatCurrency(k.potongan_pajak)}` : "-"}
                                            </td>
                                            <td className="text-right font-medium">{formatCurrency(k.total - (k.potongan_pajak || 0))}</td>
                                            <td>
                                                <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
                                                    <button
                                                        className="btn btn-ghost btn-icon"
                                                        onClick={() => openEditDialog(k)}
                                                    >
                                                        <Edit size={16} />
                                                    </button>
                                                    <button
                                                        className="btn btn-ghost btn-icon btn-danger"
                                                        onClick={() => k.id && openDeleteKwitansiModal(k.id, k.nomor_kwitansi)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                        {/* Expanded Row for Lampiran */}
                                        {expandedKwitansiId === k.id && (
                                            <tr key={`lampiran-${k.id}`} style={{ background: "var(--gray-50)" }}>
                                                <td colSpan={8} style={{ padding: 16 }}>
                                                    <div style={{ display: "flex", flexDirection: "column", gap: 12 }}>
                                                        <div style={{ fontWeight: 600, fontSize: 14, color: "var(--gray-700)", marginBottom: 4 }}>
                                                            <FileImage size={14} style={{ marginRight: 6, verticalAlign: "middle" }} />
                                                            Lampiran Kwitansi
                                                        </div>

                                                        {/* Existing Lampiran */}
                                                        {lampiranMap[k.id!] && lampiranMap[k.id!].length > 0 ? (
                                                            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
                                                                {lampiranMap[k.id!].map(l => (
                                                                    <div key={l.id} style={{
                                                                        display: "flex",
                                                                        alignItems: "center",
                                                                        gap: 8,
                                                                        background: "white",
                                                                        border: "1px solid var(--gray-200)",
                                                                        borderRadius: 6,
                                                                        padding: "6px 10px",
                                                                        fontSize: 13
                                                                    }}>
                                                                        <span style={{
                                                                            background: "var(--primary-light)",
                                                                            color: "var(--primary)",
                                                                            padding: "2px 8px",
                                                                            borderRadius: 4,
                                                                            fontSize: 11,
                                                                            fontWeight: 500
                                                                        }}>
                                                                            {getJenisLabel(l.jenis_lampiran)}
                                                                        </span>
                                                                        <button
                                                                            className="btn btn-ghost btn-icon btn-danger"
                                                                            style={{ width: 24, height: 24 }}
                                                                            onClick={() => l.id && openDeleteLampiranModal(l.id, k.id!, getJenisLabel(l.jenis_lampiran))}
                                                                        >
                                                                            <Trash2 size={12} />
                                                                        </button>
                                                                    </div>
                                                                ))}
                                                            </div>
                                                        ) : (
                                                            <div style={{ fontSize: 13, color: "var(--gray-500)" }}>Belum ada lampiran</div>
                                                        )}

                                                        {/* Upload Form */}
                                                        <div style={{
                                                            display: "flex",
                                                            alignItems: "center",
                                                            gap: 12,
                                                            background: "white",
                                                            border: "1px dashed var(--gray-300)",
                                                            borderRadius: 8,
                                                            padding: 12,
                                                            marginTop: 8
                                                        }}>
                                                            <select
                                                                className="form-select"
                                                                value={lampiranForm.jenis}
                                                                onChange={e => setLampiranForm(prev => ({ ...prev, jenis: e.target.value as JenisLampiran }))}
                                                                style={{ fontSize: 13, width: 160 }}
                                                            >
                                                                {JENIS_LAMPIRAN_OPTIONS.map(o => (
                                                                    <option key={o.value} value={o.value}>{o.label}</option>
                                                                ))}
                                                            </select>
                                                            <button
                                                                className="btn btn-secondary btn-sm"
                                                                onClick={handleSelectFile}
                                                                style={{ whiteSpace: "nowrap" }}
                                                            >
                                                                <Upload size={14} />
                                                                {lampiranForm.fileName || "Pilih File"}
                                                            </button>
                                                            <button
                                                                className="btn btn-primary btn-sm"
                                                                onClick={() => k.id && handleUploadLampiran(k.id)}
                                                                disabled={!lampiranForm.filePath || uploading}
                                                            >
                                                                {uploading ? "Uploading..." : "Upload"}
                                                            </button>
                                                        </div>
                                                    </div>
                                                </td>
                                            </tr>
                                        )}
                                    </>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan={4} style={{ fontWeight: 600 }}>Total Netto</td>
                                    <td className="text-right">{formatCurrency(kwitansi.reduce((s, k) => s + k.total, 0))}</td>
                                    <td className="text-right" style={{ color: "#c62828" }}>-{formatCurrency(kwitansi.reduce((s, k) => s + (k.potongan_pajak || 0), 0))}</td>
                                    <td className="text-right font-medium">{formatCurrency(totalKwitansi)}</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    )}
                </div>

                {/* Add Kwitansi Modal */}
                {
                    dialogOpen && (
                        <div className="modal-overlay" onClick={() => setDialogOpen(false)}>
                            <div className="modal-content" onClick={e => e.stopPropagation()}>
                                <div className="modal-header">
                                    <h3 className="modal-title">Input Kwitansi</h3>
                                    <button className="modal-close" onClick={() => setDialogOpen(false)}>
                                        <X size={18} />
                                    </button>
                                </div>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Nomor Kwitansi <span className="required">*</span></label>
                                        <input
                                            className="form-input"
                                            value={form.nomor_kwitansi}
                                            onChange={e => setForm({ ...form, nomor_kwitansi: e.target.value })}
                                            placeholder="KW/001/2024"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Sumber Dana</label>
                                        <input
                                            className="form-input"
                                            value={form.sumber_dana}
                                            onChange={e => setForm({ ...form, sumber_dana: e.target.value })}
                                            placeholder="ADD, DD, PADes"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Uraian</label>
                                        <input
                                            className="form-input"
                                            value={form.uraian}
                                            onChange={e => setForm({ ...form, uraian: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Jumlah (Rp)</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={form.total}
                                            onChange={e => setForm({ ...form, total: e.target.value === "" ? "" : Number(e.target.value) })}
                                            min="0"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Potongan Pajak (Rp)</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={form.potongan_pajak}
                                            onChange={e => setForm({ ...form, potongan_pajak: e.target.value === "" ? "" : Number(e.target.value) })}
                                            min="0"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={() => setDialogOpen(false)}>Batal</button>
                                    <button className="btn btn-primary" onClick={handleAddKwitansi}>Simpan</button>
                                </div>
                            </div>
                        </div>
                    )
                }

                {/* Edit Kwitansi Modal */}
                {
                    editDialogOpen && (
                        <div className="modal-overlay" onClick={() => setEditDialogOpen(false)}>
                            <div className="modal-content" onClick={e => e.stopPropagation()}>
                                <div className="modal-header">
                                    <h3 className="modal-title">Edit Kwitansi</h3>
                                    <button className="modal-close" onClick={() => setEditDialogOpen(false)}>
                                        <X size={18} />
                                    </button>
                                </div>
                                <div className="modal-body">
                                    <div className="form-group">
                                        <label className="form-label">Nomor Kwitansi</label>
                                        <input
                                            className="form-input"
                                            value={form.nomor_kwitansi}
                                            onChange={e => setForm({ ...form, nomor_kwitansi: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Sumber Dana</label>
                                        <input
                                            className="form-input"
                                            value={form.sumber_dana}
                                            onChange={e => setForm({ ...form, sumber_dana: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Uraian</label>
                                        <input
                                            className="form-input"
                                            value={form.uraian}
                                            onChange={e => setForm({ ...form, uraian: e.target.value })}
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Jumlah (Rp)</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={form.total}
                                            onChange={e => setForm({ ...form, total: e.target.value === "" ? "" : Number(e.target.value) })}
                                            min="0"
                                        />
                                    </div>
                                    <div className="form-group">
                                        <label className="form-label">Potongan Pajak (Rp)</label>
                                        <input
                                            type="number"
                                            className="form-input"
                                            value={form.potongan_pajak}
                                            onChange={e => setForm({ ...form, potongan_pajak: e.target.value === "" ? "" : Number(e.target.value) })}
                                            min="0"
                                            placeholder="0"
                                        />
                                    </div>
                                </div>
                                <div className="modal-footer">
                                    <button className="btn btn-secondary" onClick={() => setEditDialogOpen(false)}>Batal</button>
                                    <button className="btn btn-primary" onClick={handleEditKwitansi}>Simpan</button>
                                </div>
                            </div>
                        </div>
                    )
                }
            </div >

            {/* Delete Kwitansi Modal */}
            <ConfirmModal
                isOpen={deleteKwitansiModalOpen}
                title="Hapus Kwitansi?"
                message={`Apakah Anda yakin ingin menghapus kwitansi ${deleteKwitansiTarget?.nomor || ""}? Semua lampiran terkait juga akan dihapus.`}
                confirmText="Hapus"
                cancelText="Batal"
                onConfirm={handleDeleteKwitansi}
                onCancel={() => {
                    setDeleteKwitansiModalOpen(false)
                    setDeleteKwitansiTarget(null)
                }}
                danger={true}
            />

            {/* Delete Lampiran Modal */}
            <ConfirmModal
                isOpen={deleteLampiranModalOpen}
                title="Hapus Lampiran?"
                message={`Apakah Anda yakin ingin menghapus lampiran ${deleteLampiranTarget?.jenis || ""}?`}
                confirmText="Hapus"
                cancelText="Batal"
                onConfirm={handleDeleteLampiran}
                onCancel={() => {
                    setDeleteLampiranModalOpen(false)
                    setDeleteLampiranTarget(null)
                }}
                danger={true}
            />
        </>
    )
}
