"use client";
import { useState } from "react";
import {
  DataGrid, Column, FilterRow, SearchPanel,
  Paging, Scrolling, Selection,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const today = () => new Date().toISOString().slice(0, 10);

export default function PRManage() {
  const [propSearch, setPropSearch]   = useState("");
  const [properties, setProperties]   = useState([]);
  const [selectedProp, setSelectedProp] = useState(null);
  const [sections, setSections]       = useState([]);
  const [selectedSection, setSelectedSection] = useState(null);
  const [lease, setLease]             = useState(null);
  const [leaseLoading, setLeaseLoading] = useState(false);
  const [searching, setSearching]     = useState(false);
  const [showLeaseForm, setShowLeaseForm] = useState(false);
  const [saving, setSaving]           = useState(false);
  const [result, setResult]           = useState(null);

  const EMPTY_LEASE = {
    leaseID: 0, tenantID: "", lettableSectionID: "",
    dateSigned: today(), startDate: today(), endDate: today(),
    amtPerSqMeter: "", rentalAmount: "", baseRent: false, grossRent: false,
    agentID: 0, commission: 0, isFlatCommission: false,
    landLord: "", witness: "", witness2: "",
    leaseRenewalDate: today(), comment: "", current: true,
    update: false, delete: false,
  };
  const [leaseForm, setLeaseForm] = useState(EMPTY_LEASE);

  const searchProperties = async () => {
    setSearching(true); setSections([]); setSelectedProp(null); setSelectedSection(null); setLease(null);
    const url = getApiUrl(API_CONFIG.PROPERTY.PROPERTY_SEARCH) + `?name=${encodeURIComponent(propSearch)}`;
    console.log("📋 [PRManage] GET PropertySearch →", url);
    try {
      const res  = await fetch(url);
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRManage] PropertySearch rows:", data.length, data);
      setProperties(data);
    } catch (e) { console.error("❌ [PRManage] PropertySearch error:", e); }
    finally { setSearching(false); }
  };

  const selectProperty = async (p) => {
    setSelectedProp(p); setSelectedSection(null); setLease(null);
    const url = getApiUrl(API_CONFIG.PROPERTY.LETTABLE_SECTION_LISTING);
    const body = { propertyID: p.iD ?? p.id ?? p.ID };
    console.log("📋 [PRManage] POST LettableSectionListing →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      const data = Array.isArray(json.data) ? json.data : [];
      console.log("✅ [PRManage] LettableSectionListing rows:", data.length, data);
      setSections(data);
    } catch (e) { console.error("❌ [PRManage] LettableSectionListing error:", e); }
  };

  const selectSection = async (e) => {
    const row = e.data;
    setSelectedSection(row); setLease(null); setShowLeaseForm(false);
    if (!row.leasID && !row.leasId) return;
    const leaseId = row.leasID ?? row.leasId;
    setLeaseLoading(true);
    const url = getApiUrl(API_CONFIG.PROPERTY.LEASE_VIEW);
    console.log("📋 [PRManage] POST LeaseView →", url, { id: leaseId });
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ id: leaseId }),
      });
      const json = await res.json();
      console.log("✅ [PRManage] LeaseView:", json.data);
      setLease(json.data);
    } catch (e) { console.error("❌ [PRManage] LeaseView error:", e); }
    finally { setLeaseLoading(false); }
  };

  const openLeaseForm = (isEdit) => {
    if (isEdit && lease) {
      setLeaseForm({
        leaseID: lease.id ?? lease.ID, tenantID: lease.tenantID ?? "",
        lettableSectionID: lease.lettableSectionID ?? selectedSection?.id,
        dateSigned: (lease.dateSigned ?? today()).slice(0, 10),
        startDate:  (lease.startDate  ?? today()).slice(0, 10),
        endDate:    (lease.endDate    ?? today()).slice(0, 10),
        amtPerSqMeter: lease.amountPerSqMeter ?? "", rentalAmount: lease.rentalAmount ?? "",
        baseRent: lease.baseRent ?? false, grossRent: lease.grossRent ?? false,
        agentID: lease.agentID ?? 0, commission: lease.commissionPercentage ?? 0,
        isFlatCommission: lease.isFlatCommission ?? false,
        landLord: lease.landLord ?? "", witness: lease.witness ?? "", witness2: lease.witness2 ?? "",
        leaseRenewalDate: (lease.leaseRenewalDate ?? today()).slice(0, 10),
        comment: lease.comment ?? "", current: lease.current ?? true,
        update: true, delete: false,
      });
    } else {
      setLeaseForm({ ...EMPTY_LEASE, lettableSectionID: selectedSection?.id ?? "" });
    }
    setShowLeaseForm(true); setResult(null);
  };

  const saveLease = async () => {
    setSaving(true); setResult(null);
    const url = getApiUrl(API_CONFIG.PROPERTY.LEASE_CREATE);
    const body = {
      ...leaseForm,
      tenantID:         Number(leaseForm.tenantID),
      lettableSectionID:Number(leaseForm.lettableSectionID),
      amtPerSqMeter:    Number(leaseForm.amtPerSqMeter) || 0,
      rentalAmount:     Number(leaseForm.rentalAmount)  || 0,
      agentID:          Number(leaseForm.agentID) || 0,
      commission:       Number(leaseForm.commission) || 0,
    };
    console.log("📋 [PRManage] POST LeaseCreate →", url, body);
    try {
      const res  = await fetch(url, {
        method: "POST", headers: { "Content-Type": "application/json" },
        body: JSON.stringify(body),
      });
      const json = await res.json();
      console.log("✅ [PRManage] LeaseCreate response:", json);
      setResult(json);
      if (json.status === "Ok") { setShowLeaseForm(false); selectedProp && selectProperty(selectedProp); }
    } catch (e) {
      console.error("❌ [PRManage] LeaseCreate error:", e);
      setResult({ status: "Error", message: e.message });
    }
    finally { setSaving(false); }
  };

  const lf = (label, key, type = "text") => (
    <div style={{ display: "flex", flexDirection: "column", gap: 3, minWidth: 140 }}>
      <label style={{ fontSize: 11, color: "#6b7280" }}>{label}</label>
      {type === "checkbox"
        ? <input type="checkbox" checked={!!leaseForm[key]} onChange={e => setLeaseForm(f => ({ ...f, [key]: e.target.checked }))} />
        : <input type={type} value={leaseForm[key] ?? ""} onChange={e => setLeaseForm(f => ({ ...f, [key]: e.target.value }))}
            style={{ padding: "4px 8px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />}
    </div>
  );

  return (
    <div style={{ display: "flex", gap: 12, height: "100%", padding: "12px 16px", overflow: "hidden" }}>
      {/* col 1: property search */}
      <div style={{ width: 220, display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 12, color: "#1e293b" }}>Property</div>
        <div style={{ display: "flex", gap: 4 }}>
          <input value={propSearch} onChange={e => setPropSearch(e.target.value)}
            onKeyDown={e => e.key === "Enter" && searchProperties()}
            placeholder="Search…"
            style={{ flex: 1, padding: "3px 7px", fontSize: 12, border: "1px solid #d1d5db", borderRadius: 4 }} />
          <button onClick={searchProperties} disabled={searching}
            style={{ padding: "3px 8px", fontSize: 11, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
            {searching ? "…" : "Go"}
          </button>
        </div>
        <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "auto" }}>
          {properties.map(p => (
            <div key={p.iD ?? p.id ?? p.ID} onClick={() => selectProperty(p)}
              style={{ padding: "6px 8px", fontSize: 12, cursor: "pointer", borderBottom: "1px solid #f1f5f9",
                background: selectedProp?.iD === p.iD ? "#dbeafe" : "transparent" }}>
              <div style={{ fontWeight: 600 }}>{p.name}</div>
              <div style={{ color: "#94a3b8", fontSize: 11 }}>{p.propertyTypeName}</div>
            </div>
          ))}
          {!properties.length && <p style={{ padding: 8, color: "#9ca3af", fontSize: 11 }}>No results</p>}
        </div>
      </div>

      {/* col 2: sections */}
      <div style={{ width: 280, display: "flex", flexDirection: "column", gap: 8, flexShrink: 0 }}>
        <div style={{ fontWeight: 700, fontSize: 12, color: "#1e293b" }}>
          Lettable Sections {selectedProp ? `— ${selectedProp.name}` : ""}
        </div>
        <div style={{ flex: 1, border: "1px solid #e5e7eb", borderRadius: 6, overflow: "hidden" }}>
          <DataGrid dataSource={sections} showBorders={false} hoverStateEnabled height="100%"
            onRowClick={selectSection} noDataText={selectedProp ? "No sections" : "Select a property"}>
            <Selection mode="single" />
            <Scrolling mode="virtual" />
            <Paging enabled={false} />
            <Column dataField="description"  caption="Section"   width={130} />
            <Column dataField="floor"        caption="Floor"     width={60} />
            <Column dataField="squareMetres" caption="m²"        dataType="number" width={70} />
            <Column dataField="tenant"       caption="Tenant"    width={140} />
            <Column dataField="occupied"     caption="Occupied"  dataType="boolean" width={75} />
          </DataGrid>
        </div>
      </div>

      {/* col 3: lease detail + form */}
      <div style={{ flex: 1, display: "flex", flexDirection: "column", gap: 10, overflow: "auto" }}>
        {/* lease summary */}
        <div style={{ padding: 12, background: "#f8fafc", border: "1px solid #e2e8f0", borderRadius: 6 }}>
          <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: 8 }}>
            <span style={{ fontWeight: 700, fontSize: 13, color: "#1e293b" }}>Current Lease</span>
            {selectedSection && (
              <div style={{ display: "flex", gap: 6 }}>
                <button onClick={() => openLeaseForm(false)}
                  style={{ padding: "3px 10px", fontSize: 11, background: "#10b981", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
                  + New
                </button>
                {lease && <button onClick={() => openLeaseForm(true)}
                  style={{ padding: "3px 10px", fontSize: 11, background: "#f59e0b", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
                  Edit
                </button>}
              </div>
            )}
          </div>
          {leaseLoading && <p style={{ fontSize: 12, color: "#9ca3af" }}>Loading lease…</p>}
          {!selectedSection && <p style={{ fontSize: 12, color: "#9ca3af" }}>Select a section to view its lease.</p>}
          {selectedSection && !lease && !leaseLoading && <p style={{ fontSize: 12, color: "#9ca3af" }}>No current lease on this section.</p>}
          {lease && !leaseLoading && (
            <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "4px 20px", fontSize: 12 }}>
              {[
                ["Tenant",         lease.tenant],
                ["Section",        lease.description],
                ["Start Date",     lease.startDate?.slice(0,10)],
                ["End Date",       lease.endDate?.slice(0,10)],
                ["Rental Amount",  lease.rentalAmount?.toFixed(2)],
                ["Amt / m²",       lease.amountPerSqMeter?.toFixed(4)],
                ["Commission %",   lease.commissionPercentage?.toFixed(4)],
                ["Flat Commission",lease.isFlatCommission ? "Yes" : "No"],
                ["Base Rent",      lease.baseRent ? "Yes" : "No"],
                ["Gross Rent",     lease.grossRent ? "Yes" : "No"],
                ["Agent",          lease.agentName],
                ["Current",        lease.current ? "Yes" : "No"],
              ].map(([l, v]) => (
                <div key={l} style={{ display: "flex", gap: 8 }}>
                  <span style={{ color: "#6b7280", flexShrink: 0, width: 120 }}>{l}</span>
                  <span style={{ fontWeight: 500, color: "#111827" }}>{v ?? "—"}</span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* lease form */}
        {showLeaseForm && (
          <div style={{ padding: 14, background: "#fff", border: "1px solid #e2e8f0", borderRadius: 6 }}>
            <div style={{ fontWeight: 700, fontSize: 13, color: "#1e293b", marginBottom: 12 }}>
              {leaseForm.update ? "Edit Lease" : "New Lease"}
            </div>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 10 }}>
              {lf("Tenant ID",         "tenantID",         "number")}
              {lf("Section ID",        "lettableSectionID","number")}
              {lf("Date Signed",       "dateSigned",       "date")}
              {lf("Start Date",        "startDate",        "date")}
              {lf("End Date",          "endDate",          "date")}
              {lf("Rental Amount",     "rentalAmount",     "number")}
              {lf("Amt / m²",          "amtPerSqMeter",    "number")}
              {lf("Agent ID",          "agentID",          "number")}
              {lf("Commission %",      "commission",       "number")}
              {lf("Landlord",          "landLord")}
              {lf("Witness",           "witness")}
              {lf("Witness 2",         "witness2")}
              {lf("Renewal Date",      "leaseRenewalDate", "date")}
              {lf("Comment",           "comment")}
              {lf("Base Rent",         "baseRent",         "checkbox")}
              {lf("Gross Rent",        "grossRent",        "checkbox")}
              {lf("Flat Commission",   "isFlatCommission", "checkbox")}
              {lf("Set as Current",    "current",          "checkbox")}
            </div>
            <div style={{ display: "flex", gap: 8, marginTop: 14 }}>
              <button onClick={saveLease} disabled={saving}
                style={{ padding: "5px 18px", fontSize: 13, background: "#2563eb", color: "#fff", border: "none", borderRadius: 4, cursor: "pointer" }}>
                {saving ? "Saving…" : "Save Lease"}
              </button>
              <button onClick={() => setShowLeaseForm(false)}
                style={{ padding: "5px 14px", fontSize: 13, background: "#f3f4f6", border: "1px solid #d1d5db", borderRadius: 4, cursor: "pointer" }}>
                Cancel
              </button>
            </div>
            {result && (
              <div style={{ marginTop: 10, padding: "7px 12px", borderRadius: 4, fontSize: 13,
                background: result.status === "Ok" ? "#d1fae5" : "#fee2e2",
                color:      result.status === "Ok" ? "#065f46" : "#991b1b" }}>
                {result.status === "Ok" ? "Saved successfully." : result.message}
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
