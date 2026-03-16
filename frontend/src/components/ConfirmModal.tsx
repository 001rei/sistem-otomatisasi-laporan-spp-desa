import { AlertTriangle, X } from "lucide-react"

interface Props {
    isOpen: boolean
    title: string
    message: string
    confirmText?: string
    cancelText?: string
    onConfirm: () => void
    onCancel: () => void
    danger?: boolean
}

export default function ConfirmModal({
    isOpen,
    title,
    message,
    confirmText = "Hapus",
    cancelText = "Batal",
    onConfirm,
    onCancel,
    danger = true
}: Props) {
    if (!isOpen) return null

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div
                className="modal-content"
                onClick={e => e.stopPropagation()}
                style={{ maxWidth: 400, textAlign: "center" }}
            >
                <button className="modal-close" onClick={onCancel}>
                    <X size={18} />
                </button>

                <div style={{ padding: "24px 20px" }}>
                    {/* Icon */}
                    <div style={{
                        width: 56,
                        height: 56,
                        borderRadius: "50%",
                        background: danger ? "#fee2e2" : "#fef3c7",
                        display: "flex",
                        alignItems: "center",
                        justifyContent: "center",
                        margin: "0 auto 16px"
                    }}>
                        <AlertTriangle size={28} color={danger ? "#dc2626" : "#d97706"} />
                    </div>

                    {/* Title */}
                    <h3 style={{
                        margin: "0 0 8px",
                        fontSize: 18,
                        fontWeight: 600,
                        color: "var(--gray-800)"
                    }}>
                        {title}
                    </h3>

                    {/* Message */}
                    <p style={{
                        margin: "0 0 24px",
                        fontSize: 14,
                        color: "var(--gray-600)",
                        lineHeight: 1.5
                    }}>
                        {message}
                    </p>

                    {/* Buttons */}
                    <div style={{ display: "flex", gap: 12, justifyContent: "center" }}>
                        <button
                            className="btn btn-secondary"
                            onClick={onCancel}
                            style={{ minWidth: 100 }}
                        >
                            {cancelText}
                        </button>
                        <button
                            className={`btn ${danger ? "btn-danger" : "btn-primary"}`}
                            onClick={onConfirm}
                            style={{ minWidth: 100 }}
                        >
                            {confirmText}
                        </button>
                    </div>
                </div>
            </div>
        </div>
    )
}
