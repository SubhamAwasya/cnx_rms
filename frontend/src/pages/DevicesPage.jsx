// src/pages/DevicesPage.jsx
import React, { useState, useEffect } from "react";
import axios from "axios";
import dayjs from "dayjs";
import {
  Box,
  Grid,
  Paper,
  Typography,
  LinearProgress,
  Select as MuiSelect,
  TextField,
  Button,
  Chip,
  Pagination,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Tabs,
  Tab,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  List,
  ListItem,
  ListItemText,
  IconButton,
  Menu,
  ListItemIcon,
  Alert,
} from "@mui/material";
import { Skeleton } from "@mui/material";
import { Add, SaveAlt, CloudUpload, Download } from "@mui/icons-material";
import DeleteIcon from "@mui/icons-material/Delete";
import EditIcon from "@mui/icons-material/Edit";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import WarningAmberIcon from "@mui/icons-material/WarningAmber";
import AssignmentIcon from "@mui/icons-material/Assignment";
import DevicesIcon from "@mui/icons-material/Devices";
import CheckCircleIcon from "@mui/icons-material/CheckCircle";
import * as XLSX from "xlsx";
import { useSnackbar } from "notistack";
import PersonAddIcon from "@mui/icons-material/PersonAdd";
import AccountCircleIcon from "@mui/icons-material/AccountCircle";
import PersonIcon from "@mui/icons-material/Person";
import Storage from "@mui/icons-material/Storage";

const DevicesPage = () => {
  const token = localStorage.getItem("authToken");

  // parse role from localStorage or token
  const storedRole = localStorage.getItem("role");
  let userRole = storedRole;
  if (!userRole) {
    try {
      const tokenPayload = JSON.parse(
        atob(localStorage.getItem("authToken").split(".")[1]),
      );
      userRole = tokenPayload?.role || tokenPayload?.rol || "";
    } catch (e) {
      userRole = "";
    }
  }

  // Permission lists
  // Permission lists
  const isAdmin = userRole === "admin";
  const isItAdmin = userRole === "itAdmin";
  const canViewOwner = isAdmin || isItAdmin;
  const canManageOwner = isItAdmin;
  const canAssignCustomer = isAdmin || isItAdmin;

  const canAddDevice = isAdmin || isItAdmin;
  const canUpdateServer = isAdmin || isItAdmin;
  const canDeleteDevice = isItAdmin;
  const [loading, setLoading] = useState(false);

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";
  const { enqueueSnackbar } = useSnackbar();

  // states
  const [imei, setImei] = useState("");
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);
  const [limit, setLimit] = useState(10);
  const [data, setData] = useState([]);
  const [dataFilter, setDataFilter] = useState([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const today = dayjs().format("YYYY-MM-DD");
  const yesterday = dayjs().subtract(1, "day").format("YYYY-MM-DD");
  const startOfWeek = dayjs().startOf("week").format("YYYY-MM-DD");
  const endOfWeek = dayjs().endOf("week").format("YYYY-MM-DD");

  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [useDateFilter, setUseDateFilter] = useState(false);
  const [addMethod, setAddMethod] = useState("single");
  const [openAddDevice, setOpenAddDevice] = useState(false);
  const [excelData, setExcelData] = useState([]);
  const [importErrors, setImportErrors] = useState([]);
  const [assigningDevice, setAssigningDevice] = useState(null);
  const [selectedCustomer, setSelectedCustomer] = useState("");
  const [currentDevice, setCurrentDevice] = useState(null);
  const [customers, setCustomers] = useState([]);
  const [isAssigning, setIsAssigning] = useState(false);
  const [owners, setOwners] = useState([]);
  const [selectedOwner, setSelectedOwner] = useState("");
  const [ownerModalOpen, setOwnerModalOpen] = useState(false);
  const [confirmModalOpen, setConfirmModalOpen] = useState(false);
  const [selectedCustomerMap, setSelectedCustomerMap] = useState({});

  const [customerSearch, setCustomerSearch] = useState("");
  const [saleStatus, setSaleStatus] = useState("all");

  const [newDevice, setNewDevice] = useState({
    serialNo: "",
    deviceType: "",
    imei: "",
    mobileNumber: "",
    simNumber: "",
    customerId: "", //  NEW
  });

  const [errors, setErrors] = useState({
    serialNo: "",
    deviceType: "",
    imei: "",
  });

  // server index edit ke liye temp state
  const [serverEditMap, setServerEditMap] = useState({});
  const [savingServer, setSavingServer] = useState({});
  const [deletingDevice, setDeletingDevice] = useState({});
  const [deleteModalOpen, setDeleteModalOpen] = useState(false);
  const [deviceToDelete, setDeviceToDelete] = useState(null);
  const [isDeleting, setIsDeleting] = useState(false);
  const [deletePin, setDeletePin] = useState("");
  const [deletePinError, setDeletePinError] = useState("");

  // Action Menu state (3-dot menu)
  const [actionMenuAnchorEl, setActionMenuAnchorEl] = useState(null);
  const [actionMenuDevice, setActionMenuDevice] = useState(null);

  const handleOpenActionMenu = (event, device) => {
    setActionMenuAnchorEl(event.currentTarget);
    setActionMenuDevice(device);
  };

  const handleCloseActionMenu = () => {
    setActionMenuAnchorEl(null);
    setActionMenuDevice(null);
  };

  // Edit / Update Device modal state
  const [openEditDevice, setOpenEditDevice] = useState(false);
  const [editDevice, setEditDevice] = useState({
    serialNo: "",
    deviceType: "",
    imei: "",
    mobileNumber: "",
    simNumber: "",
    customerId: "",
  });
  const [editErrors, setEditErrors] = useState({});
  const [editApiError, setEditApiError] = useState("");
  const [editPin, setEditPin] = useState("");
  const [editPinError, setEditPinError] = useState("");
  const [isUpdating, setIsUpdating] = useState(false);

  // change PIN
  const DELETE_PIN = "789899";
  const UPDATE_PIN = "789899";

  const handleOpenEditDevice = (device) => {
    if (!device) return;
    // Determine existing customer ID if present
    const existingCustId =
      device.customerId ||
      device.assignedCustomer?.customerId ||
      device.currentDeviceCustomer?.customerId ||
      (typeof device.parentId === "object"
        ? device.parentId?.customerId || device.parentId?._id
        : device.parentId) ||
      "";

    setEditDevice({
      _id: device._id,
      serialNo: device.serialNo || "",
      deviceType: device.deviceType || "",
      imei: device.imei || "",
      mobileNumber: device.mobileNumber || "",
      simNumber: device.simNumber || "",
      customerId: existingCustId || "",
    });
    setEditErrors({});
    setEditApiError("");
    setEditPin("");
    setEditPinError("");
    setOpenEditDevice(true);
  };

  const handleCloseEditDevice = () => {
    if (!isUpdating) {
      setOpenEditDevice(false);
      setEditPin("");
      setEditPinError("");
      setEditApiError("");
    }
  };

  const handleEditDeviceChange = (e) => {
    const { name, value } = e.target;
    setEditDevice((prev) => ({ ...prev, [name]: value }));
    if (editErrors[name]) {
      setEditErrors((prev) => ({ ...prev, [name]: "" }));
    }
    if (editApiError) {
      setEditApiError("");
    }
  };

  const handleUpdateDeviceSubmit = async () => {
    setEditApiError("");

    // Validate PIN
    if (!editPin || !editPin.trim()) {
      setEditPinError("Please enter the confirmation PIN");
      return;
    }
    if (editPin.trim() !== UPDATE_PIN) {
      setEditPinError("Invalid confirmation PIN. Please try again.");
      setEditPin("");
      return;
    }
    setEditPinError("");

    // Validate required fields
    const errs = {};
    if (!editDevice.deviceType?.trim())
      errs.deviceType = "Device Type is required";
    if (!editDevice.serialNo?.trim()) errs.serialNo = "Serial No is required";
    if (!editDevice.imei?.trim()) errs.imei = "IMEI is required";

    if (Object.keys(errs).length > 0) {
      setEditErrors(errs);
      setEditPin("");
      return;
    }

    const deviceIdentifier =
      editDevice._id || editDevice.imei || editDevice.serialNo;
    if (!deviceIdentifier) {
      setEditApiError("Device identifier missing");
      enqueueSnackbar("Device identifier missing", { variant: "error" });
      setEditPin("");
      return;
    }

    setIsUpdating(true);
    try {
      const payload = {
        deviceType: editDevice.deviceType.trim(),
        serialNo: editDevice.serialNo.trim(),
        imei: editDevice.imei.trim(),
        mobileNumber: editDevice.mobileNumber
          ? editDevice.mobileNumber.trim()
          : "",
        simNumber: editDevice.simNumber ? editDevice.simNumber.trim() : "",
        customerId: editDevice.customerId
          ? String(editDevice.customerId).trim()
          : null,
      };

      const res = await axios.put(
        `${baseURL}/devices/${deviceIdentifier}`,
        payload,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      if (res.data?.success) {
        enqueueSnackbar("Device updated successfully", { variant: "success" });
        setOpenEditDevice(false);
        // Refresh device list
        handleSearch();
      } else {
        const errorMsg = res.data?.message || "Failed to update device";
        setEditApiError(errorMsg);
        enqueueSnackbar(errorMsg, {
          variant: "error",
        });
      }
    } catch (error) {
      const msg =
        error.response?.data?.message ||
        error.response?.data?.error ||
        error.message ||
        "Error updating device";
      setEditApiError(msg);
      enqueueSnackbar(msg, { variant: "error" });
    } finally {
      setIsUpdating(false);
      setEditPin("");
    }
  };

  const handleEditClick = (device) => {
    handleCloseActionMenu();
    handleOpenEditDevice(device);
  };

  const [ownerExcelModalOpen, setOwnerExcelModalOpen] = useState(false);
  const [ownerExcelData, setOwnerExcelData] = useState([]);
  const [ownerImportErrors, setOwnerImportErrors] = useState([]);
  const [ownerUploading, setOwnerUploading] = useState(false);

  const [customerExcelModalOpen, setCustomerExcelModalOpen] = useState(false);
  const [customerExcelData, setCustomerExcelData] = useState([]);
  const [customerImportErrors, setCustomerImportErrors] = useState([]);
  const [customerUploading, setCustomerUploading] = useState(false);

  const [serverExcelModalOpen, setServerExcelModalOpen] = useState(false);
  const [serverExcelData, setServerExcelData] = useState([]);
  const [serverImportErrors, setServerImportErrors] = useState([]);
  const [serverUploading, setServerUploading] = useState(false);

  const downloadServerTemplate = () => {
    const template = [
      { IMEI: "123456789012345", ServerIndex: 2 },
      { IMEI: "987654321098765", ServerIndex: 3 },
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Server Update");

    XLSX.writeFile(wb, "bulk_serverindex_update_template.xlsx");
  };

  const downloadCustomerTemplate = () => {
    const template = [
      {
        IMEI: "123456789012345",
        CustomerId: "SILVERCTID0001",
        CustomerName: "CG",
      },
      {
        IMEI: "987654321098765",
        CustomerId: "SILVERCTID0002",
        CustomerName: "ABC",
      },
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Customer Update");

    XLSX.writeFile(wb, "bulk_customer_update_template.xlsx");
  };

  const downloadOwnerTemplate = () => {
    const template = [
      { IMEI: "123456789012345", adminId: "SILVERADM001" },
      { IMEI: "987654321098765", adminId: "SILVERADM002" },
    ];

    const ws = XLSX.utils.json_to_sheet(template);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Owner Update");

    XLSX.writeFile(wb, "bulk_owner_update_template.xlsx");
  };

  // parse token safely
  const parseJwt = (t) => {
    try {
      if (!t) return null;
      const base64Url = t.split(".")[1];
      if (!base64Url) return null;
      const base64 = base64Url.replace(/-/g, "+").replace(/_/g, "/");
      const pad =
        base64.length % 4 === 0
          ? base64
          : base64 + "=".repeat((4 - (base64.length % 4)) % 4);
      const jsonPayload = decodeURIComponent(
        atob(pad)
          .split("")
          .map(function (c) {
            return "%" + ("00" + c.charCodeAt(0).toString(16)).slice(-2);
          })
          .join(""),
      );
      return JSON.parse(jsonPayload);
    } catch (e) {
      return null;
    }
  };
  const tokenPayload = parseJwt(token);
  const myCustomerId =
    localStorage.getItem("customerId") ||
    tokenPayload?.customerId ||
    tokenPayload?.custid ||
    tokenPayload?.custId ||
    null;

  // fetch customers on mount
  useEffect(() => {
    fetchCustomers();
    fetchOwners();
  }, []);

  const fetchOwners = async () => {
    try {
      const res = await axios.get(`${baseURL}/owner/list`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      if (res.data?.success) {
        setOwners(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch owner error:", err);
      enqueueSnackbar("Failed to fetch owner list", { variant: "error" });
    }
  };

  const fetchCustomers = async () => {
    try {
      const res = await axios.get(`${baseURL}/customers/my-customers`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data?.success) {
        setCustomers(res.data.data || []);
      }
    } catch (err) {
      console.error("Fetch customers error:", err);
      enqueueSnackbar("Failed to fetch customers", { variant: "error" });
    }
  };

  // helper: derive assignee name robustly
  const getAssigneeName = (row) => {
    if (row.currentDeviceCustomer?.CustomerName)
      return row.currentDeviceCustomer.CustomerName;
    if (row.currentDeviceOwner?.userName)
      return row.currentDeviceOwner.userName;
    if (row.assigneeName || row.assignedToName)
      return row.assigneeName || row.assignedToName;

    const parentId =
      row.parentId &&
      (typeof row.parentId === "object"
        ? row.parentId._id || row.parentId.customerName
        : row.parentId);
    if (parentId) {
      const cust = customers.find(
        (c) =>
          String(c._id) === String(parentId) ||
          String(c.customerId) === String(parentId),
      );
      if (cust)
        return (
          cust.name || cust.customerName || cust.username || String(parentId)
        );
      if (typeof row.parentId === "object" && row.parentId.customerName)
        return row.parentId.customerName;
    }
    return "Admin" || "itAdmin";
  };

  const handleBulkServerUpdate = async () => {
    if (!serverExcelData.length) {
      enqueueSnackbar("No valid data", { variant: "warning" });
      return;
    }

    try {
      await axios.post(
        `${baseURL}/bulk-update-serverindex-imei`,
        serverExcelData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      enqueueSnackbar("Server index updated successfully", {
        variant: "success",
      });
      setServerExcelModalOpen(false);
      handleSearch();
    } catch {
      enqueueSnackbar("Bulk server update failed", { variant: "error" });
    }
  };

  const handleServerExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setServerUploading(true);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(new Uint8Array(ev.target.result), {
          type: "array",
        });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const valid = [];
        const errors = [];

        rows.forEach((r, i) => {
          const idx = Number(r.ServerIndex);
          if (!r.IMEI || ![1, 2, 3].includes(idx)) {
            errors.push(`Row ${i + 2}: Invalid IMEI or ServerIndex (1/2/3)`);
          } else {
            valid.push({
              imei: String(r.IMEI).trim(),
              serverIndex: idx,
            });
          }
        });

        setServerExcelData(valid);
        setServerImportErrors(errors);
      } catch {
        enqueueSnackbar("Invalid Excel file", { variant: "error" });
      } finally {
        setServerUploading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleBulkCustomerUpdate = async () => {
    if (!customerExcelData.length) {
      enqueueSnackbar("No valid data", { variant: "warning" });
      return;
    }

    try {
      await axios.post(
        `${baseURL}/customers/bulk-assign-customer-imei`,
        customerExcelData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      enqueueSnackbar("Customer updated successfully", { variant: "success" });
      setCustomerExcelModalOpen(false);
      handleSearch();
    } catch {
      enqueueSnackbar("Bulk customer update failed", { variant: "error" });
    }
  };

  const handleCustomerExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setCustomerUploading(true);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const wb = XLSX.read(new Uint8Array(ev.target.result), {
          type: "array",
        });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const valid = [];
        const errors = [];

        rows.forEach((r, i) => {
          if (!r.IMEI || !r.CustomerId || !r.CustomerName) {
            errors.push(
              `Row ${i + 2}: IMEI / CustomerId / CustomerName missing`,
            );
          } else {
            valid.push({
              imei: String(r.IMEI).trim(),
              customerId: String(r.CustomerId).trim(),
              customerName: String(r.CustomerName).trim(),
            });
          }
        });

        setCustomerExcelData(valid);
        setCustomerImportErrors(errors);
      } catch {
        enqueueSnackbar("Invalid Excel file", { variant: "error" });
      } finally {
        setCustomerUploading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleOwnerExcelUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;

    setOwnerUploading(true);

    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        const data = new Uint8Array(ev.target.result);
        const wb = XLSX.read(data, { type: "array" });
        const sheet = wb.Sheets[wb.SheetNames[0]];
        const rows = XLSX.utils.sheet_to_json(sheet);

        const valid = [];
        const errors = [];

        rows.forEach((r, i) => {
          if (!r.IMEI || !r.adminId) {
            errors.push(`Row ${i + 2}: IMEI / adminId missing`);
          } else {
            valid.push({
              imei: String(r.IMEI).trim(),
              adminId: String(r.adminId).trim(),
            });
          }
        });

        setOwnerExcelData(valid);
        setOwnerImportErrors(errors);
      } catch (err) {
        enqueueSnackbar("Invalid Excel format", { variant: "error" });
      } finally {
        setOwnerUploading(false);
      }
    };

    reader.readAsArrayBuffer(file);
  };

  const handleBulkOwnerUpdate = async () => {
    if (!ownerExcelData.length) {
      enqueueSnackbar("No valid data to upload", { variant: "warning" });
      return;
    }

    try {
      const res = await axios.post(
        `${baseURL}/owner/bulk-assign-owner-imei`,
        ownerExcelData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      enqueueSnackbar("Owner updated successfully", { variant: "success" });
      setOwnerExcelModalOpen(false);
      handleSearch(); // refresh list
    } catch (err) {
      enqueueSnackbar("Bulk owner update failed", { variant: "error" });
    }
  };

  const handleSaveServerIndex = async (row) => {
    const newServerIndex = serverEditMap[row.serialNo];

    if (![1, 2, 3].includes(Number(newServerIndex))) {
      enqueueSnackbar("Server index must be 1 ,2 ,  3", { variant: "warning" });
      return;
    }

    try {
      setSavingServer((prev) => ({ ...prev, [row.serialNo]: true }));

      const res = await axios.post(
        `${baseURL}/update-server-index`,
        {
          serialNo: row.serialNo,
          ServerIndex: Number(newServerIndex),
        },
        {
          headers: { Authorization: `Bearer ${token}` },
        },
      );

      enqueueSnackbar("Server index saved", { variant: "success" });

      // MAIN DATA UPDATE
      setData((prev) =>
        prev.map((d) =>
          d.serialNo === row.serialNo
            ? { ...d, ServerIndex: Number(newServerIndex) }
            : d,
        ),
      );

      //  FILTERED DATA UPDATE
      setDataFilter((prev) =>
        prev.map((d) =>
          d.serialNo === row.serialNo
            ? { ...d, ServerIndex: Number(newServerIndex) }
            : d,
        ),
      );

      // temp value clear
      setServerEditMap((prev) => {
        const copy = { ...prev };
        delete copy[row.serialNo];
        return copy;
      });
    } catch (err) {
      enqueueSnackbar(
        err.response?.data?.message || "Failed to save server index",
        { variant: "error" },
      );
    } finally {
      setSavingServer((prev) => ({ ...prev, [row.serialNo]: false }));
    }
  };

  // handleDeleteClick
  const handleDeleteClick = (device) => {
    setDeviceToDelete(device);
    setDeletePin("");
    setDeletePinError("");
    setDeleteModalOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (!deviceToDelete) return;

    if (!deletePin || !deletePin.trim()) {
      setDeletePinError("Please enter the confirmation PIN");
      return;
    }

    if (deletePin.trim().length <= 5 || deletePin.trim() !== DELETE_PIN) {
      setDeletePinError("Invalid confirmation PIN. Please try again.");
      return;
    }

    setDeletePinError("");
    const device = deviceToDelete;
    const key = device.serialNo || device.imei || device._id;
    try {
      setIsDeleting(true);
      setDeletingDevice((prev) => ({ ...prev, [key]: true }));
      const targetId = device._id || device.imei || device.serialNo;
      const res = await axios.delete(`${baseURL}/devices/${targetId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      if (res.data?.success) {
        enqueueSnackbar("Device deleted successfully", { variant: "success" });
        setDataFilter((prev) =>
          prev.filter(
            (d) =>
              (device._id ? d._id !== device._id : true) &&
              (device.imei ? d.imei !== device.imei : true) &&
              (device.serialNo ? d.serialNo !== device.serialNo : true),
          ),
        );
        setData((prev) =>
          prev.filter(
            (d) =>
              (device._id ? d._id !== device._id : true) &&
              (device.imei ? d.imei !== device.imei : true) &&
              (device.serialNo ? d.serialNo !== device.serialNo : true),
          ),
        );
        setDeleteModalOpen(false);
        setDeviceToDelete(null);
        setDeletePin("");
        setDeletePinError("");
      } else {
        enqueueSnackbar(res.data?.message || "Failed to delete device", {
          variant: "error",
        });
      }
    } catch (err) {
      console.error("Delete device error:", err);
      enqueueSnackbar(
        err.response?.data?.message || "Failed to delete device",
        { variant: "error" },
      );
    } finally {
      setIsDeleting(false);
      setDeletingDevice((prev) => ({ ...prev, [key]: false }));
    }
  };

  // ---------- Search ----------

  const handleSearch = async (
    newPage = page,
    selectedSaleStatus = saleStatus,
  ) => {
    try {
      const params = {
        imei: imei || undefined,
        customerName: customerSearch || undefined,
        saleStatus:
          selectedSaleStatus !== "all" ? selectedSaleStatus : undefined,
        page: newPage,
        limit,
      };

      if (useDateFilter && startDate && endDate) {
        params.startDate = startDate;
        params.endDate = endDate;
      }

      const res = await axios.get(`${baseURL}/devices-list`, {
        params,
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      if (res.data?.success) {
        setData(res.data.data || []);
        setDataFilter(res.data.data || []);
        setTotalPages(res.data.pagination?.totalPages || 1);
        setPage(res.data.pagination?.currentPage || newPage);
      } else {
        setData([]);
        setDataFilter([]);
        setTotalPages(1);
      }
    } catch (err) {
      console.error("Device search error:", err);
      enqueueSnackbar("Failed to fetch devices", { variant: "error" });
    } finally {
      setLoading(false);
    }
  };

  const handleAssignCustomer = async () => {
    if (!currentDevice?.serialNo) {
      enqueueSnackbar("Device missing", { variant: "error" });
      return;
    }

    const customerId = selectedCustomerMap[currentDevice.serialNo];

    if (!customerId) {
      enqueueSnackbar("Please select customer", { variant: "warning" });
      return;
    }

    try {
      const res = await axios.post(
        `${baseURL}/customers/assign-customer`,
        {
          serialNo: currentDevice.serialNo,
          customerId,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      enqueueSnackbar("Customer assigned successfully", { variant: "success" });

      // Update UI
      setData((prev) =>
        prev.map((d) =>
          d.serialNo === currentDevice.serialNo
            ? {
                ...d,

                //  CUSTOMER
                currentDeviceCustomer: res.data.data.currentDeviceCustomer,

                //  PARENT LINK
                parentId: res.data.data.parentId,

                //  FORCE UI TO RERENDER
                updatedAt: new Date().toISOString(),
              }
            : d,
        ),
      );

      //  sync filtered data also
      setDataFilter((prev) =>
        prev.map((d) =>
          d.serialNo === currentDevice.serialNo
            ? {
                ...d,
                currentDeviceCustomer: res.data.data.currentDeviceCustomer,
                parentId: res.data.data.parentId,
                updatedAt: new Date().toISOString(),
              }
            : d,
        ),
      );

      //  Clear only this row
      setSelectedCustomerMap((prev) => {
        const copy = { ...prev };
        delete copy[currentDevice.serialNo];
        return copy;
      });

      setCurrentDevice(null);
    } catch (err) {
      enqueueSnackbar(err.response?.data?.message || "Assign failed", {
        variant: "error",
      });
    }
  };

  // ---------- Assign device (robust) ----------
  const handleAssignDevice = async (deviceIMEI) => {
    try {
      const customerToAssign =
        userRole === "customerUser" ? myCustomerId : selectedCustomer;
      if (!customerToAssign) {
        enqueueSnackbar("Please select a customer to assign", {
          variant: "warning",
        });
        return;
      }

      setIsAssigning(true);

      const response = await axios.post(
        `${baseURL}/assign-device`,
        {
          deviceIMEI,
          userId: customerToAssign,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );

      const respData = response.data || {};

      if (respData.success) {
        enqueueSnackbar("Device assigned successfully", { variant: "success" });

        // prefer server-returned device object else build optimistic update
        const updatedDevice = respData.data || respData.device || {};

        // Build optimistic if backend didn't return device
        if (!updatedDevice.imei) {
          const assignedCustomer =
            customers.find((c) => String(c._id) === String(customerToAssign)) ||
            null;
          const assigneeName = assignedCustomer
            ? assignedCustomer.name ||
              assignedCustomer.customerName ||
              assignedCustomer.username
            : "";
          updatedDevice.imei = deviceIMEI;
          updatedDevice.parentId = assignedCustomer?._id || customerToAssign;
          updatedDevice.currentDeviceCustomer = {
            CustomerId:
              assignedCustomer?.customerId ||
              assignedCustomer?._id ||
              customerToAssign,
            CustomerName: assigneeName || "",
          };
          updatedDevice.currentDeviceOwner = { userName: assigneeName || "" };
        }

        // Normalize parentId to object if string
        if (
          updatedDevice.parentId &&
          typeof updatedDevice.parentId === "string"
        ) {
          updatedDevice.parentId = { _id: updatedDevice.parentId };
        }
        if (
          !updatedDevice.parentId &&
          updatedDevice.currentDeviceCustomer?.CustomerId
        ) {
          updatedDevice.parentId = {
            _id: updatedDevice.currentDeviceCustomer.CustomerId,
          };
        }
        if (
          updatedDevice.currentDeviceCustomer?.CustomerName &&
          updatedDevice.parentId
        ) {
          updatedDevice.parentId.customerName =
            updatedDevice.currentDeviceCustomer.CustomerName;
        }

        // Merge into data and dataFilter
        setData((prev) =>
          prev.map((d) => {
            const match =
              (d._id &&
                updatedDevice._id &&
                String(d._id) === String(updatedDevice._id)) ||
              (d.imei &&
                updatedDevice.imei &&
                String(d.imei) === String(updatedDevice.imei)) ||
              (d.serialNo &&
                updatedDevice.serialNo &&
                String(d.serialNo) === String(updatedDevice.serialNo));
            return match ? { ...d, ...updatedDevice } : d;
          }),
        );

        setDataFilter((prev) =>
          prev.map((d) => {
            const match =
              (d._id &&
                updatedDevice._id &&
                String(d._id) === String(updatedDevice._id)) ||
              (d.imei &&
                updatedDevice.imei &&
                String(d.imei) === String(updatedDevice.imei)) ||
              (d.serialNo &&
                updatedDevice.serialNo &&
                String(d.serialNo) === String(updatedDevice.serialNo));
            return match ? { ...d, ...updatedDevice } : d;
          }),
        );

        // reset modal & selection
        setConfirmModalOpen(false);
        if (userRole !== "customerUser") setSelectedCustomer("");
        setCurrentDevice(null);
      } else {
        enqueueSnackbar(respData.message || "Failed to assign device", {
          variant: "error",
        });
        setConfirmModalOpen(false);
      }
    } catch (error) {
      console.error("Error assigning device:", error);
      enqueueSnackbar(
        error.response?.data?.message || "Error assigning device",
        { variant: "error" },
      );
      setConfirmModalOpen(false);
    } finally {
      setIsAssigning(false);
    }
  };

  const handlePageChange = (e, value) => {
    setPage(value);
    handleSearch(value);
  };

  const handleExport = () => {
    if (!dataFilter.length) {
      enqueueSnackbar("No data to export", { variant: "warning" });
      return;
    }

    const startIndex = (page - 1) * limit;
    const endIndex = startIndex + limit;
    // const exportRows = dataFilter.slice(startIndex, endIndex);
    const exportRows = dataFilter;
    const formattedData = exportRows.map((row, index) => ({
      "S.No": startIndex + index + 1,
      IMEI: row.imei,
      Status: row.status,
      "Serial No": row.serialNo,
      "Mobile Number": row.mobileNumber,
      "Sim Number": row.simNumber,
      "Last HeartBeat": row?.lastData?.TIMESTAMP || row.lastHeartbeat,
      Owner: row.currentDeviceOwner?.ownerName || "Not Assigned",
      Customer: getAssigneeName(row),
      Server: row.ServerIndex || "-",
    }));

    //  Excel file create

    const ws = XLSX.utils.json_to_sheet(formattedData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "Devices");
    XLSX.writeFile(wb, `devices_page_${page}.xlsx`);
    enqueueSnackbar("Export successful", { variant: "success" });
  };

  const getStatusColor = (status) =>
    status === "online" ? "success" : "error";
  const getStatusColor2 = (status) => (status === "on" ? "success" : "error");

  const setToday = () => {
    setStartDate(today);
    setEndDate(today);
    setUseDateFilter(true);
    handleSearch(1);
  };
  const setYesterday = () => {
    setStartDate(yesterday);
    setEndDate(yesterday);
    setUseDateFilter(true);
    handleSearch(1);
  };
  const setWeek = () => {
    setStartDate(startOfWeek);
    setEndDate(endOfWeek);
    setUseDateFilter(true);
    handleSearch(1);
  };
  const handleDateChange = () => {
    if (startDate && endDate) {
      setUseDateFilter(true);
      handleSearch(1);
    }
  };

  // ---------- Excel handlers (unchanged logic) ----------
  const handleFileUpload = (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setIsUploading(true);
    setUploadProgress(30);
    const reader = new FileReader();
    reader.onload = (ev) => {
      try {
        setUploadProgress(60);
        const dataArr = new Uint8Array(ev.target.result);
        const workbook = XLSX.read(dataArr, { type: "array" });
        const worksheetName = workbook.SheetNames[0];
        const worksheet = workbook.Sheets[worksheetName];
        const jsonData = XLSX.utils.sheet_to_json(worksheet, { header: 1 });
        setUploadProgress(80);
        const hasHeader = isHeaderRow(jsonData[0]);
        const rowsToProcess = hasHeader ? jsonData.slice(1) : jsonData;
        const processedData = processExcelData(rowsToProcess);
        const { validData, errors } = validateImportData(processedData);
        setExcelData(validData);
        setImportErrors(errors);
        setUploadProgress(100);
        if (errors.length > 0)
          enqueueSnackbar(
            `Found ${errors.length} validation errors in import file`,
            { variant: "warning" },
          );
        else if (validData.length > 0)
          enqueueSnackbar(
            `Successfully processed ${validData.length} devices`,
            { variant: "success" },
          );
        else
          enqueueSnackbar("No valid data found in the Excel file", {
            variant: "warning",
          });
      } catch (err) {
        console.error("Error reading Excel:", err);
        enqueueSnackbar("Error reading Excel file. Please check the format.", {
          variant: "error",
        });
      } finally {
        setIsUploading(false);
        setUploadProgress(0);
      }
    };
    reader.onerror = (error) => {
      console.error("File reading error:", error);
      enqueueSnackbar("Error reading file", { variant: "error" });
      setIsUploading(false);
      setUploadProgress(0);
    };
    reader.readAsArrayBuffer(file);
  };

  const isHeaderRow = (row) => {
    if (!row || !Array.isArray(row)) return false;
    const potentialHeaders = [
      "imei",
      "serialno",
      "devicetype",
      "serial no",
      "device type",
    ];
    return row.some(
      (cell) =>
        typeof cell === "string" &&
        potentialHeaders.includes(cell.toLowerCase().trim()),
    );
  };

  const processExcelData = (rows) =>
    rows
      .filter((row) => row && row.length > 0)
      .map((row) => ({
        deviceType: row[0] || "",
        imei: row[1] ? String(row[1]) : "",
        serialNo: row[2] || "",
        mobileNumber: row[3] ? String(row[3]) : "",
        simNumber: row[4] || "",
        // customerId: row[5] || '',
        customerId: row[5] ? String(row[5]).trim() : undefined, // ✅ OPTIONAL
        customerName: row[6] || "",
      }))
      .filter((item) => item.imei || item.serialNo);

  const readExcelFile = (file) =>
    new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        try {
          const dataArr = new Uint8Array(e.target.result);
          const workbook = XLSX.read(dataArr, { type: "array" });
          const worksheet = workbook.Sheets[workbook.SheetNames[0]];
          const jsonData = XLSX.utils.sheet_to_json(worksheet);
          resolve(jsonData);
        } catch (err) {
          reject(err);
        }
      };
      reader.onerror = (err) => reject(err);
      reader.readAsArrayBuffer(file);
    });

  const validateImportData = (dataArr) => {
    const validData = [];
    const errorsList = [];
    const imeiSet = new Set();
    const serialNoSet = new Set();
    dataArr.forEach((item, index) => {
      const rowErrors = [];
      const rowNum = index + 2;
      if (!item.deviceType || !item.deviceType.trim())
        rowErrors.push(`Row ${rowNum}: Device Type is required`);
      if (!item.serialNo || !item.serialNo.trim())
        rowErrors.push(`Row ${rowNum}: Serial No is required`);
      if (item.imei) {
        const cleanImei = String(item.imei).replace(/\D/g, "");
        if (!/^\d{15,17}$/.test(cleanImei))
          rowErrors.push(
            `Row ${rowNum}: Invalid IMEI format (must be 15-17 digits)`,
          );
        else if (imeiSet.has(cleanImei))
          rowErrors.push(`Row ${rowNum}: Duplicate IMEI in file`);
        else {
          imeiSet.add(cleanImei);
          item.imei = cleanImei;
        }
      }
      if (item.serialNo && serialNoSet.has(item.serialNo))
        rowErrors.push(`Row ${rowNum}: Duplicate Serial No in file`);
      else if (item.serialNo) serialNoSet.add(item.serialNo);
      if (
        item.mobileNumber &&
        !/^[0-9+]{10,15}$/.test(item.mobileNumber.replace(/\D/g, ""))
      )
        rowErrors.push(`Row ${rowNum}: Invalid mobile number format`);
      //      if (!item.customerId || !String(item.customerId).trim()) {
      //   rowErrors.push(`Row ${rowNum}: CustomerId is required`);
      // }
      if (rowErrors.length === 0)
        validData.push({
          deviceType: item.deviceType,
          imei: item.imei,
          serialNo: item.serialNo,
          mobileNumber: item.mobileNumber,
          simNumber: item.simNumber,
          customerId: item.customerId || undefined,
        });
      else errorsList.push(...rowErrors);
    });
    return { validData, errors: errorsList };
  };

  const handleBulkImport = async () => {
    if (excelData.length === 0) {
      enqueueSnackbar("No valid data to import", { variant: "warning" });
      return;
    }
    try {
      const response = await axios.post(
        `${baseURL}/devices-onboard`,
        excelData,
        {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        },
      );
      enqueueSnackbar(
        `Successfully imported ${response.data.successCount} devices`,
        { variant: "success" },
      );
      if (response.data.errorCount > 0)
        enqueueSnackbar(`${response.data.errorCount} devices had errors`, {
          variant: "error",
        });
      handleCloseAddDevice();
      handleSearch();
    } catch (error) {
      enqueueSnackbar(
        error.response?.data?.message || "Error during bulk import",
        { variant: "error" },
      );
    }
  };

  const downloadTemplate = () => {
    try {
      const templateData = [
        {
          "Device Type": "VFD",
          IMEI: "123456789012345",
          "Serial No": "73HSVJH",
          "Mobile No": "8745512456",
          "Sim No": "38872878YYSXXUGSU",
          CustomerId: "ABCDEF0001",
        },
        {
          "Device Type": "VFD",
          IMEI: "987654321054321",
          "Serial No": "84GHDKF",
          "Mobile No": "9876543210",
          "Sim No": "47829374HJKLSDFRE",
          CustomerId: "ABCDEF0001",
        },
      ];
      const worksheet = XLSX.utils.json_to_sheet(templateData);
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Devices Template");
      worksheet["!cols"] = [
        { wch: 15 },
        { wch: 20 },
        { wch: 15 },
        { wch: 15 },
        { wch: 20 },
      ];
      XLSX.writeFile(workbook, "devices_import_template.xlsx");
      enqueueSnackbar("Template downloaded successfully", {
        variant: "success",
      });
    } catch (error) {
      enqueueSnackbar("Error generating template", { variant: "error" });
    }
  };

  const handleOpenAddDevice = () => {
    setOpenAddDevice(true);
    setAddMethod("single");
    setNewDevice({ serialNo: "", deviceType: "", imei: "" });
    setErrors({ serialNo: "", deviceType: "", imei: "" });
    setExcelData([]);
    setImportErrors([]);
  };

  const handleCloseAddDevice = () => setOpenAddDevice(false);

  const handleAddDeviceChange = (e) => {
    const { name, value } = e.target;
    setNewDevice((prev) => ({ ...prev, [name]: value }));
    validateField(name, value);
  };

  const validateField = (name, value) => {
    let error = "";
    switch (name) {
      case "deviceType":
        if (!value.trim()) error = "Device type is required";
        break;
      case "serialNo":
        if (!value.trim()) error = "Serial number is required";
        break;
      case "imei":
        if (value && !/^\d{15,17}$/.test(value))
          error = "IMEI must be 15-17 digits";
        break;
      case "mobileNumber":
        if (value && !/^[0-9+]{10,15}$/.test(value))
          error = "Invalid mobile number format";
        break;
      case "simNumber":
        if (value && !/^[a-zA-Z0-9]{19,20}$/.test(value))
          error = "SIM number must be 19-20 alphanumeric characters";
        break;
      default:
        break;
    }
    setErrors((prev) => ({ ...prev, [name]: error }));
  };

  const validateForm = () => {
    let isValid = true;
    const newErrors = {};
    const requiredFields = ["deviceType", "serialNo"];

    requiredFields.forEach((field) => {
      if (!newDevice[field]?.trim()) {
        const fieldName = field
          .replace(/([A-Z])/g, " $1")
          .replace(/^./, (str) => str.toUpperCase());
        newErrors[field] = `${fieldName} is required`;
        isValid = false;
      }
    });

    if (newDevice.imei && !/^\d{15,17}$/.test(newDevice.imei)) {
      newErrors.imei = "IMEI must be 15-17 digits";
      isValid = false;
    }

    if (
      newDevice.mobileNumber &&
      !/^[0-9+]{10,15}$/.test(newDevice.mobileNumber)
    ) {
      newErrors.mobileNumber = "Invalid mobile number format";
      isValid = false;
    }

    if (
      newDevice.simNumber &&
      !/^[a-zA-Z0-9]{19,20}$/.test(newDevice.simNumber)
    ) {
      newErrors.simNumber = "SIM number must be 19-20 alphanumeric characters";
      isValid = false;
    }

    setErrors(newErrors);
    return isValid;
  };

  const handleAssignOwner = async () => {
    if (!selectedOwner || !currentDevice?.serialNo) {
      enqueueSnackbar("Please select owner", { variant: "warning" });
      return;
    }

    try {
      const res = await axios.post(
        `${baseURL}/owner/assign`,
        {
          serialNo: currentDevice.serialNo,
          adminId: selectedOwner,
        },
        { headers: { Authorization: `Bearer ${token}` } },
      );

      const updatedOwner = res.data.data.currentDeviceOwner;

      //  UPDATE MAIN DATA
      setData((prev) =>
        prev.map((d) =>
          d.serialNo === currentDevice.serialNo
            ? {
                ...d,
                currentDeviceOwner: updatedOwner,
                updatedAt: new Date().toISOString(), // force rerender
              }
            : d,
        ),
      );

      //  UPDATE FILTERED DATA (IMPORTANT)
      setDataFilter((prev) =>
        prev.map((d) =>
          d.serialNo === currentDevice.serialNo
            ? {
                ...d,
                currentDeviceOwner: updatedOwner,
                updatedAt: new Date().toISOString(),
              }
            : d,
        ),
      );

      enqueueSnackbar("Owner assigned successfully", { variant: "success" });

      setOwnerModalOpen(false);
      setSelectedOwner("");
      setCurrentDevice(null);
    } catch (err) {
      enqueueSnackbar("Owner assign failed", { variant: "error" });
    }
  };

  const handleAddDeviceSubmit = async () => {
    if (!validateForm()) return;

    const payload = {
      ...newDevice,
      customerId:
        userRole === "customerUser"
          ? myCustomerId // auto assign
          : newDevice.customerId || null, //  allow null
    };

    try {
      await axios.post(`${baseURL}/devices-onboard`, payload, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });

      enqueueSnackbar("Device added successfully", { variant: "success" });

      handleCloseAddDevice();
      handleSearch();
    } catch (error) {
      enqueueSnackbar(error.response?.data?.message || "Error adding device", {
        variant: "error",
      });
    }
  };

  useEffect(() => {
    handleSearch();
  }, [limit]);

  const filterDevice = async (searchImei) => {
    if (searchImei) {
      return data.filter(
        (device) =>
          String(device.imei || "").includes(searchImei) ||
          String(device.serialNo || "").includes(searchImei),
      );
    } else {
      setDataFilter(data);
    }
  };

  const handleIMEIChange = async (e) => {
    const val = e.target.value || "";
    setImei(val);
    if (val.trim()) {
      const dataNew = data.filter(
        (device) =>
          String(device.imei || "").includes(val) ||
          String(device.serialNo || "")
            .toLowerCase()
            .includes(val.toLowerCase()),
      );
      setDataFilter(dataNew);
    } else {
      setDataFilter(data);
    }
  };
  ///// k

  const handleCustomerSearch = () => {
    const value = customerSearch.trim().toLowerCase();

    let filtered = data;

    if (value) {
      filtered = filtered.filter((device) => {
        const customerName = getAssigneeName(device) || "";
        return customerName.toLowerCase().includes(value);
      });
    }

    if (saleStatus !== "all") {
      filtered = filtered.filter((device) => {
        // const assignee = getAssigneeName(device);
        // const isSold =
        //   assignee &&
        //   assignee !== "Admin" &&
        //   assignee !== "itAdmin";
        const assignee = (getAssigneeName(device) || "").trim().toLowerCase();

        const isSold = assignee !== "admin" && assignee !== "itadmin";
        return saleStatus === "sold" ? isSold : !isSold;
      });
    }

    setDataFilter(filtered);
  };
  // compute column count for "No data" colspan
  const baseColCount = 7;

  const colCount =
    baseColCount +
    (canViewOwner ? 1 : 0) +
    (canManageOwner ? 1 : 0) +
    (canAssignCustomer ? 2 : 0) +
    (canUpdateServer ? 1 : 0) +
    (canDeleteDevice ? 1 : 0);

  // ---------------- JSX ----------------
  return (
    <Box
      sx={{
        minHeight: "85vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 5 },
      }}
    >
      {/* -------- OWNER ASSIGN DIALOG -------- */}
      <Dialog open={ownerModalOpen} onClose={() => setOwnerModalOpen(false)}>
        <DialogTitle>Assign Device Owner</DialogTitle>

        <DialogContent>
          <FormControl fullWidth size="small">
            <InputLabel>Select Owner</InputLabel>
            <Select
              value={selectedOwner}
              onChange={(e) => setSelectedOwner(e.target.value)}
              label="Select Owner"
            >
              {owners.map((o) => (
                <MenuItem key={o.adminId} value={o.adminId}>
                  {o.name} ({o.mobileNumber})
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </DialogContent>

        <DialogActions>
          <Button onClick={() => setOwnerModalOpen(false)}>Cancel</Button>
          <Button variant="contained" onClick={handleAssignOwner}>
            Assign
          </Button>
        </DialogActions>
      </Dialog>
      {/* DELETE CONFIRMATION DIALOG  */}
      {/* -------- DELETE CONFIRMATION DIALOG -------- */}
      <Dialog
        open={deleteModalOpen}
        onClose={() => {
          if (!isDeleting) {
            setDeleteModalOpen(false);
            setDeviceToDelete(null);
            setDeletePin("");
            setDeletePinError("");
          }
        }}
        PaperProps={{
          sx: {
            borderRadius: 3,
            p: 1,
            minWidth: { xs: "90%", sm: 420 },
            boxShadow: "0 20px 40px rgba(0,0,0,0.2)",
          },
        }}
      >
        <DialogTitle
          sx={{ display: "flex", alignItems: "center", gap: 1.5, pb: 1 }}
        >
          <Box
            sx={{
              p: 1,
              borderRadius: "50%",
              backgroundColor: "#ffebee",
              color: "#d32f2f",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <DeleteIcon fontSize="medium" />
          </Box>
          <Typography variant="h6" fontWeight={700}>
            Delete Device
          </Typography>
        </DialogTitle>

        <DialogContent sx={{ py: 1.5 }}>
          <Typography variant="body1" color="text.secondary">
            Are you sure you want to delete this device?
          </Typography>
          {deviceToDelete && (
            <Box
              sx={{
                mt: 2,
                p: 2,
                backgroundColor: "#f8fafc",
                borderRadius: 2,
                border: "1px solid #e2e8f0",
              }}
            >
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>Serial No:</strong> {deviceToDelete.serialNo || "-"}
              </Typography>
              <Typography variant="body2" sx={{ mb: 0.5 }}>
                <strong>IMEI:</strong> {deviceToDelete.imei || "-"}
              </Typography>
              {deviceToDelete.deviceType && (
                <Typography variant="body2">
                  <strong>Type:</strong> {deviceToDelete.deviceType}
                </Typography>
              )}
            </Box>
          )}
          <Box sx={{ mt: 2.5 }}>
            <Typography
              variant="body2"
              sx={{ mb: 1, fontWeight: 600, color: "text.primary" }}
            >
              Enter PIN to Confirm:
            </Typography>
            <TextField
              fullWidth
              size="small"
              type="password"
              placeholder="Enter PIN"
              value={deletePin}
              onChange={(e) => {
                setDeletePin(e.target.value);
                if (deletePinError) setDeletePinError("");
              }}
              onKeyDown={(e) => {
                if (
                  e.key === "Enter" &&
                  deletePin.trim().length > 5 &&
                  !isDeleting
                ) {
                  handleConfirmDelete();
                }
              }}
              error={Boolean(deletePinError)}
              helperText={deletePinError}
              inputProps={{
                style: { letterSpacing: "0.15em", fontWeight: 600 },
              }}
              autoFocus
            />
          </Box>

          <Box
            sx={{
              mt: 2.5,
              p: 1.5,
              borderRadius: 2,
              backgroundColor: "#fef2f2",
              border: "1px solid #fecaca",
              display: "flex",
              alignItems: "center",
              gap: 1.5,
            }}
          >
            <WarningAmberIcon
              sx={{ color: "#dc2626", fontSize: 24, flexShrink: 0 }}
            />
            <Typography
              variant="body2"
              sx={{
                color: "#b91c1c",
                fontWeight: 600,
                fontSize: "0.85rem",
                lineHeight: 1.4,
              }}
            >
              This action is permanent and cannot be undone.
            </Typography>
          </Box>
        </DialogContent>

        <DialogActions sx={{ px: 3, pb: 2, pt: 1, gap: 1 }}>
          <Button
            onClick={() => {
              setDeleteModalOpen(false);
              setDeviceToDelete(null);
              setDeletePin("");
              setDeletePinError("");
            }}
            disabled={isDeleting}
            variant="outlined"
            sx={{ borderRadius: 2, textTransform: "none" }}
          >
            Cancel
          </Button>
          <Button
            onClick={handleConfirmDelete}
            disabled={isDeleting}
            variant="contained"
            color="error"
            startIcon={<DeleteIcon />}
            sx={{
              borderRadius: 2,
              textTransform: "none",
              backgroundColor: "#d32f2f",
              "&:hover": { backgroundColor: "#b71c1c" },
            }}
          >
            {isDeleting ? "Deleting..." : "Delete"}
          </Button>
        </DialogActions>
      </Dialog>

      <Dialog
        open={confirmModalOpen}
        onClose={() => setConfirmModalOpen(false)}
        PaperProps={{
          sx: {
            backgroundColor: "#1e1e1e",
            backgroundImage:
              "linear-gradient(rgba(255,255,255,0.05), rgba(255,255,255,0.05))",
            border: "1px solid #333",
            borderRadius: "16px",
            boxShadow: "0 10px 30px rgba(0,0,0,0.5)",
            overflow: "hidden",
            transform: confirmModalOpen ? "scale(1)" : "scale(0.9)",
            transition: "transform 0.3s ease-out",
          },
        }}
        BackdropProps={{
          sx: {
            backgroundColor: "rgba(0,0,0,0.7)",
            backdropFilter: "blur(4px)",
          },
        }}
      >
        <DialogTitle
          sx={{
            color: "#fff",
            borderBottom: "1px solid #333",
            padding: "20px 24px 16px",
            background: "linear-gradient(90deg,#1976d2 0%,#2196f3 100%)",
            display: "flex",
            alignItems: "center",
            gap: "10px",
          }}
        >
          <Box
            sx={{
              background: "rgba(255,255,255,0.2)",
              borderRadius: "50%",
              width: "30px",
              height: "30px",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <AssignmentIcon sx={{ fontSize: "18px" }} />
          </Box>
          Confirm Device Assignment
        </DialogTitle>

        <DialogContent sx={{ color: "#fff", padding: "24px" }}>
          <Box
            sx={{
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              textAlign: "center",
              padding: "10px 0",
            }}
          >
            <Box sx={{ position: "relative", marginBottom: "20px" }}>
              <Box
                sx={{
                  width: "80px",
                  height: "80px",
                  borderRadius: "50%",
                  background: "rgba(33,150,243,0.1)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  animation: "pulse 2s infinite",
                  "@keyframes pulse": {
                    "0%": {
                      transform: "scale(1)",
                      boxShadow: "0 0 0 0 rgba(33,150,243,0.7)",
                    },
                    "70%": {
                      transform: "scale(1)",
                      boxShadow: "0 0 0 10px rgba(33,150,243,0)",
                    },
                    "100%": {
                      transform: "scale(1)",
                      boxShadow: "0 0 0 0 rgba(33,150,243,0)",
                    },
                  },
                }}
              >
                <DevicesIcon sx={{ fontSize: "40px", color: "#2196f3" }} />
              </Box>
              <Box
                sx={{
                  position: "absolute",
                  right: "-5px",
                  bottom: "-5px",
                  width: "30px",
                  height: "30px",
                  borderRadius: "50%",
                  background: "linear-gradient(135deg,#1976d2 0%,#2196f3 100%)",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  border: "2px solid #1e1e1e",
                  animation: "bounce 1s infinite alternate",
                  "@keyframes bounce": {
                    "0%": { transform: "translateY(0)" },
                    "100%": { transform: "translateY(-5px)" },
                  },
                }}
              >
                <PersonIcon sx={{ fontSize: "16px" }} />
              </Box>
            </Box>

            <Typography
              variant="h6"
              sx={{ fontWeight: 600, marginBottom: "12px" }}
            >
              Assign Device to User
            </Typography>
            <Typography
              variant="body2"
              sx={{ color: "#aaa", marginBottom: "20px" }}
            >
              You are about to assign this device to a customer. This will grant
              them access to the device data.
            </Typography>

            <Box
              sx={{
                background: "rgba(50,50,50,0.5)",
                borderRadius: "12px",
                padding: "16px",
                width: "100%",
                borderLeft: "4px solid #2196f3",
              }}
            >
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <Typography variant="body2" sx={{ color: "#aaa" }}>
                  Device IMEI:
                </Typography>
                <Typography variant="body2" sx={{ fontWeight: 600 }}>
                  {currentDevice?.imei}
                </Typography>
              </Box>
              <Box
                sx={{
                  display: "flex",
                  justifyContent: "space-between",
                  marginBottom: "8px",
                }}
              >
                <Typography variant="body2" sx={{ color: "#aaa" }}>
                  Serial No:
                </Typography>
                <Typography variant="body2">
                  {currentDevice?.serialNo || "N/A"}
                </Typography>
              </Box>
              <Box sx={{ display: "flex", justifyContent: "space-between" }}>
                <Typography variant="body2" sx={{ color: "#aaa" }}>
                  Assign To:
                </Typography>
                <Typography
                  variant="body2"
                  sx={{ fontWeight: 600, color: "#4fc3f7" }}
                >
                  {customers.find(
                    (c) => String(c._id) === String(selectedCustomer),
                  )?.name ||
                    customers.find(
                      (c) => String(c._id) === String(selectedCustomer),
                    )?.username ||
                    "—"}
                </Typography>
              </Box>
            </Box>
          </Box>
        </DialogContent>

        <DialogActions
          sx={{
            borderTop: "1px solid #333",
            padding: "16px 24px",
            justifyContent: "center",
            gap: "16px",
          }}
        >
          <Button
            onClick={() => setConfirmModalOpen(false)}
            variant="outlined"
            sx={{
              color: "#aaa",
              borderColor: "#555",
              borderRadius: "8px",
              padding: "8px 24px",
              textTransform: "none",
              fontWeight: 500,
            }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={() => handleAssignDevice(currentDevice?.imei)}
            disabled={
              isAssigning || (!selectedCustomer && userRole !== "customerUser")
            }
            sx={{
              background: "linear-gradient(90deg,#1976d2 0%,#2196f3 100%)",
              borderRadius: "8px",
              padding: "8px 24px",
              textTransform: "none",
              fontWeight: 500,
              boxShadow: "0 4px 10px rgba(33,150,243,0.4)",
            }}
            startIcon={<CheckCircleIcon />}
          >
            {isAssigning ? "Assigning..." : "Confirm Assignment"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* MODERN HEADER */}
      <Box
        sx={{
          position: "sticky",
          top: 0,
          zIndex: 10,
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          p: 3,
          mb: 2,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          gap: 2,
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <DevicesIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Devices Management
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {dataFilter.length} devices found
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          startIcon={<SaveAlt />}
          onClick={handleExport}
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
          }}
        >
          Export
        </Button>
      </Box>

      <Paper
        sx={{
          borderRadius: 4,
          overflow: "hidden",
          boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
          display: "flex",
          flexDirection: "column",
          height: "70vh",
        }}
      >
        <Box
          sx={{
            mb: 3,
            p: 2.5,
            borderRadius: 3,
            background: "rgba(255,255,255,0.7)",
            backdropFilter: "blur(10px)",
            boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            flexWrap: "wrap",
            gap: 2,
          }}
        >
          {/* LEFT SIDE */}
          <Box
            sx={{
              display: "flex",
              gap: 2,
              alignItems: "center",
              flexWrap: "wrap",
            }}
          >
            <TextField
              placeholder="Search IMEI or Serial No..."
              size="small"
              value={imei}
              onChange={handleIMEIChange}
              sx={{
                minWidth: 260,
                backgroundColor: "#fff",
                borderRadius: 2,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  "& fieldset": {
                    borderColor: "#e5e7eb",
                  },
                  "&:hover fieldset": {
                    borderColor: "#cbd5e1",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#667eea",
                    boxShadow: "0 0 0 2px rgba(102,126,234,0.2)",
                  },
                },
              }}
            />

            <TextField
              placeholder="SEARCH CUSTOMER NAME"
              size="small"
              value={customerSearch}
              onChange={(e) => setCustomerSearch(e.target.value)}
              sx={{
                minWidth: 260,
                backgroundColor: "#fff",
                borderRadius: 2,
                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  "& fieldset": {
                    borderColor: "#e5e7eb",
                  },
                  "&:hover fieldset": {
                    borderColor: "#cbd5e1",
                  },
                  "&.Mui-focused fieldset": {
                    borderColor: "#667eea",
                    boxShadow: "0 0 0 2px rgba(102,126,234,0.2)",
                  },
                },
              }}
            />

            <FormControl
              size="small"
              sx={{
                minWidth: 180,
                backgroundColor: "#fff",
                borderRadius: 2,

                "& .MuiInputLabel-root": {
                  color: "#6b7280",
                },

                "& .MuiInputLabel-root.Mui-focused": {
                  color: "#667eea",
                },

                "& .MuiOutlinedInput-root": {
                  borderRadius: 2,
                  color: "#111827",

                  "& fieldset": {
                    borderColor: "#e5e7eb",
                  },

                  "&:hover fieldset": {
                    borderColor: "#cbd5e1",
                  },

                  "&.Mui-focused fieldset": {
                    borderColor: "#667eea",
                    boxShadow: "0 0 0 2px rgba(102,126,234,0.2)",
                  },

                  "& .MuiSvgIcon-root": {
                    color: "#6b7280",
                  },
                },
              }}
            >
              <InputLabel>Sale Status</InputLabel>

              <Select
                value={saleStatus}
                label="Sale Status"
                onChange={async (e) => {
                  const value = e.target.value;

                  setSaleStatus(value);
                  await handleSearch(1, value);
                }}
              >
                <MenuItem value="all">All</MenuItem>
                <MenuItem value="sold">Sold</MenuItem>
                <MenuItem value="unsold">Unsold</MenuItem>
              </Select>
            </FormControl>
            <Button
              variant="contained"
              onClick={() => handleSearch(1)}
              sx={{
                background: "linear-gradient(135deg,#667eea,#764ba2)",
                boxShadow: "0 4px 12px rgba(102,126,234,0.3)",
              }}
            >
              Search
            </Button>
          </Box>

          {/* RIGHT SIDE ACTIONS */}
          <Box sx={{ display: "flex", gap: 1.5, flexWrap: "wrap" }}>
            {canAddDevice && (
              <Button
                variant="contained"
                startIcon={<Add />}
                onClick={handleOpenAddDevice}
                sx={{
                  background: "linear-gradient(135deg,#10b981,#059669)",
                }}
              >
                Add Device
              </Button>
            )}

            {isItAdmin && (
              <Button
                variant="contained"
                startIcon={<PersonAddIcon />}
                onClick={() => setOwnerExcelModalOpen(true)}
                sx={{
                  background: "linear-gradient(135deg,#f59e0b,#d97706)",
                }}
              >
                Update Owner
              </Button>
            )}

            {(userRole === "admin" || userRole === "itAdmin") && (
              <Button
                variant="contained"
                startIcon={<AccountCircleIcon />}
                onClick={() => setCustomerExcelModalOpen(true)}
                sx={{
                  background: "linear-gradient(135deg,#6366f1,#4f46e5)",
                }}
              >
                Update Customer
              </Button>
            )}

            {(userRole === "admin" || userRole === "itAdmin") && (
              <Button
                variant="contained"
                startIcon={<DevicesIcon />}
                onClick={() => setServerExcelModalOpen(true)}
                sx={{
                  background: "linear-gradient(135deg,#06b6d4,#0891b2)",
                }}
              >
                Update Server
              </Button>
            )}
          </Box>
        </Box>

        {/* ==================================== */}
        <TableContainer
          sx={{
            borderRadius: 4,
            boxShadow: "0 20px 50px rgba(0, 0, 0, 0.25)",
            backgroundColor: "#ffffff",
            maxHeight: "65vh",
            overflow: "auto",

            "&::-webkit-scrollbar": {
              width: "8px",
              height: "8px",
            },

            "&::-webkit-scrollbar-track": {
              background: "#f1f1f1",
            },

            "&::-webkit-scrollbar-thumb": {
              background: "linear-gradient(180deg,#667eea,#764ba2)",
              borderRadius: "10px",
            },

            "&::-webkit-scrollbar-thumb:hover": {
              background: "#5a67d8",
            },
          }}
        >
          <Table stickyHeader size="small">
            <TableHead>
              <TableRow
                sx={{
                  background: "linear-gradient(135deg,#ffffff,#f8fafc)",
                  borderBottom: "1px solid #e5e7eb",
                }}
              >
                {[
                  "S.No",
                  "IMEI",
                  "Status",
                  "Serial No",
                  // "Mobile Number",
                  "Sim Number",
                  "Last HeartBeat",
                ].map((h) => (
                  <TableCell
                    key={h}
                    sx={{
                      fontWeight: 600,
                      fontSize: "0.85rem",
                      py: 2,
                      whiteSpace: "nowrap",
                    }}
                  >
                    {h}
                  </TableCell>
                ))}

                {/* DEVICE OWNER - ADMIN + IT ADMIN */}
                {canViewOwner && (
                  <TableCell sx={headCell}>Device Owner</TableCell>
                )}

                {/* ASSIGN OWNER - IT ADMIN ONLY */}
                {canManageOwner && (
                  <TableCell sx={headCell}>Assign Owner</TableCell>
                )}

                {/* ADMIN + IT ADMIN */}
                {canAssignCustomer && (
                  <>
                    <TableCell sx={headCell}>Current Customer</TableCell>
                    <TableCell sx={headCell}>Assign Customer</TableCell>
                  </>
                )}

                {/* ADMIN + IT ADMIN */}
                {canUpdateServer && <TableCell sx={headCell}>Server</TableCell>}

                {/* IT ADMIN ONLY */}
                {canDeleteDevice && (
                  <TableCell sx={headCell} align="center">
                    Action
                  </TableCell>
                )}
              </TableRow>
            </TableHead>

            <TableBody>
              {loading ? (
                Array.from(new Array(limit)).map((_, index) => (
                  <TableRow key={index}>
                    {Array.from(new Array(colCount)).map((__, i) => (
                      <TableCell key={i}>
                        <Skeleton
                          variant="text"
                          height={30}
                          sx={{ borderRadius: 1 }}
                        />
                      </TableCell>
                    ))}
                  </TableRow>
                ))
              ) : dataFilter?.length ? (
                dataFilter.map((row, index) => (
                  <TableRow
                    key={row.serialNo}
                    hover
                    sx={{
                      backgroundColor: index % 2 === 0 ? "#ffffff" : "#f9fafb",
                      transition: "all 0.25s ease",
                      animation: "fadeIn 0.4s ease forwards",
                      opacity: 0,

                      "@keyframes fadeIn": {
                        from: { opacity: 0, transform: "translateY(4px)" },
                        to: { opacity: 1, transform: "translateY(0px)" },
                      },

                      "&:hover": {
                        backgroundColor: "#eef2ff",
                        transform: "scale(1.005)",
                        boxShadow: "0 4px 16px rgba(0,0,0,0.05)",
                      },
                    }}
                  >
                    <TableCell
                      sx={{
                        fontWeight: 600,
                        py: 2,
                      }}
                    >
                      {(page - 1) * limit + index + 1}
                    </TableCell>

                    <TableCell>
                      <Chip
                        label={row.imei}
                        sx={{
                          fontWeight: 600,
                          backgroundColor: "#e2e8fdd5",
                          color: "#5448fd",
                        }}
                      />
                    </TableCell>

                    {/* <TableCell>
                      <Chip
                        label={row.status}
                        color={getStatusColor(row.status)}
                        size="small"
                      />
                    </TableCell> */}
                    <TableCell sx={{ py: 2 }}>
                      <Box
                        sx={{
                          display: "flex",
                          alignItems: "center",
                          gap: 1,
                        }}
                      >
                        {/* Glowing Dot */}
                        <Box
                          sx={{
                            width: 10,
                            height: 10,
                            borderRadius: "50%",
                            backgroundColor:
                              row.status === "online" ? "#22c55e" : "#ef4444",
                            position: "relative",

                            "&::after": {
                              content: '""',
                              position: "absolute",
                              width: "100%",
                              height: "100%",
                              borderRadius: "50%",
                              backgroundColor:
                                row.status === "online" ? "#22c55e" : "#ef4444",
                              animation:
                                row.status === "online"
                                  ? "pulse 1.5s infinite"
                                  : "none",
                              opacity: 0.6,
                            },

                            "@keyframes pulse": {
                              "0%": {
                                transform: "scale(1)",
                                opacity: 0.7,
                              },
                              "70%": {
                                transform: "scale(2.5)",
                                opacity: 0,
                              },
                              "100%": {
                                transform: "scale(1)",
                                opacity: 0,
                              },
                            },
                          }}
                        />

                        {/* Status Text */}
                        <Typography
                          variant="body2"
                          sx={{
                            fontWeight: 600,
                            color:
                              row.status === "online" ? "#16a34a" : "#dc2626",
                            textTransform: "capitalize",
                          }}
                        >
                          {row.status}
                        </Typography>
                      </Box>
                    </TableCell>

                    <TableCell>{row?.serialNo || "-"}</TableCell>
                    {/* <TableCell>{row.mobileNumber}</TableCell> */}
                    <TableCell>{row.simNumber}</TableCell>
                    <TableCell>
                      {row?.lastData?.TIMESTAMP || row.lastHeartbeat}
                    </TableCell>

                    {/* DEVICE OWNER */}
                    {canViewOwner && (
                      <TableCell>
                        <Chip
                          label={
                            row.currentDeviceOwner?.ownerName ||
                            row.currentDeviceOwner?.userName ||
                            "Not Assigned"
                          }
                          size="small"
                          color={row.currentDeviceOwner ? "success" : "default"}
                        />
                      </TableCell>
                    )}

                    {/* ASSIGN OWNER BUTTON */}
                    {isItAdmin && (
                      <TableCell>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => {
                            setCurrentDevice(row);
                            setOwnerModalOpen(true);
                          }}
                        >
                          Assign
                        </Button>
                      </TableCell>
                    )}

                    {/* CURRENT CUSTOMER */}
                    {canAssignCustomer && (
                      <TableCell>
                        {(() => {
                          const assignee = getAssigneeName(row);
                          const isAdminUser =
                            assignee === "Admin" || assignee === "itAdmin";

                          return (
                            <Chip
                              label={assignee}
                              size="small"
                              sx={{
                                backgroundColor: isAdminUser
                                  ? "#94a3b8"
                                  : "#6366f1",
                                color: "#fff",
                                fontWeight: 500,
                              }}
                            />
                          );
                        })()}
                      </TableCell>
                    )}

                    {/* ASSIGN CUSTOMER */}
                    {canAssignCustomer && (
                      <TableCell>
                        <Box sx={{ minWidth: 180 }}>
                          <FormControl size="small" fullWidth>
                            <MuiSelect
                              value={selectedCustomerMap[row.serialNo] || ""}
                              onChange={(e) => {
                                setCurrentDevice(row);
                                setSelectedCustomerMap((prev) => ({
                                  ...prev,
                                  [row.serialNo]: e.target.value,
                                }));
                              }}
                              displayEmpty
                            >
                              <MenuItem value="" disabled>
                                Select Customer
                              </MenuItem>

                              {customers.map((c) => (
                                <MenuItem
                                  key={c.customerId}
                                  value={c.customerId}
                                >
                                  {c.customerName}
                                </MenuItem>
                              ))}
                            </MuiSelect>
                          </FormControl>

                          <Button
                            size="small"
                            variant="contained"
                            fullWidth
                            sx={{ mt: 1 }}
                            disabled={!selectedCustomerMap[row.serialNo]}
                            onClick={() => {
                              setCurrentDevice(row);
                              handleAssignCustomer();
                            }}
                          >
                            Assign
                          </Button>
                        </Box>
                      </TableCell>
                    )}

                    {/* SERVER EDIT */}
                    {canUpdateServer && (
                      <TableCell>
                        <Box
                          sx={{
                            display: "flex",
                            gap: 1,
                            alignItems: "center",
                          }}
                        >
                          <FormControl size="small">
                            <MuiSelect
                              value={
                                serverEditMap[row.serialNo] ??
                                row.ServerIndex ??
                                ""
                              }
                              onChange={(e) =>
                                setServerEditMap((prev) => ({
                                  ...prev,
                                  [row.serialNo]: e.target.value,
                                }))
                              }
                            >
                              <MenuItem value="" disabled>
                                Select
                              </MenuItem>
                              <MenuItem value={1}>1 CNX Server</MenuItem>
                              <MenuItem value={2}>2 SNA Server</MenuItem>
                              <MenuItem value={3}>3 Both Server</MenuItem>
                            </MuiSelect>
                          </FormControl>

                          <Button
                            size="small"
                            variant="contained"
                            disabled={
                              savingServer[row.serialNo] ||
                              serverEditMap[row.serialNo] === undefined ||
                              serverEditMap[row.serialNo] === row.ServerIndex
                            }
                            onClick={() => handleSaveServerIndex(row)}
                          >
                            Save
                          </Button>
                        </Box>
                      </TableCell>
                    )}

                    {/* 3-dot Menu */}
                    {canDeleteDevice && (
                      <TableCell align="center">
                        <IconButton
                          size="small"
                          onClick={(e) => handleOpenActionMenu(e, row)}
                          disabled={Boolean(
                            deletingDevice[row.serialNo || row.imei || row._id],
                          )}
                          sx={{
                            color: "#555",
                            "&:hover": { backgroundColor: "#f0f0f0" },
                          }}
                          title="Actions"
                        >
                          <MoreVertIcon fontSize="small" />
                        </IconButton>
                      </TableCell>
                    )}
                  </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell colSpan={colCount} align="center" sx={{ py: 4 }}>
                    No data found
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
        {/* Action Menu (3-dot popup) */}
        <Menu
          anchorEl={actionMenuAnchorEl}
          open={Boolean(actionMenuAnchorEl)}
          onClose={handleCloseActionMenu}
          transformOrigin={{ horizontal: "right", vertical: "top" }}
          anchorOrigin={{ horizontal: "right", vertical: "bottom" }}
          PaperProps={{
            elevation: 3,
            sx: {
              minWidth: 140,
              borderRadius: 2,
              mt: 0.5,
              "& .MuiMenuItem-root": {
                fontSize: "0.875rem",
                py: 1,
                px: 2,
              },
            },
          }}
        >
          <MenuItem
            onClick={() => handleEditClick(actionMenuDevice)}
            sx={{
              color: "#1976d2",
              "&:hover": { backgroundColor: "#e3f2fd" },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: "#1976d2" }}>
              <EditIcon fontSize="small" />
            </ListItemIcon>
            Edit
          </MenuItem>
          <MenuItem
            onClick={() => {
              const dev = actionMenuDevice;
              handleCloseActionMenu();
              if (dev) handleDeleteClick(dev);
            }}
            sx={{
              color: "#d32f2f",
              "&:hover": { backgroundColor: "#ffebee" },
            }}
          >
            <ListItemIcon sx={{ minWidth: 32, color: "#d32f2f" }}>
              <DeleteIcon fontSize="small" />
            </ListItemIcon>
            Delete
          </MenuItem>
        </Menu>
        {/* =============================== */}

        <Box
          sx={{
            display: "flex",
            justifyContent: "space-between",
            alignItems: "center",
            p: 3,
            borderTop: "1px solid #eee",
            background: "#fafbfc",
          }}
        >
          <FormControl size="small" sx={{ minWidth: 140 }}>
            <InputLabel>Rows per page</InputLabel>
            <Select
              value={limit}
              label="Rows per page"
              onChange={(e) => {
                setLimit(Number(e.target.value));
                setPage(1);
              }}
            >
              {[10, 25, 50, 100].map((v) => (
                <MenuItem key={v} value={v}>
                  {v}
                </MenuItem>
              ))}
            </Select>
          </FormControl>

          <Pagination
            count={totalPages}
            page={page}
            onChange={handlePageChange}
            showFirstButton
            showLastButton
            shape="rounded"
            sx={{
              "& .MuiPaginationItem-root": {
                borderRadius: 0,
                fontWeight: 600,
                color: "#006aff",
                minWidth: 36,
                backgroundColor: "transparent !important",
                border: "none",
              },

              "& .MuiPaginationItem-root:hover": {
                backgroundColor: "transparent",
                color: "#111827",
              },

              "& .Mui-selected": {
                backgroundColor: "transparent !important",
                color: "#111827",
                borderBottom: "3px solid #6366f1",
              },

              "& .Mui-selected:hover": {
                backgroundColor: "transparent",
              },
            }}
          />
        </Box>
      </Paper>

      {/* ================= Add New Devices ================= */}
      <Dialog
        open={openAddDevice}
        onClose={handleCloseAddDevice}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: "0 40px 100px rgba(0,0,0,0.45)",
          },
        }}
      >
        {/* ===== HEADER ===== */}
        <Box
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            px: 4,
            py: 3,
          }}
        >
          <Typography fontSize="1.2rem" fontWeight={600}>
            Add New Devices
          </Typography>
          <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
            Register device manually or import using Excel
          </Typography>
        </Box>

        {/* ===== BODY ===== */}
        <DialogContent sx={{ p: 4 }}>
          {/* ===== TABS ===== */}
          <Tabs
            value={addMethod}
            onChange={(e, v) => setAddMethod(v)}
            sx={{
              mb: 4,
              "& .MuiTab-root": {
                textTransform: "none",
                fontWeight: 600,
              },
            }}
          >
            <Tab label="Single Device" value="single" />
            <Tab label="Bulk Import" value="bulk" />
          </Tabs>

          {/* ================= SINGLE DEVICE ================= */}
          {addMethod === "single" ? (
            <Grid container spacing={3}>
              <Grid item xs={12} md={6}>
                <TextField
                  label="Device Type"
                  name="deviceType"
                  value={newDevice.deviceType}
                  onChange={handleAddDeviceChange}
                  fullWidth
                  required
                  error={!!errors.deviceType}
                  helperText={errors.deviceType}
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="Serial No"
                  name="serialNo"
                  value={newDevice.serialNo}
                  onChange={handleAddDeviceChange}
                  fullWidth
                  required
                  error={!!errors.serialNo}
                  helperText={errors.serialNo}
                />
              </Grid>

              <Grid item xs={12}>
                <TextField
                  label="IMEI"
                  name="imei"
                  value={newDevice.imei}
                  onChange={handleAddDeviceChange}
                  fullWidth
                  required
                  error={!!errors.imei}
                  helperText={errors.imei}
                />
              </Grid>

              {userRole !== "customerUser" && (
                <Grid item xs={12}>
                  <FormControl fullWidth>
                    <InputLabel>Select Customer *</InputLabel>
                    <Select
                      name="customerId"
                      value={newDevice.customerId}
                      onChange={handleAddDeviceChange}
                      label="Select Customer *"
                    >
                      <MenuItem value="" disabled>
                        Select Customer
                      </MenuItem>
                      {customers.map((c) => (
                        <MenuItem key={c.customerId} value={c.customerId}>
                          {c.customerName}
                        </MenuItem>
                      ))}
                    </Select>
                  </FormControl>
                </Grid>
              )}

              <Grid item xs={12} md={6}>
                <TextField
                  label="Mobile Number"
                  name="mobileNumber"
                  value={newDevice.mobileNumber}
                  onChange={handleAddDeviceChange}
                  fullWidth
                />
              </Grid>

              <Grid item xs={12} md={6}>
                <TextField
                  label="SIM Number"
                  name="simNumber"
                  value={newDevice.simNumber}
                  onChange={handleAddDeviceChange}
                  fullWidth
                />
              </Grid>
            </Grid>
          ) : (
            /* ================= BULK IMPORT ================= */
            <Box>
              {/* Upload Section Card */}
              <Box
                sx={{
                  p: 3,
                  borderRadius: "16px",
                  border: "1px dashed #ccc",
                  textAlign: "center",
                  backgroundColor: "#f8fafc",
                }}
              >
                <CloudUpload sx={{ fontSize: 40, mb: 1 }} />
                <Typography fontWeight={600} mb={2}>
                  Upload Excel File
                </Typography>

                <Button
                  variant="contained"
                  component="label"
                  disabled={isUploading}
                  sx={{
                    borderRadius: "12px",
                    background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
                  }}
                >
                  {isUploading ? "Processing..." : "Choose File"}
                  <input
                    type="file"
                    hidden
                    accept=".xlsx,.xls,.csv"
                    onChange={handleFileUpload}
                  />
                </Button>

                <Box mt={2}>
                  <Button
                    variant="text"
                    startIcon={<Download />}
                    onClick={downloadTemplate}
                  >
                    Download Template
                  </Button>
                </Box>
              </Box>

              {/* Progress */}
              {isUploading && (
                <Box sx={{ mt: 3 }}>
                  <LinearProgress
                    variant="determinate"
                    value={uploadProgress}
                  />
                  <Typography mt={1} align="center">
                    Processing... {uploadProgress}%
                  </Typography>
                </Box>
              )}

              {/* Success */}
              {excelData.length > 0 && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: "12px",
                    backgroundColor: "#f0fdf4",
                    border: "1px solid #bbf7d0",
                  }}
                >
                  ✔ {excelData.length} devices ready to import.
                </Box>
              )}

              {/* Errors */}
              {importErrors.length > 0 && (
                <Box
                  sx={{
                    mt: 3,
                    p: 2,
                    borderRadius: "12px",
                    backgroundColor: "#fef2f2",
                    border: "1px solid #fecaca",
                  }}
                >
                  <Typography color="error" fontWeight={600}>
                    {importErrors.length} error(s) found:
                  </Typography>
                  {importErrors.map((err, i) => (
                    <Typography key={i} color="error">
                      • {err}
                    </Typography>
                  ))}
                </Box>
              )}
            </Box>
          )}
        </DialogContent>

        {/* ===== FOOTER ===== */}
        <DialogActions
          sx={{
            px: 4,
            py: 3,
            borderTop: "1px solid #eee",
            justifyContent: "space-between",
          }}
        >
          <Button onClick={handleCloseAddDevice} sx={{ textTransform: "none" }}>
            Cancel
          </Button>

          <Button
            onClick={
              addMethod === "single" ? handleAddDeviceSubmit : handleBulkImport
            }
            variant="contained"
            disabled={addMethod === "bulk" && excelData.length === 0}
            sx={{
              px: 4,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
            }}
          >
            {addMethod === "single" ? "Add Device" : "Import Devices"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================= EDIT / UPDATE DEVICE DIALOG ================= */}
      <Dialog
        open={openEditDevice}
        onClose={handleCloseEditDevice}
        maxWidth="md"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "20px",
            overflow: "hidden",
            boxShadow: "0 40px 100px rgba(0,0,0,0.45)",
          },
        }}
      >
        {/* ===== HEADER ===== */}
        <Box
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            px: 4,
            py: 3,
            display: "flex",
            alignItems: "center",
            gap: 2,
          }}
        >
          <Box
            sx={{
              p: 1.2,
              borderRadius: "12px",
              backgroundColor: "rgba(255,255,255,0.2)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
            }}
          >
            <EditIcon fontSize="medium" />
          </Box>
          <Box>
            <Typography fontSize="1.2rem" fontWeight={600}>
              Edit Device
            </Typography>
            <Typography fontSize="0.85rem" sx={{ opacity: 0.85 }}>
              Update device specifications and customer assignment
            </Typography>
          </Box>
        </Box>

        {/* ===== BODY ===== */}
        <DialogContent sx={{ p: 4 }}>
          <Grid container spacing={3}>
            <Grid item xs={12} md={6}>
              <TextField
                label="Device Type"
                name="deviceType"
                value={editDevice.deviceType}
                onChange={handleEditDeviceChange}
                fullWidth
                required
                error={!!editErrors.deviceType}
                helperText={editErrors.deviceType}
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="Serial No"
                name="serialNo"
                value={editDevice.serialNo}
                onChange={handleEditDeviceChange}
                fullWidth
                required
                error={!!editErrors.serialNo}
                helperText={editErrors.serialNo}
              />
            </Grid>

            <Grid item xs={12}>
              <TextField
                label="IMEI"
                name="imei"
                value={editDevice.imei}
                onChange={handleEditDeviceChange}
                fullWidth
                required
                error={!!editErrors.imei}
                helperText={editErrors.imei}
              />
            </Grid>

            {userRole !== "customerUser" && (
              <Grid item xs={12}>
                <FormControl fullWidth>
                  <InputLabel>Select Customer</InputLabel>
                  <Select
                    name="customerId"
                    value={editDevice.customerId}
                    onChange={handleEditDeviceChange}
                    label="Select Customer"
                  >
                    <MenuItem value="">
                      <em>None / Unassigned</em>
                    </MenuItem>
                    {customers.map((c) => (
                      <MenuItem key={c.customerId} value={c.customerId}>
                        {c.customerName}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              </Grid>
            )}

            <Grid item xs={12} md={6}>
              <TextField
                label="Mobile Number"
                name="mobileNumber"
                value={editDevice.mobileNumber}
                onChange={handleEditDeviceChange}
                fullWidth
              />
            </Grid>

            <Grid item xs={12} md={6}>
              <TextField
                label="SIM Number"
                name="simNumber"
                value={editDevice.simNumber}
                onChange={handleEditDeviceChange}
                fullWidth
              />
            </Grid>

            {/* Confirmation Section */}
            <Grid item xs={12}>
              <Box
                sx={{
                  mt: 1,
                  p: 2.5,
                  borderRadius: "14px",
                  backgroundColor: "#f8fafc",
                  border: "1px solid #e2e8f0",
                }}
              >
                <Typography
                  variant="subtitle2"
                  fontWeight={600}
                  color="text.primary"
                  sx={{ mb: 1 }}
                >
                  Enter PIN to Confirm Update:
                </Typography>
                <TextField
                  fullWidth
                  size="small"
                  type="password"
                  placeholder="Enter confirmation PIN"
                  value={editPin}
                  onChange={(e) => {
                    setEditPin(e.target.value);
                    if (editPinError) setEditPinError("");
                  }}
                  onKeyDown={(e) => {
                    if (
                      e.key === "Enter" &&
                      editPin.trim().length > 5 &&
                      !isUpdating
                    ) {
                      handleUpdateDeviceSubmit();
                    }
                  }}
                  error={Boolean(editPinError)}
                  helperText={editPinError}
                  inputProps={{
                    style: { letterSpacing: "0.15em", fontWeight: 600 },
                  }}
                />
              </Box>
            </Grid>

            {/* Error banner displayed right inside the dialog */}
            {editApiError && (
              <Grid item xs={12}>
                <Alert
                  severity="error"
                  onClose={() => setEditApiError("")}
                  sx={{
                    borderRadius: "12px",
                    fontWeight: 600,
                  }}
                >
                  {editApiError}
                </Alert>
              </Grid>
            )}
          </Grid>
        </DialogContent>

        {/* ===== FOOTER ===== */}
        <DialogActions
          sx={{
            px: 4,
            py: 3,
            borderTop: "1px solid #eee",
            justifyContent: "space-between",
          }}
        >
          <Button
            onClick={handleCloseEditDevice}
            disabled={isUpdating}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            onClick={handleUpdateDeviceSubmit}
            variant="contained"
            disabled={isUpdating}
            sx={{
              px: 4,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
            }}
          >
            {isUpdating ? "Updating..." : "Update Device"}
          </Button>
        </DialogActions>
      </Dialog>

      {/* ================= BULK OWNER UPDATE DIALOG ================= */}
      <Dialog
        open={ownerExcelModalOpen}
        onClose={() => setOwnerExcelModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          },
        }}
      >
        {/* ===== HEADER (TPS Style Gradient) ===== */}
        <Box
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            px: 3,
            py: 2.5,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <CloudUpload sx={{ fontSize: 26 }} />
          <Box>
            <Typography fontWeight={600} fontSize="1.1rem">
              Bulk Update Device Owner
            </Typography>
            <Typography fontSize="0.8rem" sx={{ opacity: 0.85 }}>
              Upload Excel file to assign owners in bulk
            </Typography>
          </Box>
        </Box>

        {/* ===== BODY ===== */}
        <DialogContent sx={{ p: 4 }}>
          {/* DOWNLOAD BUTTON */}
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={downloadOwnerTemplate}
            fullWidth
            sx={{
              mb: 3,
              py: 1.3,
              fontWeight: 500,
              borderRadius: "12px",
            }}
          >
            Download Excel Template
          </Button>

          {/* UPLOAD BUTTON */}
          <Button
            variant="contained"
            component="label"
            startIcon={<CloudUpload />}
            disabled={ownerUploading}
            fullWidth
            sx={{
              py: 1.3,
              fontWeight: 500,
              borderRadius: "12px",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              "&:hover": {
                background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
              },
            }}
          >
            {ownerUploading ? "Uploading..." : "Upload Excel File"}
            <input
              hidden
              type="file"
              accept=".xlsx,.xls"
              onChange={handleOwnerExcelUpload}
            />
          </Button>

          {/* ===== SUCCESS MESSAGE ===== */}
          {ownerExcelData.length > 0 && ownerImportErrors.length === 0 && (
            <Box
              sx={{
                mt: 4,
                p: 2.5,
                borderRadius: "14px",
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}
            >
              <Typography
                sx={{
                  color: "#16a34a",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                }}
              >
                File uploaded successfully. {ownerExcelData.length} records
                ready to update.
              </Typography>
            </Box>
          )}

          {/* ===== ERROR MESSAGE ===== */}
          {ownerImportErrors.length > 0 && (
            <Box
              sx={{
                mt: 4,
                p: 2.5,
                borderRadius: "14px",
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
              }}
            >
              <Typography
                sx={{
                  color: "#dc2626",
                  fontWeight: 600,
                  mb: 1,
                }}
              >
                {ownerImportErrors.length} error(s) found:
              </Typography>

              {ownerImportErrors.map((err, i) => (
                <Typography
                  key={i}
                  sx={{ fontSize: "0.85rem", color: "#b91c1c" }}
                >
                  • {err}
                </Typography>
              ))}
            </Box>
          )}
        </DialogContent>

        {/* ===== ACTIONS ===== */}
        <DialogActions
          sx={{
            px: 4,
            pb: 3,
            pt: 2,
            borderTop: "1px solid #eee",
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Button
            onClick={() => setOwnerExcelModalOpen(false)}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleBulkOwnerUpdate}
            disabled={!ownerExcelData.length}
            sx={{
              px: 4,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 500,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              "&:hover": {
                background: "linear-gradient(135deg,#5a67d8,#6b46c1)",
              },
            }}
          >
            Update Owner
          </Button>
        </DialogActions>
      </Dialog>
      {/* ================= BULK Customer UPDATE DIALOG ================= */}
      <Dialog
        open={customerExcelModalOpen}
        onClose={() => setCustomerExcelModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          },
        }}
      >
        {/* ===== HEADER (TPS STYLE) ===== */}
        <Box
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            px: 3,
            py: 2.5,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <CloudUpload sx={{ fontSize: 26 }} />
          <Box>
            <Typography fontWeight={600} fontSize="1.1rem">
              Bulk Update Device Customer
            </Typography>
            <Typography fontSize="0.8rem" sx={{ opacity: 0.85 }}>
              Upload Excel file to assign customers in bulk
            </Typography>
          </Box>
        </Box>

        {/* ===== BODY ===== */}
        <DialogContent sx={{ p: 4 }}>
          {/* DOWNLOAD TEMPLATE */}
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={downloadCustomerTemplate}
            fullWidth
            sx={{
              mb: 3,
              py: 1.3,
              fontWeight: 500,
              borderRadius: "12px",
            }}
          >
            Download Excel Template
          </Button>

          {/* UPLOAD BUTTON */}
          <Button
            variant="contained"
            component="label"
            startIcon={<CloudUpload />}
            disabled={customerUploading}
            fullWidth
            sx={{
              py: 1.3,
              fontWeight: 500,
              borderRadius: "12px",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              "&:hover": {
                background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
              },
            }}
          >
            {customerUploading ? "Uploading..." : "Upload Excel File"}
            <input
              hidden
              type="file"
              accept=".xlsx,.xls"
              onChange={handleCustomerExcelUpload}
            />
          </Button>

          {/* SUCCESS MESSAGE */}
          {customerExcelData.length > 0 &&
            customerImportErrors.length === 0 && (
              <Box
                sx={{
                  mt: 4,
                  p: 2.5,
                  borderRadius: "14px",
                  backgroundColor: "#f0fdf4",
                  border: "1px solid #bbf7d0",
                }}
              >
                <Typography
                  sx={{
                    color: "#16a34a",
                    fontWeight: 600,
                    fontSize: "0.9rem",
                  }}
                >
                  File uploaded successfully. {customerExcelData.length} records
                  ready to update.
                </Typography>
              </Box>
            )}

          {/* ERROR MESSAGE */}
          {customerImportErrors.length > 0 && (
            <Box
              sx={{
                mt: 4,
                p: 2.5,
                borderRadius: "14px",
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
              }}
            >
              <Typography
                sx={{
                  color: "#dc2626",
                  fontWeight: 600,
                  mb: 1,
                }}
              >
                {customerImportErrors.length} error(s) found:
              </Typography>

              {customerImportErrors.map((err, i) => (
                <Typography
                  key={i}
                  sx={{
                    fontSize: "0.85rem",
                    color: "#b91c1c",
                  }}
                >
                  • {err}
                </Typography>
              ))}
            </Box>
          )}
        </DialogContent>

        {/* ===== ACTIONS ===== */}
        <DialogActions
          sx={{
            px: 4,
            pb: 3,
            pt: 2,
            borderTop: "1px solid #eee",
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Button
            onClick={() => setCustomerExcelModalOpen(false)}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleBulkCustomerUpdate}
            disabled={!customerExcelData.length}
            sx={{
              px: 4,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 500,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              "&:hover": {
                background: "linear-gradient(135deg,#5a67d8,#6b46c1)",
              },
            }}
          >
            Update Customer
          </Button>
        </DialogActions>
      </Dialog>
      {/* ================= Bulk Update Server Index ================= */}
      <Dialog
        open={serverExcelModalOpen}
        onClose={() => setServerExcelModalOpen(false)}
        maxWidth="sm"
        fullWidth
        PaperProps={{
          sx: {
            borderRadius: "18px",
            overflow: "hidden",
            boxShadow: "0 30px 80px rgba(0,0,0,0.45)",
          },
        }}
      >
        {/* ===== HEADER (TPS STYLE GRADIENT) ===== */}
        <Box
          sx={{
            background: "linear-gradient(135deg,#667eea,#764ba2)",
            color: "#fff",
            px: 3,
            py: 2.5,
            display: "flex",
            alignItems: "center",
            gap: 1.5,
          }}
        >
          <Storage sx={{ fontSize: 26 }} />
          <Box>
            <Typography fontWeight={600} fontSize="1.1rem">
              Bulk Update Server Index
            </Typography>
            <Typography fontSize="0.8rem" sx={{ opacity: 0.85 }}>
              Upload Excel file to update server configuration
            </Typography>
          </Box>
        </Box>

        {/* ===== BODY ===== */}
        <DialogContent sx={{ p: 4 }}>
          {/* DOWNLOAD TEMPLATE */}
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={downloadServerTemplate}
            fullWidth
            sx={{
              mb: 3,
              py: 1.3,
              fontWeight: 500,
              borderRadius: "12px",
            }}
          >
            Download Excel Template
          </Button>

          {/* UPLOAD BUTTON */}
          <Button
            variant="contained"
            component="label"
            startIcon={<CloudUpload />}
            disabled={serverUploading}
            fullWidth
            sx={{
              py: 1.3,
              fontWeight: 500,
              borderRadius: "12px",
              background: "linear-gradient(135deg,#6366f1,#8b5cf6)",
              "&:hover": {
                background: "linear-gradient(135deg,#4f46e5,#7c3aed)",
              },
            }}
          >
            {serverUploading ? "Uploading..." : "Upload Excel File"}
            <input
              hidden
              type="file"
              accept=".xlsx,.xls"
              onChange={handleServerExcelUpload}
            />
          </Button>

          {/* ===== SUCCESS MESSAGE ===== */}
          {serverExcelData.length > 0 && serverImportErrors.length === 0 && (
            <Box
              sx={{
                mt: 4,
                p: 2.5,
                borderRadius: "14px",
                backgroundColor: "#f0fdf4",
                border: "1px solid #bbf7d0",
              }}
            >
              <Typography
                sx={{
                  color: "#16a34a",
                  fontWeight: 600,
                  fontSize: "0.9rem",
                }}
              >
                ✔ File uploaded successfully. {serverExcelData.length} records
                ready to update.
              </Typography>
            </Box>
          )}

          {/* ===== ERROR MESSAGE ===== */}
          {serverImportErrors.length > 0 && (
            <Box
              sx={{
                mt: 4,
                p: 2.5,
                borderRadius: "14px",
                backgroundColor: "#fef2f2",
                border: "1px solid #fecaca",
              }}
            >
              <Typography
                sx={{
                  color: "#dc2626",
                  fontWeight: 600,
                  mb: 1,
                }}
              >
                {serverImportErrors.length} error(s) found:
              </Typography>

              {serverImportErrors.map((err, i) => (
                <Typography
                  key={i}
                  sx={{
                    fontSize: "0.85rem",
                    color: "#b91c1c",
                  }}
                >
                  • {err}
                </Typography>
              ))}
            </Box>
          )}
        </DialogContent>

        {/* ===== ACTIONS ===== */}
        <DialogActions
          sx={{
            px: 4,
            pb: 3,
            pt: 2,
            borderTop: "1px solid #eee",
            justifyContent: "flex-end",
            gap: 2,
          }}
        >
          <Button
            onClick={() => setServerExcelModalOpen(false)}
            sx={{ textTransform: "none" }}
          >
            Cancel
          </Button>

          <Button
            variant="contained"
            onClick={handleBulkServerUpdate}
            disabled={!serverExcelData.length}
            sx={{
              px: 4,
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 500,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              "&:hover": {
                background: "linear-gradient(135deg,#5a67d8,#6b46c1)",
              },
            }}
          >
            Update Server
          </Button>
        </DialogActions>
      </Dialog>
    </Box>
  );
};

const headCell = {
  fontWeight: 600,
  fontSize: "0.85rem",
  py: 2,
  whiteSpace: "nowrap",
};
const textFieldStyles = {
  "& .MuiInputBase-input": {
    color: "#fff",
    padding: "12px 14px",
    fontSize: "0.875rem",
  },
  "& .MuiInputLabel-root": { color: "#aaa", fontSize: "0.875rem" },
  "& .MuiOutlinedInput-root": {
    "& fieldset": {
      borderColor: "#444",
      borderRadius: "8px",
      transition: "border-color 0.3s ease",
    },
    "&:hover fieldset": { borderColor: "#666" },
    "&.Mui-focused fieldset": {
      borderColor: "#1976d2",
      boxShadow: "0 0 0 2px rgba(25,118,210,0.2)",
    },
  },
  "& .MuiFormHelperText-root": {
    marginLeft: 0,
    fontSize: "0.75rem",
    "&.Mui-error": { color: "#f44336" },
  },
};

export default DevicesPage;
