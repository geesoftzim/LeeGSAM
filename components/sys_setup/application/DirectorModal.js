import React, { useState, useEffect } from "react";
import Modal from "react-modal";
import { FaTimes, FaSave, FaBan } from "react-icons/fa";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const EMPTY = { id: 0, name: "", capacity: "", directorship: "", comment: "" };

const inp = {
  flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "2px 5px",
  height: 22, background: "#fff", boxSizing: "border-box", outline: "none",
};
const row = { display: "flex", alignItems: "center", padding: "3px 0" };
const lbl = { width: 130, fontSize: 12, color: "#333", flexShrink: 0 };
const secHdr = {
  background: "#d4d0c8", borderTop: "1px solid #808080", borderBottom: "1px solid #808080",
  fontWeight: 700, fontSize: 12, padding: "3px 8px", margin: "6px 0 2px",
};

function Field({ label, value, onChange }) {
  return (
    <div style={row}>
      <span style={lbl}>{label}</span>
      <input value={value} onChange={onChange} style={inp} />
    </div>
  );
}

function DirectorModal({ isOpen, onClose, onSave, directorData }) {
  const [form, setForm]         = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (!directorData) { setForm(EMPTY); return; }
    setForm({
      id:           directorData.id           || 0,
      name:         directorData.name         || "",
      capacity:     directorData.capacity     || "",
      directorship: directorData.directorship || "",
      comment:      directorData.comment      || "",
    });
  }, [isOpen, directorData]);

  const sf = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const handleSave = async () => {
    if (!form.name.trim()) { alert("Name is required."); return; }
    setIsSaving(true);
    try {
      const isUpdate = (form.id || 0) > 0;
      const payload = {
        id:           form.id || 0,
        name:         form.name,
        capacity:     form.capacity,
        directorship: form.directorship,
        comment:      form.comment,
        isUpdate,
      };
      const res = await fetch(getApiUrl(API_CONFIG.APPLICATION_SETUP.DIRECTOR_SAVE), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setForm(EMPTY);
      onSave?.();
    } catch (e) {
      console.error("Director save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => { setForm(EMPTY); onClose?.(); };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      className="enterprise-modal"
      overlayClassName="enterprise-modal-overlay"
      style={{
        overlay: { backgroundColor: "rgba(0,0,0,0.65)", zIndex: 9999 },
        content: { width: 480, maxHeight: "92vh", overflowY: "auto" },
      }}
    >
      <div className="modal-header">
        <span>Director</span>
        <button className="modal-close-btn" onClick={handleClose}><FaTimes /></button>
      </div>

      <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>
        <div style={secHdr}>Director Details</div>
        <div style={{ background: "#fff", border: "1px solid #ccc", padding: "4px 8px", marginBottom: 2 }}>
          <Field label="Name"         value={form.name}         onChange={sf("name")} />
          <Field label="Capacity"     value={form.capacity}     onChange={sf("capacity")} />
          <Field label="Directorship" value={form.directorship} onChange={sf("directorship")} />
          <Field label="Comment"      value={form.comment}      onChange={sf("comment")} />
        </div>

        <div style={{ display: "flex", justifyContent: "flex-end", gap: 8, marginTop: 8 }}>
          <button
            onClick={handleSave}
            disabled={isSaving}
            style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: isSaving ? "not-allowed" : "pointer", minWidth: 70 }}
          >
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button
            onClick={handleClose}
            style={{ background: "#e8e8e8", border: "2px outset #fff", padding: "4px 24px", fontSize: 12, cursor: "pointer", minWidth: 70 }}
          >
            Cancel
          </button>
        </div>
      </div>
    </Modal>
  );
}

export default DirectorModal;
