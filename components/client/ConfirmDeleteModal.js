const ConfirmDeleteModal = ({ isOpen, onConfirm, onCancel }) => {
  if (!isOpen) return null;

  const S = {
    overlay: {
      position: "fixed", inset: 0, background: "rgba(0,0,0,0.25)",
      display: "flex", alignItems: "center", justifyContent: "center", zIndex: 100001,
    },
    dialog: {
      background: "#fff", width: 380, borderRadius: 8,
      boxShadow: "0 8px 32px rgba(0,0,0,0.22), 0 1.5px 4px rgba(0,0,0,0.10)",
      display: "flex", flexDirection: "column",
      fontFamily: "Segoe UI, Arial, sans-serif", fontSize: 13,
      position: "relative", zIndex: 100002,
    },
    titleBar: {
      display: "flex", alignItems: "center", justifyContent: "space-between",
      padding: "10px 14px 8px",
      borderBottom: "1px solid #e5e5e5",
    },
    titleText: { fontSize: 13, color: "#1a1a1a", fontWeight: 400 },
    closeBtn: {
      background: "transparent", border: "none", cursor: "pointer",
      fontSize: 16, color: "#555", lineHeight: 1, padding: "0 2px",
      borderRadius: 4,
    },
    body: {
      display: "flex", alignItems: "flex-start", gap: 14,
      padding: "20px 20px 16px",
    },
    icon: { fontSize: 32, lineHeight: 1, flexShrink: 0, marginTop: 2 },
    message: { fontSize: 13, color: "#1a1a1a", lineHeight: 1.5 },
    footer: {
      display: "flex", justifyContent: "flex-end", gap: 8,
      padding: "0 16px 14px",
    },
    btnYes: {
      padding: "5px 22px", fontSize: 13, borderRadius: 4, cursor: "pointer",
      background: "#fff", border: "1.5px solid #0067c0", color: "#0067c0", fontWeight: 400,
    },
    btnNo: {
      padding: "5px 22px", fontSize: 13, borderRadius: 4, cursor: "pointer",
      background: "#fff", border: "1px solid #c0c0c0", color: "#1a1a1a", fontWeight: 400,
    },
  };

  return (
    <div style={S.overlay} onClick={(e) => { if (e.target === e.currentTarget) onCancel(); }}>
      <div style={S.dialog}>

        <div style={S.titleBar}>
          <span style={S.titleText}>Warning</span>
          <button style={S.closeBtn} onClick={onCancel}>✕</button>
        </div>

        <div style={S.body}>
          <span style={S.icon}>⚠️</span>
          <span style={S.message}>Are you sure you want to permanently remove this record?</span>
        </div>

        <div style={S.footer}>
          <button style={S.btnYes} onClick={onConfirm}>Yes</button>
          <button style={S.btnNo}  onClick={onCancel}>No</button>
        </div>

      </div>
    </div>
  );
};

export default ConfirmDeleteModal;
