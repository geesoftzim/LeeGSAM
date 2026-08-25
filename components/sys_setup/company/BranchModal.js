import { useState, useMemo, useEffect } from "react";
import Modal from "react-modal";
import { FaTimes, FaSave, FaBan, FaCodeBranch } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineOrderDetailsFields   from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import "../../buttons/IconRow.css";

const EMPTY = {
  id: 0, name: "", code: "", manager: "",
  phoneNo: "", phoneNo2: "", phoneNo3: "", faxNo: "", emailAddress: "",
  physicalAddress1: "", physicalAddress2: "", physicalAddress3: "",
  physicalCity: 0, physicalCountry: 0,
  postalAddress1: "", postalAddress2: "", postalAddress3: "",
  postalCity: 0, postalCountry: 0,
  updatePath: "", usePath: false,
  emailerPath: "", useEmailer: false,
};

function BranchModal({ isOpen, onClose, onSave, branchId }) {
  const [form, setForm]         = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);
  const [isLoading, setIsLoading] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (!branchId) { setForm(EMPTY); return; }
    const fetchView = async () => {
      setIsLoading(true);
      try {
        const res  = await fetch(getApiUrl(API_CONFIG.COMPANY_SETUP.BRANCH_VIEW), {
          method: "POST", headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ branchID: branchId }),
        });
        const json = await res.json();
        const d    = json?.data?.[0];
        if (!d) return;
        setForm({
          id:               d.id               || 0,
          name:             d.name             || "",
          code:             d.code             || "",
          manager:          d.manager          || "",
          phoneNo:          d.phoneNo          || "",
          phoneNo2:         d.phoneNo2         || "",
          phoneNo3:         d.phoneNo3         || "",
          faxNo:            d.faxNo            || "",
          emailAddress:     d.emailAddress     || "",
          physicalAddress1: d.physicalAddress  || "",
          physicalAddress2: d.physicalAddress2 || "",
          physicalAddress3: d.physicalAddress3 || "",
          physicalCity:     d.physicalCity     || 0,
          physicalCountry:  d.physicalCountry  || 0,
          postalAddress1:   d.postalAddress    || "",
          postalAddress2:   d.postalAddress2   || "",
          postalAddress3:   d.postalAddress3   || "",
          postalCity:       d.postalCity       || 0,
          postalCountry:    d.postalCountry    || 0,
          updatePath:       d.updatePath       || "",
          usePath:          d.usePath          ?? false,
          emailerPath:      d.emailerPath      || "",
          useEmailer:       d.useEmailer       ?? false,
        });
      } catch (e) {
        console.error("BranchView fetch error:", e);
      } finally {
        setIsLoading(false);
      }
    };
    fetchView();
  }, [isOpen, branchId]); // eslint-disable-line

  const params              = useSelector((s) => s.clientparams?.data);
  const countryOptions      = useMemo(() => (params?.Country || []).map((x) => ({ label: x.name, value: x.id })), [params]);
  const cityRawData         = useMemo(() => params?.City || [], [params]);
  const physicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.physicalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.physicalCountry]
  );
  const postalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === form.postalCountry).map((x) => ({ label: x.name, value: x.id })),
    [cityRawData, form.postalCountry]
  );

  const sf  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const sd  = (k) => (v)  => setForm((p) => ({ ...p, [k]: Number(v) }));

  const copyAddr = () => setForm((p) => ({
    ...p,
    postalAddress1: p.physicalAddress1, postalAddress2: p.physicalAddress2,
    postalAddress3: p.physicalAddress3, postalCity: p.physicalCity, postalCountry: p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        name:             form.name,            code:       form.code,
        manager:          form.manager,
        phoneNo:          form.phoneNo,         phoneNo2:   form.phoneNo2,
        phoneNo3:         form.phoneNo3,        faxNo:      form.faxNo,
        emailAddress:     form.emailAddress,
        physicalAddress:  form.physicalAddress1,
        physicalAddress2: form.physicalAddress2,
        physicalAddress3: form.physicalAddress3,
        physicalCity:     form.physicalCity     || 0,
        physicalCountry:  form.physicalCountry  || 0,
        postalAddress:    form.postalAddress1,
        postalAddress2:   form.postalAddress2,
        postalAddress3:   form.postalAddress3,
        postalCity:       form.postalCity       || 0,
        postalCountry:    form.postalCountry    || 0,
        updatePath:       form.updatePath,      usePath:    form.usePath,
        emailerPath:      form.emailerPath,     useEmailer: form.useEmailer,
        branchID:         form.id || 0,
        update:           (form.id || 0) > 0,
        delete:           false,
      };
      const res = await fetch(getApiUrl(API_CONFIG.COMPANY_SETUP.BRANCH_CREATE), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setForm(EMPTY);
      onSave?.();
    } catch (e) {
      console.error("Branch save error:", e);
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
          <FaCodeBranch /> {branchId ? "Edit Branch" : "New Branch"}{isLoading ? " — Loading..." : ""}
        </h2>
        <button className="modal-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>
      </div>

      <div className="modal-body">

        {/* Basic Details */}
        <div className="card-divider2">Basic Details</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-10">
          <InLineOrderDetailsFields name="Name"        value={form.name}    onInput={sf("name")} />
          <InLineOrderDetailsFields name="Branch Code" value={form.code}    onInput={sf("code")} />
          <div className="col-span-2">
            <InLineOrderDetailsFields name="Manager"   value={form.manager} onInput={sf("manager")} />
          </div>
        </div>

        {/* Contact Information */}
        <div className="card-divider2">Contact Information</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-6">
          <InLineOrderDetailsFields name="Phone No."     value={form.phoneNo}      onInput={sf("phoneNo")} />
          <InLineOrderDetailsFields name="Fax No."       value={form.faxNo}        onInput={sf("faxNo")} />
          <InLineOrderDetailsFields name="Phone No. (2)" value={form.phoneNo2}     onInput={sf("phoneNo2")} />
          <InLineOrderDetailsFields name="Email Address" value={form.emailAddress} onInput={sf("emailAddress")} />
          <InLineOrderDetailsFields name="Phone No. (3)" value={form.phoneNo3}     onInput={sf("phoneNo3")} />
        </div>

        {/* Contact Addresses */}
        <div className="card-divider2">Contact Addresses</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-6">
          {/* Physical */}
          <div className="flex flex-col gap-1.5">
            <InLineOrderDetailsFields name="Physical Address" value={form.physicalAddress1} onInput={sf("physicalAddress1")} />
            <InLineOrderDetailsFields name=""                 value={form.physicalAddress2} onInput={sf("physicalAddress2")} />
            <InLineOrderDetailsFields name=""                 value={form.physicalAddress3} onInput={sf("physicalAddress3")} />
            <InLineOrderDetailsDropdown name="Country" value={form.physicalCountry} options={countryOptions}
              onSelect={(v) => setForm((p) => ({ ...p, physicalCountry: Number(v), physicalCity: 0 }))} />
            <InLineOrderDetailsDropdown name="City"    value={form.physicalCity}    options={physicalCityOptions}
              onSelect={sd("physicalCity")} />
          </div>
          {/* Postal */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
              <div className="flex-1">
                <InLineOrderDetailsFields name="Postal Address" value={form.postalAddress1} onInput={sf("postalAddress1")} />
              </div>
              <button onClick={copyAddr} title="Copy from Physical"
                className="text-xs border border-gray-300 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded cursor-pointer shrink-0">
                &#x2398;
              </button>
            </div>
            <InLineOrderDetailsFields name=""        value={form.postalAddress2} onInput={sf("postalAddress2")} />
            <InLineOrderDetailsFields name=""        value={form.postalAddress3} onInput={sf("postalAddress3")} />
            <InLineOrderDetailsDropdown name="Country" value={form.postalCountry} options={countryOptions}
              onSelect={(v) => setForm((p) => ({ ...p, postalCountry: Number(v), postalCity: 0 }))} />
            <InLineOrderDetailsDropdown name="City"    value={form.postalCity}   options={postalCityOptions}
              onSelect={sd("postalCity")} />
          </div>
        </div>

        {/* Application Update */}
        <div className="card-divider2">Application Update</div>
        <div className="mb-4">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="flex-1">
              <InLineOrderDetailsFields name="Path" value={form.updatePath} onInput={sf("updatePath")} />
            </div>
            <button className="text-xs border border-gray-300 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded cursor-pointer shrink-0">...</button>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pl-2">
            <input type="checkbox" checked={form.usePath} onChange={(e) => setForm((p) => ({ ...p, usePath: e.target.checked }))} />
            Use path
          </label>
        </div>

        {/* E-mailer */}
        <div className="card-divider2 mt-6">E-mailer</div>
        <div className="mb-14">
          <div className="flex items-center gap-2 mb-1.5">
            <div className="flex-1">
              <InLineOrderDetailsFields name="Path" value={form.emailerPath} onInput={sf("emailerPath")} />
            </div>
            <button className="text-xs border border-gray-300 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded cursor-pointer shrink-0">...</button>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-600 cursor-pointer pl-2">
            <input type="checkbox" checked={form.useEmailer} onChange={(e) => setForm((p) => ({ ...p, useEmailer: e.target.checked }))} />
            Use E-mailer
          </label>
        </div>

        {/* Footer */}
        <div className="modal-actions flex gap-2 justify-end mt-4">
          <ShadcnButton
            variant="outline"
            size="sm"
            className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
            onClick={handleClose}
          >
            <FaBan className="w-4 h-4 mr-2" />
            Cancel
          </ShadcnButton>
          <ShadcnButton
            size="sm"
            className="bg-blue-600 hover:bg-blue-700 text-white"
            disabled={isSaving}
            onClick={handleSave}
          >
            <FaSave className="w-4 h-4 mr-2" />
            {isSaving ? "Saving..." : "Save"}
          </ShadcnButton>
        </div>

      </div>
    </Modal>
  );
}

export default BranchModal;
