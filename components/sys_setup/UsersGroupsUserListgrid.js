import { useCallback, useEffect, useRef, useState } from "react";
import "devextreme/dist/css/dx.light.css";
import {
  DataGrid, Column, ColumnChooser, ColumnFixing, FilterRow,
  SearchPanel, Selection, Export, Toolbar, Item,
} from "devextreme-react/data-grid";
import { Button } from "devextreme-react/button";
import { LoadPanel } from "devextreme-react/load-panel";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import { jsPDF } from "jspdf";
import { exportDataGrid as exportDataGridToPdf } from "devextreme/pdf_exporter";
import axios from "axios";
import Modal from "react-modal";
import { Settings2, Wrench } from "lucide-react";
import { FaTimes, FaFileAlt, FaCheck, FaSave, FaBan } from "react-icons/fa";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import { Button as ShadcnButton } from "@/components/ui/button";
import { useSelector } from "react-redux";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import InLineCheckFieldsFields3 from "../orders/InLineCheckFieldsFields3";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import UsersPermissonsListgrid from "./UsersPermissonsListgrid";
import "./UsersListgrid.css";

const exportFormats = ["xlsx", "pdf"];

const EMPTY_FORM = {
  loginName: "", fullName: "", password: "", emailAddress: "",
  limit: 0, maximumTotalPlacements: 0, defaultModule: "",
  userGroup: 0, branchID: 0,
  allowEquities: false, allowUnitTrusts: false, allowMoneyMarket: false,
  allowProperty: false, active: false, securityAdministrator: false,
  administrator: false, superUser: false, showSignature: false,
  userID: 0, update: false, delete: false,
};

function exportGrid(e) {
  if (e.format === "xlsx") {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("GroupUsers");
    exportDataGrid({ worksheet, component: e.component }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "GroupUsers.xlsx");
      });
    });
    e.cancel = true;
  } else if (e.format === "pdf") {
    const doc = new jsPDF();
    exportDataGridToPdf({ jsPDFDocument: doc, component: e.component }).then(() => {
      doc.save("GroupUsers.pdf");
    });
  }
}

function UsersGroupsUserListgrid(props) {
  const [apiData, setApiData]         = useState([]);
  const [isLoading, setIsLoading]     = useState(false);
  const [selectedRow, setSelectedRow] = useState(null);
  const [selectedEmployee, setSelectedEmployee] = useState(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [isConfirmDialogOpen, setIsConfirmDialogOpen] = useState(false);
  const [formData, setFormData]       = useState(EMPTY_FORM);
  const [isSaving, setIsSaving]       = useState(false);
  const [saveMessage, setSaveMessage] = useState("");
  const [selectedBranch, setSelectedBranch]     = useState("");
  const [selectedUserGroup, setSelectedUserGroup] = useState("");
  const [equities, setEquities]                 = useState(false);
  const [moneyMarket, setMoneyMarket]           = useState(false);
  const [uniTrusts, setUniTrusts]               = useState(false);
  const [property, setProperty]                 = useState(false);
  const [securityAdministrator, setSecurityAdministrator] = useState(false);
  const [administrator, setAdministrator]       = useState(false);
  const [superUser, setSuperUser]               = useState(false);
  const [active, setActive]                     = useState(false);
  const [showSignature, setShowSignature]       = useState(false);
  const dataGridRef = useRef(null);

  // Branch options from Redux
  const clientParamsState = useSelector((state) => state.clientparams);
  const branchOptions = (clientParamsState?.data?.Branch || []).map((item) => ({
    label: item.name, value: item.id,
  }));

  const resetPermissions = useCallback(() => {
    setEquities(false); setMoneyMarket(false); setUniTrusts(false);
    setProperty(false); setSecurityAdministrator(false); setAdministrator(false);
    setSuperUser(false); setActive(false); setShowSignature(false);
  }, []);

  const handleCloseModal = useCallback(() => {
    setIsModalOpen(false);
    setFormData(EMPTY_FORM);
    resetPermissions();
    setSelectedBranch("");
    setSelectedUserGroup("");
    setSaveMessage("");
  }, [resetPermissions]);

  const fetchData = useCallback(async () => {
    const groupID = props.userGroupID;
    if (!groupID) { setApiData([]); return; }
    setIsLoading(true);
    try {
      const response = await axios.post(
        getApiUrl(API_CONFIG.USER_SETUP.USER_GROUP_USER_LIST),
        { userGroupID: groupID },
        { headers: { "Content-Type": "application/json" } }
      );
      const data = response.data?.data ?? [];
      setApiData(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("❌ UserGroupUserList fetch error:", err);
      setApiData([]);
    } finally {
      setIsLoading(false);
    }
  }, [props.userGroupID]);

  useEffect(() => { fetchData(); }, [fetchData]);

  const openNew = () => {
    setFormData({ ...EMPTY_FORM, userGroup: props.userGroupID || 0 });
    setSelectedUserGroup(props.userGroupID ? String(props.userGroupID) : "");
    setSelectedBranch("");
    resetPermissions();
    setSaveMessage("");
    setIsModalOpen(true);
  };

  const openEdit = useCallback(() => {
    const row = selectedEmployee || selectedRow;
    if (!row) { alert("Please select a user before clicking Edit."); return; }
    setFormData({
      loginName: row.loginName || "", fullName: row.fullName || "",
      password: "", emailAddress: row.emailAddress || "",
      limit: row.limit || 0, maximumTotalPlacements: row.maximumTotalPlacements || 0,
      defaultModule: row.defaultModule || "",
      userGroup: row.userGroup || 0, branchID: row.branchID || 0,
      allowEquities: row.equities || false, allowUnitTrusts: row.uniTrusts || false,
      allowMoneyMarket: row.moneyMarket || false, allowProperty: row.property || false,
      active: row.active || false, securityAdministrator: row.securityAdministrator || false,
      administrator: row.admin || false, superUser: row.superUser || false,
      showSignature: row.showSignature || false,
      userID: row.id || 0, update: true, delete: false,
    });
    setSelectedBranch(row.branchID?.toString() || "");
    setSelectedUserGroup(row.userGroup?.toString() || "");
    setEquities(row.equities || false); setMoneyMarket(row.moneyMarket || false);
    setUniTrusts(row.uniTrusts || false); setProperty(row.property || false);
    setSecurityAdministrator(row.securityAdministrator || false);
    setAdministrator(row.admin || false); setSuperUser(row.superUser || false);
    setActive(row.active || false); setShowSignature(row.showSignature || false);
    setSaveMessage("");
    setIsModalOpen(true);
  }, [selectedEmployee, selectedRow]);

  const handleSave = async () => {
    setIsSaving(true); setSaveMessage("");
    try {
      const payload = {
        ...formData,
        userGroup: selectedUserGroup ? parseInt(selectedUserGroup) : (props.userGroupID || 0),
        branchID: selectedBranch ? parseInt(selectedBranch) : 0,
        allowEquities: equities, allowUnitTrusts: uniTrusts,
        allowMoneyMarket: moneyMarket, allowProperty: property,
        securityAdministrator, administrator, superUser, active, showSignature,
      };
      const response = await axios.post(getApiUrl(API_CONFIG.USER_SETUP.USER_CREATE), payload, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.data?.status === "Ok") {
        setSaveMessage("Saved successfully!");
        setTimeout(() => { handleCloseModal(); fetchData(); }, 1000);
      } else {
        throw new Error(response.data?.message || "Server error");
      }
    } catch (err) {
      console.error("User save error:", err);
      setSaveMessage(`Error: ${err.response?.data?.message || err.message}`);
    } finally {
      setIsSaving(false);
    }
  };

  const handleDelete = async () => {
    const row = selectedEmployee || selectedRow;
    if (!row) return;
    setIsSaving(true); setSaveMessage("");
    try {
      const payload = {
        loginName: "string", fullName: "string", password: "string",
        userGroup: 0, branchID: 0, emailAddress: "string",
        limit: 0, maximumTotalPlacements: 0, defaultModule: "string",
        allowEquities: true, allowUnitTrusts: true, allowMoneyMarket: true,
        allowProperty: true, active: true, securityAdministrator: true,
        administrator: true, superUser: true, showSignature: true,
        userID: row.id, update: false, delete: true,
      };
      const response = await axios.post(getApiUrl(API_CONFIG.USER_SETUP.USER_CREATE), payload, {
        headers: { "Content-Type": "application/json" },
      });
      if (response.data?.status === "Ok") {
        setIsConfirmDialogOpen(false);
        setSelectedEmployee(null); setSelectedRow(null);
        fetchData();
      } else {
        throw new Error(response.data?.message || "Delete failed");
      }
    } catch (err) {
      console.error("User delete error:", err);
      alert(err.response?.data?.message || err.message);
    } finally {
      setIsSaving(false);
    }
  };

  const selectEmployee = useCallback((e) => {
    e.component.byKey(e.currentSelectedRowKeys[0]).done((emp) => {
      setSelectedEmployee(emp);
      setSelectedRow(emp);
    });
  }, []);

  const onRowClick = useCallback((e) => {
    if (e.data) setSelectedRow(e.data);
  }, []);

  const handleCheckboxChange = (field, value) => setFormData((p) => ({ ...p, [field]: value }));
  const handleInput = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((p) => ({ ...p, [name]: type === "checkbox" ? checked : value }));
  };
  const handleNumberInput = (e) => {
    const { name, value } = e.target;
    setFormData((p) => ({ ...p, [name]: value === "" ? 0 : parseInt(value) }));
  };
  const handleBranchSelect = useCallback((v) => setSelectedBranch(v), []);
  const handleUserGroupSelect = useCallback((v) => {
    setSelectedUserGroup(v);
    setFormData((p) => ({ ...p, userGroup: v ? parseInt(v) : 0 }));
  }, []);

  const hasSelection = !!(selectedEmployee || selectedRow);

  return (
    <div style={{ position: "relative" }}>
      <LoadPanel visible={isLoading} message="Loading..." showIndicator shading shadingColor="rgba(0,0,0,0.4)" showPane />

      <DataGrid
        ref={dataGridRef}
        id="usersGroupsUserListGrid"
        dataSource={apiData}
        keyExpr="id"
        allowColumnResizing allowColumnReordering columnAutoWidth
        onSelectionChanged={selectEmployee}
        onRowClick={onRowClick}
        onExporting={exportGrid}
        style={{ fontSize: "12px" }}
        height="calc(100vh - 260px)"
      >
        <ColumnChooser enabled mode="select" />
        <ColumnFixing enabled />
        <FilterRow visible />
        <SearchPanel visible />
        <Selection mode="single" />

        <Toolbar>
          <Item location="before"><Button icon="refresh" hint="Refresh" onClick={fetchData} /></Item>
          <Item location="before"><Button className="add-button" icon="file" hint="New" onClick={openNew} /></Item>
          <Item location="before"><Button className="edit-button" icon="edit" hint="Edit" disabled={!hasSelection} onClick={openEdit} /></Item>
          <Item location="before"><Button className="revert-button" icon="revert" hint="Delete" disabled={!hasSelection} onClick={() => setIsConfirmDialogOpen(true)} /></Item>
          <Item name="columnChooserButton" location="before" />
          <Item name="searchPanel" location="before" />
        </Toolbar>

        <Export enabled formats={exportFormats} />

        <Column dataField="id"                    caption="ID"             width={60}  visible={false} />
        <Column dataField="loginName"             caption="Login Name"     minWidth={120} />
        <Column dataField="fullName"              caption="Full Name"      minWidth={150} />
        <Column dataField="userGroupName"         caption="User Group"     width={160} />
        <Column dataField="emailAddress"          caption="Email"          minWidth={180} />
        <Column dataField="active"                caption="Active"         width={70}  dataType="boolean" />
        <Column dataField="equities"              caption="Equities"       width={80}  dataType="boolean" />
        <Column dataField="moneyMarket"           caption="Money Market"   width={110} dataType="boolean" />
        <Column dataField="uniTrusts"             caption="Unit Trusts"    width={90}  dataType="boolean" />
        <Column dataField="admin"                 caption="Admin"          width={70}  dataType="boolean" />
        <Column dataField="securityAdministrator" caption="Sec. Admin"     width={90}  dataType="boolean" />
        <Column dataField="superUser"             caption="Super User"     width={90}  dataType="boolean" />
        <Column dataField="property"              caption="Property"       width={80}  dataType="boolean" />
        <Column dataField="defaultModule"         caption="Default Module" width={130} />
        <Column dataField="creationDate"          caption="Created"        width={140} />
        <Column dataField="passwordExpiryDate"    caption="Expiry Date"    width={140} />
        <Column dataField="deleted"               caption="Deleted"        width={70}  dataType="boolean" />
      </DataGrid>

      {/* ── User Modal (copied from UsersListgrid) ── */}
      <Modal
        isOpen={isModalOpen}
        onRequestClose={handleCloseModal}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
      >
        <div className="modal-header">
          <h2 className="modal-title"><FaFileAlt /> User</h2>
          <button className="modal-close-btn" onClick={handleCloseModal}><FaTimes /></button>
        </div>

        <div className="modal-body">
          {saveMessage && (
            <div className={`save-message ${saveMessage.includes("Error") ? "error" : "success"}`}>
              {saveMessage}
            </div>
          )}

          <Tabs forceRenderTabPanel defaultIndex={0}>
            <TabList>
              <Tab>User Details</Tab>
              <Tab>Permissions</Tab>
            </TabList>

            <TabPanel>
              <div className="card-divider2">Basic Details</div>

              <div className="inline-row">
                <InLineOrderDetailsFields name="loginName" placeholder="Enter login name"
                  value={formData.loginName} onInput={handleInput} />
                <InLineOrderDetailsFields name="maximumTotalPlacements" placeholder="0"
                  value={formData.maximumTotalPlacements} onInput={handleNumberInput} />
              </div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields name="fullName" placeholder="Enter full name"
                  value={formData.fullName} onInput={handleInput} />
                <InLineOrderDetailsFields name="password" placeholder="Enter password"
                  type="password" value={formData.password} onInput={handleInput} />
              </div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields name="emailAddress" placeholder="Enter email address"
                  value={formData.emailAddress} onInput={handleInput} />
                <InLineOrderDetailsFields name="verifyPassword" placeholder="Verify password"
                  type="password" onInput={handleInput} />
              </div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields name="limit" placeholder="0"
                  value={formData.limit} onInput={handleNumberInput} />
                <InLineOrderDetailsDropdown name="branchID" value={selectedBranch}
                  options={branchOptions} onSelect={handleBranchSelect} placeholder="Select Branch" />
              </div>

              <div className="card-divider2">Access Information</div>

              <div className="inline-row mt-3">
                <InLineOrderDetailsFields name="defaultModule" placeholder="Enter default module"
                  value={formData.defaultModule} onInput={handleInput} />
              </div>

              <InLineCheckFieldsFields3
                name="Equities" checked={equities}
                onCheckedChange={(v) => { setEquities(v); handleCheckboxChange("allowEquities", v); }}
                name2="Money Market" checked2={moneyMarket}
                onCheckedChange2={(v) => { setMoneyMarket(v); handleCheckboxChange("allowMoneyMarket", v); }}
                name3="Unit Trusts" checked3={uniTrusts}
                onCheckedChange3={(v) => { setUniTrusts(v); handleCheckboxChange("allowUnitTrusts", v); }}
              />

              <InLineCheckFieldsFields3
                name="Property" checked={property}
                onCheckedChange={(v) => { setProperty(v); handleCheckboxChange("allowProperty", v); }}
                name2="Security Admin" checked2={securityAdministrator}
                onCheckedChange2={(v) => { setSecurityAdministrator(v); handleCheckboxChange("securityAdministrator", v); }}
                name3="Administrator" checked3={administrator}
                onCheckedChange3={(v) => { setAdministrator(v); handleCheckboxChange("administrator", v); }}
              />

              <InLineCheckFieldsFields3
                name="Super User" checked={superUser}
                onCheckedChange={(v) => { setSuperUser(v); handleCheckboxChange("superUser", v); }}
                name2="Active" checked2={active}
                onCheckedChange2={(v) => { setActive(v); handleCheckboxChange("active", v); }}
                name3="Show Signature" checked3={showSignature}
                onCheckedChange3={(v) => { setShowSignature(v); handleCheckboxChange("showSignature", v); }}
              />
            </TabPanel>

            <TabPanel>
              <div className="permissions-content">
                <UsersPermissonsListgrid
                  userID={(selectedEmployee || selectedRow)?.id}
                  filters={{ showFilters: true, showConfirmed: false, showConfirmedAllocation: false,
                    showRejected: false, showRejectedAllocation: false, showMatured: false,
                    showMaturedAllocation: false, showTerminated: false, fromDate: null, toDate: null }}
                />
              </div>
            </TabPanel>
          </Tabs>

          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton variant="outline" size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}>
              <Settings2 className="w-4 h-4 mr-2" /> Remove
            </ShadcnButton>
            <ShadcnButton variant="outline" size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}>
              <Wrench className="w-4 h-4 mr-2" /> Repair
            </ShadcnButton>
            <ShadcnButton variant="outline" size="sm"
              className="border-gray-300 text-gray-700 hover:bg-gray-50 hover:text-gray-800"
              onClick={handleCloseModal}>
              <FaBan className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-blue-600 hover:bg-blue-700 text-white"
              onClick={handleSave} disabled={isSaving}>
              {isSaving ? (
                <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />Saving...</>
              ) : (
                <><FaSave className="w-4 h-4 mr-2" />Save</>
              )}
            </ShadcnButton>
          </div>
        </div>
      </Modal>

      {/* ── Delete Confirm ── */}
      <Modal
        isOpen={isConfirmDialogOpen}
        onRequestClose={() => setIsConfirmDialogOpen(false)}
        className="enterprise-modal"
        overlayClassName="enterprise-modal-overlay"
        closeTimeoutMS={300}
        style={{ content: { maxWidth: "500px" } }}
      >
        <div className="modal-header">
          <h2 className="modal-title"><FaCheck /> Confirm Delete User</h2>
          <button className="modal-close-btn" onClick={() => setIsConfirmDialogOpen(false)}><FaTimes /></button>
        </div>
        <div className="modal-body">
          <p style={{ fontSize: 16, marginBottom: 20, color: "#333" }}>
            Are you sure you want to delete user <strong>"{(selectedEmployee || selectedRow)?.fullName}"</strong>?
          </p>
          <p style={{ fontSize: 14, color: "#666", marginBottom: 20 }}>
            This action cannot be undone.
          </p>
          <div className="modal-actions flex gap-2 justify-end">
            <ShadcnButton variant="outline" size="sm"
              className="border-gray-300 text-gray-700"
              onClick={() => setIsConfirmDialogOpen(false)}>
              <FaTimes className="w-4 h-4 mr-2" /> Cancel
            </ShadcnButton>
            <ShadcnButton size="sm" className="bg-red-600 hover:bg-red-700 text-white"
              onClick={handleDelete} disabled={isSaving}>
              {isSaving
                ? <><div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white mr-2" />Deleting...</>
                : <><FaCheck className="w-4 h-4 mr-2" />Yes, Delete</>}
            </ShadcnButton>
          </div>
        </div>
      </Modal>
    </div>
  );
}

export default UsersGroupsUserListgrid;
