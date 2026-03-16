import { useEffect, useState } from "react"
import { Link } from "react-router-dom"
import { api } from "../services/api"
import type { Spp } from "../types/spp"
import { formatCurrency, formatDate } from "../utils/format"
import { Search, Plus, Eye, Edit, Trash2, ChevronLeft, ChevronRight, X } from "lucide-react"
import ConfirmModal from "../components/ConfirmModal"

const ITEMS_PER_PAGE = 10

export default function SppList() {
    const [data, setData] = useState<Spp[]>([])
    const [loading, setLoading] = useState(true)

    // Filter State
    const [search, setSearch] = useState("")
    const [yearFilter, setYearFilter] = useState("")
    const [bidangFilter, setBidangFilter] = useState("")
    const [startDate, setStartDate] = useState("")
    const [endDate, setEndDate] = useState("")

    // Pagination State
    const [currentPage, setCurrentPage] = useState(1)
    const [totalPages, setTotalPages] = useState(1)
    const [totalItems, setTotalItems] = useState(0)

    // Options State
    const [yearOptions, setYearOptions] = useState<string[]>([])
    const [bidangOptions, setBidangOptions] = useState<string[]>([])

    // Delete confirmation modal state
    const [deleteModalOpen, setDeleteModalOpen] = useState(false)
    const [deleteTarget, setDeleteTarget] = useState<{ id: number; nomor: string } | null>(null)

    // Load filter options on mount
    useEffect(() => {
        loadOptions()
    }, [])

    // Load data when filters or page change (with debounce for text search)
    useEffect(() => {
        const timer = setTimeout(() => {
            loadData()
        }, 300)
        return () => clearTimeout(timer)
    }, [search, yearFilter, bidangFilter, startDate, endDate, currentPage])

    // Reset to page 1 when filters change
    useEffect(() => {
        setCurrentPage(1)
    }, [search, yearFilter, bidangFilter, startDate, endDate])

    async function loadOptions() {
        try {
            const [years, bidangs] = await Promise.all([
                api.getSppYears(),
                api.getSppBidang()
            ])
            setYearOptions(years)
            setBidangOptions(bidangs)
        } catch (err) {
            console.error("Failed to load options:", err)
        }
    }

    async function loadData() {
        setLoading(true)
        try {
            const result = await api.searchSpp({
                keyword: search,
                year: yearFilter,
                bidang: bidangFilter,
                startDate,
                endDate,
                page: currentPage,
                limit: ITEMS_PER_PAGE
            })
            setData(result.data)
            setTotalPages(result.totalPages)
            setTotalItems(result.total)
        } catch (err) {
            console.error("Failed to load data:", err)
        } finally {
            setLoading(false)
        }
    }

    function openDeleteModal(id: number, nomor: string) {
        setDeleteTarget({ id, nomor })
        setDeleteModalOpen(true)
    }

    async function handleDelete() {
        if (!deleteTarget) return
        try {
            await api.deleteSpp(deleteTarget.id)
            loadData() // Reload current page
        } catch (err) {
            alert("Gagal menghapus")
        } finally {
            setDeleteModalOpen(false)
            setDeleteTarget(null)
        }
    }

    function goToPage(page: number) {
        if (page >= 1 && page <= totalPages) {
            setCurrentPage(page)
        }
    }

    function getPageNumbers() {
        const pages: (number | string)[] = []
        const showPages = 5

        if (totalPages <= showPages) {
            for (let i = 1; i <= totalPages; i++) pages.push(i)
        } else {
            if (currentPage <= 3) {
                for (let i = 1; i <= 4; i++) pages.push(i)
                pages.push("...")
                pages.push(totalPages)
            } else if (currentPage >= totalPages - 2) {
                pages.push(1)
                pages.push("...")
                for (let i = totalPages - 3; i <= totalPages; i++) pages.push(i)
            } else {
                pages.push(1)
                pages.push("...")
                pages.push(currentPage - 1)
                pages.push(currentPage)
                pages.push(currentPage + 1)
                pages.push("...")
                pages.push(totalPages)
            }
        }
        return pages
    }

    function clearFilters() {
        setSearch("")
        setYearFilter("")
        setBidangFilter("")
        setStartDate("")
        setEndDate("")
    }

    const hasFilters = search || yearFilter || bidangFilter || startDate || endDate

    return (
        <>
            <div>
                <div className="page-header" style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                    <div>
                        <h1 className="page-title">Data SPP</h1>
                        <p className="page-subtitle">Data SPP yang tercatat</p>
                    </div>
                    <Link to="/spp/new" className="btn btn-primary">
                        <Plus size={16} />
                        Input SPP
                    </Link>
                </div>

                <div className="card" style={{ padding: 16, marginBottom: 24, display: "flex", flexWrap: "wrap", gap: 12, alignItems: "center" }}>
                    {/* Search */}
                    <div className="search-input" style={{ flex: "1 1 200px" }}>
                        <Search size={16} />
                        <input
                            type="text"
                            placeholder="Cari nomor atau kegiatan..."
                            value={search}
                            onChange={(e) => setSearch(e.target.value)}
                        />
                    </div>

                    {/* Filters */}
                    <div style={{ display: "flex", gap: 8, flexWrap: "wrap" }}>
                        <select
                            className="form-select"
                            value={yearFilter}
                            onChange={(e) => setYearFilter(e.target.value)}
                            style={{ width: 140 }}
                        >
                            <option value="">Semua Tahun</option>
                            {yearOptions.map(y => (
                                <option key={y} value={y}>{y}</option>
                            ))}
                        </select>

                        <select
                            className="form-select"
                            value={bidangFilter}
                            onChange={(e) => setBidangFilter(e.target.value)}
                            style={{ width: 140 }}
                        >
                            <option value="">Semua Bidang</option>
                            {bidangOptions.map(b => (
                                <option key={b} value={b}>{b}</option>
                            ))}
                        </select>

                        <div style={{ display: "flex", alignItems: "center", gap: 4, background: "var(--gray-100)", padding: "0 8px", borderRadius: 6, border: "1px solid var(--gray-200)" }}>
                            <input
                                type="date"
                                value={startDate}
                                onChange={e => setStartDate(e.target.value)}
                                style={{ border: "none", background: "transparent", fontSize: 13, padding: "8px 0", width: 110, outline: "none" }}
                            />
                            <span style={{ color: "var(--gray-400)" }}>-</span>
                            <input
                                type="date"
                                value={endDate}
                                onChange={e => setEndDate(e.target.value)}
                                style={{ border: "none", background: "transparent", fontSize: 13, padding: "8px 0", width: 110, outline: "none" }}
                            />
                        </div>

                        {hasFilters && (
                            <button
                                className="btn btn-ghost"
                                onClick={clearFilters}
                                title="Reset Filter"
                                style={{ padding: 8 }}
                            >
                                <X size={16} />
                            </button>
                        )}
                    </div>
                </div>

                <div className="table-container">
                    {loading ? (
                        <div className="empty-state"><p>Memuat...</p></div>
                    ) : data.length === 0 ? (
                        <div className="empty-state">
                            <div className="empty-icon">
                                <Search size={24} />
                            </div>
                            <p className="empty-title">Tidak ditemukan</p>
                            <p className="empty-text">
                                Coba ubah filter pencarian Anda
                            </p>
                            {hasFilters && (
                                <button className="btn btn-secondary" onClick={clearFilters} style={{ marginTop: 12 }}>
                                    Reset Filter
                                </button>
                            )}
                        </div>
                    ) : (
                        <>
                            <div className="table-header">
                                <span style={{ fontSize: 13, color: "var(--gray-500)" }}>
                                    Menampilkan {(currentPage - 1) * ITEMS_PER_PAGE + 1}-{Math.min(currentPage * ITEMS_PER_PAGE, totalItems)} dari {totalItems} data
                                </span>
                            </div>
                            <table>
                                <thead>
                                    <tr>
                                        <th>Nomor SPP</th>
                                        <th>Tanggal</th>
                                        <th>Bidang</th>
                                        <th>Kegiatan</th>
                                        <th className="text-right">Jumlah Diminta</th>
                                        <th className="text-center">Aksi</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {data.map((spp) => (
                                        <tr key={spp.id}>
                                            <td className="font-medium">{spp.nomor_spp}</td>
                                            <td>{formatDate(spp.tanggal_spp)}</td>
                                            <td className="truncate" style={{ maxWidth: 150 }}>{spp.bidang}</td>
                                            <td className="truncate">{spp.kegiatan}</td>
                                            <td className="text-right">{formatCurrency(spp.jumlah_diminta)}</td>
                                            <td>
                                                <div style={{ display: "flex", justifyContent: "center", gap: 4 }}>
                                                    <Link to={`/spp/${spp.id}`} className="btn btn-ghost btn-icon">
                                                        <Eye size={16} />
                                                    </Link>
                                                    <Link to={`/spp/${spp.id}/edit`} className="btn btn-ghost btn-icon">
                                                        <Edit size={16} />
                                                    </Link>
                                                    <button
                                                        className="btn btn-ghost btn-icon btn-danger"
                                                        onClick={() => spp.id && openDeleteModal(spp.id, spp.nomor_spp)}
                                                    >
                                                        <Trash2 size={16} />
                                                    </button>
                                                </div>
                                            </td>
                                        </tr>
                                    ))}
                                </tbody>
                            </table>

                            {/* Pagination */}
                            {totalPages > 1 && (
                                <div style={{
                                    display: "flex",
                                    justifyContent: "center",
                                    alignItems: "center",
                                    gap: 4,
                                    padding: "16px",
                                    borderTop: "1px solid var(--gray-100)"
                                }}>
                                    <button
                                        className="btn btn-ghost btn-icon"
                                        onClick={() => goToPage(currentPage - 1)}
                                        disabled={currentPage === 1}
                                        style={{ opacity: currentPage === 1 ? 0.5 : 1 }}
                                    >
                                        <ChevronLeft size={16} />
                                    </button>

                                    {getPageNumbers().map((page, i) => (
                                        typeof page === "number" ? (
                                            <button
                                                key={i}
                                                className={`btn btn-sm ${currentPage === page ? "btn-primary" : "btn-ghost"}`}
                                                onClick={() => goToPage(page)}
                                                style={{ minWidth: 32 }}
                                            >
                                                {page}
                                            </button>
                                        ) : (
                                            <span key={i} style={{ padding: "0 4px", color: "var(--gray-400)" }}>...</span>
                                        )
                                    ))}

                                    <button
                                        className="btn btn-ghost btn-icon"
                                        onClick={() => goToPage(currentPage + 1)}
                                        disabled={currentPage === totalPages}
                                        style={{ opacity: currentPage === totalPages ? 0.5 : 1 }}
                                    >
                                        <ChevronRight size={16} />
                                    </button>
                                </div>
                            )}
                        </>
                    )}
                </div>
            </div>

            {/* Delete Confirmation Modal */}
            <ConfirmModal
                isOpen={deleteModalOpen}
                title="Hapus SPP?"
                message={`Apakah Anda yakin ingin menghapus SPP ${deleteTarget?.nomor || ""}? Data kwitansi dan lampiran terkait juga akan dihapus.`}
                confirmText="Hapus"
                cancelText="Batal"
                onConfirm={handleDelete}
                onCancel={() => {
                    setDeleteModalOpen(false)
                    setDeleteTarget(null)
                }}
                danger={true}
            />
        </>
    )
}
