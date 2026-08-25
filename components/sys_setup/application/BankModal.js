import { useState, useMemo, useEffect } from "react";
import Modal from "react-modal";
import { FaTimes, FaSave, FaBan, FaUniversity } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineOrderDetailsFields   from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import "../../buttons/IconRow.css";

const EMPTY = {
  id: 0,
  name: "", branchName: "", branchNo: "",
  physicalAddress: "", physicalAddress2: "", physicalAddress3: "",
  physicalCity: "", physicalCountry: "",
  postalAddress: "", postalAddress2: "", postalAddress3: "",
  postalCity: "", postalCountry: "",
  phoneNo: "", phoneNo2: "", phoneNo3: "",
  faxNo: "", emailAddress: "",
  bankAccountNumber: "", fullname: "", sortCode: "", swiftCode: "",
};

function BankModal({ isOpen, onClose, onSave, bankData }) {
  const [form, setForm]         = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (!bankData) { setForm(EMPTY); return; }
    setForm({
      id:                bankData.id                || 0,
      name:              bankData.name              || "",
      branchName:        bankData.branchName        || "",
      branchNo:          bankData.branchNo          || "",
      physicalAddress:   bankData.physicalAddress   || "",
      physicalAddress2:  bankData.physicalAddress2  || "",
      physicalAddress3:  bankData.physicalAddress3  || "",
      physicalCity:      bankData.physicalCity    != null ? String(bankData.physicalCity)    : "",
      physicalCountry:   bankData.physicalCountry != null ? String(bankData.physicalCountry) : "",
      postalAddress:     bankData.postalAddress     || "",
      postalAddress2:    bankData.postalAddress2    || "",
      postalAddress3:    bankData.postalAddress3    || "",
      postalCity:        bankData.postalCity      != null ? String(bankData.postalCity)      : "",
      postalCountry:     bankData.postalCountry   != null ? String(bankData.postalCountry)   : "",
      phoneNo:           bankData.phoneNo           || "",
      phoneNo2:          bankData.phoneNo2          || "",
      phoneNo3:          bankData.phoneNo3          || "",
      faxNo:             bankData.faxNo             || "",
      emailAddress:      bankData.emailAddress      || "",
      bankAccountNumber: bankData.bankAccountNumber || "",
      fullname:          bankData.fullname          || "",
      sortCode:          bankData.sortCode          || "",
      swiftCode:         bankData.swiftCode         || "",
    });
  }, [isOpen, bankData]);

  const params              = useSelector((s) => s.clientparams?.data);
  const countryOptions      = useMemo(() => (params?.Country || []).map((x) => ({ label: x.name, value: String(x.id) })), [params]);
  const cityRawData         = useMemo(() => params?.City || [], [params]);
  const physicalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === Number(form.physicalCountry)).map((x) => ({ label: x.name, value: String(x.id) })),
    [cityRawData, form.physicalCountry]
  );
  const postalCityOptions = useMemo(
    () => cityRawData.filter((c) => c.countryID === Number(form.postalCountry)).map((x) => ({ label: x.name, value: String(x.id) })),
    [cityRawData, form.postalCountry]
  );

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
        id:                form.id || 0,
        insertBit:         !isUpdate,
        updateBit:         isUpdate,
        name:              form.name,
        branchName:        form.branchName,
        branchNo:          form.branchNo,
        physicalAddress:   form.physicalAddress,
        physicalAddress2:  form.physicalAddress2,
        physicalAddress3:  form.physicalAddress3,
        physicalCity:      Number(form.physicalCity)    || 0,
        physicalCountry:   Number(form.physicalCountry) || 0,
        postalAddress:     form.postalAddress,
        postalAddress2:    form.postalAddress2,
        postalAddress3:    form.postalAddress3,
        postalCity:        Number(form.postalCity)      || 0,
        postalCountry:     Number(form.postalCountry)   || 0,
        phoneNo:           form.phoneNo,
        phoneNo2:          form.phoneNo2,
        phoneNo3:          form.phoneNo3,
        faxNo:             form.faxNo,
        emailAddress:      form.emailAddress,
        bankAccountNumber: form.bankAccountNumber,
        fullname:          form.fullname,
        sortCode:          form.sortCode,
        swiftCode:         form.swiftCode,
      };
      const res = await fetch(getApiUrl(API_CONFIG.APPLICATION_SETUP.UPDATE_BANK), {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error(`Save failed (${res.status})`);
      const result = await res.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server error");
      setForm(EMPTY);
      onSave?.();
    } catch (e) {
      console.error("Bank save error:", e);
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
          <FaUniversity /> {bankData?.id ? "Edit Bank" : "New Bank"}
        </h2>
        <button className="modal-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>
      </div>

      <div className="modal-body">

        {/* Basic Details */}
        <div className="card-divider2">Basic Details</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-4">
          <InLineOrderDetailsFields name="Name"        value={form.name}       onInput={sf("name")} />

          <InLineOrderDetailsFields name="Branch Name" value={form.branchName} onInput={sf("branchName")} />
          <InLineOrderDetailsFields name="Branch No."  value={form.branchNo}   onInput={sf("branchNo")} />
          <InLineOrderDetailsFields name="Sort Code"   value={form.sortCode}   onInput={sf("sortCode")} />
          <InLineOrderDetailsFields name="Swift Code"  value={form.swiftCode}  onInput={sf("swiftCode")} />
          <div className="col-span-2">
            <InLineOrderDetailsFields name="Account No." value={form.bankAccountNumber} onInput={sf("bankAccountNumber")} />
          </div>
        </div>

        {/* Contact Information */}
        <div className="card-divider2">Contact Information</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-4">
          <InLineOrderDetailsFields name="Phone No."     value={form.phoneNo}      onInput={sf("phoneNo")} />
          <InLineOrderDetailsFields name="Fax No."       value={form.faxNo}        onInput={sf("faxNo")} />
          <InLineOrderDetailsFields name="Phone No. (2)" value={form.phoneNo2}     onInput={sf("phoneNo2")} />
          <InLineOrderDetailsFields name="Email Address" value={form.emailAddress} onInput={sf("emailAddress")} />
          <InLineOrderDetailsFields name="Phone No. (3)" value={form.phoneNo3}     onInput={sf("phoneNo3")} />
        </div>

        {/* Contact Addresses */}
        <div className="card-divider2">Contact Addresses</div>
        <div className="grid grid-cols-2 gap-x-6 gap-y-1.5 mb-4">
          {/* Physical */}
          <div className="flex flex-col gap-1.5">
            <InLineOrderDetailsFields name="Physical Address" value={form.physicalAddress}  onInput={sf("physicalAddress")} />
            <InLineOrderDetailsFields name=""                 value={form.physicalAddress2} onInput={sf("physicalAddress2")} />
            <InLineOrderDetailsFields name=""                 value={form.physicalAddress3} onInput={sf("physicalAddress3")} />
            <InLineOrderDetailsDropdown name="Country" value={form.physicalCountry} options={countryOptions}
              onSelect={(v) => setForm((p) => ({ ...p, physicalCountry: v, physicalCity: "" }))} />
            <InLineOrderDetailsDropdown name="City"    value={form.physicalCity}    options={physicalCityOptions}
              onSelect={(v) => setForm((p) => ({ ...p, physicalCity: v }))} />
          </div>
          {/* Postal */}
          <div className="flex flex-col gap-1.5">
            <div className="flex items-center gap-1">
              <div className="flex-1">
                <InLineOrderDetailsFields name="Postal Address" value={form.postalAddress} onInput={sf("postalAddress")} />
              </div>
              <button onClick={copyAddr} title="Copy from Physical"
                className="text-xs border border-gray-300 bg-gray-100 hover:bg-gray-200 px-2 py-1 rounded cursor-pointer shrink-0">
                &#x2398;
              </button>
            </div>
            <InLineOrderDetailsFields name=""        value={form.postalAddress2} onInput={sf("postalAddress2")} />
            <InLineOrderDetailsFields name=""        value={form.postalAddress3} onInput={sf("postalAddress3")} />
            <InLineOrderDetailsDropdown name="Country" value={form.postalCountry} options={countryOptions}
              onSelect={(v) => setForm((p) => ({ ...p, postalCountry: v, postalCity: "" }))} />
            <InLineOrderDetailsDropdown name="City"    value={form.postalCity}   options={postalCityOptions}
              onSelect={(v) => setForm((p) => ({ ...p, postalCity: v }))} />
          </div>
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

export default BankModal;
