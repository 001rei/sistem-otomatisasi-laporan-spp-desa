import { Link, useLocation } from "react-router-dom"
import { LayoutDashboard, ClipboardList, FileBarChart } from "lucide-react"

const navItems = [
    { path: "/", icon: LayoutDashboard, label: "Dashboard" },
    { path: "/spp", icon: ClipboardList, label: "Data SPP" },
    { path: "/laporan", icon: FileBarChart, label: "Laporan" },
]

export default function Sidebar() {
    const location = useLocation()

    const isActive = (path: string) => {
        if (path === "/") return location.pathname === "/"
        return location.pathname.startsWith(path)
    }

    return (
        <aside className="sidebar">
            <div className="sidebar-header">
                <div className="sidebar-logo">
                    <div className="sidebar-logo-icon">
                        <ClipboardList size={18} />
                    </div>
                    <span className="sidebar-logo-text">SPP Desa</span>
                </div>
            </div>

            <nav className="sidebar-nav">
                {navItems.map((item) => (
                    <Link
                        key={item.path}
                        to={item.path}
                        className={`nav-item ${isActive(item.path) ? "active" : ""}`}
                    >
                        <item.icon size={18} />
                        {item.label}
                    </Link>
                ))}
            </nav>

            <div className="sidebar-footer">
                Sistem Pencatatan SPP
            </div>
        </aside>
    )
}
