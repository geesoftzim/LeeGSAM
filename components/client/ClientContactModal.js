import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const S = {
  overlay:  { position:"fixed", inset:0, background:"rgba(0,0,0,0.55)", display:"flex", alignItems:"center", justifyContent:"center", zIndex:99999 },
  dialog:   { background:"#f0f0f0", width:620, borderRadius:2, boxShadow:"0 4px 24px rgba(0,0,0,0.45)", display:"flex", flexDirection:"column", fontFamily:"Segoe UI, Arial, sans-serif", fontSize:12, position:"relative", zIndex:100000 },
  titleBar: { background:"#2a5298", color:"#fff", padding:"6px 8px", display:"flex", alignItems:"center", justifyContent:"space-between" },
  titleBtn: { background:"transparent", border:"1px solid rgba(255,255,255,0.4)", color:"#fff", width:20, height:20, cursor:"pointer", fontSize:11, display:"flex", alignItems:"center", justifyContent:"center", borderRadius:1 },
  body:     { padding:"8px 14px 12px", display:"flex", flexDirection:"column", gap:5 },
  section:  { background:"#4a4a4a", color:"#fff", padding:"3px 8px", fontSize:11, fontWeight:"bold", marginTop:6, marginBottom:3 },
  grid2:    { display:"grid", gridTemplateColumns:"1fr 1fr", gap:"4px 16px" },
  row:      { display:"flex", alignItems:"center", gap:6, minHeight:24 },
  label:    { width:112, textAlign:"right", color:"#333", flexShrink:0, fontSize:12 },
  input:    { flex:1, height:22, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#fff" },
  select:   { flex:1, height:24, padding:"1px 4px", border:"1px solid #aaa", borderRadius:1, fontSize:12, background:"#fff" },
  footer:   { display:"flex", justifyContent:"flex-end", gap:8, padding:"8px 14px", borderTop:"1px solid #ccc" },
  btn:      { padding:"4px 20px", border:"1px solid #888", borderRadius:2, cursor:"pointer", fontSize:12, background:"#f0f0f0" },
  btnPrim:  { padding:"4px 20px", border:"1px solid #555", borderRadius:2, cursor:"pointer", fontSize:12, background:"#ddd", fontWeight:"bold" },
  copyBtn:  { padding:"2px 6px", border:"1px solid #aaa", borderRadius:2, cursor:"pointer", fontSize:11, background:"#e5e7eb" },
};

const Row         = ({ label, children }) => <div style={S.row}><span style={S.label}>{label}</span>{children}</div>;
const ModalInput  = ({ value, onChange, ...rest }) => <input  style={S.input}  value={value}  onChange={onChange} {...rest} />;
const ModalSelect = ({ value, onChange, children }) => (
  <select style={S.select} value={value} onChange={onChange}>
    <option value={0}>-- Select --</option>
    {children}
  </select>
);

const EMPTY = {
  fullName: "", contactType: 0, identificationType: 0, identificationNo: "",
  phoneNo: "", mobileNo: "", faxNo: "", emailAddress: "",
  physicalAddress1: "", physicalAddress2: "", physicalAddress3: "", physicalCity: 0, physicalCountry: 0,
  postalAddress1: "",  postalAddress2: "",  postalAddress3: "",  postalCity: 0,  postalCountry: 0,
  contactID: 0,
};

const ClientContactModal = ({ isOpen, onClose, onSave, counterpartyId, initialData }) => {
  const [form, setForm]       = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  const params = useSelector((state) => state.clientparams?.data);

  // Populate form when opening (new → EMPTY, edit → row data)
  useEffect(() => {
    if (!isOpen) return;
    if (initialData) {
      setForm({
        fullName:         initialData.name            || "",
        contactType:      initialData.contactType      || 0,
        identificationType: initialData.identificationType || 0,
        identificationNo: initialData.identificationNo || "",
        phoneNo:          initialData.phoneNo          || "",
        mobileNo:         initialData.phoneNo2         || "",
        faxNo:            initialData.faxNo            || "",
        emailAddress:     initialData.emailAddress     || "",
        physicalAddress1: initialData.physicalAddress  || "",
        physicalAddress2: initialData.physicalAddress2 || "",
        physicalAddress3: initialData.physicalAddress3 || "",
        physicalCity:     initialData.physicalCity     || 0,
        physicalCountry:  initialData.physicalCountry  || 0,
        postalAddress1:   initialData.postalAddress    || "",
        postalAddress2:   initialData.postalAddress2   || "",
        postalAddress3:   initialData.postalAddress3   || "",
        postalCity:       initialData.postalCity       || 0,
        postalCountry:    initialData.postalCountry    || 0,
        contactID:        initialData.id               || 0,
      });
    } else {
      setForm(EMPTY);
    }
  }, [isOpen, initialData]);

  const cityRaw         = params?.City || [];
  const physicalCityOpts = useMemo(
    () => cityRaw.filter((c) => c.countryID === form.physicalCountry).map((x) => <option key={x.id} value={x.id}>{x.name}</option>),
    [cityRaw, form.physicalCountry]
  );
  const postalCityOpts = useMemo(
    () => cityRaw.filter((c) => c.countryID === form.postalCountry).map((x) => <option key={x.id} value={x.id}>{x.name}</option>),
    [cityRaw, form.postalCountry]
  );

  if (!isOpen) return null;

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD = (k) => (e) => setForm((p) => ({ ...p, [k]: Number(e.target.value) }));

  const mapOpt = (arr) => (arr || []).map((x) => (
    <option key={x.id ?? x.type} value={x.id ?? x.type}>{x.name ?? x.reason}</option>
  ));

  const countryOptions      = mapOpt(params?.Country || []);
  const isEdit              = (form.contactID || 0) > 0;

  const setPhysicalCountry  = (e) => setForm((p) => ({ ...p, physicalCountry: Number(e.target.value), physicalCity: 0 }));
  const setPostalCountry    = (e) => setForm((p) => ({ ...p, postalCountry:   Number(e.target.value), postalCity:   0 }));
  const copyAddr            = () => setForm((p) => ({
    ...p,
    postalAddress1: p.physicalAddress1, postalAddress2: p.physicalAddress2,
    postalAddress3: p.physicalAddress3, postalCity: p.physicalCity, postalCountry: p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        counterpartyID:      counterpartyId || 0,
        mmCounterpartyID:    0,
        stockBrokerID:       0,
        custodianID:         0,
        transferSecretaryID: 0,
        contactType:         Number(form.contactType)         || 0,
        name:                form.fullName,
        physicalAddress:     form.physicalAddress1,
        physicalAddress2:    form.physicalAddress2,
        physicalAddress3:    form.physicalAddress3,
        physicalCity:        Number(form.physicalCity)        || 0,
        physicalCountry:     Number(form.physicalCountry)     || 0,
        postalAddress:       form.postalAddress1,
        postalAddress2:      form.postalAddress2,
        postalAddress3:      form.postalAddress3,
        postalCity:          Number(form.postalCity)          || 0,
        postalCountry:       Number(form.postalCountry)       || 0,
        phoneNo:             form.phoneNo,
        phoneNo2:            form.mobileNo,
        faxNo:               form.faxNo,
        emailAddress:        form.emailAddress,
        identificationType:  Number(form.identificationType)  || 0,
        identificationNo:    form.identificationNo,
        contactID:           form.contactID || 0,
        update:              isEdit,
        delete:              false,
      };

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CONTACT_CREATE_EX22), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Save failed (${response.status}): ${errText}`);
      }

      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server returned error");

      onSave?.();
    } catch (e) {
      console.error("Contact save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => { setForm(EMPTY); onClose(); };

  return (
    <div style={S.overlay} onClick={(e) => { if (e.target === e.currentTarget) handleClose(); }}>
      <div style={S.dialog}>

        {/* Title bar */}
        <div style={S.titleBar}>
          <span style={{ fontWeight:"bold", fontSize:12 }}>Contact</span>
          <div style={{ display:"flex", gap:2 }}>
            <button style={S.titleBtn}>─</button>
            <button style={S.titleBtn}>□</button>
            <button style={{ ...S.titleBtn, background:"#c0392b", borderColor:"#c0392b" }} onClick={handleClose}>✕</button>
          </div>
        </div>

        <div style={S.body}>

          {/* ── Basic Details ─────────────────────────────────── */}
          <div style={S.section}>Basic Details</div>
          <div style={S.grid2}>
            <Row label="Fullname">
              <ModalInput value={form.fullName} onChange={setF("fullName")} autoFocus />
            </Row>
            <Row label="Identification Type">
              <ModalSelect value={form.identificationType} onChange={setD("identificationType")}>{mapOpt(params?.IdentificationType || [])}</ModalSelect>
            </Row>
            <Row label="Contact Type">
              <ModalSelect value={form.contactType} onChange={setD("contactType")}>{mapOpt(params?.ContactType || [])}</ModalSelect>
            </Row>
            <Row label="Identification No.">
              <ModalInput value={form.identificationNo} onChange={setF("identificationNo")} />
            </Row>
          </div>

          {/* ── Contact Information ───────────────────────────── */}
          <div style={S.section}>Contact Information</div>
          <div style={S.grid2}>
            <Row label="Phone No.">   <ModalInput value={form.phoneNo}      onChange={setF("phoneNo")} /></Row>
            <Row label="Email Address"><ModalInput value={form.emailAddress} onChange={setF("emailAddress")} /></Row>
            <Row label="Mobile No.">  <ModalInput value={form.mobileNo}     onChange={setF("mobileNo")} /></Row>
            <div />
            <Row label="Fax No.">     <ModalInput value={form.faxNo}        onChange={setF("faxNo")} /></Row>
          </div>

          {/* ── Contact Addresses ─────────────────────────────── */}
          <div style={S.section}>Contact Addresses</div>
          <div style={S.grid2}>

            {/* Physical address lines */}
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              <Row label="Physical Address"><ModalInput value={form.physicalAddress1} onChange={setF("physicalAddress1")} /></Row>
              <Row label=""><ModalInput value={form.physicalAddress2} onChange={setF("physicalAddress2")} /></Row>
              <Row label=""><ModalInput value={form.physicalAddress3} onChange={setF("physicalAddress3")} /></Row>
            </div>

            {/* Postal address lines + copy button */}
            <div style={{ display:"flex", flexDirection:"column", gap:4 }}>
              <div style={S.row}>
                <span style={S.label}>Postal Address</span>
                <input style={{ ...S.input, flex:1 }} value={form.postalAddress1} onChange={setF("postalAddress1")} />
                <button style={S.copyBtn} onClick={copyAddr} title="Copy physical to postal">⧉</button>
              </div>
              <Row label=""><ModalInput value={form.postalAddress2} onChange={setF("postalAddress2")} /></Row>
              <Row label=""><ModalInput value={form.postalAddress3} onChange={setF("postalAddress3")} /></Row>
            </div>

            {/* City row */}
            <Row label="City">
              <select style={S.select} value={form.physicalCity} onChange={setD("physicalCity")}>
                <option value={0}>-- Select --</option>
                {physicalCityOpts}
              </select>
            </Row>
            <Row label="City">
              <select style={S.select} value={form.postalCity} onChange={setD("postalCity")}>
                <option value={0}>-- Select --</option>
                {postalCityOpts}
              </select>
            </Row>

            {/* Country row */}
            <Row label="Country">
              <select style={S.select} value={form.physicalCountry} onChange={setPhysicalCountry}>
                <option value={0}>-- Select --</option>
                {countryOptions}
              </select>
            </Row>
            <Row label="Country">
              <select style={S.select} value={form.postalCountry} onChange={setPostalCountry}>
                <option value={0}>-- Select --</option>
                {countryOptions}
              </select>
            </Row>

          </div>
        </div>

        {/* Footer */}
        <div style={S.footer}>
          <button style={{ ...S.btnPrim, opacity: isSaving ? 0.6 : 1 }} onClick={handleSave} disabled={isSaving}>
            {isSaving ? "Saving…" : "Save"}
          </button>
          <button style={S.btn} onClick={handleClose}>Cancel</button>
        </div>

      </div>
    </div>
  );
};

export default ClientContactModal;
