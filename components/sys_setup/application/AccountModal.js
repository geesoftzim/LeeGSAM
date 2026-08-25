import { useState, useEffect } from "react";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";

const EMPTY = {
  client:"", clientNo:"",
  accountType:0, custodialGroup:0, noCustodialGroup:false,
  assetManager:0, currency:0, accountNo:"", narrative:"",
  active:false, blocked:false, allowNegativeShareHoldings:false,
  interestGroup:0, interestRate:"", globalRate:false,
  minimumBalance:"", globalBalance:false,
  mgtFeeType:0, feePeriod:0,
  mgmtFee:"", globalFee:false,
  commission:"", globalCommission:false,
  accountID:0, clientID:0,
};

const S = {
  overlay: {
    position:"fixed", inset:0, background:"rgba(0,0,0,0.55)",
    display:"flex", alignItems:"center", justifyContent:"center", zIndex:99999,
  },
  dialog: {
    background:"#f0f0f0", width:480, borderRadius:2,
    boxShadow:"0 4px 24px rgba(0,0,0,0.45)", display:"flex", flexDirection:"column",
    fontFamily:"Segoe UI, Arial, sans-serif", fontSize:12,
    position:"relative", zIndex:100000,
  },
  titleBar: {
    background:"#2a5298", color:"#fff", padding:"6px 8px",
    display:"flex", alignItems:"center", justifyContent:"space-between",
  },
  titleBtns: { display:"flex", gap:2 },
  titleBtn: {
    background:"transparent", border:"1px solid rgba(255,255,255,0.4)",
    color:"#fff", width:20, height:20, cursor:"pointer", fontSize:11,
    display:"flex", alignItems:"center", justifyContent:"center", borderRadius:1,
  },
  body: { padding:"8px 12px 12px", display:"flex", flexDirection:"column", gap:6 },
  section: {
    background:"#4a4a4a", color:"#fff", padding:"3px 8px",
    fontSize:11, fontWeight:"bold", marginBottom:4, marginTop:6,
  },
  row: { display:"flex", alignItems:"center", gap:6, minHeight:24 },
  label: { width:110, textAlign:"right", color:"#333", flexShrink:0 },
  input: {
    flex:1, height:22, padding:"1px 4px", border:"1px solid #aaa",
    borderRadius:1, fontSize:12, background:"#fff",
  },
  select: {
    flex:1, height:24, padding:"1px 4px", border:"1px solid #aaa",
    borderRadius:1, fontSize:12, background:"#fff",
  },
  checkbox: { display:"flex", alignItems:"center", gap:4, whiteSpace:"nowrap", cursor:"pointer" },
  footer: {
    display:"flex", justifyContent:"flex-end", gap:8,
    padding:"8px 12px", borderTop:"1px solid #ccc",
  },
  btn: {
    padding:"4px 20px", border:"1px solid #888", borderRadius:2,
    cursor:"pointer", fontSize:12, background:"#f0f0f0",
  },
  btnPrimary: {
    padding:"4px 20px", border:"1px solid #555", borderRadius:2,
    cursor:"pointer", fontSize:12, background:"#ddd", fontWeight:"bold",
  },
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

  // Default assetManager to first CounterpartyType from Redux (new mode only)
  useEffect(() => {
    if (accountID) return;
    const first = clientStateParams?.CounterpartyType?.[0];
    if (first) setForm((p) => ({ ...p, assetManager: first.id ?? first.type }));
  }, [clientStateParams, accountID]);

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
            AccountType: json.data.AccountType || [],
            CustodialGroup: json.data.CustodialGroup || [],
            ManagementFeeType: json.data.ManagementFeeType || [],
            PeriodType: json.data.PeriodType || [],
            InterestGroup: json.data.InterestGroup || [],
            Currency: json.data.Currency || [],
            UTUnitTrust: json.data.UTUnitTrust || [],
            AssetManager: json.data.AssetManager || [],
          };
          setAccountParams(loaded);
          if (!accountID) {
            const firstCustodial = loaded.CustodialGroup[0];
            const firstType      = loaded.AccountType[0];
            setForm((p) => ({
              ...p,
              ...(firstCustodial && { custodialGroup: firstCustodial.id ?? firstCustodial.type }),
              ...(firstType      && { accountType:    firstType.id      ?? firstType.type      }),
            }));
          }
        }
      })
      .catch((e) => console.error("AccountParams fetch failed:", e));
  }, [accountID]);

  const [isSaving, setIsSaving] = useState(false);

  if (!isOpen) return null;

  const setF = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setD = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.value }));
  const setC = (k) => (e) => setForm((p) => ({ ...p, [k]: e.target.checked }));

  const opt = (key) => {
    let data = [];
    
    // Map endpoint data to component data keys
    if (key === "AccountType") data = accountParams.AccountType;
    else if (key === "CustodialGroup") data = accountParams.CustodialGroup;
    else if (key === "ManagementFeeType" || key === "MgtFeeType") data = accountParams.ManagementFeeType;
    else if (key === "PeriodType" || key === "FeePeriod") data = accountParams.PeriodType;
    else if (key === "InterestGroup") data = accountParams.InterestGroup;
    else if (key === "Currency") data = accountParams.Currency;
    else if (key === "UTUnitTrust") data = accountParams.UTUnitTrust;
    else if (key === "AssetManager") data = clientStateParams?.CounterpartyType || [];
    
    return (data || []).map((x) => (
      <option key={x.id ?? x.type} value={x.id ?? x.type}>{x.name ?? x.reason}</option>
    ));
  };

  const handleSave = async () => {
    setIsSaving(true);
    try {
      const payload = {
        clientID:                    form.clientID || counterpartyID || 0,
        bankID:                      0,
        accountNo:                   form.accountNo,
        narrative:                   form.narrative,
        accountType:                 Number(form.accountType) || 0,
        custodialGroup:              Number(form.custodialGroup) || 0,
        interestGroup:               Number(form.interestGroup) || 0,
        globalInterest:              form.globalRate,
        interestRate:                Number(form.interestRate) || 0,
        managementFeePeriodType:     Number(form.feePeriod) || 0,
        globalManagementFee:         form.globalFee,
        managementFeeRate:           Number(form.mgmtFee) || 0,
        globalCommission:            form.globalCommission,
        commissionRate:              Number(form.commission) || 0,
        allowNegativeHoldings:       form.allowNegativeShareHoldings,
        equities:                    false,
        moneyMarket:                 false,
        unitTrusts:                  false,
        property:                    false,
        currencyID:                  Number(form.currency) || 0,
        originatorCode:              "",
        active:                      form.active,
        blocked:                     form.blocked,
        unitTrustID:                 0,
        accountID:                   form.accountID || 0,
        update:                      form.accountID > 0,
        delete:                      false,
        globalMinimumInterestBalance: form.globalBalance,
        minimumInterestBalance:      Number(form.minimumBalance) || 0,
        managementFeeType:           Number(form.mgtFeeType) || 0,
        counterpartyType:            Number(form.assetManager) || 0,
      };

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CREATE_UPDATE_ACCOUNT), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!response.ok) {
        const errText = await response.text();
        throw new Error(`Save failed (${response.status}): ${errText}`);
      }

      const result = await response.json();
      if (result.status !== "Ok") throw new Error(result.message || "Server returned error");

      const returnedId = result.data?.AccountID ?? result.data?.accountID ?? result.data?.id;
      if (returnedId) setForm((p) => ({ ...p, accountID: Number(returnedId) }));

      console.log("✅ Account saved, ID:", returnedId);
      onSave?.(form);
    } catch (e) {
      console.error("❌ Account save error:", e);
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
          <span style={{ fontWeight:"bold", fontSize:12 }}>Account</span>
          <div style={S.titleBtns}>
            <button style={S.titleBtn}>─</button>
            <button style={S.titleBtn}>□</button>
            <button style={{ ...S.titleBtn, background:"#c0392b", borderColor:"#c0392b" }} onClick={handleClose}>✕</button>
          </div>
        </div>

        <div style={S.body}>
          {/* Client Details */}
          <div style={S.section}>Client Details</div>
          <Row label="Client">
            <input style={{ ...S.input, background:"#e9e9e9", color:"#666", cursor:"not-allowed" }} value={form.client} readOnly />
          </Row>
          <Row label="Client No.">
            <input style={{ ...S.input, background:"#e9e9e9", color:"#666", cursor:"not-allowed" }} value={form.clientNo} readOnly />
          </Row>

          {/* Account Details */}
          <div style={S.section}>Account Details</div>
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
          <div style={{ ...S.row, gap:16, paddingLeft:116, marginTop:2 }}>
            <Chk checked={form.active}                     onChange={setC("active")}                     label="Active" />
            <Chk checked={form.blocked}                    onChange={setC("blocked")}                    label="Blocked" />
            <Chk checked={form.allowNegativeShareHoldings} onChange={setC("allowNegativeShareHoldings")} label="Allow negative share holdings" />
          </div>

          {/* Interest Parameters */}
          <div style={S.section}>Interest Parameters</div>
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
          <div style={S.section}>Management Fee Parameters</div>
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
        </div>

        {/* Footer */}
        <div style={S.footer}>
          <button style={{ ...S.btnPrimary, opacity: isSaving ? 0.6 : 1 }} onClick={handleSave} disabled={isSaving}>{isSaving ? "Saving…" : "Save"}</button>
          <button style={S.btn}        onClick={handleClose}>Cancel</button>
        </div>
      </div>
    </div>
  );
};

export default AccountModal;
