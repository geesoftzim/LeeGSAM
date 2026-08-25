import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import Modal from "react-modal";
import { FaFileAlt, FaTimes, FaBan, FaSave } from "react-icons/fa";
import { Button as ShadcnButton } from "@/components/ui/button";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import "@/components/buttons/IconRow.css";
import "@/components/client/ClientsAdd.css";

const EMPTY = {
  client:"", clientNo:"",
  accountType:"", custodialGroup:"", noCustodialGroup:false,
  assetManager:"", currency:"", accountNo:"", narrative:"",
  active:false, blocked:false, allowNegativeShareHoldings:false,
  interestGroup:"", interestRate:"", globalRate:false,
  minimumBalance:"", globalBalance:false,
  mgtFeeType:"", feePeriod:"",
  mgmtFee:"", globalFee:false,
  commission:"", globalCommission:false,
  accountID:0, clientID:0,
};

const S = {
  row:      { display:"flex", alignItems:"center", gap:6, minHeight:24, marginBottom:4 },
  label:    { width:130, textAlign:"right", color:"#374151", flexShrink:0, fontSize:13 },
  input:    { flex:1, height:22, padding:"1px 4px", border:"1px solid #aaa", borderRadius:4, fontSize:12, background:"#fff" },
  select:   { flex:1, height:24, padding:"1px 4px", border:"1px solid #aaa", borderRadius:4, fontSize:12, background:"#fff" },
  checkbox: { display:"flex", alignItems:"center", gap:4, whiteSpace:"nowrap", cursor:"pointer", fontSize:12 },
};

const Row = ({ label, children }) => (
  <div style={S.row}>
    <span style={S.label}>{label}</span>
    {children}
  </div>
);

const Chk = ({ checked, onChange, label }) => (
  <label style={S.checkbox}>
    <input type="checkbox" checked={checked} onChange={onChange} />
    {label}
  </label>
);

const AccountModal = ({ isOpen, onClose, onSave, counterpartyID, accountID = 0 }) => {
  const clientStateParams = useSelector((state) => state.clientparams?.data);
  const [form, setForm] = useState(EMPTY);
  const [accountParams, setAccountParams] = useState({
    AccountType: [],
    CustodialGroup: [],
    ManagementFeeType: [],
    PeriodType: [],
    InterestGroup: [],
    Currency: [],
    UTUnitTrust: [],
    AssetManager: [],
  });

  // Reset form every time the modal opens for a new account
  useEffect(() => {
    if (isOpen && !accountID) setForm(EMPTY);
  }, [isOpen, accountID]);

  // Fetch client details when modal opens
  useEffect(() => {
    if (!isOpen || !counterpartyID) return;
    fetch(getApiUrl(API_CONFIG.CLIENT.CLIENT_VIEW), {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ clientID: counterpartyID }),
    })
      .then((r) => r.json())
      .then((json) => {
        const c = json?.data?.[0];
        if (c) setForm((p) => ({ ...p, client: c.name || "", clientNo: c.clientNo || "", clientID: c.id || counterpartyID }));
      })
      .catch((e) => console.error("ClientView fetch failed:", e));
  }, [isOpen, counterpartyID]);

  // Fetch and pre-fill account data in edit mode
  useEffect(() => {
    if (!isOpen || !accountID) return;
    fetch(getApiUrl(API_CONFIG.CLIENT.ACCOUNT_VIEW), {
      method:  "POST",
      headers: { "Content-Type": "application/json" },
      body:    JSON.stringify({ id: String(accountID) }),
    })
      .then((r) => r.json())
      .then((json) => {
        const a = json?.data?.[0];
        if (!a) return;
        setForm((p) => ({
          ...p,
          accountID:                  a.id,
          accountType:                a.accountType               || 0,
          custodialGroup:             a.custodialGroup            || 0,
          assetManager:               a.counterpartyType          || 0,
          currency:                   a.currencyID                || 0,
          accountNo:                  a.accountNo                 || "",
          narrative:                  a.narrative                 || "",
          active:                     a.active                    ?? false,
          blocked:                    a.blocked                   ?? false,
          allowNegativeShareHoldings: a.allowNegativeHoldings     ?? false,
          interestGroup:              a.interestGroup             || 0,
          interestRate:               a.interestRate              ?? "",
          globalRate:                 a.globalRate                ?? false,
          minimumBalance:             a.minimumInterestBalance    ?? "",
          globalBalance:              a.globalMinimumInterestBalance ?? false,
          mgtFeeType:                 a.managementFeeType         || 0,
          feePeriod:                  a.managementFeePeriodType   || 0,
          mgmtFee:                    a.managementFeeRate         ?? "",
          globalFee:                  a.globalManagementFee       ?? false,
          commission:                 a.commissionRate            ?? "",
          globalCommission:           a.globalCommission          ?? false,
          clientID:                   a.counterpartyID            || 0,
        }));
      })
      .catch((e) => console.error("AccountView fetch failed:", e));
  }, [isOpen, accountID]);

  // Fetch account parameters on mount
  useEffect(() => {
    fetch(getApiUrl(API_CONFIG.PARAMS.ACCOUNT_PARAMS), {
      method: "GET",
      headers: { "Content-Type": "application/json" },
    })
      .then((r) => r.json())
      .then((json) => {
        if (json?.data) {
          const loaded = {
            AccountType:       json.data.AccountType       || [],
            CustodialGroup:    json.data.CustodialGroup    || [],
            ManagementFeeType: json.data.ManagementFeeType || [],
            PeriodType:        json.data.PeriodType        || [],
            InterestGroup:     json.data.InterestGroup     || [],
            Currency:          json.data.Currency          || [],
            UTUnitTrust:       json.data.UTUnitTrust       || [],
            AssetManager:      json.data.AssetManager      || [],
          };
          setAccountParams(loaded);
        }
      })
      .catch((e) => console.error("AccountParams fetch failed:", e));
  }, [accountID]);

  const [isSaving, setIsSaving] = useState(false);

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setC = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.checked }));

  const opt = (key) => {
    let data = [];
    if      (key === "AccountType")                        data = accountParams.AccountType;
    else if (key === "CustodialGroup")                     data = accountParams.CustodialGroup;
    else if (key === "ManagementFeeType" || key === "MgtFeeType") data = accountParams.ManagementFeeType;
    else if (key === "PeriodType"        || key === "FeePeriod")  data = accountParams.PeriodType;
    else if (key === "InterestGroup")                      data = accountParams.InterestGroup;
    else if (key === "Currency")                           data = clientStateParams?.Currency || [];
    else if (key === "UTUnitTrust")                        data = accountParams.UTUnitTrust;
    else if (key === "AssetManager")                       data = clientStateParams?.CounterpartyType || [];
    const noNone = key === "CustodialGroup" || key === "InterestGroup";
    return [
      <option key="__blank" value="">— Select —</option>,
      ...(data || [])
        .filter((x) => !noNone || (x.name ?? x.reason)?.trim().toUpperCase() !== "[NONE]")
        .map((x) => (
          <option key={x.id ?? x.type} value={x.id ?? x.type}>{x.name ?? x.reason}</option>
        )),
    ];
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        clientID:                    form.clientID || counterpartyID || 0,
        bankID:                      0,
        accountNo:                   form.accountNo,
        narrative:                   form.narrative,
        accountType:                 Number(form.accountType)    || 0,
        custodialGroup:              Number(form.custodialGroup) || 0,
        interestGroup:               Number(form.interestGroup)  || 0,
        globalInterest:              form.globalRate,
        interestRate:                Number(form.interestRate)   || 0,
        managementFeePeriodType:     Number(form.feePeriod)      || 0,
        globalManagementFee:         form.globalFee,
        managementFeeRate:           Number(form.mgmtFee)        || 0,
        globalCommission:            form.globalCommission,
        commissionRate:              Number(form.commission)     || 0,
        allowNegativeHoldings:       form.allowNegativeShareHoldings,
        equities:                    true,
        moneyMarket:                 true,
        unitTrusts:                  true,
        property:                    true,
        currencyID:                  Number(form.currency)       || 0,
        originatorCode:              "",
        active:                      form.active,
        blocked:                     form.blocked,
        unitTrustID:                 0,
        accountID:                   form.accountID || 0,
        update:                      form.accountID > 0,
        delete:                      false,
        globalMinimumInterestBalance: form.globalBalance,
        minimumInterestBalance:      Number(form.minimumBalance) || 0,
        managementFeeType:           Number(form.mgtFeeType)     || 0,
        counterpartyType:            Number(form.assetManager)   || 0,
      };

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CREATE_UPDATE_ACCOUNT), {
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

      const returnedId = result.data?.AccountID ?? result.data?.accountID ?? result.data?.id;
      const savedForm = { ...form, ...(returnedId ? { accountID: Number(returnedId) } : {}) };

      setForm(EMPTY);
      onSave?.(savedForm);
    } catch (e) {
      console.error("Account save error:", e);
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
      style={{ overlay: { zIndex: 99999 }, content: { zIndex: 99999, maxWidth: 520 } }}
    >
      {/* Header */}
      <div className="modal-header">
        <h2 className="modal-title">
          <FaFileAlt /> {accountID ? "Edit Account" : "New Account"}
        </h2>
        <button className="modal-close-btn" onClick={handleClose}>
          <FaTimes />
        </button>
      </div>

      {/* Body */}
      <div className="modal-body">

        {/* Client Details */}
        <div className="card-divider3">Client Details</div>
        <Row label="Client">
          <input style={{ ...S.input, background:"#f3f4f6", color:"#6b7280", cursor:"not-allowed" }} value={form.client} readOnly />
        </Row>
        <Row label="Client No.">
          <input style={{ ...S.input, background:"#f3f4f6", color:"#6b7280", cursor:"not-allowed" }} value={form.clientNo} readOnly />
        </Row>

        {/* Account Details */}
        <div className="card-divider3">Account Details</div>
        <Row label="Account Type">
          <select style={S.select} value={form.accountType} onChange={setD("accountType")}>
            {opt("AccountType")}
          </select>
        </Row>
        <Row label="Custodial Grp.">
          <select style={S.select} value={form.custodialGroup} onChange={setD("custodialGroup")} disabled={form.noCustodialGroup}>
            {opt("CustodialGroup")}
          </select>
          <Chk checked={form.noCustodialGroup} onChange={setC("noCustodialGroup")} label="No Custodial Group" />
        </Row>
        <Row label="Asset Manager">
          <select style={S.select} value={form.assetManager} onChange={setD("assetManager")}>
            {opt("AssetManager")}
          </select>
        </Row>
        <Row label="Currency">
          <select style={S.select} value={form.currency} onChange={setD("currency")}>
            {opt("Currency")}
          </select>
        </Row>
        <Row label="Account No.">
          <input style={S.input} value={form.accountNo} onChange={setF("accountNo")} placeholder="?????????" />
        </Row>
        <Row label="Narrative">
          <input style={S.input} value={form.narrative} onChange={setF("narrative")} />
        </Row>
        <div style={{ display:"flex", gap:16, paddingLeft:134, marginBottom:6 }}>
          <Chk checked={form.active}                     onChange={setC("active")}                     label="Active" />
          <Chk checked={form.blocked}                    onChange={setC("blocked")}                    label="Blocked" />
          <Chk checked={form.allowNegativeShareHoldings} onChange={setC("allowNegativeShareHoldings")} label="Allow negative holdings" />
        </div>

        {/* Interest Parameters */}
        <div className="card-divider3">Interest Parameters</div>
        <Row label="Interest Group">
          <select style={S.select} value={form.interestGroup} onChange={setD("interestGroup")}>
            {opt("InterestGroup")}
          </select>
        </Row>
        <Row label="Interest Rate">
          <input style={{ ...S.input, flex:"0 0 120px" }} value={form.interestRate} onChange={setF("interestRate")} type="number" />
          <Chk checked={form.globalRate} onChange={setC("globalRate")} label="Global Rate" />
        </Row>
        <Row label="Minimum Balance">
          <input style={{ ...S.input, flex:"0 0 120px" }} value={form.minimumBalance} onChange={setF("minimumBalance")} type="number" />
          <Chk checked={form.globalBalance} onChange={setC("globalBalance")} label="Global Balance" />
        </Row>

        {/* Management Fee Parameters */}
        <div className="card-divider3">Management Fee Parameters</div>
        <Row label="Mgt Fee Type">
          <select style={S.select} value={form.mgtFeeType} onChange={setD("mgtFeeType")}>
            {opt("MgtFeeType")}
          </select>
        </Row>
        <Row label="Fee Period">
          <select style={S.select} value={form.feePeriod} onChange={setD("feePeriod")}>
            {opt("FeePeriod")}
          </select>
        </Row>
        <Row label="Mgmt. Fee">
          <input style={{ ...S.input, flex:"0 0 120px" }} value={form.mgmtFee} onChange={setF("mgmtFee")} type="number" />
          <Chk checked={form.globalFee} onChange={setC("globalFee")} label="Global Fee" />
        </Row>
        <Row label="Commission">
          <input style={{ ...S.input, flex:"0 0 120px" }} value={form.commission} onChange={setF("commission")} type="number" />
          <Chk checked={form.globalCommission} onChange={setC("globalCommission")} label="Global Commission" />
        </Row>

        {/* Action Buttons */}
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
            {isSaving ? "Saving…" : "Save"}
          </ShadcnButton>
        </div>
      </div>
    </Modal>
  );
};

export default AccountModal;
