import { useState, useEffect } from "react";
import Modal from "react-modal";
import { FaTimes, FaSave, FaBan, FaCalendarAlt } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineOrderDetailsFields  from "../../orders/InLineOrderDetailsFields";
import InLineDatePickerFields    from "../../orders/InLineDatePickerFields";
import "../../buttons/IconRow.css";

const EMPTY = { id: 0, name: "", date: new Date(), recur: false, nonWorking: false, weekly: false, yearly: false };

function HolidayModal({ isOpen, onClose, onSave, holidayData }) {
  const [form, setForm]         = useState(EMPTY);
  const [isSaving, setIsSaving] = useState(false);

  useEffect(() => {
    if (!isOpen) return;
    if (!holidayData) { setForm(EMPTY); return; }
    setForm({
      id:         holidayData.id         || 0,
      name:       holidayData.name       || "",
      date:       holidayData.date ? new Date(holidayData.date) : new Date(),
      recur:      holidayData.recur      ?? false,
      nonWorking: holidayData.nonWorking ?? false,
      weekly:     holidayData.weekly     ?? false,
      yearly:     holidayData.yearly     ?? false,
    });
  }, [isOpen, holidayData]);

  const sf  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const scb = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const handleSave = async () => {
    if (!form.name.trim()) { alert("Name is required."); return; }
    setIsSaving(true);
    try {
      const isUpdate = (form.id || 0) > 0;
      const payload = {
        isUpdate,
        isDelete: false,
        id:         form.id || 0,
        name:       form.name,
        date:       form.date instanceof Date ? form.date.toISOString() : form.date,
        recur:      form.recur,
        nonWorking: form.nonWorking,
        weekly:     form.weekly,
        yearly:     form.yearly,
      };
      const res = await fetch(getApiUrl(API_CONFIG.APPLICATION_SETUP.HOLIDAY_SAVE), {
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
      console.error("Holiday save error:", e);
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
          <FaCalendarAlt /> {holidayData?.id ? "Edit Holiday" : "New Holiday"}
        </h2>
        <button className="modal-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>
      </div>

      <div className="modal-body">

        <div className="card-divider2">Holiday Details</div>
        <div className="flex flex-col gap-1.5 mb-10">
          <InLineOrderDetailsFields name="Name" value={form.name} onInput={sf("name")} />

          <InLineDatePickerFields
            name="Date"
            value={form.date}
            onDateChange={(d) => setForm((p) => ({ ...p, date: d }))}
          />
        </div>

        <div className="card-divider2">Options</div>
        <div className="flex flex-col gap-2 mb-4 pl-2">
          {[
            ["recur",      "Recur"],
            ["nonWorking", "Non-Working"],
            ["weekly",     "Weekly"],
            ["yearly",     "Yearly"],
          ].map(([key, label]) => (
            <label key={key} className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
              <input
                type="checkbox"
                checked={form[key]}
                onChange={(e) => scb(key)(e.target.checked)}
                className="w-3.5 h-3.5"
              />
              {label}
            </label>
          ))}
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

export default HolidayModal;
