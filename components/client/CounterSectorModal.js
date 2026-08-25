import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const S = {
  overlay:  { position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:99999 },
  dialog:   { background:"#f0f0f0", width:460, borderRadius:2, boxShadow:"0 4px 24px rgba(0,0,0,0.45)", display:"flex", flexDirection:"column", fontFamily:"Segoe UI, Arial, sans-serif", fontSize:12 },
  titleBar: { background:"#2a5298", color:"#fff", padding:"6px 8px", display:"flex", alignItems:"center", justifyContent:"space-between" },
  titleBtn: { background:"transparent", border:"1px solid rgba(255,255,255,0.4)", color:"#fff", width:20, height:20, cursor:"pointer", fontSize:11, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:1 },
  body:     { padding:"8px 14px 12px", display:"flex", flexDirection:"column", gap:5 },
  section:  { background:"#4a4a4a", color:"#fff", padding:"3px 8px", fontSize:11, fontWeight:"bold", marginTop:6, marginBottom:3 },
  row:      { display:"flex", alignItems:"center", gap:6, minHeight:24 },
  label:    { width:100, textAlign:"right", color:"#333", flexShrink:0, fontSize:12 },
  input:    { flex:1, height:22, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#fff" },
  inputNum: { flex:1, height:22, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#b8cce4" },
  select:   { flex:1, height:24, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#fff" },
  footer:   { display:"flex", justifyContent:"flex-end", gap:8, padding:"8px 14px", borderTop:"1px solid #ccc" },
  btn:      { padding:"4px 20px", border:"1px solid #888", borderRadius:2, cursor:"pointer", fontSize:12, background:"#f0f0f0" },
  btnPrim:  { padding:"4px 20px", border:"1px solid #555", borderRadius:2, cursor:"pointer", fontSize:12, background:"#ddd", fontWeight:"bold" },
};

const Row = ({ label, children }) => (
  <div style={S.row}>
    <span style={S.label}>{label}</span>
    {children}
  </div>
);

const EMPTY = { counterIndustryType: 0, percentage: 0, global: false, id: 0 };

const CounterSectorModal = ({ isOpen, onClose, onSave, clientId, clientNo, clientName, initialData }) => {
  const [form, setForm]         = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  const clientParamsState = useSelector((state) => state.clientparams);
  const sectorOptions = useMemo(
    () => clientParamsState?.data?.CounterIndustryType || [],
    [clientParamsState]
  );

  // Reset/populate form when modal opens
  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        id:                  initialData.id                  || 0,
        counterIndustryType: initialData.counterIndustryType || 0,
        percentage:          initialData.percentage          || 0,
        global:              !!initialData.global,
      });
    } else {
      setForm(EMPTY);
    }
  }, [isOpen, initialData]);

  if (!isOpen) return null;

  const set = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        id:                  form.id || 0,
        clientID:            clientId,
        counterIndustryType: Number(form.counterIndustryType),
        percentage:          Number(form.percentage),
        global:              form.global,
      };

      const response = await fetch(
        getApiUrl(API_CONFIG.CLIENT.PORT_MODEL_SECTOR_UPDATE),
        {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify(payload),
        }
      );

      if (!response.ok) throw new Error(`Request failed (${response.status})`);
      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Save failed");

      onSave();
    } catch (e) {
      console.error("Save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  return (
    <div style={S.overlay}>
      <div style={S.dialog}>
        {/* Title bar */}
        <div style={S.titleBar}>
          <span>Counter Sector Percentage</span>
          <button style={S.titleBtn} onClick={onClose}>✕</button>
        </div>

        <div style={S.body}>
          {/* Client Details */}
          <div style={S.section}>Client Details</div>
          <Row label="Client">
            <input style={S.input} value={clientName || ""} readOnly />
          </Row>
          <Row label="Client No.">
            <input style={S.input} value={clientNo || 0} readOnly />
          </Row>

          {/* Sector Percentage */}
          <div style={S.section}>Sector Percentage</div>
          <Row label="Sector">
            <select
              style={S.select}
              value={form.counterIndustryType}
              onChange={set("counterIndustryType")}
            >
          
              {sectorOptions.map((item) => (
                <option key={item.type} value={item.type}>
                  {item.name}
                </option>
              ))}
            </select>
          </Row>
          <Row label="Percentage">
            <input
              style={S.inputNum}
              type="number"
              min={0}
              max={100}
              value={form.percentage}
              onChange={set("percentage")}
            />
          </Row>
        </div>

        {/* Footer */}
        <div style={S.footer}>
          <button style={S.btnPrim} onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving..." : "Save"}
          </button>
          <button style={S.btn} onClick={onClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default CounterSectorModal;
