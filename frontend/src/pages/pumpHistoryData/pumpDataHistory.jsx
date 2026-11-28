import React, { useState, useEffect, useCallback } from 'react';
import { Box, Typography, Divider, Chip, CircularProgress, TextField, Table, TableBody, TableContainer, TableCell, TableHead, TableRow, TablePagination, InputAdornment, IconButton, Dialog, DialogTitle, DialogContent, DialogActions, Button, Menu, MenuItem, Tooltip, styled, Autocomplete } from '@mui/material';
import {
  Search, FindReplace, DateRange, List, Schedule, Close, PowerSettingsNew, Speed, OfflineBolt, Download, AutoMode, OpenWith, Water, DesktopWindows, Error, DynamicForm, Output, HomeMini, HomeMax, FlashAuto, ElectricalServices, Thermostat, AutofpsSelect, Waves, SignalCellularAlt, Timeline, Bolt, EnergySavingsLeaf, Insights, WaterDrop, HourglassBottom, FlashOn, FilterList, Today, CalendarViewWeek, Refresh, MoreVert, Memory, Tune, Settings,
} from '@mui/icons-material';
import { DatePicker } from '@mui/x-date-pickers/DatePicker';
import { LocalizationProvider } from '@mui/x-date-pickers/LocalizationProvider';
import { AdapterDateFns } from '@mui/x-date-pickers/AdapterDateFns';
import { format, subDays, startOfWeek, endOfWeek } from 'date-fns';
import axios from 'axios';
import { useParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import ManageHistoryIcon from '@mui/icons-material/ManageHistory';


const PumpHistoryData = () => {
  const token = localStorage.getItem('authToken');

  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003/api'
    : 'http://localhost:8003/api';
  const tableHeaders = [
    { field: 'index', headerName: 'S.No', width: 'fit-content', color: '#e5ff00ff', icon: <FilterList /> },

    // Common fields
    // { field: 'VD', headerName: 'Virtual Device Index', width: 'fit-content', color: '#00ffff', icon: <Memory /> },
    { field: 'ASN_31', headerName: 'Inverter Serial Number', width: 'fit-content', color: '#00ffff', icon: <Memory /> },
    { field: 'IMEI', headerName: 'IMEI', width: 'fit-content', color: '#ffbb00ff', icon: <Tune /> },
    { field: 'TIMESTAMP', headerName: 'Time Stamp', width: 'fit-content', color: '#e75dffff', icon: <Schedule /> },
    { field: 'INDEX', headerName: 'Index', width: 'fit-content', color: '#72f588ff', icon: <List /> },
    { field: 'MAXINDEX', headerName: 'Maximum Index', width: 'fit-content', color: '#72f588ff', icon: <List /> },
    { field: 'DATE', headerName: 'Date', width: 'fit-content', color: '#ffa94d', icon: <Today /> },
    { field: 'STINTERVAL', headerName: 'Interval (Minutes)', width: 'fit-content', color: '#ffa94d', icon: <HourglassBottom /> },
    { field: 'LOAD', headerName: 'Load Status', width: 'fit-content', color: '#00ff0dff', icon: <PowerSettingsNew /> },

    // Inverter identification
    // { field: 'POTP', headerName: 'Previous OTP', width: 'fit-content', color: '#ffbb00ff', icon: <Memory /> },
    // { field: 'COTP', headerName: 'Current OTP', width: 'fit-content', color: '#ffbb00ff', icon: <Memory /> },

    // Inverter status and frequency
    { field: 'IST', headerName: 'Inverter Status', width: 'fit-content', color: '#00ff0dff', icon: <PowerSettingsNew /> },
    { field: 'FREQ', headerName: 'Inverter Frequency (Hz)', width: 'fit-content', color: '#00ffb7ff', icon: <Speed /> },

    // DC-1
    { field: 'DCV1', headerName: 'DC-1 Voltage (V)', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    { field: 'DCI1', headerName: 'DC-1 Current (A)', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    { field: 'DCKW1', headerName: 'DC-1 Power (kW)', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },

    // DC-2================
    { field: 'VN', headerName: 'Phase to Neutral Voltage', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    { field: 'I', headerName: 'Phase Current', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    { field: 'POW', headerName: 'Active Power', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },

    // DC-3
    { field: 'TKWH', headerName: 'Today Generated Energy (kW)', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    { field: 'TON', headerName: 'Today Inverter On Time', width: 'fit-content', color: '#ffa94d', icon: <Schedule /> },
    { field: 'LKWH', headerName: 'Lifetime Generated Energy (kWh)', width: 'fit-content', color: '#68ff94', icon: <Insights /> },
    { field: 'LON', headerName: 'Lifetime Running Hours', width: 'fit-content', color: '#fbff01ff', icon: <Timeline /> },
    
    // { field: 'DC3I', headerName: 'DC-3 Current (A)', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    // { field: 'DC3KW', headerName: 'DC-3 Power (kW)', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },
    { field: 'TEMP', headerName: 'Inverter Temperature (°C)', width: 'fit-content', color: '#ffc400ff', icon: <Thermostat /> },
    { field: 'FREQ', headerName: 'Frequency', width: 'fit-content', color: '#0dbeffff', icon: <FlashOn /> },
    { field: 'PF', headerName: 'Power Factor', width: 'fit-content', color: '#0dbeffff', icon: <FlashOn /> },
    { field: 'APOW', headerName: 'Apparent Power (kVA)', width: 'fit-content', color: '#e75dffff', icon: <FlashOn /> },
    { field: 'RPOW', headerName: 'Reactive Power (kVAR)', width: 'fit-content', color: '#0dbeffff', icon: <FlashOn /> },
    { field: 'FT1', headerName: 'Fault-1 Value', width: 'fit-content', color: '#ff0400d7', icon: <Error /> },
    { field: 'FT2', headerName: 'Fault-2 Value', width: 'fit-content', color: '#ff0400d7', icon: <Error /> },
    { field: 'FT3', headerName: 'Fault-3 Value', width: 'fit-content', color: '#ff0400d7', icon: <Error /> },
    { field: 'FT4', headerName: 'Fault-4 Value', width: 'fit-content', color: '#ff0400d7', icon: <Error /> },
    { field: 'FT5', headerName: 'Fault-5 Value', width: 'fit-content', color: '#ff0400d7', icon: <Error /> },


    // // DC-4
    // { field: 'IDC4V1', headerName: 'DC-4 Voltage (V)', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    // { field: 'IDC4I1', headerName: 'DC-4 Current (A)', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    // { field: 'IDC4KW1', headerName: 'DC-4 Power (kW)', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },

    // // R-phase
    // { field: 'IRPHV1', headerName: 'R-Phase Voltage (V)', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    // { field: 'IRPHI1', headerName: 'R-Phase Current (A)', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    // { field: 'IRPHKW1', headerName: 'R-Phase Active Power', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },

    // // Y-phase
    // { field: 'IYPHV1', headerName: 'Y-Phase Voltage (V)', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    // { field: 'IYPHI1', headerName: 'Y-Phase Current (A)', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    // { field: 'IYPHKW1', headerName: 'Y-Phase Active Power', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },

    // // B-phase
    // { field: 'IBPHV1', headerName: 'B-Phase Voltage (V)', width: 'fit-content', color: '#00d5ffff', icon: <Bolt /> },
    // { field: 'IBPHI1', headerName: 'B-Phase Current (A)', width: 'fit-content', color: '#00ff73ff', icon: <ElectricalServices /> },
    // { field: 'IBPHKW1', headerName: 'B-Phase Active Power', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },

    // // Power and energy
    // { field: 'IKW1', headerName: 'Active Power', width: 'fit-content', color: '#00ff95ff', icon: <OfflineBolt /> },
    // { field: 'ITKWH1', headerName: 'Today Generated Energy (kWh)', width: 'fit-content', color: '#6bfff7', icon: <EnergySavingsLeaf /> },
    // { field: 'ITON1', headerName: 'Today Inverter On Time', width: 'fit-content', color: '#ffa94d', icon: <Schedule /> },
    // { field: 'ILKWH1', headerName: 'Lifetime Generated Energy (kWh)', width: 'fit-content', color: '#68ff94', icon: <Insights /> },
    // { field: 'ILON1', headerName: 'Lifetime Running Hours', width: 'fit-content', color: '#fbff01ff', icon: <Timeline /> },

    // // Temperature
    // { field: 'ITEMP1', headerName: 'Inverter Temperature (°C)', width: 'fit-content', color: '#ffc400ff', icon: <Thermostat /> },

    // // Fault-related parameters (values only; interpretation depends on protocol)

    // // Apparent and reactive power

  ];

  const [pumpHistoryData, setPumpHistoryData] = useState([]);
  const [loading, setLoading] = useState(false);
  const [page, setPage] = useState(0);
  const [rowsPerPage, setRowsPerPage] = useState(10);
  const [searchTerm, setSearchTerm] = useState('');
  const [openDateFilter, setOpenDateFilter] = useState(false);
  const [startDate, setStartDate] = useState(null);
  const [endDate, setEndDate] = useState(null);
  const [anchorEl, setAnchorEl] = useState(null);
  const [filterMenuAnchor, setFilterMenuAnchor] = useState(null);
  const [imeiOptions, setImeiOptions] = useState([]);
  const { imei } = useParams();
  const [imeiNumber, setImeiNumber] = useState(imei);
  const [totalRecords, setTotalRecords] = useState(0);

  //=================== search with imei================//

  const isSearchActive = (searchTerm && searchTerm.trim()) || (imeiNumber && imeiNumber.trim());
  const fetchPumpHistoryData = useCallback(async (start = null, end = null) => {
    if ((!searchTerm || searchTerm.trim() === '') && (!imeiNumber || imeiNumber.trim() === '')) {
      setPumpHistoryData([]);
      setImeiOptions([]);
      return;
    }

    setLoading(true);
    try {
      let url = `${baseURL}/pump-history-data`;
      const params = {};

      if (searchTerm?.trim()) {
        params.search = searchTerm.trim();
      } else if (imeiNumber?.trim()) {
        params.search = imeiNumber.trim();
      }

      params.page = page + 1;
      params.limit = rowsPerPage;

      if (start && end) {
        params.startDate = start.toISOString();
        params.endDate = end.toISOString();
      }



      const response = await axios.get(url, {
        params: params,
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });


      const transformPumpData = (apiData) => {
        return apiData.map(item => ({
          _id: item._id,

          // Common fields
          VD: item.payload?.VD ?? item.VD ?? item.vd ?? '',
          ASN_31: item.payload?.ASN_31 ?? item.ASN_31 ?? item.serialNo ?? '',
          IMEI: item.payload?.IMEI ?? item.IMEI ?? item.imei ?? '',
          TIMESTAMP: item.payload?.TIMESTAMP ?? item.TIMESTAMP ?? item.timestamp ?? '',
          INDEX: item.payload?.INDEX ?? item.INDEX ?? '',
          MAXINDEX: item.payload?.MAXINDEX ?? item.MAXINDEX ?? '',
          DATE: item.payload?.DATE ?? item.DATE ?? '',
          STINTERVAL: item.payload?.STINTERVAL ?? item.STINTERVAL ?? '',
          LOAD: item.payload?.LOAD ?? item.LOAD ?? item.load ?? '',

          // Inverter identification
          POTP: item.payload?.POTP ?? item.POTP ?? '',
          COTP: item.payload?.COTP ?? item.COTP ?? '',

          // Inverter status and frequency
          IST: item.payload?.IST ?? item.IST ?? item.ist ?? '',
          FREQ: item.payload?.FREQ ?? item.FREQ ?? item.freq ?? '',
          PF1: item.payload?.PF ?? item.PF ?? item.pf ?? '',
          // DC-1
          DCV1: item.payload?.DCV1 ?? item.DCV1 ?? item.dcv1 ?? '',
          DCI1: item.payload?.DCI1 ?? item.DCI1 ?? item.dci1 ?? '',
          DCKW1: item.payload?.DCKW1 ?? item.DCKW1 ?? item.dckw1 ?? '',

          // DC-2
          VN: item.payload?.VN ?? item.VN ?? item.vn ?? '',
          I: item.payload?.I ?? item.I ?? item.i ?? '',
          POW: item.payload?.POW ?? item.POW ?? item.pow ?? '',
          TKWH: item.payload?.TKWH ?? item.TKWH ?? item.tkwh ?? '',
          TON: item.payload?.TON ?? item.TON ?? item.ton ?? '',
          LKWH: item.payload?.LKWH ?? item.LKWH ?? item.lkwh ?? '',
          LON: item.payload?.LON ?? item.LON ?? item.lon ?? '',

          // Temperature
          // DC3I: item.payload?.DC3I ?? item.DC3I ?? item.dc31 ?? '',
          // DC3KW: item.payload?.DC3KW ?? item.DC3KW ?? item.dc3kw ?? '',
          TEMP: item.payload?.TEMP ?? item.TEMP ?? item.temp ?? '',
          FREQ: item.payload?.FREQ ?? item.FREQ ?? item.freq ?? '',
          PF: item.payload?.PF ?? item.PF ?? item.pf ?? '',
          APOW: item.payload?.APOW ?? item.APOW ?? item.apow?? '',
          RPOW: item.payload?.RPOW ?? item.RPOW ?? item.rpow?? '',
          
          // Fault-related values (unchanged)
          FT1: item.payload?.FT1 ?? item.FT1 ?? item.ft1 ?? '',
          FT2: item.payload?.FT2 ?? item.FT2 ?? item.ft2 ?? '',
          FT3: item.payload?.FT3 ?? item.FT3 ?? item.ft3 ?? '',
          FT4: item.payload?.FT4 ?? item.FT4 ?? item.ft4 ?? '',
          FT5: item.payload?.FT5 ?? item.FT5 ?? item.ft5 ?? '',
        }));
      };


      let frhArr = [...response?.data?.data];
      const transformedData = transformPumpData(frhArr);
      setPumpHistoryData(transformedData);
      setTotalRecords(response.data.total);
      const uniqueImeis = [
        ...new Set(response.data.data.map(item => item.payload?.IMEI))
      ].filter(Boolean);

      setImeiOptions(uniqueImeis);

    } catch (error) {
      console.error('Error fetching device history:', error);
      setPumpHistoryData([]);
      setImeiOptions([]);
    } finally {
      setLoading(false);
    }
  }, [imeiNumber, searchTerm, startDate, endDate, page, rowsPerPage]);



  //=================== search with imei================//
  useEffect(() => {
    if ((searchTerm && searchTerm.trim()) || (imeiNumber && imeiNumber.trim())) {
      fetchPumpHistoryData(startDate, endDate);
    }
  }, [page, rowsPerPage]);
  //=================== search with imei================//

  const handleChangePage = (event, newPage) => {
    setPage(newPage);
  };



  const handleChangeRowsPerPage = (event) => {
    setRowsPerPage(parseInt(event.target.value, 10));
    setPage(0);
  };



  const handleSearch = () => {
    setPage(0);
    fetchPumpHistoryData();
  };

  const applyQuickFilter = (range) => {
    const now = new Date();
    let start, end;

    switch (range) {
      case 'today':
        start = new Date(now);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setHours(23, 59, 59, 999);
        break;
      case 'yesterday':
        start = new Date(now);
        start.setDate(start.getDate() - 1);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setDate(end.getDate() - 1);
        end.setHours(23, 59, 59, 999);
        break;
      case 'week':
        start = new Date(now);
        start.setDate(start.getDate() - start.getDay()); // Start of week (Sunday)
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setDate(end.getDate() + (6 - end.getDay())); // End of week (Saturday)
        end.setHours(23, 59, 59, 999);
        break;
      case 'tomorrow':
        start = new Date(now);
        start.setDate(start.getDate() + 1);
        start.setHours(0, 0, 0, 0);
        end = new Date(now);
        end.setDate(end.getDate() + 1);
        end.setHours(23, 59, 59, 999);
        break;
      default:
        start = null;
        end = null;
    }

    setStartDate(start);
    setEndDate(end);
    setFilterMenuAnchor(null);
    setPage(0);
    fetchPumpHistoryData(start, end);
  };

  const handleDateFilter = () => {
    // Ensure we have proper time components
    const start = startDate ? new Date(startDate.setHours(0, 0, 0, 0)) : null;
    const end = endDate ? new Date(endDate.setHours(23, 59, 59, 999)) : null;

    setOpenDateFilter(false);
    setPage(0);
    fetchPumpHistoryData(start, end);
  };

  const clearDateFilter = () => {
    setStartDate(null);
    setEndDate(null);
    setOpenDateFilter(false);
    setPage(0);
    fetchPumpHistoryData();
  };



  const parseTimestamp = (val) => {
    if (val === undefined || val === null || val === '') return null;
    if (val instanceof Date) {
      return isNaN(val.getTime()) ? null : val;
    }
    const s = String(val).trim();
    if (/^[0-9]+$/.test(s)) {
      const n = Number(s);
      if (s.length <= 10) return new Date(n * 1000);
      return new Date(n);
    }
    const ymdhms = /^\d{4}-\d{2}-\d{2}\s+\d{2}:\d{2}:\d{2}$/;
    if (ymdhms.test(s)) {
      const isoLike = s.replace(/\s+/, 'T');
      const d1 = new Date(isoLike);
      if (!isNaN(d1.getTime())) return d1;
      const d2 = new Date(isoLike + 'Z');
      if (!isNaN(d2.getTime())) return d2;
    }
    const dTry = new Date(s);
    return isNaN(dTry.getTime()) ? null : dTry;
  };


  const formatDate = (dateString) => {
    const d = parseTimestamp(dateString);
    if (!d) return '';
    try {
      return format(d, 'dd/MM/yyyy HH:mm:ss');
    } catch (err) {
      return d.toLocaleString();
    }
  };


  const handleMenuOpen = (event) => {
    setAnchorEl(event.currentTarget);
  };

  const handleMenuClose = () => {
    setAnchorEl(null);
  };

  const handleFilterMenuOpen = (event) => {
    setFilterMenuAnchor(event.currentTarget);
  };

  const handleFilterMenuClose = () => {
    setFilterMenuAnchor(null);
  };

  const exportToExcel = () => {
    const headerMap = {};
    tableHeaders.forEach(header => {
      headerMap[header.field] = header.headerName;
    });

    const dataToExport = pumpHistoryData.map((item, index) => {
      const exportItem = { 'S.No': index + 1 };

      Object.keys(item).forEach(key => {
        if (key !== '_id' && headerMap[key]) {
          exportItem[headerMap[key]] = item[key];
        }
      });

      return exportItem;
    });

    // Create worksheet with the modified data
    const worksheet = XLSX.utils.json_to_sheet(dataToExport);
    const workbook = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(workbook, worksheet, 'PumpHistory');

    // Generate filename with current date
    const fileName = `PumpHistory_${new Date().toISOString().slice(0, 10)}.xlsx`;
    XLSX.writeFile(workbook, fileName);

    handleMenuClose();
  };


  const tableData = pumpHistoryData.map((item, idx) => ({
    ...item,
    index: page * rowsPerPage + idx + 1
  }));

  if (loading && pumpHistoryData.length === 0) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="100vh">
        <CircularProgress />
      </Box>
    );
  }

  // const StyledTableCell = styled(TableCell)(() => ({
  //   fontWeight: 600,
  //   color: '#334155',
  //   borderBottom: '1px solid #e5e7eb',
  //   padding: '12px 16px',
  //   backgroundColor: '#f8fafc',
  // }));


  const StyledTableCell = styled(TableCell)(() => ({
    fontWeight: 600,
    color: '#334155',
    borderBottom: '1px solid #e5e7eb',
    padding: '12px 16px',
    backgroundColor: '#f8fafc',
    whiteSpace: 'nowrap',
  }));


  const getMessageForField = (field, value) => {
    switch (field) {
      case 'CFLTBIT':
        const faultCodes = {
          1: "DC Bus Over Voltage",
          2: "DC Bus Under Voltage",
          4: "VFD Over Temperature",
          8: "Output Over Voltage",
          16: "Output Overload",
          32: "Output Short Circuit",
          64: "Load Dry Run",
          128: "Input Unbalance",
          256: "VFD Output Open Fault",
          512: "Output High InRush",
          1024: "Low Power"
        };
        return faultCodes[value] || value;

      case 'PCNTRMODE1':
        if (value === "1") return "Scalar";
        if (value === "2") return "Vector";
        return value;

      case 'PRUNST1':
        if (value === "1") return "ON";
        if (value === "0") return "OFF";
        return value;

      default:
        return value;
    }
  };

  return (
    // <Box sx={{ display: 'flex', flexDirection: 'column', gap: 3, p: 3, width: '100%', maxWidth: '97vw', boxSizing: 'border-box' }}>
    <Box
      sx={{
        minHeight: "84vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 4 },
        display: "flex",
        flexDirection: "column",
        gap: 3,
        width: "100%",
        maxWidth: "97vw",
      }}
    >
      {/* Header */}
      {/* <Box sx={{
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center',
        color: 'white'
      }}>
        <Box>
          <Typography variant="h5" component="h1" sx={{ fontWeight: 600, color: 'var(--accent-blue)' }} gutterBottom>
            Pump Historical Data
          </Typography>
          {imeiNumber && (
            <Typography variant="subtitle1" sx={{ color: 'white' }}>
              IMEI: {imeiNumber}
            </Typography>
          )}
        </Box>




        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
          <Chip
            label={new Date().toLocaleString()}
            size="small"
            sx={{
              padding: "5px",
              bgcolor: 'primary.dark',
              color: 'black',
              fontWeight: "bold",
              fontSize: "18px"
            }}
          />
          <Tooltip title="Refresh Data">
            <IconButton onClick={() => fetchPumpHistoryData(startDate, endDate)} sx={{ color: 'white' }}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box> */}

      <Box
        sx={{
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.9)",
          borderRadius: 3,
          p: 3,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
        }}
      >
        {/* <Box>
        
          <Typography variant="h5" sx={{ fontWeight: 700 }}>
            Pump Historical Data
          </Typography>

          {imeiNumber && (
            <Typography variant="subtitle2" sx={{ color: "#64748b" }}>
              IMEI: {imeiNumber}
            </Typography>
          )}
        </Box> */}


        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <ManageHistoryIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Pump Historical Data
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ color: "#64748b" }}>
              IMEI: {imeiNumber}
            </Typography>
          </Box>
        </Box>






        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Chip
            label={new Date().toLocaleString()}
            size="small"
            sx={{
              backgroundColor: "#eef2ff",
              color: "#4f46e5",
              fontWeight: 600,
            }}
          />

          <Tooltip title="Refresh Data">
            <IconButton onClick={() => fetchPumpHistoryData(startDate, endDate)}>
              <Refresh />
            </IconButton>
          </Tooltip>
        </Box>
      </Box>


      {/* Search and Filter */}
      <Box
        sx={{
          p: 2,
          borderRadius: 3,
          background: "rgba(255,255,255,0.9)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
          display: "flex",
          gap: 2,
          flexWrap: "wrap",
        }}
      >


        <Button
          variant="outlined"
          startIcon={<FilterList />}
          onClick={handleFilterMenuOpen}
        // sx={{
        //   color: "#475569",
        //   borderColor: "#cbd5e1",
        //   "&:hover": {
        //     borderColor: "#94a3b8",
        //     backgroundColor: "#f8fafc",
        //   },
        // }}
        >
          Quick Filters
        </Button>

        <Menu
          anchorEl={filterMenuAnchor}
          open={Boolean(filterMenuAnchor)}
          onClose={handleFilterMenuClose}
        >
          <MenuItem onClick={() => applyQuickFilter('today')}>
            <Today sx={{ mr: 1 }} /> Today
          </MenuItem>
          <MenuItem onClick={() => applyQuickFilter('yesterday')}>
            <Today sx={{ mr: 1 }} /> Yesterday
          </MenuItem>
          <MenuItem onClick={() => applyQuickFilter('week')}>
            <CalendarViewWeek sx={{ mr: 1 }} /> This Week
          </MenuItem>
        </Menu>

        <Button
          variant="outlined"
          startIcon={<DateRange />}
          onClick={() => setOpenDateFilter(true)}
        // sx={{
        //   color: "#475569",
        //   borderColor: "#cbd5e1",
        //   "&:hover": {
        //     borderColor: "#94a3b8",
        //     backgroundColor: "#f8fafc",
        //   },
        // }}
        >
          Custom Date
        </Button>

        <Button
          variant="contained"
          startIcon={<Download />}
          onClick={exportToExcel}
        // sx={{ bgcolor: 'success.main', '&:hover': { bgcolor: 'success.dark' } }}
        >
          Export Excel
        </Button>

        <IconButton
          aria-label="more"
          aria-controls="long-menu"
          aria-haspopup="true"
          onClick={handleMenuOpen}
          sx={{ color: '#ff0000' }}
        >
          <MoreVert />
        </IconButton>
        <Menu
          id="long-menu"
          anchorEl={anchorEl}
          keepMounted
          open={Boolean(anchorEl)}
          onClose={handleMenuClose}
        >
          <MenuItem onClick={exportToExcel}>
            <Download sx={{ mr: 1 }} /> Export to Excel
          </MenuItem>
          <MenuItem onClick={() => {
            setStartDate(null);
            setEndDate(null);
            setSearchTerm('');
            fetchPumpHistoryData();
            handleMenuClose();
          }}>
            <Refresh sx={{ mr: 1 }} /> Reset All Filters
          </MenuItem>
        </Menu>
      </Box>

      <Dialog open={openDateFilter} onClose={() => setOpenDateFilter(false)}>
        <DialogTitle>Filter by Date Range</DialogTitle>
        <DialogContent>
          <LocalizationProvider dateAdapter={AdapterDateFns}>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 2, mt: 2 }}>
              <DatePicker
                label="Start Date"
                value={startDate}
                onChange={(newValue) => {
                  if (newValue) {
                    const date = new Date(newValue);
                    date.setHours(0, 0, 0, 0);
                    setStartDate(date);
                  } else {
                    setStartDate(null);
                  }
                }}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
              <DatePicker
                label="End Date"
                value={endDate}
                onChange={(newValue) => {
                  if (newValue) {
                    const date = new Date(newValue);
                    date.setHours(23, 59, 59, 999);
                    setEndDate(date);
                  } else {
                    setEndDate(null);
                  }
                }}
                renderInput={(params) => <TextField {...params} fullWidth />}
              />
            </Box>
          </LocalizationProvider>
        </DialogContent>
        <DialogActions>
          <Button onClick={clearDateFilter}>Clear</Button>
          <Button onClick={handleDateFilter} variant="contained">Apply</Button>
        </DialogActions>
      </Dialog>

      <Menu
        anchorEl={filterMenuAnchor}
        open={Boolean(filterMenuAnchor)}
        onClose={handleFilterMenuClose}
      >
        <MenuItem onClick={() => applyQuickFilter('today')}>
          <Today sx={{ mr: 1 }} /> Today
        </MenuItem>
        <MenuItem onClick={() => applyQuickFilter('yesterday')}>
          <Today sx={{ mr: 1 }} /> Yesterday
        </MenuItem>

        <MenuItem onClick={() => applyQuickFilter('week')}>
          <CalendarViewWeek sx={{ mr: 1 }} /> This Week
        </MenuItem>
      </Menu>


      {!isSearchActive ? (
        <Box
          sx={{
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'center',
            alignItems: 'center',
            minHeight: 200,
            color: 'white',
            textAlign: 'center'
          }}
        >
          <FindReplace sx={{ color: '#00b7ffff', fontSize: "45px" }} />
          <Typography variant="h6">
            Please Enter IMEI or Serial Number.
          </Typography>
        </Box>

      ) : (
        <TableContainer
          sx={{
            background: "#ffffff",
            borderRadius: 3,
            boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
            maxwidth: '100%',
            overflowX: 'auto',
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
          <Table
            stickyHeader
            sx={{
              width: '100%',
            }}
          >


            <TableHead>
              <TableRow>
                {tableHeaders.map((header) => (
                  <StyledTableCell key={header.field}>
                    <Box
                      sx={{
                        display: "flex",
                        alignItems: "center",
                        gap: 1,
                      }}
                    >
                      {header.icon && (
                        <Box
                          sx={{
                            display: "flex",
                            alignItems: "center",
                            color: header.color || "#64748b",
                          }}
                        >
                          {React.cloneElement(header.icon, {
                            fontSize: "small",
                          })}
                        </Box>
                      )}

                      <Typography
                        variant="body2"
                        sx={{
                          fontWeight: 600,
                          color: "#334155",
                        }}
                      >
                        {header.headerName}
                      </Typography>
                    </Box>
                  </StyledTableCell>
                ))}
              </TableRow>
            </TableHead>
            <TableBody>
              {tableData.length > 0 ? (
                tableData.map((row) => (<TableRow key={row._id} sx={{
                  '&:nth-of-type(odd)': { backgroundColor: '#ffffff' },
                  '&:nth-of-type(even)': { backgroundColor: '#f8fafc' },
                  '&:hover': { backgroundColor: '#eef2ff' }
                }}>
                  {tableHeaders.map((header) => (
                    <TableCell
                      key={`${row._id}-${header.field}`}
                      sx={{
                        color: '#1e293b',
                        borderRight: '1px solid #444',
                        width: header.width,
                        minWidth: header.width,
                        overflow: 'hidden',
                        textOverflow: 'ellipsis',
                        whiteSpace: 'nowrap'
                      }}
                    >
                      {header.field === 'TIMESTAMP'
                        ? formatDate(row.TIMESTAMP)
                        : getMessageForField(header.field, row[header.field]) || '-'}
                    </TableCell>
                  ))}
                </TableRow>
                ))
              ) : (
                <TableRow>
                  <TableCell
                    colSpan={tableHeaders.length}
                    sx={{ color: '#1e293b', textAlign: 'center' }}
                  >
                    {loading ? <CircularProgress size={24} /> : 'No data available'}
                  </TableCell>
                </TableRow>
              )}
            </TableBody>
          </Table>
        </TableContainer>
      )}
      <TablePagination
        rowsPerPageOptions={[10, 25, 50, 100]}
        component="div"
        count={totalRecords}
        rowsPerPage={rowsPerPage}
        page={page}
        onPageChange={handleChangePage}
        onRowsPerPageChange={handleChangeRowsPerPage}
        sx={{
          color: '#475569',
          '& .MuiTablePagination-selectIcon': {
            color: 'white'
          },
          '& .MuiSelect-select': {
            color: 'white'
          }
        }}
      />
    </Box>
  );
};

export default PumpHistoryData;
