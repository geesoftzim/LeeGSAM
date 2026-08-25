import React, { useState, useEffect, useRef ,useMemo  } from "react";
import "./ClientList.css";
import "./ClientEdit.css";
import { Tab, TabList, TabPanel, Tabs } from "react-tabs";
import InLineOrderDetailsFields from "../orders/InLineOrderDetailsFields";
import InLineDatePickerFields from "../orders/InLineDatePickerFields";
import CheckBoxFields from "../orders/CheckBoxFields";
import ClientIconRow from "./ClientIconRow";
import RiskAccounts from "./RiskAccounts";
import ContactsGrid from "./ContactsGrid";
import InLineOrderDetailsDropdown from "../orders/InLineOrderDetailsDropdown";
import CounterSectorsGrid from "./CounterSectorsGrid";
import SignatoriesGrid from "./SignatoriesGrid";
import SplitPane from "react-split-pane";
import {
  DataGrid,
  ColumnChooser,
  ColumnFixing,
  Column,
  RequiredRule,
  FilterRow,
  SearchPanel,
  GroupPanel,
  Selection,
  Summary,
  GroupItem,
  Editing,
  Grouping,
  Toolbar,
  Item,
  MasterDetail,
  Export,
  Scrolling,
} from "devextreme-react/data-grid";

import { Button } from "devextreme-react/button";
import { Button as ShadcnButton } from "@/components/ui/button";
import { Workbook } from "exceljs";
import saveAs from "file-saver";
import { exportDataGrid } from "devextreme/excel_exporter";
import API_CONFIG, { getApiUrl } from "@/config/apiConfig";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useSelector } from "react-redux";

const ClientEdit = ({ editingClient, setShowClientEdit, setEditingClient, setShowClientsMain }) => {
  // Log props when component mounts
  useEffect(() => {

   /* if (editingClient) {
      console.log("ðŸ“‹ editingClient full data:", JSON.stringify(editingClient, null, 2));
    }*/
  }, [editingClient]);
  const [formData, setFormData] = useState({
    clientNo: "",
    salutationType: "",
    name: "",
    name2: "",
    identificationNo: "",
    identificationType: "",
    custodialGroupName: "",
    vatRegistrationNo: "",
    bpNumber: "",
    specialInstructions: "",
    phoneNo: "",
    phoneNo2: "",
    phoneNo3: "",
    faxNo: "",
    emailAddress: "",
    emailAddress2: "",
    emailAddress3: "",
    emailAddress4: "",
    physicalAddress: "",
    physicalAddress2: "",
    physicalAddress3: "",
    postalAddress: "",
    postalAddress2: "",
    postalAddress3: "",
    // Employment
    employerName: "",
    employerPhoneNo: "",
    employerFaxNo: "",
    employerPhoneNo2: "",
    employerPhysicalAddress: "",
    employerPostalAddress: "",
    // Dimensions
    dimension: "",
    dimension2: "",
    dimension3: "",
    dimension4: "",
    dimension5: "",
    dimension6: "", // Not in JSON, but exists in panel
  });

  const [dates, setDates] = useState({
    dateBirth: null,
    inceptionDate: null,
  });


  const [isActiveChecked, setIsActiveChecked] = useState(false);
  const [isUpfrontFeeChecked, setIsUpfrontFeeChecked] = useState(false);

  const [isTaxStatusChecked, setIsTaxStatusChecked] = useState(false); 
  const [isWTaxChecked, setIsWTaxChecked] = useState(false); 
  const [isResSHChecked, setIsResSHChecked] = useState(false); 
  const [isManagedChecked, setIsManagedChecked] = useState(false); 
  const [isLedgerFeesChecked, setIsLedgerFeesChecked] = useState(false); 
  const [isSendSmsChecked, setIsSendSmsChecked] = useState(false);
  const [isHoldStatementChecked, setIsHoldStatementChecked] = useState(false);
  const [isEmailStatementChecked, setIsEmailStatementChecked] = useState(false);

  // Portfolio Model
  const [isGlobalPortfolioModel, setIsGlobalPortfolioModel] = useState(false);
  const [isMoneyMarketChecked, setIsMoneyMarketChecked] = useState(false);
  const [isBondsChecked, setIsBondsChecked] = useState(false);
  const [isEquitiesChecked, setIsEquitiesChecked] = useState(false);
  const [isPropertyChecked, setIsPropertyChecked] = useState(false);
  const [isCashChecked, setIsCashChecked] = useState(false);

  const [isCorporate, setIsCorporate] = useState(false);

  const [isEditing, setIsEditing] = useState(false);

  const [selectedCustodialGroup, setSelectedCustodialGroup] = useState(1);

  const clientParamsState = useSelector((state) => state.clientparams);

  //=====================Countries And Cities================================
  const physicalCountryRawData = clientParamsState?.data?.Country || [];
  const physicalCityRawData = clientParamsState?.data?.City || [];

  const postalCountryRawData = clientParamsState?.data?.Country || [];
  const postalCityRawData = clientParamsState?.data?.City || [];
  const postalEmployerCountryRawData = clientParamsState?.data?.Country || [];

  //=======================Countries And Cities Ends============================

  //===================Custodial Group Drop Down======================
  const [custodialGroupRawData, setCustodialGroupRawData] = useState([]);
  // Fetch OtherAssetType Params
  useEffect(() => {
    const fetchCustodialGroups = async () => {
      try {
        // setLoading(true);
        //setError(null);

        const response = await fetch(
          getApiUrl(API_CONFIG.EQUITIES.EQCUSTODIAL_GROUP),
          {
            method: "GET",
            headers: {
              "Content-Type": "application/json",
            },
          }
        );

        console.log("===================");
        console.log(response.body);
        if (!response.ok) {
          throw new Error(
            `Failed to fetch: ${response.status} ${response.statusText}`
          );
        }

        const data = await response.json();
        console.log("ðŸ“¥ API Response Data:", data);

        // Handle both array and wrapped response formats
        let assetTypeArray = Array.isArray(data) ? data : data?.data || [];

        setCustodialGroupRawData(assetTypeArray);
      //  console.log("âœ… Parsed CustodialGroup Array:", assetTypeArray);
      } catch (err) {
        // setError(err.message || "Unknown error occurred");
        console.error("âŒ Error fetching CustodialGroup data:", err);
        setCustodialGroupRawData([]);
      } finally {
      }
    };

    fetchCustodialGroups();
  }, []);


  const custodialGroupOptions = useMemo(() => {
    if (
      !Array.isArray(custodialGroupRawData) ||
      custodialGroupRawData.length === 0
    ) {
      console.log("âš ï¸ No data available for dropdown");
      return [];
    }

    const formatted = custodialGroupRawData.map((item) => ({
      label: item.shortName || item.name || `Type ${item.id}`,
      value: item.id.toString(),
    }));
    console.log("âœ… Formatted CustodialGroup Options:", formatted);
    return formatted;
  }, [custodialGroupRawData]);


  const handleCustodialGroupSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedCustodialGroup(numericValue);
    console.log("ðŸŽ¯ Selected Custodial Group ID:", numericValue);
  };

  //===================Custodial Group Drop Down ENDS!======================

    const clientEditState = useSelector((state) => state.clientedit);
    const clientEditRawData = clientEditState?.data;

    const clientTypeState = useSelector((state) => state.clientcreationtypeparams);
    const clientTypeRawData = clientTypeState?.data;

    const workdateState = useSelector((state) => state.workdateparams);
    const workdate = workdateState?.workdate
      ? new Date(workdateState.workdate).toISOString().split("T")[0]
      : new Date().toISOString().split("T")[0];

    const [editedClientsData, setEditedClientsData] = useState([]);
    const [selectedEditedRow, setSelectedEditedRow] = useState(null);
    const [editedClientsRefreshKey, setEditedClientsRefreshKey] = useState(0);
    const editedClientsGridRef = useRef(null);
    const [editedClientDetails, setEditedClientDetails] = useState([]);
    const [editedValueDate, setEditedValueDate] = useState(() => workdate ? new Date(workdate) : new Date());
    const [editedStartDate, setEditedStartDate] = useState(() => workdate ? new Date(workdate) : new Date());
    const [editedEndDate, setEditedEndDate] = useState(() => workdate ? new Date(workdate) : new Date());


    //=====================Salutation Type=============================
     const [selectedSalutationType, setSelectedSalutationType] = useState(1);
        const salutationTypeRawData =
        clientParamsState?.data?.SalutationType || [];
    
          const salutationTypeOptions = React.useMemo(() => {
        console.log(
          "Mapping SalutationType for Dropdown:",
          salutationTypeRawData
        );
        const formatted = salutationTypeRawData.map((item) => ({
          label: item.name,
          value: item.type,
        }));
        console.log("âœ… Formatted SalutationType Options:", formatted);
        return formatted;
      }, [salutationTypeRawData]);
    
        const handleSalutationTypeSelect = (newValue) => {
        const numericValue = Number(newValue);
        setSelectedSalutationType(numericValue);
        // Sync with formData
        setFormData((prev) => ({
          ...prev,
          salutationType: String(numericValue),
        }));
        console.log("ðŸŽ¯ Selected Salutation Type ID:", numericValue);
      };
    //=====================Salutation Type End=========================

  //=====================Identification Type=============================
  const identificationTypeRawData = clientParamsState?.data?.IdentificationType || [];
  const identificationTypeRawData2 = identificationTypeRawData.filter(
    (item) => item.corporate === clientTypeRawData
  );

  const [selectedIdentificationType, setSelectedIdentificationType] = useState(1);

  const identificationTypeOptions = React.useMemo(() => {
    const formatted = identificationTypeRawData2.map((item) => ({
      label: item.name,
      value: item.type,
    }));
    return formatted;
  }, [identificationTypeRawData2]);

  const handleIdentificationTypeSelect = (newValue) => {
    const numericValue = Number(newValue);
    setSelectedIdentificationType(numericValue);
    setFormData((prev) => ({
      ...prev,
      identificationType: String(numericValue),
    }));
  };
  //=====================Identification Type End=========================

  //=====================Asset Manager / Client Group Drop Down==========
  const [selectedAssetManager, setSelectedAssetManager] = useState(0);

  const assetManagerOptions = React.useMemo(() => {
    const raw = clientParamsState?.data?.CounterpartyType || [];
    return raw.map((item) => ({ label: item.name, value: item.type ?? item.id }));
  }, [clientParamsState?.data?.CounterpartyType]);

  useEffect(() => {
    if (assetManagerOptions.length > 0 && selectedAssetManager === 0) {
      setSelectedAssetManager(assetManagerOptions[0].value);
    }
  }, [assetManagerOptions]);

  const handleAssetManagerSelect = (newValue) => {
    setSelectedAssetManager(Number(newValue));
  };
  //=====================Asset Manager / Client Group Drop Down End=======

  const handleEditClick = () => {
      // Toggle or explicitly set isEditing to true when the edit icon is clicked
      setIsEditing(true);
      console.log("ClientEdit: Entering Edit Mode.");
  };

  const handleNewClientMode = () => {
    if (setEditingClient) setEditingClient(null);
    if (setShowClientEdit) setShowClientEdit(false);
    if (setShowClientsMain) setShowClientsMain(true);
  };

  const handleSaveClient = async () => {
    try {
      const clientData = {
        clientNo: formData.clientNo,
        name: formData.name,
        name2: formData.name2,
        name3: "",
        corporate: isCorporate,
        salutationType: selectedSalutationType,
        dateOfBirth: dates.dateBirth ? dates.dateBirth.toISOString() : null,
        industryType: 0,
        registrationOffice: "",
        vatRegistrationNo: formData.vatRegistrationNo,
        bpNumber: formData.bpNumber,
        taxStatus: isTaxStatusChecked,
        withholdingTaxStatus: isWTaxChecked,
        residentShareholdersTaxStatus: isResSHChecked,
        identificationType: selectedIdentificationType,
        identificationNo: formData.identificationNo,
        agentID: 0,
        custodialID: 0,
        counterpartyType: 0,
        custodialGroup: selectedCustodialGroup,
        inceptionDate: dates.inceptionDate ? dates.inceptionDate.toISOString() : null,
        specialInstructions: formData.specialInstructions,
        bankID: 0,
        branchID: 0,
        bankAccountType: 0,
        bankAccountNo: "",
        bankAccountName: "",
        physicalAddress: formData.physicalAddress,
        physicalAddress2: "",
        physicalAddress3: "",
        physicalCity: selectedPhysicalCity,
        physicalCountry: selectedPhysicalCountry,
        postalAddress: formData.postalAddress,
        postalAddress2: "",
        postalAddress3: "",
        postalCity: selectedPostalCity,
        postalCountry: selectedPostalCountry,
        phoneNo: formData.phoneNo,
        phoneNo2: formData.phoneNo2,
        phoneNo3: formData.phoneNo3,
        faxNo: formData.faxNo,
        employerName: formData.employerName || "",
        employerPhysicalAddress: formData.employerPhysicalAddress || "",
        employerPhysicalAddress2: "",
        employerPhysicalAddress3: "",
        employerPhysicalCity: selectedEmployerPhysicalCity || 0,
        employerPhysicalCountry: selectedEmployerPhysicalCountry || 0,
        employerPostalAddress: formData.employerPostalAddress || "",
        employerPostalAddress2: "",
        employerPostalAddress3: "",
        employerPostalCity: selectedEmployerPostalCity || 0,
        employerPostalCountry: selectedEmployerPostalCountry || 0,
        employerPhoneNo: formData.employerPhoneNo || "",
        employerPhoneNo2: formData.employerPhoneNo2 || "",
        employerFaxNo: formData.employerFaxNo || "",
        emailAddress: formData.emailAddress,
        emailAddress2: formData.emailAddress2,
        emailAddress3: formData.emailAddress3,
        emailAddress4: formData.emailAddress4,
        emailStatement: isEmailStatementChecked,
        holdStatement: isHoldStatementChecked,
        dimension: formData.dimension,
        dimension2: formData.dimension2,
        dimension3: formData.dimension3,
        dimension4: formData.dimension4,
        dimension5: formData.dimension5,
        creditLimit: 0,
        debitLimit: 0,
        settlementLimit: 0,
        active: isActiveChecked,
        clientID: editingClient?.clientID || editingClient?.id || 0,
        update: true,
        delete: false,
        upfrontFee: isUpfrontFeeChecked,
        gratuityEmployerID: 0,
        incomeTaxNo: "",
        managedClient: isManagedChecked,
        ledgerFee: isLedgerFeesChecked,
        fundAdmin: 0,
        clientGroup: 0,
        isFundAdmin: false,
        sendSMS: isSendSmsChecked,
      };

      console.log("Saving client data:", clientData);

      const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CreateUpdate), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(clientData),
      });

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      console.log("Client saved successfully:", result);
      alert("Client saved successfully!");
      setIsEditing(false);
    } catch (error) {
      console.error("Error saving client:", error);
      alert("Error saving client: " + error.message);
    }
  };

  //====================Countries and Cities===================================
  const [selectedPhysicalCity, setSelectedPhysicalCity] = useState(1);
  const [selectedPostalCity, setSelectedPostalCity] = useState(1);

  const [selectedPhysicalCountry, setSelectedPhysicalCountry] = useState(1);
  const [selectedPostalCountry, setSelectedPostalCountry] = useState(1);

  const [selectedEmployerPhysicalCity, setSelectedEmployerPhysicalCity] =
    useState(1);
  const [selectedEmployerPostalCity, setSelectedEmployerPostalCity] =
    useState(1);

  const [selectedEmployerPhysicalCountry, setSelectedEmployerPhysicalCountry] =
    useState(1);
  const [selectedEmployerPostalCountry, setSelectedEmployerPostalCountry] =
    useState(1);

    // Format dropdown options
      const physicalCityOptions = React.useMemo(() => {
        console.log("Mapping PhysicalCity for Dropdown:", physicalCityRawData);
        const formatted = physicalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
      //  console.log("âœ… Formatted PhysicalCity Options:", formatted);
        return formatted;
      }, [physicalCityRawData]);
    
      const handlePhysicalCitySelect = (newValue) => {
        setSelectedPhysicalCity(Number(newValue));
       // console.log("Selected Physical City ID:", newValue);
      };
    
      const handlePostalCitySelect = (newValue) => {
        setSelectedPostalCity(Number(newValue));
       // console.log("Selected Postal City ID:", newValue);
      };
      const handlePostalCountrySelect = (newValue) => {
        setSelectedPostalCountry(Number(newValue));
       // console.log("Selected Postal Country ID:", newValue);
      };
    
      const handlePhysicalCountrySelect = (newValue) => {
        setSelectedPhysicalCountry(Number(newValue));
      //  console.log("Selected Physical Country ID:", newValue);
      };
    
      //==================Employer Handlers===============================
      const handleEmployerPhysicalCitySelect = (newValue) => {
        setSelectedEmployerPhysicalCity(Number(newValue));
      //  console.log("Selected Employer Physical City ID:", newValue);
      };
    
      const handleEmployerPostalCitySelect = (newValue) => {
        setSelectedEmployerPostalCity(Number(newValue));
       // console.log("Selected Employer Postal City ID:", newValue);
      };
      const handleEmployerPostalCountrySelect = (newValue) => {
        setSelectedEmployerPostalCountry(Number(newValue));
      //  console.log("Selected Employer Postal Country ID:", newValue);
      };
    
      const handleEmployerPhysicalCountrySelect = (newValue) => {
        setSelectedEmployerPhysicalCountry(Number(newValue));
      //  console.log("Selected Employer Physical Country ID:", newValue);
      };
    
      const postalCityOptions = React.useMemo(() => {
        const formatted = postalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [postalCityRawData]);
    
      const physicalCountryOptions = React.useMemo(() => {
        const formatted = physicalCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [physicalCountryRawData]);
    
      const postalCountryOptions = React.useMemo(() => {
        const formatted = postalCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [postalCountryRawData]);
    
      //=====================Employer Options===============================
      const physicalEmployerCityOptions = React.useMemo(() => {
        const formatted = physicalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [physicalCityRawData]);
    
      const postalEmployerCityOptions = React.useMemo(() => {
        const formatted = postalCityRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [postalCityRawData]);
    
      const physicalEmployerCountryOptions = React.useMemo(() => {
        const formatted = physicalCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
        return formatted;
      }, [physicalCountryRawData]);
    
      const postalEmployerCountryOptions = React.useMemo(() => {
        const formatted = postalEmployerCountryRawData.map((item) => ({
          label: item.name,
          value: item.id,
        }));
     //   console.log("âœ… Employer Postal Country Options:", formatted);
        return formatted;
      }, [postalEmployerCountryRawData]);
  //===================Countries and  Cities Ends======================

  //Passing editingClient from Parent
  useEffect(() => {
    // Use Redux data if available, otherwise use prop
    const clientData = clientEditRawData || editingClient;
    if (clientData) {
      console.log("xxxeditingClient received in ClientEdit:", clientData);
      setFormData({
        clientNo: clientData.clientNo || "",
        salutationType: clientData.salutationType,
        name: clientData.name || "",
        name2: clientData.name2 || "",
        identificationNo: clientData.identificationNo || "",
        inceptionDate: parseDate(clientData.inceptionDate) || "",
        dateOfBirth: parseDate(clientData.dateOfBirth) || "",
        // Use the friendly name if available, otherwise fallback to the ID
        identificationType: clientData.identificationTypeName || String(clientData.identificationType) || "",
        custodialGroupName: clientData.custodialGroupName || "",
        vatRegistrationNo: clientData.vatRegistrationNo || "",
        bpNumber: clientData.bpNumber || "",
        specialInstructions: clientData.specialInstructions || "",
        // Contact Info
        phoneNo: clientData.phoneNo || "",
        phoneNo2: clientData.phoneNo2 || "",
        phoneNo3: clientData.phoneNo3 || "",
        faxNo: clientData.faxNo || "",
        emailAddress: clientData.emailAddress || "",
        emailAddress2: clientData.emailAddress2 || "",
        emailAddress3: clientData.emailAddress3 || "",
        emailAddress4: clientData.emailAddress4 || "",
        // Address Info
        physicalAddress: [clientData.physicalAddress, clientData.physicalAddress2, clientData.physicalAddress3].filter(Boolean).join(", "),
        postalAddress: [clientData.postalAddress, clientData.postalAddress2, clientData.postalAddress3].filter(Boolean).join(", "),
        // Employment
        employerName: clientData.employerName || "",
        employerPhoneNo: clientData.employerPhoneNo || "",
        employerFaxNo: clientData.employerFaxNo || "",
        employerPhoneNo2: clientData.employerPhoneNo2 || "",
        employerPhysicalAddress: clientData.employerPhysicalAddress || "",
        employerPostalAddress: clientData.employerPostalAddress || "",
        // Dimensions
        dimension: clientData.dimensionName || String(clientData.dimension) || "",
        dimension2: clientData.dimension2Name || String(clientData.dimension2) || "",
        dimension3: clientData.dimension3Name || String(clientData.dimension3) || "",
        dimension4: clientData.dimension4Name || String(clientData.dimension4) || "",
        dimension5: clientData.dimension5Name || String(clientData.dimension5) || "",
        dimension6: "", // No direct map in JSON
      });

      // Set Dates
      setDates({
        dateBirth: parseDate(clientData.dateOfBirth),
        inceptionDate: parseDate(clientData.inceptionDate),
      });

      // Set Checkboxes based on boolean values
      setIsActiveChecked(clientData.active ?? false);
      setIsUpfrontFeeChecked(clientData.upfrontFee ?? false);
      setIsTaxStatusChecked(clientData.taxStatus ?? false); // Mapped to VAT field
      setIsWTaxChecked(clientData.withholdingTaxStatus ?? false);
      setIsResSHChecked(clientData.residentShareholdersTaxStatus ?? false);
      setIsManagedChecked(clientData.managed ?? false);
      setIsLedgerFeesChecked(clientData.ledgerFee ?? false);
      setIsSendSmsChecked(clientData.sendSMS ?? false);
      setIsHoldStatementChecked(clientData.holdStatement ?? false);
      setIsEmailStatementChecked(clientData.emailStatement ?? false);

      if(clientData.corporate){
        setIsCorporate(true);
      }else{
        setIsCorporate(false);
      }
      
      // Initialize custodial group dropdown
      const custodialGroupValue = clientData.custodialGroup || 1;
      setSelectedCustodialGroup(Number(custodialGroupValue));

      // Initialize identification type dropdown
      const idTypeValue = clientData.identificationType || 1;
      setSelectedIdentificationType(Number(idTypeValue));
    }
  }, [clientEditRawData, editingClient]);

  const parseDate = (dateString) => {
    if (!dateString) return null;
    const date = new Date(dateString);
    if (isNaN(date.getTime())) return null;
    if (date.getFullYear() <= 1) return null; // API sentinel for "no date"
    return date;
  };

  // Reusable input handler
  const handleInput = (e) => {
    const { name, value } = e.target;
    console.log(`Input changed: ${name} = ${value}`);
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleDateChange = (field) => (date) => {
    setDates((prev) => ({ ...prev, [field]: date }));
  };


  useEffect(() => {
    const fetchEditedClients = async () => {
      try {
        const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CLIENT_EDITED), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            valueDate: editedValueDate
              ? new Date(editedValueDate).toISOString().split("T")[0]
              : workdate,
          }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        const data = Array.isArray(result) ? result : result?.data || [];
        setEditedClientsData(data);
      } catch (err) {
        console.error("Error fetching edited clients:", err);
        setEditedClientsData([]);
      }
    };
    fetchEditedClients();
  }, [editedClientsRefreshKey, editedValueDate]);

  const onEditedClientSelectionChanged = (e) => {
    const row = e.selectedRowsData?.[0] || null;
    setSelectedEditedRow(row);
    if (!row) { setEditedClientDetails([]); }
  };

  useEffect(() => {
    if (!selectedEditedRow?.id) { setEditedClientDetails([]); return; }
    const fetchDetails = async () => {
      try {
        const response = await fetch(getApiUrl(API_CONFIG.CLIENT.CLIENT_EDITED_DETAILS), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ clientID: selectedEditedRow.id }),
        });
        if (!response.ok) throw new Error(`HTTP ${response.status}`);
        const result = await response.json();
        setEditedClientDetails(Array.isArray(result) ? result : result?.data || []);
      } catch (err) {
        console.error("Error fetching edited client details:", err);
        setEditedClientDetails([]);
      }
    };
    fetchDetails();
  }, [selectedEditedRow]);

  const exportEditedClientsGrid = (e) => {
    const workbook = new Workbook();
    const worksheet = workbook.addWorksheet("EditedClients");
    exportDataGrid({ component: e.component, worksheet }).then(() => {
      workbook.xlsx.writeBuffer().then((buffer) => {
        saveAs(new Blob([buffer], { type: "application/octet-stream" }), "EditedClients.xlsx");
      });
    });
    e.cancel = true;
  };

  const handleViewClient = () => {
    if (selectedEditedRow) {
      setEditingClient(selectedEditedRow);
      setShowClientEdit(true);
      setShowClientsMain(false);
    }
  };

  const handleActivateAccount = () => {
    console.log("Activate Account:", selectedEditedRow);
  };

  const handlePrintEditedClients = () => {
    window.print();
  };

  const tabsRef = useRef(null);
  const [atStart, setAtStart] = useState(true);
  const [atEnd, setAtEnd] = useState(false);

  useEffect(() => {
    const el = tabsRef.current;
    if (!el) return;
    const check = () => {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setAtStart(scrollLeft <= 5);
      setAtEnd(scrollLeft + clientWidth >= scrollWidth - 5);
    };
    check();
    el.addEventListener("scroll", check, { passive: true });
    window.addEventListener("resize", check);
    return () => {
      el.removeEventListener("scroll", check);
      window.removeEventListener("resize", check);
    };
  }, []);

  const scrollBy = (dir = 1) => {
    const el = tabsRef.current;
    if (!el) return;
    const step = Math.max(120, Math.floor(el.clientWidth * 0.6));
    el.scrollBy({ left: dir * step, behavior: "smooth" });
  };

  return (
    <div className="transactions-container">
    {/*}  <ToobarComponent />*/}
      <ClientIconRow
        editingClientBool={editingClient == null ? false : true}
        isEditMode={isEditing}
        onSaveClient={handleSaveClient}
        onEditClick={handleEditClick}
        setEditingClient={setEditingClient}
        setShowClientEdit={setShowClientEdit}
        setShowClientsMain={setShowClientsMain}
        onNewClientMode={handleNewClientMode}
      />
      <div className="tabs-wrapper">
       {/* <button
          className="tab-scroll-btn left"
          onClick={() => scrollBy(-1)}
          aria-label="Scroll left"
          disabled={atStart}
        >
          â€¹
        </button>*/}

        <Tabs>
          <TabList>
            <div ref={tabsRef} className="tabstrip" role="tablist">
              <Tab>Client Details</Tab>
              <Tab>Contact Information</Tab>
              <Tab disabled={isCorporate}>Employment Information</Tab>
              <Tab>Dimensions</Tab>
              <Tab>Risk &amp; Accounts</Tab>
              <Tab>Signatories</Tab>
              <Tab>Contacts</Tab>
              <Tab>Join Account Holders</Tab>
              <Tab>Portfolio Model</Tab>
              <Tab>Reports</Tab>
              <Tab>KYC Details</Tab>
              <Tab>Edited Clients</Tab>
            </div>
          </TabList>

          <TabPanel>
            <Card className="shadow-lg">
              <CardContent className="space-y-4">
                <div className="inline-row">
                  {isCorporate ? (
                    <InLineOrderDetailsFields
                      name="Company  Name"
                      value={formData.name}
                      dataKey="name"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  ) : (
                    <InLineOrderDetailsDropdown
                      name="Title"
                      value={formData.salutationType}
                      options={salutationTypeOptions}
                      onSelect={handleSalutationTypeSelect}
                       disabled={!isEditing}
                    />
                  )}

                  <InLineOrderDetailsFields
                    name="Client number"
                    value={formData.clientNo}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="First Name"
                    value={formData.name}
                    dataKey="name"
                    placeholder=""
                    onInput={handleInput}
                      disabled={!isEditing}
                      width="430px"
                  />

                 <InLineOrderDetailsDropdown
                      name={isCorporate ? "Client Group" : "Asset Manager"}
                      value={selectedAssetManager}
                      options={assetManagerOptions}
                      onSelect={handleAssetManagerSelect}
                    />
                </div>

                <div className="inline-row">
                  {isCorporate ? (
                    <InLineOrderDetailsFields
                      name="Registration Office"
                      value={formData.name2}
                      dataKey="name2"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                    />
                  ) : (
                    <InLineOrderDetailsFields
                      name="Surname"
                      value={formData.name2}
                      dataKey="name2"
                      placeholder=""
                      onInput={handleInput}
                      disabled={!isEditing}
                      width="430px"
                    />
                  )}

                  <InLineOrderDetailsDropdown
                    name="Custodial Group"
                    value={formData.custodialGroup}
                    options={custodialGroupOptions}
                    onSelect={handleCustodialGroupSelect}
                     disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Identification Type"
                    value={selectedIdentificationType}
                    options={identificationTypeOptions}
                    onSelect={handleIdentificationTypeSelect}
                    disabled={!isEditing}
                  />

                  

                  <InLineOrderDetailsFields
                    name="VAT REG No"
                    dataKey="vatRegistrationNo"
                    value={formData.vatRegistrationNo}
                    placeholder=""
                    onInput={handleInput}
                     disabled={!isEditing}
                     width="430px"
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Identification No"
                    dataKey="identificationNo"
                    value={formData.identificationNo}
                    placeholder=""
                    onInput={handleInput}
                     disabled={!isEditing}
                     width="430px"
                  />

                  <InLineOrderDetailsFields
                    name="BP Number"
                    dataKey="bpNumber"
                    value={formData.bpNumber}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                    width="430px"
                  />
                </div>

             

                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Date of Birth"
                    value={dates.dateBirth}
                    onDateChange={handleDateChange("dateBirth")}
                    placeholder=""
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineDatePickerFields
                    name="Inception Date"
                    value={dates.inceptionDate}
                    onDateChange={handleDateChange("inceptionDate")}
                    placeholder=""
                    disabled={!isEditing}
                  />
                </div>
                
                <div className="inline-row">
                  <CheckBoxFields
                    name="Active"
                    checked={isActiveChecked}
                    onCheckedChange={setIsActiveChecked}
                  />

                  <CheckBoxFields
                    name="Upfront Fee"
                    checked={isUpfrontFeeChecked}
                    onCheckedChange={setIsUpfrontFeeChecked}
                  />

                  <CheckBoxFields
                    // Assuming 'VAT' checkbox relates to 'taxStatus'
                    name="VAT"
                    checked={isTaxStatusChecked} 
                    onCheckedChange={setIsTaxStatusChecked}
                  />

                  <CheckBoxFields
                    // Assuming 'W/Tax' relates to 'withholdingTaxStatus'
                    name="W/Tax"
                    checked={isWTaxChecked}
                    onCheckedChange={setIsWTaxChecked}
                  />

                  <CheckBoxFields
                    // Assuming 'Res. SH' relates to 'residentShareholdersTaxStatus'
                    name="Res. SH"
                    checked={isResSHChecked}
                    onCheckedChange={setIsResSHChecked}
                  />

                  <CheckBoxFields
                    name="Managed"
                    checked={isManagedChecked}
                    onCheckedChange={setIsManagedChecked}
                  />

                  <CheckBoxFields
                    name="Ledger fees"
                    checked={isLedgerFeesChecked}
                    onCheckedChange={setIsLedgerFeesChecked}
                  />

                  <CheckBoxFields
                    name="Send Sms"
                    checked={isSendSmsChecked}
                    onCheckedChange={setIsSendSmsChecked}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Special Instructions"
                    dataKey="specialInstructions"
                    value={formData.specialInstructions}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>

          {/* =====================Contact Information================================= */}
          <TabPanel>
            <Card className="shadow-lg">
              <CardContent className="space-y-4">
                 <div className="card-divider">Contact Information</div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Phone Number"
                    dataKey="phoneNo"
                    value={formData.phoneNo}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address"
                    dataKey="emailAddress"
                    value={formData.emailAddress}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Phone No(2)"
                    dataKey="phoneNo2"
                    value={formData.phoneNo2}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address(2)"
                    dataKey="emailAddress2"
                    value={formData.emailAddress2}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Mobile No."
                    dataKey="phoneNo3"
                    value={formData.phoneNo3}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address(3)"
                    dataKey="emailAddress3"
                    value={formData.emailAddress3}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Fax No."
                    dataKey="faxNo"
                    value={formData.faxNo}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />

                  <InLineOrderDetailsFields
                    name="Email Address(4)"
                    dataKey="emailAddress4"
                    value={formData.emailAddress4}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <CheckBoxFields
                    name="Hold Statement"
                    checked={isHoldStatementChecked}
                    onCheckedChange={setIsHoldStatementChecked}
                  />

                  <CheckBoxFields
                    name="Email Statement"
                    checked={isEmailStatementChecked}
                    onCheckedChange={setIsEmailStatementChecked}
                  />

                </div>
                            <div className="card-divider">Contact Address</div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Physical Address"
                    dataKey="physicalAddress"
                    value={formData.physicalAddress}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                    width="430px"
                  />

                  <InLineOrderDetailsFields
                    name="Postal Address"
                    dataKey="postalAddress"
                    value={formData.postalAddress}
                    placeholder=""
                    onInput={handleInput}
                    disabled={!isEditing}
                    width="430px"
                  />
                </div>

                                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical City"
                    value={formData.physicalCity}
                    options={physicalCityOptions}
                    onSelect={handlePhysicalCitySelect}
                    disabled={!isEditing}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal City"
                    value={formData.postalCity}
                    options={postalCityOptions}
                    onSelect={handlePostalCitySelect}
                    disabled={!isEditing}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical Country"
                    value={formData.physicalCountry}
                    options={physicalCountryOptions}
                    onSelect={handlePhysicalCountrySelect}
                    disabled={!isEditing}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal Country"
                    value={formData.postalCountry}
                    options={postalCountryOptions}
                    onSelect={handlePostalCountrySelect}
                    disabled={!isEditing}
                  />
                </div>


              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>

          {/* =====================Employment Information================================= */}
          <TabPanel>
             

                 <Card className="shadow-lg">
              <CardContent className="space-y-4">
                <div className="card-divider">Employer Information</div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Name"
                    dataKey="employerName"
                    value={formData.employerName}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />

                  <InLineOrderDetailsFields
                    name="Phone No."
                    dataKey="employerPhoneNo"
                    value={formData.employerPhoneNo}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />

                </div>

                <div className="inline-row mb-8">
                  <InLineOrderDetailsFields
                    name="Fax"
                    dataKey="employerFaxNo"
                    value={formData.employerFaxNo}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />

                  <InLineOrderDetailsFields
                    name="Phone No2."
                    dataKey="employerPhoneNo2"
                    value={formData.employerPhoneNo2}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />
                </div>

                <div className="card-divider2">Contact Address</div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Physical Address"
                    dataKey="employerPhysicalAddress"
                    value={formData.employerPhysicalAddress}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />

                  <InLineOrderDetailsFields
                    name="Postal Address"
                    dataKey="employerPostalAddress"
                    value={formData.employerPostalAddress}
                    placeholder=""
                    onInput={handleInput}
                    width="430px"
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical City"
                    value={selectedEmployerPhysicalCity}
                    options={physicalEmployerCityOptions}
                    onSelect={handleEmployerPhysicalCitySelect}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal City"
                    value={selectedEmployerPostalCity}
                    options={postalEmployerCityOptions}
                    onSelect={handleEmployerPostalCitySelect}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsDropdown
                    name="Physical Country"
                    value={selectedEmployerPhysicalCountry}
                    options={physicalEmployerCountryOptions}
                    onSelect={handleEmployerPhysicalCountrySelect}
                  />
                  <InLineOrderDetailsDropdown
                    name="Postal Country"
                    value={selectedEmployerPostalCountry}
                    options={postalEmployerCountryOptions}
                    onSelect={handleEmployerPostalCountrySelect}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>
          
          {/* =====================Dimensions================================= */}
          <TabPanel>
            <Card className="shadow-lg">
              <CardContent className="space-y-4">
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Dimension"
                    dataKey="dimension"
                    type="number"
                    value={formData.dimension}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Dimension (4)"
                    dataKey="dimension4"
                    type="number"
                    value={formData.dimension4}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>
                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Dimension (2)"
                    dataKey="dimension2"
                    type="number"
                    value={formData.dimension2}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Dimension (5)"
                    dataKey="dimension5"
                    type="number"
                    value={formData.dimension5}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>

                <div className="inline-row">
                  <InLineOrderDetailsFields
                    name="Dimension (3)"
                    dataKey="dimension3"
                    type="number"
                    value={formData.dimension3}
                    placeholder=""
                    onInput={handleInput}
                  />

                  <InLineOrderDetailsFields
                    name="Dimension (6)"
                    dataKey="dimension6"
                    type="number"
                    value={formData.dimension6}
                    placeholder=""
                    onInput={handleInput}
                  />
                </div>
              </CardContent>
              <CardFooter className="flex justify-between"></CardFooter>
            </Card>
          </TabPanel>

         {/* =====================Risk Accounts================================= */}
          <TabPanel>
          <RiskAccounts counterpartyId={editingClient?.id} isEditing={isEditing} />
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}

             {/* Other Tab Panels left as original */}
              {/* =====================Signatories================================= */}
          <TabPanel>
            <SignatoriesGrid clientId={editingClient?.id} />
          </TabPanel>
     
          <TabPanel>
            <ContactsGrid counterpartyId={editingClient?.id} isEditing={isEditing} />
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <h2>Risk &amp; Accounts</h2>
            <p>Risk profile, account types, and investment preferences.</p>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
            <div style={{ display: "flex", gap: "12px", alignItems: "flex-start" }}>
              <div style={{ width: "280px", flexShrink: 0 }}>
                <Card className="shadow-lg">
                  <CardContent className="space-y-4">
                    <div className="card-divider2">Asset Classes</div>
                    <CheckBoxFields
                      name="Use Global Portfolio Model"
                      checked={isGlobalPortfolioModel}
                      onCheckedChange={setIsGlobalPortfolioModel}
                    />
                    <CheckBoxFields
                      name="Money Market"
                      checked={isMoneyMarketChecked}
                      onCheckedChange={setIsMoneyMarketChecked}
                    />
                    <CheckBoxFields
                      name="Bonds"
                      checked={isBondsChecked}
                      onCheckedChange={setIsBondsChecked}
                    />
                    <CheckBoxFields
                      name="Equities"
                      checked={isEquitiesChecked}
                      onCheckedChange={setIsEquitiesChecked}
                    />
                    <CheckBoxFields
                      name="Property"
                      checked={isPropertyChecked}
                      onCheckedChange={setIsPropertyChecked}
                    />
                    <CheckBoxFields
                      name="Cash"
                      checked={isCashChecked}
                      onCheckedChange={setIsCashChecked}
                    />
                  </CardContent>
                </Card>
              </div>
              <div style={{ flex: 1, minWidth: 0 }}>
                <div className="card-divider2">Counter Sectors</div>
                <CounterSectorsGrid
                  clientId={editingClient?.id}
                  clientNo={editingClient?.clientNo}
                  clientName={editingClient?.name}
                  isEditing={isEditing}
                />
              </div>
            </div>
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
         Reports
          </TabPanel>
          {/* ... and so on for the remaining tabs ... */}
             {/* Other Tab Panels left as original */}
          <TabPanel>
           Kyc Details
          </TabPanel>
       {/* ... Edited Clients Rab*/}
          <TabPanel>
           
     <div className="orders-container">
       <div style={{ display: "flex", alignItems: "center", border: "1px solid #ddd", background: "#f5f5f5", padding: "6px 14px", marginBottom: "6px", borderRadius: "4px", gap: "12px" }}>
        
         <div style={{ width: 220, flexShrink: 0 }}>
           <InLineDatePickerFields name="Start Date" value={editedStartDate} onDateChange={setEditedStartDate} />
         </div>
         <div style={{ width: 220, flexShrink: 0 }}>
           <InLineDatePickerFields name="End Date" value={editedEndDate} onDateChange={setEditedEndDate} />
         </div>
            <div style={{ width: 220, flexShrink: 0 }}>

           <ShadcnButton size="sm" variant="outline" onClick={handlePrintEditedClients}>Print</ShadcnButton>
         </div>
       </div>

      <div className="edited-clients-split">
        <SplitPane split="vertical" minSize={350}>
          <div className="edited-pane-inner">
            <div className="card-divider2">Edited Clients</div>
            <DataGrid
              ref={editedClientsGridRef}
              dataSource={editedClientsData}
              keyExpr="id"
              allowColumnResizing={true}
              columnAutoWidth={false}
              allowColumnReordering={true}
              onSelectionChanged={onEditedClientSelectionChanged}
              onExporting={exportEditedClientsGrid}
              style={{ fontSize: "12px" }}
            >
              <ColumnChooser enabled={true} mode="select" />
              <ColumnFixing enabled={true} />
              <FilterRow visible={true} />
              <SearchPanel visible={true} />
              <Selection mode="single" />
              <Export enabled={true} formats={["xlsx"]} />
              <Column dataField="id"       caption="ID"        width={60}  visible={false} />
              <Column dataField="clientNo" caption="Client No" width={90} />
              <Column dataField="name"     caption="Name"      width={220} />
              <Column dataField="selDate"  caption="Edit Date" width={110} dataType="date" />
              <Toolbar>
                <Item location="before">
                  <Button icon="refresh" hint="Refresh" onClick={() => setEditedClientsRefreshKey((k) => k + 1)} />
                </Item>
                <Item name="searchPanel" />
                <Item name="columnChooserButton" />
                <Item name="exportButton" />
              </Toolbar>
            </DataGrid>
          </div>
          <div className="edited-pane-inner">
            <Tabs forceRenderTabPanel defaultIndex={0}>
              <TabList>
                <Tab>Edited Details</Tab>
              </TabList>
              <TabPanel>
                <DataGrid
                  dataSource={editedClientDetails}
                  keyExpr="id"
                  allowColumnResizing={true}
                  columnAutoWidth={false}
                  allowColumnReordering={true}
                  style={{ fontSize: "12px" }}
                >
                  <Scrolling showScrollbar="always" useNative={false} />
                  <ColumnChooser enabled={true} mode="select" />
                  <ColumnFixing enabled={true} />
                  <FilterRow visible={true} />
                  <SearchPanel visible={true} />
                  <Column dataField="id"       caption="ID"        width={60}  visible={false} />
                  <Column dataField="field"    caption="Field"     width={200} />
                  <Column dataField="oldValue" caption="Old Value" width={220} />
                  <Column dataField="newValue" caption="New Value" width={220} />
                  <Column dataField="date"     caption="Date"      width={160} dataType="datetime" />
                  <Column dataField="userName" caption="User"      width={130} />
                  <Toolbar>
                    <Item name="searchPanel" />
                    <Item name="columnChooserButton" />
                  </Toolbar>
                </DataGrid>
              </TabPanel>
            </Tabs>
          </div>
        </SplitPane>
      </div>
    </div>
          </TabPanel>
        
        </Tabs>

        {/*<button
          className="tab-scroll-btn right"
          onClick={() => scrollBy(1)}
          aria-label="Scroll right"
          disabled={atEnd}
        >
          â€º
        </button>*/}
      </div>
    </div>
  );
};

export default ClientEdit;
