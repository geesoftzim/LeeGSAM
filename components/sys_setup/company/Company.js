"use client";
import { useState, useMemo, useEffect,useRef  } from "react";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import Toolbar, { Item } from "devextreme-react/toolbar";
import { Button } from "devextreme-react/button";
import { FaEdit, FaSave } from "react-icons/fa";
import InLineOrderDetailsFields from "../../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../../orders/InLineOrderDetailsDropdown";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import AccountModal from "./AccountModal";
import ContactModal from "./ContactModal";

import CompanyAccountListListGrid from "./CompanyAccountListListGrid";
import BankAccountListGrid from "./BankAccountListGrid";
import BranchAccountListGrid from "./BranchAccountListGrid";

import {
  DataGrid, Column, ColumnChooser, FilterRow, SearchPanel,
  Paging, Scrolling, Selection, Export, Toolbar as DxToolbar, Item as DxItem,
} from "devextreme-react/data-grid";
import "devextreme/dist/css/dx.light.css";


const EMPTY = {
  counterpartyName:"",vatRegNo:"",customisationPostfix:"",bpNo:"",
  clientNo:"",licenseNo:"",code:"",isBank:false,active:false,
  dimensionName1:"",dimensionName2:"",dimensionName3:"",dimensionName4:"",dimensionName5:"",
  bankName:"",branchId:0,branchCode:"",accountType:0,accountNo:"",
  phoneNo:"",phoneNo2:"",mobileNo:"",faxNo:"",emailAddress:"",
  physicalAddress1:"",physicalAddress2:"",physicalAddress3:"",physicalCity:0,physicalCountry:0,
  postalAddress1:"",postalAddress2:"",postalAddress3:"",postalCity:0,postalCountry:0,
  creditLimit:"",debitLimit:"",dealLimit:"",actualDebitLimit:"",actualCreditLimit:"",
  creditLimitPct:"",debitLimitPct:"",bookSizePct:"",
  counterpartyID:0,
};

const Company = () => {
  const [form, setForm] = useState(EMPTY);
  const [isEditing, setIsEditing] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAccountModal, setShowAccountModal]   = useState(false);
  const [showContactModal, setShowContactModal]   = useState(false);
  const [showSearchModal,  setShowSearchModal]    = useState(false);

  const formRef    = useRef(form);
  const activeTabRef = useRef(0);
  useEffect(() => {
    formRef.current = form;
  }, [form]);

  // ── Contacts list ──────────────────────────────────────────────────────────
  const [contacts, setContacts] = useState([]);
  const [contactsLoading, setContactsLoading] = useState(false);
  const [branchCount, setBranchCount] = useState(0);
  const [bankAccountCount, setBankAccountCount] = useState(0);
  const [systemAccountCount, setSystemAccountCount] = useState(0);

  // ── Reporting Details ──────────────────────────────────────────────────────
  const [reportAddress, setReportAddress]   = useState("");
  const [reportFooter, setReportFooter]     = useState("");
  const [centerLogo, setCenterLogo]         = useState(false);
  const [logoPreview, setLogoPreview]       = useState(null);
  const [logoFile,    setLogoFile]          = useState(null);
  const [footerImgPreview, setFooterImgPreview] = useState(null);
  const [footerImgFile,   setFooterImgFile]     = useState(null);
  const logoInputRef      = useRef(null);
  const footerImgInputRef = useRef(null);

  const handleLogoChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setLogoFile(file);
    setLogoPreview(URL.createObjectURL(file));
  };
  const handleFooterImgChange = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setFooterImgFile(file);
    setFooterImgPreview(URL.createObjectURL(file));
  };

  // ── CompanyView prefill ────────────────────────────────────────────────────
  useEffect(() => {
    const fetchCompanyView = async () => {
      try {
        const res  = await fetch(getApiUrl(API_CONFIG.COMPANY_SETUP.COMPANY_VIEW), {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({}),
        });
        const json = await res.json();
        const d    = json?.data?.[0];
        if (!d) return;

        setForm((p) => ({
          ...p,
          counterpartyID:       d.id                    || 0,
          counterpartyName:     d.name                  || "",
          vatRegNo:             d.vatRegistrationNo      || "",
          customisationPostfix: d.postFix               || "",
          bpNo:                 d.bpNumber              || "",
          phoneNo:              d.phoneNo               || "",
          phoneNo2:             d.phoneNo2              || "",
          mobileNo:             d.phoneNo3              || "",
          faxNo:                d.faxNo                 || "",
          emailAddress:         d.emailAddress          || "",
          physicalAddress1:     d.physicalAddress       || "",
          physicalAddress2:     d.physicalAddress2      || "",
          physicalAddress3:     d.physicalAddress3      || "",
          physicalCity:         d.physicalCity          || 0,
          physicalCountry:      d.physicalCountry       || 0,
          postalAddress1:       d.postalAddress         || "",
          postalAddress2:       d.postalAddress2        || "",
          postalAddress3:       d.postalAddress3        || "",
          postalCity:           d.postalCity            || 0,
          postalCountry:        d.postalCountry         || 0,
          dimensionName1:       d.dimensionName         || "",
          dimensionName2:       d.dimension2Name        || "",
          dimensionName3:       d.dimension3Name        || "",
          dimensionName4:       d.dimension4Name        || "",
          dimensionName5:       d.dimension5Name        || "",
        }));

        setReportAddress(d.reportAddress  || "");
        setReportFooter(d.letterFooter    || "");
        setCenterLogo(d.centerLogo        ?? false);
        if (d.logo)        setLogoPreview(`data:image/png;base64,${d.logo}`);
        if (d.footerImage) setFooterImgPreview(`data:image/png;base64,${d.footerImage}`);
      } catch (e) {
        console.error("CompanyView fetch failed:", e);
      }
    };
    fetchCompanyView();
  }, []); // eslint-disable-line

  useEffect(() => { fetchContacts(form.counterpartyID); }, [form.counterpartyID]); // eslint-disable-line

  const fetchContacts = async (cpID) => {
    if (!cpID) return;
    setContactsLoading(true);
    try {
      const res  = await fetch(getApiUrl(API_CONFIG.CLIENT.COUNTERPARTY_CONTACT_LIST), {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ clientID: 0, counterpartyID: cpID, stockBrokerID: 0, custodianID: 0, transferSecretaryID: 0 }),
      });
      const json = await res.json();
      setContacts(json?.data || []);
    } catch (e) {
      console.error("Contact list fetch failed:", e);
    } finally {
      setContactsLoading(false);
    }
  };

  // ── Country / City (from persisted clientparams) ─────────────────────────
  const params        = useSelector((s) => s.clientparams?.data);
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

  const setF  = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD  = (k) => (v) => setForm((p) => ({ ...p, [k]: v }));

  const setPhysicalCountry = (v) => setForm((p) => ({ ...p, physicalCountry: Number(v), physicalCity: 0 }));
  const setPostalCountry   = (v) => setForm((p) => ({ ...p, postalCountry:   Number(v), postalCity:   0 }));

  const copyAddr = () => setForm((p) => ({
    ...p, postalAddress1:p.physicalAddress1, postalAddress2:p.physicalAddress2,
    postalAddress3:p.physicalAddress3, postalCity:p.physicalCity, postalCountry:p.physicalCountry,
  }));

  const handleSave = async () => {
    setIsSaving(true);
    const f = formRef.current;
    try {
      const fd = new FormData();
      fd.append("name",             f.counterpartyName     ?? "");
      fd.append("vatRegistrationNo", f.vatRegNo            ?? "");
      fd.append("bpNumber",         f.bpNo                 ?? "");
      fd.append("postfix",          f.customisationPostfix ?? "");
      fd.append("physicalAddress",  f.physicalAddress1     ?? "");
      fd.append("physicalAddress2", f.physicalAddress2     ?? "");
      fd.append("physicalAddress3", f.physicalAddress3     ?? "");
      fd.append("physicalCity",     f.physicalCity  || 0);
      fd.append("physicalCountry",  f.physicalCountry || 0);
      fd.append("postalAddress",    f.postalAddress1  ?? "");
      fd.append("postalAddress2",   f.postalAddress2  ?? "");
      fd.append("postalAddress3",   f.postalAddress3  ?? "");
      fd.append("postalCity",       f.postalCity    || 0);
      fd.append("postalCountry",    f.postalCountry || 0);
      fd.append("phoneNo",          f.phoneNo        ?? "");
      fd.append("phoneNo2",         f.phoneNo2       ?? "");
      fd.append("phoneNo3",         f.mobileNo       ?? "");
      fd.append("faxNo",            f.faxNo          ?? "");
      fd.append("emailAddress",     f.emailAddress   ?? "");
      fd.append("reportAddress",    reportAddress    ?? "");
      fd.append("letterFooter",     reportFooter     ?? "");
      fd.append("dimensionName",    f.dimensionName1 ?? "");
      fd.append("dimension2Name",   f.dimensionName2 ?? "");
      fd.append("dimension3Name",   f.dimensionName3 ?? "");
      fd.append("dimension4Name",   f.dimensionName4 ?? "");
      fd.append("dimension5Name",   f.dimensionName5 ?? "");
      fd.append("centerLogo",       centerLogo ? "true" : "false");
      fd.append("companyID",        f.counterpartyID || 0);
      fd.append("update",           (f.counterpartyID || 0) > 0 ? "true" : "false");
      fd.append("delete",           "false");
      if (logoFile)      fd.append("logo",        logoFile,      logoFile.name);
      if (footerImgFile) fd.append("footerImage", footerImgFile, footerImgFile.name);

      const response = await fetch(getApiUrl(API_CONFIG.COMPANY_SETUP.COMPANY_CREATE_EX), {
        method: "POST",
        body:   fd,
        // no Content-Type header — browser sets multipart/form-data with boundary automatically
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Save failed (${response.status}): ${errText}`);
      }

      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server returned error");

      const returnedId = result.data?.companyID || result.data?.id || result.data;
      if (returnedId) setForm((p) => ({ ...p, counterpartyID: Number(returnedId) }));

      setIsEditing(false);
    } catch (e) {
      console.error("❌ Company save error:", e);
      alert(e.message);
    } finally {
      setIsSaving(false);
    }
  };

  const tbRefresh = useMemo(()=>({ icon:"refresh", hint:"Refresh", onClick:()=>console.log("Refresh") }),[]);
  const tbSearch  = useMemo(()=>({ icon:"search",  hint:"Search",  onClick:()=>setShowSearchModal(true) }),[]);
  const tbNew     = useMemo(()=>({ icon:"file",    hint:"New",     onClick:()=>{
    if      (activeTabRef.current === 1) { setShowAccountModal(true); }
    else if (activeTabRef.current === 2) { setShowContactModal(true); }
    else { setForm(EMPTY); setIsEditing(true); }
  } }),[]);
  // Use a stable reference for handleSave to avoid closing over old state inside DevExtreme options
  const handleSaveRef = useRef(handleSave);
  useEffect(() => { handleSaveRef.current = handleSave; }, [handleSave]);
  
  const tbCancel  = useMemo(()=>({ icon:"remove",  hint:"Cancel",  disabled:!isEditing,           onClick:()=>{ setForm(EMPTY); setIsEditing(false); } }),[isEditing]);
  const tbPrint   = useMemo(()=>({ icon:"print",   hint:"Print",   onClick:()=>console.log("Print") }),[]);
 

  const F = (name, field, ro=false) => (
    <InLineOrderDetailsFields name={name} value={form[field]} onInput={setF(field)} disabled={ro || !isEditing} />
  );

  return (
    <div className="transactions-container" style={{ padding:"6px 8px" }}>
      <Toolbar>
       
        
       
        <Item location="before">
          <Button
            hint="Edit"
            disabled={isEditing}
            onClick={() => setIsEditing(true)}
            render={() => <FaEdit style={{ fontSize: 14, color: isEditing ? "#9ca3af" : "#374151" }} />}
          />
        </Item>
        <Item location="before">
          <Button
            hint="Save"
            disabled={!isEditing || isSaving}
            onClick={() => handleSaveRef.current()}
            render={() => <FaSave style={{ fontSize: 14, color: isEditing ? "#2563eb" : "#9ca3af" }} />}
          />
        </Item>
    
       
      </Toolbar>

        

      <AccountModal
        isOpen={showAccountModal}
        onClose={() => setShowAccountModal(false)}
        onSave={(data) => { console.log("Account saved:", data); setShowAccountModal(false); }}
        counterpartyID={form.counterpartyID}
        params={params}
      />

      <ContactModal
        isOpen={showContactModal}
        onClose={() => setShowContactModal(false)}
        onSave={() => { setShowContactModal(false); fetchContacts(formRef.current.counterpartyID); }}
        params={params}
        counterpartyID={form.counterpartyID}
      />

      <Tabs onSelect={(i) => { activeTabRef.current = i; }}>
        <TabList>
          <Tab>Company Details</Tab>
          <Tab>Reporting Details</Tab>
          <Tab>Dimensions</Tab>
          <Tab>Branches{branchCount > 0 ? `, ${branchCount}` : ""}</Tab>
          <Tab>Bank Accounts{bankAccountCount > 0 ? `, ${bankAccountCount}` : ""}</Tab>
          <Tab>System Accounts{systemAccountCount > 0 ? `, ${systemAccountCount}` : ""}</Tab>
        </TabList>

        <TabPanel>
          <div style={{ maxWidth:900, paddingTop:10 }}>
            <div className="card-divider">Basic Details</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              <div className="col-span-2">
                {F("Name","counterpartyName")}
              </div>
              {F("VAT Reg. No.","vatRegNo")}
              {F("Customisation Postfix","customisationPostfix")}
              {F("BP No.","bpNo")}
            </div>

            <div className="card-divider2">Contact Information</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              {F("Phone No.","phoneNo")}      {F("Fax No.","faxNo")}
              {F("Phone No. (2)","phoneNo2")} {F("Email Address","emailAddress")}
              {F("Phone No. (3)","mobileNo")} <div/>
            </div>

            <div className="card-divider2">Contact Addresses</div>
            <div className="grid grid-cols-2 gap-x-8 gap-y-2 mb-4">
              <div className="space-y-2">
                {F("Physical Address","physicalAddress1")}
                {F("","physicalAddress2")}
                {F("","physicalAddress3")}
              </div>
              <div className="space-y-2">
                <div className="flex items-center gap-2">
                  <div className="flex-1">{F("Postal Address","postalAddress1")}</div>
                  <button onClick={copyAddr} disabled={!isEditing}
                    style={{ background:"#e5e7eb", border:"1px solid #d1d5db", borderRadius:4, padding:"4px 6px",
                             cursor:isEditing?"pointer":"not-allowed", opacity:isEditing?1:0.4, fontSize:11 }}>
                    ⇐ Copy
                  </button>
                </div>
                {F("","postalAddress2")}
                {F("","postalAddress3")}
              </div>
                            <InLineOrderDetailsDropdown name="Country" value={form.physicalCountry} options={countryOptions} onSelect={setPhysicalCountry} disabled={!isEditing} />
              <InLineOrderDetailsDropdown name="Country" value={form.postalCountry}  options={countryOptions} onSelect={setPostalCountry}   disabled={!isEditing} />
              <InLineOrderDetailsDropdown name="City"    value={form.physicalCity}   options={physicalCityOptions} onSelect={setD("physicalCity")} disabled={!isEditing} />
              <InLineOrderDetailsDropdown name="City"    value={form.postalCity}     options={postalCityOptions}   onSelect={setD("postalCity")}   disabled={!isEditing} />

            </div>
          </div>
        </TabPanel>

        {/* Reporting Details */}
        <TabPanel>
          <div style={{ maxWidth:960, paddingTop:10 }}>
            <div className="card-divider">Reporting Details</div>

            {/* Row 1: Report Address | Report Footer */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px 24px", marginBottom:12 }}>
              <div>
                <label style={{ fontSize:11, color:"#555", display:"block", marginBottom:3 }}>Report Address</label>
                <textarea
                  rows={7}
                  value={reportAddress}
                  onChange={(e) => setReportAddress(e.target.value)}
                  disabled={!isEditing}
                  style={{ width:"100%", fontSize:12, border:"1px solid #bbb", padding:"4px 6px", resize:"vertical", boxSizing:"border-box", background: isEditing ? "#fff" : "#f5f5f5" }}
                />
              </div>
              <div>
                <label style={{ fontSize:11, color:"#555", display:"block", marginBottom:3 }}>Report Footer</label>
                <textarea
                  rows={7}
                  value={reportFooter}
                  onChange={(e) => setReportFooter(e.target.value)}
                  disabled={!isEditing}
                  style={{ width:"100%", fontSize:12, border:"1px solid #bbb", padding:"4px 6px", resize:"vertical", boxSizing:"border-box", background: isEditing ? "#fff" : "#f5f5f5" }}
                />
              </div>
            </div>

            {/* Row 2: Logo | Footer Image */}
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"12px 24px", marginBottom:8 }}>
              <div>
                <label style={{ fontSize:11, color:"#555", display:"block", marginBottom:3 }}>Logo</label>
                <div
                  onClick={() => isEditing && logoInputRef.current?.click()}
                  style={{ border:"1px solid #bbb", height:120, display:"flex", alignItems:"center", justifyContent:"center",
                           cursor: isEditing ? "pointer" : "default", background:"#fafafa", overflow:"hidden" }}
                >
                  {logoPreview
                    ? <img src={logoPreview} alt="Logo" style={{ maxHeight:"100%", maxWidth:"100%", objectFit:"contain" }} />
                    : <span style={{ fontSize:11, color:"#aaa" }}>Click to upload logo</span>}
                </div>
                <input ref={logoInputRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleLogoChange} />
              </div>
              <div>
                <label style={{ fontSize:11, color:"#555", display:"block", marginBottom:3 }}>Footer Image</label>
                <div
                  onClick={() => isEditing && footerImgInputRef.current?.click()}
                  style={{ border:"1px solid #bbb", height:120, display:"flex", alignItems:"center", justifyContent:"center",
                           cursor: isEditing ? "pointer" : "default", background:"#f0f0f0", overflow:"hidden" }}
                >
                  {footerImgPreview
                    ? <img src={footerImgPreview} alt="Footer" style={{ maxHeight:"100%", maxWidth:"100%", objectFit:"contain" }} />
                    : <span style={{ fontSize:12, color:"#999" }}>No Image Loaded...</span>}
                </div>
                <input ref={footerImgInputRef} type="file" accept="image/*" style={{ display:"none" }} onChange={handleFooterImgChange} />
              </div>
            </div>

            {/* Center Logo checkbox */}
            <label style={{ display:"flex", alignItems:"center", gap:6, fontSize:12, cursor: isEditing ? "pointer" : "default" }}>
              <input
                type="checkbox"
                checked={centerLogo}
                onChange={(e) => setCenterLogo(e.target.checked)}
                disabled={!isEditing}
                style={{ width:13, height:13 }}
              />
              Center Logo
            </label>
          </div>
        </TabPanel>

        {/* Dimensions */}
        <TabPanel>
          <div style={{ maxWidth:960, paddingTop:10 }}>
            <div className="card-divider">Dimension Names</div>
            <div style={{ display:"grid", gridTemplateColumns:"1fr 1fr", gap:"0 24px", marginTop:8 }}>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {F("Dimension Name",    "dimensionName1")}
                {F("Dimension Name (2)","dimensionName2")}
                {F("Dimension Name (3)","dimensionName3")}
              </div>
              <div style={{ display:"flex", flexDirection:"column", gap:8 }}>
                {F("Dimension Name (4)","dimensionName4")}
                {F("Dimension Name (5)","dimensionName5")}
              </div>
            </div>
          </div>
        </TabPanel>

        {/* Branches */}
        <TabPanel>
          <BranchAccountListGrid onCountChange={setBranchCount} />
        </TabPanel>

        {/* Bank Accounts */}
        <TabPanel>
          <BankAccountListGrid onCountChange={setBankAccountCount} />
        </TabPanel>

        {/* System Accounts */}
        <TabPanel>
          <CompanyAccountListListGrid onCountChange={setSystemAccountCount} />
        </TabPanel>
      </Tabs>
    </div>
  );
};

export default Company;
