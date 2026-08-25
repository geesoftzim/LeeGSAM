import React, { useState, useEffect, useMemo, useRef } from "react";
import Modal from "react-modal";
import { FaTimes } from "react-icons/fa";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "../buttons/IconRow.css";

const EMPTY = {
  id: 0,
  name: "", mandate: "",
  identificationType: 0, identificationNo: "",
  signatoryType: 0,
  phoneNo: "", phoneNo2: "", phoneNo3: "", faxNo: "", emailAddress: "",
  physicalAddress: "", physicalAddress2: "", physicalAddress3: "",
  physicalCity: 0, physicalCountry: 0,
  postalAddress: "", postalAddress2: "", postalAddress3: "",
  postalCity: 0, postalCountry: 0,
  signature: "", photo: "",
};

const LBL_W = 130;
const inp = {
  flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "2px 5px",
  height: 22, background: "#fff", boxSizing: "border-box", outline: "none",
};
const sel = { ...inp, cursor: "pointer", height: 24, padding: "0 4px" };
const row = { display: "flex", alignItems: "center", padding: "3px 0" };
const lbl = { width: LBL_W, fontSize: 12, color: "#333", flexShrink: 0 };
const twoCol = { display: "grid", gridTemplateColumns: "1fr 1fr", gap: "0 24px", marginBottom: 20 };

function Field({ label, value, onChange }) {
  return (
    <div style={row}>
      <span style={lbl}>{label}</span>
      <input value={value} onChange={onChange} style={inp} />
    </div>
  );
}

function DDField({ label, value, options, onChange }) {
  return (
    <div style={row}>
      <span style={lbl}>{label}</span>
      <select value={value} onChange={(e) => onChange(Number(e.target.value))} style={sel}>
        <option value={0}></option>
        {options.map((o) => <option key={o.value} value={o.value}>{o.label}</option>)}
      </select>
    </div>
  );
}

function TextareaField({ label, value, onChange, rows = 3 }) {
  return (
    <div style={{ ...row, alignItems: "flex-start" }}>
      <span style={{ ...lbl, paddingTop: 4 }}>{label}</span>
      <textarea value={value} onChange={onChange} rows={rows}
        style={{ flex: 1, fontSize: 12, border: "1px solid #aaa", padding: "2px 5px", background: "#fff", boxSizing: "border-box", outline: "none", resize: "vertical" }} />
    </div>
  );
}

function SignatoryModal({ isOpen, onClose, onSave, signatoryData, clientId }) {
  const [form, setForm]         = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const sigRef   = useRef(null);
  const photoRef = useRef(null);

  const handleFileChange = (key) => (e) => {
    const file = e.target.files[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => setForm((p) => ({ ...p, [key]: reader.result }));
    reader.readAsDataURL(file);
  };

  const params         = useSelector((s) => s.clientparams?.data);
  const countryOptions = useMemo(
    () => (params?.Country || []).map((x) => ({ label: x.name, value: x.id })),
    [params]
  );
  const cityRawData = useMemo(() => params?.City || [], [params]);
  const physicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.physicalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.physicalCountry]
  );
  const postalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.postalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.postalCountry]
  );
  const idTypeOptions = useMemo(
    () => (params?.IdentificationType || []).map((x) => ({ label: x.name, value: x.type ?? x.id })),
    [params]
  );
  const signatoryTypeOptions = useMemo(
    () => (params?.SignatoryType || []).map((x) => ({ label: x.name, value: x.type ?? x.id })),
    [params]
  );

  useEffect(() => {
    if (!isOpen) return;
    if (!signatoryData) { setForm(EMPTY); return; }
    setForm({
      id:                 signatoryData.id                || 0,
      name:               signatoryData.name              || "",
      mandate:            signatoryData.mandate           || "",
      identificationType: signatoryData.identificationType || 0,
      identificationNo:   signatoryData.identificationNo  || "",
      signatoryType:      signatoryData.signatoryType      || 0,
      phoneNo:            signatoryData.phoneNo            || "",
      phoneNo2:           signatoryData.phoneNo2           || "",
      phoneNo3:           signatoryData.phoneNo3           || "",
      faxNo:              signatoryData.faxNo              || "",
      emailAddress:       signatoryData.emailAddress       || "",
      physicalAddress:    signatoryData.physicalAddress    || "",
      physicalAddress2:   signatoryData.physicalAddress2   || "",
      physicalAddress3:   signatoryData.physicalAddress3   || "",
      physicalCity:       signatoryData.physicalCity       || 0,
      physicalCountry:    signatoryData.physicalCountry    || 0,
      postalAddress:      signatoryData.postalAddress      || "",
      postalAddress2:     signatoryData.postalAddress2     || "",
      postalAddress3:     signatoryData.postalAddress3     || "",
      postalCity:         signatoryData.postalCity         || 0,
      postalCountry:      signatoryData.postalCountry      || 0,
      signature:          signatoryData.signature          || "",
      photo:              signatoryData.photo              || "",
    });
  }, [isOpen, signatoryData]);

  const sf = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));

  const copyAddr = () => setForm((p) => ({
    ...p,
    postalAddress:  p.physicalAddress,  postalAddress2:  p.physicalAddress2,
    postalAddress3: p.physicalAddress3, postalCity:      p.physicalCity,
    postalCountry:  p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const isUpdate = (form.id || 0) > 0;
      const payload = {
        signatoryID:        form.id || 0,
        counterpartyID:     clientId || 0,
        name:               form.name,
        mandate:            form.mandate,
        identificationType: form.identificationType || 0,
        identificationNo:   form.identificationNo,
        signatoryType:      form.signatoryType || 0,
        phoneNo:            form.phoneNo,
        phoneNo2:           form.phoneNo2,
        phoneNo3:           form.phoneNo3,
        faxNo:              form.faxNo,
        emailAddress:       form.emailAddress,
        physicalAddress:    form.physicalAddress,
        physicalAddress2:   form.physicalAddress2,
        physicalAddress3:   form.physicalAddress3,
        physicalCity:       form.physicalCity    || 0,
        physicalCountry:    form.physicalCountry || 0,
        postalAddress:      form.postalAddress,
        postalAddress2:     form.postalAddress2,
        postalAddress3:     form.postalAddress3,
        postalCity:         form.postalCity    || 0,
        postalCountry:      form.postalCountry || 0,
        signature:          form.signature,
        photo:              form.photo,
        update:             isUpdate,
        delete:             false,
      };
      const res = await fetch(getApiUrl(API_CONFIG.CLIENT.SIGNATORY_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setForm(EMPTY);
      onSave?.();
    } catch (e) {
      console.error("Signatory save error:", e);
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
      closeTimeoutMS={300}
      ariaHideApp={false}
      style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999 } }}
    >
      <div className="modal-header">
        <h2 className="modal-title">
          Signatory{isLoading ? " — Loading..." : ""}
        </h2>
        <button className="modal-close-btn" onClick={handleClose}><FaTimes /></button>
      </div>

      <div className="modal-body" style={{ minWidth: 700 }}>

        {/* Basic Details */}
        <div className="card-divider2">Basic Details</div>
        <div style={twoCol}>
          <div>
            <Field    label="Fullname"            value={form.name}               onChange={sf("name")} />
            <DDField  label="Identification Type" value={form.identificationType} options={idTypeOptions}        onChange={(v) => setForm((p) => ({ ...p, identificationType: v }))} />
            <Field    label="Identification No."  value={form.identificationNo}   onChange={sf("identificationNo")} />
            <DDField  label="Signatory Type"      value={form.signatoryType}      options={signatoryTypeOptions} onChange={(v) => setForm((p) => ({ ...p, signatoryType: v }))} />
          </div>
          <div>
            <TextareaField label="Mandate" value={form.mandate} onChange={sf("mandate")} rows={5} />
          </div>
        </div>

        {/* Contact Information */}
        <div className="card-divider2 mt-3">Contact Information</div>
        <div style={twoCol}>
          <Field label="Phone No."     value={form.phoneNo}      onChange={sf("phoneNo")} />
          <Field label="Email Address" value={form.emailAddress} onChange={sf("emailAddress")} />
          <Field label="Mobile No."    value={form.phoneNo2}     onChange={sf("phoneNo2")} />
          <Field label="Fax No."       value={form.faxNo}        onChange={sf("faxNo")} />
        </div>

        {/* Contact Addresses */}
        <div className="card-divider2 mt-3">Contact Addresses</div>
        <div style={twoCol}>
          {/* Physical */}
          <div>
            <Field label="Physical Address" value={form.physicalAddress}  onChange={sf("physicalAddress")} />
            <div style={{ ...row, paddingLeft: LBL_W }}>
              <input value={form.physicalAddress2} onChange={sf("physicalAddress2")} style={inp} />
            </div>
            <div style={{ ...row, paddingLeft: LBL_W }}>
              <input value={form.physicalAddress3} onChange={sf("physicalAddress3")} style={inp} />
            </div>
          </div>
          {/* Postal */}
          <div>
            <div style={row}>
              <span style={lbl}>Postal Address</span>
              <input value={form.postalAddress} onChange={sf("postalAddress")} style={{ ...inp, marginRight: 4 }} />
              <button onClick={copyAddr} title="Copy from Physical"
                style={{ border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer", padding: "1px 4px", fontSize: 14, lineHeight: 1 }}>
                &#x2398;
              </button>
            </div>
            <div style={{ ...row, paddingLeft: LBL_W }}>
              <input value={form.postalAddress2} onChange={sf("postalAddress2")} style={inp} />
            </div>
            <div style={{ ...row, paddingLeft: LBL_W }}>
              <input value={form.postalAddress3} onChange={sf("postalAddress3")} style={inp} />
            </div>
          </div>
        </div>

        <div style={{ ...twoCol, marginTop: 6 }}>
          <DDField label="City"    value={form.physicalCity}    options={physicalCityOptions} onChange={(v) => setForm((p) => ({ ...p, physicalCity: v }))} />
          <DDField label="City"    value={form.postalCity}      options={postalCityOptions}   onChange={(v) => setForm((p) => ({ ...p, postalCity: v }))} />
          <DDField label="Country" value={form.physicalCountry} options={countryOptions}      onChange={(v) => setForm((p) => ({ ...p, physicalCountry: v, physicalCity: 0 }))} />
          <DDField label="Country" value={form.postalCountry}   options={countryOptions}      onChange={(v) => setForm((p) => ({ ...p, postalCountry: v, postalCity: 0 }))} />
        </div>

        {/* Signature & Photo */}
        <div className="card-divider2 mt-3">Signature &amp; Photo</div>
        <div style={twoCol}>
          {/* Signature */}
          <div>
            <div style={row}>
              <span style={lbl}>Signature</span>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
                <button onClick={() => sigRef.current.click()}
                  style={{ fontSize: 11, padding: "2px 8px", border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer" }}>
                  Browse...
                </button>
                {form.signature && (
                  <button onClick={() => setForm((p) => ({ ...p, signature: "" }))}
                    style={{ fontSize: 11, padding: "2px 6px", border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer" }}>
                    Clear
                  </button>
                )}
                <input ref={sigRef} type="file" accept="image/*" style={{ display: "none" }}
                  onChange={handleFileChange("signature")} />
              </div>
            </div>
            {form.signature && (
              <div style={{ paddingLeft: LBL_W, marginTop: 4 }}>
                <img src={form.signature} alt="Signature" style={{ maxHeight: 70, maxWidth: "100%", border: "1px solid #ccc", background: "#fafafa" }} />
              </div>
            )}
          </div>
          {/* Photo */}
          <div>
            <div style={row}>
              <span style={lbl}>Photo</span>
              <div style={{ flex: 1, display: "flex", alignItems: "center", gap: 6 }}>
                <button onClick={() => photoRef.current.click()}
                  style={{ fontSize: 11, padding: "2px 8px", border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer" }}>
                  Browse...
                </button>
                {form.photo && (
                  <button onClick={() => setForm((p) => ({ ...p, photo: "" }))}
                    style={{ fontSize: 11, padding: "2px 6px", border: "1px solid #aaa", background: "#e8e8e8", cursor: "pointer" }}>
                    Clear
                  </button>
                )}
                <input ref={photoRef} type="file" accept="image/*" style={{ display: "none" }}
                  onChange={handleFileChange("photo")} />
              </div>
            </div>
            {form.photo && (
              <div style={{ paddingLeft: LBL_W, marginTop: 4 }}>
                <img src={form.photo} alt="Photo" style={{ maxHeight: 90, maxWidth: "100%", border: "1px solid #ccc", background: "#fafafa" }} />
              </div>
            )}
          </div>
        </div>

      </div>

      <div className="modal-actions">
        <button className="modal-btn modal-btn-primary" onClick={handleSave} disabled={isSaving}>
          {isSaving ? "Saving..." : "Save"}
        </button>
        <button className="modal-btn" onClick={handleClose}>
          Cancel
        </button>
      </div>
    </Modal>
  );
}

export default SignatoryModal;
