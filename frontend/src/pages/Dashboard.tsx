import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../services/api"
import type { Spp } from "../types/spp"
import { formatCurrency, formatDate } from "../utils/format"
import { Plus, FileBarChart } from "lucide-react"

export default function Dashboard() {
    const [data, setData] = useState<Spp[]>([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        try {
            const result = await api.listSpp()
            setData(result)
        } catch (err) {
            console.error("Failed to load:", err)
        } finally {
            setLoading(false)
        }
    }



    const currentYear = new Date().getFullYear().toString()
    const thisYearData = data.filter(s => s.tahun_anggaran === currentYear)
    const totalAnggaran = data.reduce((sum, s) => sum + (s.jumlah_diminta || 0), 0)
    const recentSpp = data.slice(0, 5)

    if (loading) {
        return <div className="empty-state"><p>Memuat...</p></div>
    }

    return (
        <div>
            <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                <div>
                    <h1 className="page-title">Dashboard</h1>
                    <p className="page-subtitle">Ringkasan data SPP desa</p>
                </div>
                <Link to="/spp/new" className="btn btn-primary">
                    <Plus size={16} />
                    Input SPP
                </Link>
            </div>

            <div className="stat-row">
                <div className="stat-card">
                    <div className="stat-label">Total SPP</div>
                    <div className="stat-value">{data.length}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">Total Anggaran</div>
                    <div className="stat-value sm">{formatCurrency(totalAnggaran)}</div>
                </div>
                <div className="stat-card">
                    <div className="stat-label">SPP Tahun {currentYear}</div>
                    <div className="stat-value">{thisYearData.length}</div>
                </div>
            </div>

            <div className="quick-actions" style={{ marginBottom: 24 }}>
                <Link to="/spp/new" className="quick-action">
                    <div className="quick-action-icon">
                        <Plus size={20} />
                    </div>
                    <div className="quick-action-text">
                        <h4>Input Data SPP</h4>
                        <p>Catat SPP dari dokumen</p>
                    </div>
                </Link>
                <Link to="/laporan" className="quick-action">
                    <div className="quick-action-icon">
                        <FileBarChart size={20} />
                    </div>
                    <div className="quick-action-text">
                        <h4>Lihat Laporan</h4>
                        <p>Generate PDF</p>
                    </div>
                </Link>
            </div>

            <div className="table-container">
                <div className="table-header">
                    <span className="table-title">Data SPP Terbaru</span>
                    <Link to="/spp" className="link" style={{ fontSize: 13 }}>Lihat semua →</Link>
                </div>

                {recentSpp.length === 0 ? (
                    <div className="empty-state">
                        <div className="empty-icon">
                            <Plus size={24} />
                        </div>
                        <p className="empty-title">Belum ada data</p>
                        <p className="empty-text">Mulai dengan menginput data SPP</p>
                        <Link to="/spp/new" className="btn btn-primary">Input SPP</Link>
                    </div>
                ) : (
                    <table>
                        <thead>
                            <tr>
                                <th>Nomor SPP</th>
                                <th>Tanggal</th>
                                <th>Kegiatan</th>
                                <th className="text-right">Jumlah Diminta</th>
                                <th></th>
                            </tr>
                        </thead>
                        <tbody>
                            {recentSpp.map((spp) => (
                                <tr key={spp.id}>
                                    <td className="font-medium">{spp.nomor_spp}</td>
                                    <td>{formatDate(spp.tanggal_spp)}</td>
                                    <td className="truncate">{spp.kegiatan}</td>
                                    <td className="text-right">{formatCurrency(spp.jumlah_diminta)}</td>
                                    <td className="text-right">
                                        <Link to={`/spp/${spp.id}`} className="link">Detail</Link>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                )}
            </div>
        </div>
    )
}
