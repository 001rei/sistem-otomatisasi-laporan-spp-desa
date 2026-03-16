
import React from "react"
import { useToast, type ToastType } from "../contexts/ToastContext"
import { X, CheckCircle, AlertCircle, Info } from "lucide-react"

const ToastItem = ({ id, message, type, onRemove }: { id: string, message: string, type: ToastType, onRemove: (id: string) => void }) => {
    let icon = <Info size={18} />
    let bg = "bg-blue-500"

    if (type === "success") {
        icon = <CheckCircle size={18} />
        bg = "var(--success)"
    } else if (type === "error") {
        icon = <AlertCircle size={18} />
        bg = "var(--danger)"
    } else {
        bg = "var(--primary)"
    }

    return (
        <div style={{
            background: "white",
            color: "var(--gray-800)",
            padding: "12px 16px",
            borderRadius: "8px",
            boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
            display: "flex",
            alignItems: "center",
            gap: 12,
            minWidth: 300,
            maxWidth: 400,
            borderLeft: `4px solid ${bg}`,
            animation: "slideIn 0.3s ease",
            marginBottom: 8
        }}>
            <div style={{ color: bg, display: "flex" }}>{icon}</div>
            <div style={{ flex: 1, fontSize: 14, fontWeight: 500 }}>{message}</div>
            <button
                onClick={() => onRemove(id)}
                style={{ background: "none", border: "none", cursor: "pointer", color: "var(--gray-400)", padding: 4 }}
            >
                <X size={14} />
            </button>
        </div>
    )
}

export default function ToastContainer() {
    const { toasts, removeToast } = useToast()

    return (
        <div style={{
            position: "fixed",
            top: 24,
            right: 24,
            zIndex: 9999,
            display: "flex",
            flexDirection: "column",
            alignItems: "flex-end"
        }}>
            {toasts.map(t => (
                <ToastItem key={t.id} {...t} onRemove={removeToast} />
            ))}
        </div>
    )
}
