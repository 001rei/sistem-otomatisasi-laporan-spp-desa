import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../services/api"
import type { Spp } from "../types/spp"
import { formatCurrency, formatDate } from "../utils/format"
import { Download } from "lucide-react"

export default function Laporan() {
    const [data, setData] = useState<Spp[]>([])
    const [loading, setLoading] = useState(true)
    const [year, setYear] = useState("")

    useEffect(() => {
        loadData()
    }, [])

    async function loadData() {
        try {
            const result = await api.listSpp()
            setData(result)
            const currentYear = new Date().getFullYear().toString()
            const years = [...new Set(result.map((s: Spp) => s.tahun_anggaran))]
            setYear(years.includes(currentYear) ? currentYear : years[0] || "")
        } catch (err) {
            console.error(err)
        } finally {
            setLoading(false)
        }
    }



    const years = [...new Set(data.map(s => s.tahun_anggaran))].sort().reverse()
    const yearData = data.filter(s => s.tahun_anggaran === year)
    const total = yearData.reduce((s, d) => s + (d.jumlah_diminta || 0), 0)

    // Group by bidang
    const byBidang: Record<string, number> = {}
    yearData.forEach(s => {
        const b = s.bidang || "Lainnya"
        byBidang[b] = (byBidang[b] || 0) + (s.jumlah_diminta || 0)
    })

    if (loading) return <div className="empty-state"><p>Memuat...</p></div>

    return (
        <div>
            <div className="page-header">
                <h1 className="page-title">Laporan</h1>
                <p className="page-subtitle">Ringkasan dan generate PDF</p>
            </div>

            <div className="card card-body" style={{ marginBottom: 24 }}>
                <div style={{ display: "flex", alignItems: "center", gap: 12 }}>
                    <label style={{ fontSize: 13, color: "var(--gray-600)" }}>Tahun:</label>
                    <select
                        className="form-select"
                        style={{ width: 120 }}
                        value={year}
                        onChange={e => setYear(e.target.value)}
                    >
                        {years.map(y => <option key={y} value={y}>{y}</option>)}
                    </select>
                </div>
            </div>

            {yearData.length === 0 ? (
                <div className="card">
                    <div className="empty-state">
                        <p className="empty-title">Tidak ada data</p>
                        <p className="empty-text">Belum ada SPP untuk tahun {year}</p>
                    </div>
                </div>
            ) : (
                <>
                    <div className="stat-row">
                        <div className="stat-card">
                            <div className="stat-label">Total SPP</div>
                            <div className="stat-value">{yearData.length}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Total Anggaran</div>
                            <div className="stat-value sm">{formatCurrency(total)}</div>
                        </div>
                        <div className="stat-card">
                            <div className="stat-label">Bidang</div>
                            <div className="stat-value">{Object.keys(byBidang).length}</div>
                        </div>
                    </div>

                    {/* By Bidang */}
                    <div className="card card-body" style={{ marginBottom: 24 }}>
                        <div className="section-title">Anggaran per Bidang</div>
                        <div style={{ display: "flex", flexDirection: "column", gap: 16 }}>
                            {Object.entries(byBidang)
                                .sort((a, b) => b[1] - a[1])
                                .map(([bidang, amount]) => {
                                    const pct = (amount / total) * 100
                                    return (
                                        <div key={bidang}>
                                            <div style={{ display: "flex", justifyContent: "space-between", fontSize: 13, marginBottom: 4 }}>
                                                <span style={{ fontWeight: 500 }}>{bidang}</span>
                                                <span style={{ color: "var(--gray-500)" }}>{formatCurrency(amount)}</span>
                                            </div>
                                            <div className="progress-bar">
                                                <div className="progress-fill" style={{ width: `${pct}%` }} />
                                            </div>
                                            <div style={{ fontSize: 11, color: "var(--gray-400)", marginTop: 2 }}>
                                                {pct.toFixed(1)}%
                                            </div>
                                        </div>
                                    )
                                })}
                        </div>
                    </div>

                    {/* Table */}
                    <div className="table-container">
                        <div className="table-header">
                            <span className="table-title">Data SPP {year}</span>
                            <Link to="/spp" className="link" style={{ fontSize: 13 }}>Kelola →</Link>
                        </div>
                        <table>
                            <thead>
                                <tr>
                                    <th>Nomor</th>
                                    <th>Tanggal</th>
                                    <th>Kegiatan</th>
                                    <th className="text-right">Jumlah Diminta</th>
                                    <th className="text-center">PDF</th>
                                </tr>
                            </thead>
                            <tbody>
                                {yearData.map(spp => (
                                    <tr key={spp.id}>
                                        <td className="font-medium">{spp.nomor_spp}</td>
                                        <td>{formatDate(spp.tanggal_spp)}</td>
                                        <td className="truncate">{spp.kegiatan}</td>
                                        <td className="text-right">{formatCurrency(spp.jumlah_diminta)}</td>
                                        <td className="text-center">
                                            <Link to={`/spp/${spp.id}`} className="btn btn-primary btn-sm" style={{ padding: "4px 10px" }}>
                                                <Download size={14} />
                                            </Link>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                            <tfoot>
                                <tr>
                                    <td colSpan={3}>Total</td>
                                    <td className="text-right">{formatCurrency(total)}</td>
                                    <td></td>
                                </tr>
                            </tfoot>
                        </table>
                    </div>
                </>
            )}
        </div>
    )
}
