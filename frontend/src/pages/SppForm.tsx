import { useState, useEffect } from "react"
import { useNavigate, useParams, Link } from "react-router-dom"
import { api } from "../services/api"
import { useToast } from "../contexts/ToastContext"
import { ArrowLeft, Save, AlertCircle } from "lucide-react"

const BIDANG_OPTIONS = [
    "Bidang Penyelenggaraan Pemerintahan Desa",
    "Bidang Pelaksanaan Pembangunan Desa",
    "Bidang Pembinaan Kemasyarakatan Desa",
    "Bidang Pemberdayaan Masyarakat Desa",
    "Bidang Penanggulangan Bencana, Darurat dan Mendesak",
]

export default function SppForm() {
    const navigate = useNavigate()
    const { addToast } = useToast()
    const { id } = useParams()
    const isEdit = Boolean(id)

    const [loading, setLoading] = useState(false)
    const [saving, setSaving] = useState(false)
    const [checkingDuplicate, setCheckingDuplicate] = useState(false)
    const [errors, setErrors] = useState<Record<string, string>>({})

    const [form, setForm] = useState({
        nomor_spp: "",
        tanggal_spp: new Date().toISOString().split("T")[0],
        bidang: "",
        sub_bidang: "",
        kegiatan: "",
        pelaksana_kegiatan: "",
        tahun_anggaran: new Date().getFullYear().toString(),
        keperluan: "",
        jumlah_diminta: "" as string | number,
    })

    useEffect(() => {
        if (isEdit && id) loadSpp()
    }, [id])

    async function loadSpp() {
        setLoading(true)
        try {
            const spp = await api.getSpp(Number(id))
            if (spp) {
                setForm({
                    nomor_spp: spp.nomor_spp || "",
                    tanggal_spp: spp.tanggal_spp || "",
                    bidang: spp.bidang || "",
                    sub_bidang: spp.sub_bidang || "",
                    kegiatan: spp.kegiatan || "",
                    pelaksana_kegiatan: spp.pelaksana_kegiatan || "",
                    tahun_anggaran: spp.tahun_anggaran || "",
                    keperluan: spp.keperluan || "",
                    jumlah_diminta: spp.jumlah_diminta || "",
                })
            }
        } catch (err) {
            console.error("Load error:", err)
            addToast("Gagal memuat data SPP", "error")
            navigate("/spp")
        } finally {
            setLoading(false)
        }
    }

    function handleChange(e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>) {
        const { name, value } = e.target
        setForm(prev => ({
            ...prev,
            [name]: name === "jumlah_diminta" ? (value === "" ? "" : Number(value)) : value
        }))
        if (errors[name]) setErrors(prev => ({ ...prev, [name]: "" }))
    }

    // Check duplicate when nomor_spp loses focus
    async function handleNomorBlur() {
        if (!form.nomor_spp.trim()) return
        setCheckingDuplicate(true)
        try {
            const isDuplicate = await api.checkDuplicateSpp(form.nomor_spp, isEdit ? Number(id) : undefined)
            if (isDuplicate) {
                setErrors(prev => ({ ...prev, nomor_spp: "Nomor SPP sudah ada" }))
            }
        } catch (err) {
            console.error("Check duplicate error:", err)
        } finally {
            setCheckingDuplicate(false)
        }
    }

    async function validate() {
        const errs: Record<string, string> = {}
        if (!form.nomor_spp.trim()) errs.nomor_spp = "Wajib diisi"
        if (!form.tanggal_spp) errs.tanggal_spp = "Wajib diisi"
        if (!form.bidang) errs.bidang = "Wajib dipilih"
        if (!form.kegiatan.trim()) errs.kegiatan = "Wajib diisi"
        if (!form.pelaksana_kegiatan.trim()) errs.pelaksana_kegiatan = "Wajib diisi"
        if (!form.tahun_anggaran) errs.tahun_anggaran = "Wajib diisi"
        if (!form.jumlah_diminta || Number(form.jumlah_diminta) <= 0) errs.jumlah_diminta = "Harus lebih dari 0"

        // Check duplicate on submit
        if (!errs.nomor_spp) {
            try {
                const isDuplicate = await api.checkDuplicateSpp(form.nomor_spp, isEdit ? Number(id) : undefined)
                if (isDuplicate) {
                    errs.nomor_spp = "Nomor SPP sudah ada"
                }
            } catch (err) {
                console.error("Check duplicate error:", err)
            }
        }

        setErrors(errs)
        return Object.keys(errs).length === 0
    }

    async function handleSubmit(e: React.FormEvent) {
        e.preventDefault()
        const isValid = await validate()
        if (!isValid) {
            addToast("Mohon lengkapi form dengan benar", "error")
            return
        }

        setSaving(true)
        try {
            const submitData = {
                ...form,
                jumlah_diminta: Number(form.jumlah_diminta) || 0
            }
            if (isEdit && id) {
                await api.updateSpp(Number(id), submitData)
            } else {
                await api.createSpp(submitData)
            }
            addToast("Data SPP berhasil disimpan", "success")
            navigate("/spp")
        } catch (err) {
            console.error("Submit error:", err)
            addToast("Gagal menyimpan data", "error")
        } finally {
            setSaving(false)
        }
    }

    if (loading) {
        return <div className="empty-state"><p>Memuat...</p></div>
    }

    return (
        <div style={{ maxWidth: 720 }}>
            <Link to="/spp" className="back-link">
                <ArrowLeft size={14} />
                Kembali
            </Link>

            <div className="page-header">
                <h1 className="page-title">{isEdit ? "Edit Data SPP" : "Input Data SPP"}</h1>
                <p className="page-subtitle">
                    {isEdit ? "Ubah data SPP" : "Catat data SPP dari dokumen"}
                </p>
            </div>

            <form onSubmit={handleSubmit} className="card card-body">
                <div className="form-grid">
                    <div className="form-group">
                        <label className="form-label">
                            Nomor SPP <span className="required">*</span>
                        </label>
                        <div style={{ position: "relative" }}>
                            <input
                                name="nomor_spp"
                                value={form.nomor_spp}
                                onChange={handleChange}
                                onBlur={handleNomorBlur}
                                className={`form-input ${errors.nomor_spp ? "error" : ""}`}
                                placeholder="SPP/001/2024"
                            />
                            {checkingDuplicate && (
                                <span style={{ position: "absolute", right: 10, top: "50%", transform: "translateY(-50%)", fontSize: 12, color: "var(--gray-400)" }}>
                                    Memeriksa...
                                </span>
                            )}
                        </div>
                        {errors.nomor_spp && (
                            <p className="form-error" style={{ display: "flex", alignItems: "center", gap: 4 }}>
                                <AlertCircle size={12} />
                                {errors.nomor_spp}
                            </p>
                        )}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Tanggal <span className="required">*</span>
                        </label>
                        <input
                            type="date"
                            name="tanggal_spp"
                            value={form.tanggal_spp}
                            onChange={handleChange}
                            className={`form-input ${errors.tanggal_spp ? "error" : ""}`}
                        />
                        {errors.tanggal_spp && <p className="form-error">{errors.tanggal_spp}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Bidang <span className="required">*</span>
                        </label>
                        <select
                            name="bidang"
                            value={form.bidang}
                            onChange={handleChange}
                            className={`form-select ${errors.bidang ? "error" : ""}`}
                        >
                            <option value="">Pilih</option>
                            {BIDANG_OPTIONS.map(b => (
                                <option key={b} value={b}>{b}</option>
                            ))}
                        </select>
                        {errors.bidang && <p className="form-error">{errors.bidang}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">Sub Bidang</label>
                        <input
                            name="sub_bidang"
                            value={form.sub_bidang}
                            onChange={handleChange}
                            className="form-input"
                            placeholder="Opsional"
                        />
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">
                            Kegiatan <span className="required">*</span>
                        </label>
                        <input
                            name="kegiatan"
                            value={form.kegiatan}
                            onChange={handleChange}
                            className={`form-input ${errors.kegiatan ? "error" : ""}`}
                            placeholder="Nama kegiatan"
                        />
                        {errors.kegiatan && <p className="form-error">{errors.kegiatan}</p>}
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">
                            Pelaksana Kegiatan <span className="required">*</span>
                        </label>
                        <input
                            name="pelaksana_kegiatan"
                            value={form.pelaksana_kegiatan}
                            onChange={handleChange}
                            className={`form-input ${errors.pelaksana_kegiatan ? "error" : ""}`}
                            placeholder="Nama pelaksana kegiatan"
                        />
                        {errors.pelaksana_kegiatan && <p className="form-error">{errors.pelaksana_kegiatan}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Tahun Anggaran <span className="required">*</span>
                        </label>
                        <input
                            name="tahun_anggaran"
                            value={form.tahun_anggaran}
                            onChange={handleChange}
                            className={`form-input ${errors.tahun_anggaran ? "error" : ""}`}
                            placeholder="2024"
                        />
                        {errors.tahun_anggaran && <p className="form-error">{errors.tahun_anggaran}</p>}
                    </div>

                    <div className="form-group">
                        <label className="form-label">
                            Jumlah Diminta (Rp) <span className="required">*</span>
                        </label>
                        <input
                            type="number"
                            name="jumlah_diminta"
                            value={form.jumlah_diminta}
                            onChange={handleChange}
                            className={`form-input ${errors.jumlah_diminta ? "error" : ""}`}
                            min="0"
                        />
                        {errors.jumlah_diminta && <p className="form-error">{errors.jumlah_diminta}</p>}
                    </div>

                    <div className="form-group full-width">
                        <label className="form-label">Keperluan</label>
                        <textarea
                            name="keperluan"
                            value={form.keperluan}
                            onChange={handleChange}
                            className="form-textarea"
                            placeholder="Keterangan opsional"
                        />
                    </div>
                </div>

                <div className="action-bar action-bar-end">
                    <Link to="/spp" className="btn btn-secondary">Batal</Link>
                    <button type="submit" className="btn btn-primary" disabled={saving}>
                        <Save size={16} />
                        {saving ? "Menyimpan..." : "Simpan"}
                    </button>
                </div>
            </form>
        </div>
    )
}
