import { useState, useMemo, useEffect } from "react";
import Modal from "react-modal";
import { FaTimes, FaSave, FaBan } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "@/components/buttons/IconRow.css";
import "./ContactModal.css";

const EMPTY = {
  fullName:"", contactType:0, identificationType:0, identificationNo:"",
  phoneNo:"", mobileNo:"", faxNo:"", emailAddress:"",
  physicalAddress1:"", physicalAddress2:"", physicalAddress3:"", physicalCity:0, physicalCountry:0,
  postalAddress1:"",  postalAddress2:"",  postalAddress3:"",  postalCity:0,  postalCountry:0,
  contactID:0,
};

const ContactModal = ({ isOpen, onClose, onSave, params, counterpartyID, initialData }) => {
  const [form, setForm] = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (isOpen) {
      setForm(initialData ? { ...EMPTY, ...initialData } : { ...EMPTY });
    }
  }, [isOpen, initialData]);

  const cityRaw          = params?.City || [];
  const physicalCityOpts = useMemo(() => cityRaw.filter((c) => c.countryID === form.physicalCountry).map((x) => <option key={x.id} value={x.id}>{x.name}</option>), [cityRaw, form.physicalCountry]);
  const postalCityOpts   = useMemo(() => cityRaw.filter((c) => c.countryID === form.postalCountry).map((x)  => <option key={x.id} value={x.id}>{x.name}</option>), [cityRaw, form.postalCountry]);

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD = (k) => (e) => setForm((p) => ({ ...p, [k]: Number(e.target.value) }));

  const mapOpt = (arr) => (arr || []).map((x) => (
    <option key={x.id ?? x.type} value={x.id ?? x.type}>{x.name ?? x.reason}</option>
  ));

  const countryOptions = mapOpt(params?.Country || []);
  const setPhysicalCountry = (e) => setForm((p) => ({ ...p, physicalCountry: Number(e.target.value), physicalCity: 0 }));
  const setPostalCountry   = (e) => setForm((p) => ({ ...p, postalCountry:   Number(e.target.value), postalCity:   0 }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        counterpartyID:       0,
        mmCounterpartyID:     counterpartyID || 0,
        stockBrokerID:        0,
        custodianID:          0,
        transferSecretaryID:  0,
        contactType:          Number(form.contactType) || 0,
        name:                 form.fullName,
        physicalAddress:      form.physicalAddress1,
        physicalAddress2:     form.physicalAddress2,
        physicalAddress3:     form.physicalAddress3,
        physicalCity:         Number(form.physicalCity) || 0,
        physicalCountry:      Number(form.physicalCountry) || 0,
        postalAddress:        form.postalAddress1,
        postalAddress2:       form.postalAddress2,
        postalAddress3:       form.postalAddress3,
        postalCity:           Number(form.postalCity) || 0,
        postalCountry:        Number(form.postalCountry) || 0,
        phoneNo:              form.phoneNo,
        phoneNo2:             form.mobileNo,
        faxNo:                form.faxNo,
        emailAddress:         form.emailAddress,
        identificationType:   Number(form.identificationType) || 0,
        identificationNo:     form.identificationNo,
        contactID:            form.contactID || 0,
        update:               (form.contactID || 0) > 0,
        delete:               false,
      };

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CONTACT_CREATE_EX2), {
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

      const returnedId = result.data?.ContactID ?? result.data?.contactID ?? result.data?.id;
      if (returnedId) setForm((p) => ({ ...p, contactID: Number(returnedId) }));

      onSave?.(form);
    } catch (e) {
      console.error("Contact save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const handleClose = () => { setForm(EMPTY); onClose(); };

  return (
    <Modal
      isOpen={isOpen}
      onRequestClose={handleClose}
      className="enterprise-modal"
      overlayClassName="enterprise-modal-overlay"
      closeTimeoutMS={300}
      ariaHideApp={false}
      style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999, maxWidth: 651 } }}
    >
      <div className="modal-header">
        <span>Contact</span>
        <button className="modal-close-btn" onClick={handleClose}><FaTimes /></button>
      </div>
      <div style={{ padding: "4px 10px 10px", background: "#f0f0f0" }}>

        {/* Basic Details */}
        <div className="cm-sec-hdr">Basic Details</div>
        <div className="cm-panel">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 12px" }}>
            <div className="cm-row">
              <span className="cm-lbl">Fullname</span>
              <input className="cm-inp" value={form.fullName} onChange={setF("fullName")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Identification Type</span>
              <select className="cm-sel" value={form.identificationType} onChange={setD("identificationType")}>
                <option value={0}>-- Select --</option>
                {mapOpt(params?.IdentificationType || [])}
              </select>
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Contact Type</span>
              <select className="cm-sel" value={form.contactType} onChange={setD("contactType")}>
                <option value={0}>-- Select --</option>
                {mapOpt(params?.ContactType || [])}
              </select>
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Identification No.</span>
              <input className="cm-inp" value={form.identificationNo} onChange={setF("identificationNo")} />
            </div>
          </div>
        </div>

        {/* Contact Information */}
        <div className="cm-sec-hdr">Contact Information</div>
        <div className="cm-panel">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 12px" }}>
            <div className="cm-row">
              <span className="cm-lbl">Phone No.</span>
              <input className="cm-inp" value={form.phoneNo} onChange={setF("phoneNo")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Fax No.</span>
              <input className="cm-inp" value={form.faxNo} onChange={setF("faxNo")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Mobile No.</span>
              <input className="cm-inp" value={form.mobileNo} onChange={setF("mobileNo")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Email Address</span>
              <input className="cm-inp" value={form.emailAddress} onChange={setF("emailAddress")} />
            </div>
          </div>
        </div>

        {/* Contact Addresses */}
        <div className="cm-sec-hdr">Contact Addresses</div>
        <div className="cm-panel">
          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 12px" }}>
            <div className="cm-row">
              <span className="cm-lbl">Physical Address</span>
              <input className="cm-inp" value={form.physicalAddress1} onChange={setF("physicalAddress1")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Country</span>
              <select className="cm-sel" value={form.physicalCountry} onChange={setPhysicalCountry}>
                <option value={0}>-- Select --</option>
                {countryOptions}
              </select>
            </div>
            <div className="cm-row">
              <span className="cm-lbl" />
              <input className="cm-inp" value={form.physicalAddress2} onChange={setF("physicalAddress2")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">City</span>
              <select className="cm-sel" value={form.physicalCity} onChange={setD("physicalCity")}>
                <option value={0}>-- Select --</option>
                {physicalCityOpts}
              </select>
            </div>
          </div>

          <div className="cm-divider" />

          <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 12px" }}>
            <div className="cm-row">
              <span className="cm-lbl">Postal Address</span>
              <input className="cm-inp" value={form.postalAddress1} onChange={setF("postalAddress1")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">Country</span>
              <select className="cm-sel" value={form.postalCountry} onChange={setPostalCountry}>
                <option value={0}>-- Select --</option>
                {countryOptions}
              </select>
            </div>
            <div className="cm-row">
              <span className="cm-lbl" />
              <input className="cm-inp" value={form.postalAddress2} onChange={setF("postalAddress2")} />
            </div>
            <div className="cm-row">
              <span className="cm-lbl">City</span>
              <select className="cm-sel" value={form.postalCity} onChange={setD("postalCity")}>
                <option value={0}>-- Select --</option>
                {postalCityOpts}
              </select>
            </div>
          </div>
        </div>

        {/* Buttons */}
        <div className="modal-actions flex gap-2 justify-end mt-2">
          <ShadcnButton variant="outline" size="sm" className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800" onClick={handleClose}>
            <FaBan className="w-4 h-4 mr-2" /> Cancel
          </ShadcnButton>
          <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white" onClick={handleSave} disabled={isSaving}>
            <FaSave className="w-4 h-4 mr-2" /> {isSaving ? "Saving…" : "Save"}
          </ShadcnButton>
        </div>
      </div>
    </Modal>
  );
};

export default ContactModal;
