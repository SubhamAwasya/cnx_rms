import React, { useRef } from 'react';
import { Settings } from '@mui/icons-material';
import { useParams } from 'react-router-dom';
import * as XLSX from 'xlsx';
import webSocketService from '../_services/websocket.service.jsx';
import {
  Box, Typography, Paper, Grid, TextField, Autocomplete, Button,
  Divider, Chip, Snackbar, Alert, MenuItem,
  Popper
} from '@mui/material';
import axios from 'axios';
import { useState } from 'react';
import { useEffect } from 'react';
// import { Label } from 'recharts';

const DeviceParameters = () => {
  const { imei } = useParams();
  const token = localStorage.getItem('authToken');
  const authHeader = token ? { Authorization: `Bearer ${token}` } : {};

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] = `Bearer ${token}`;
    }
    axios.defaults.headers.post['Content-Type'] = 'application/json';
  }, []);

  const [idValue, setIdValue] = useState(0)
  // const [deviceType, setDeviceType] = useState('');

  const parameterKeys = {
    // Admin Parameters


    // Application Parameters
    'Grid IEC Strict': 'CGIECS',
    'Grid IEC Relaxed': 'CGIECR',
    'Grid Tied Mode': 'CGTMODE',
    'Off Grid Mode': 'COFFGMODE',
    'Hybrid Mode': 'CHYBMODE',
    'Hybrid Mode Custom 1': 'CHYBMODECUS1',
    'Hybrid Mode Custom 2': 'CHYBMODECUS2',

    // PV Parameters
    'PV Voltage Min': 'CPVVOLMIN',
    'PV Voltage Max': 'CPVVOLMAX',
    'PV Current Max': 'CPVCURMAX',
    'PV Power Max': 'CPVPOWMAX',
    'DC Bus OV Volt': 'CDCBUSOVVOL',
    'DC Bus Under Voltage': 'CDCBUSUVVOL',
    'Boost OV Current': 'CBOVCUR',
    'Countdown Time': 'CCOUNTDOWN',
    'MPPT': 'CMPPT',

    // Grid Parameters
    'Grid Volt Nominal': 'CGVOLNOM',
    'Grid Volt Min': 'CGVOLMIN',
    'Grid Volt Max': 'CGVOLMAX',
    'Grid Freq Nominal': 'CGFREQNOM',
    'Grid Freq Min': 'CGFREQMIN',
    'Grid Freq Max': 'CGFREQMAX',
    'Grid Curr Max': 'CGCURMAX',
    'Grid Pwr Max': 'CGPOWMAX',

    // General Parameters
    'Energy ER Flag': 'CENERFL',
    'Max Boost Temp': 'CMAXBTEMP',
    'Max Inv Temp': 'CMAXINVTEMP',

    // Control Parameters
    'KP Boost': 'CKPBOOST',
    'KI Boost': 'CKIBOOST',
    'KP VDC Inv': 'CKPVDCINV',
    'KI VDC Inv': 'CKIVDCINV',
    'KR Curr Loop': 'CKRCURLOOP',
    'KI Curr Loop': 'CKICURLOOP',
    'KP PLL': 'CKPPLL',
    'KI PLL': 'CKIPLL',


    // Protection Enable
    'DC Bus OV Enable': 'CDCBOVEN',
    'PV UV Enable': 'CPVUVEN',
    'PV OV Enable': 'CPVOVEN',
    'PV OC Enable': 'CPVOCEN',
    'Grid OV Voltage Enable': 'CGOVEN',
    'Grid OV Current Enable': 'CGOCEN',
    'Grid UV Enable': 'CGUVEN',
    'Grid OV Freq Enable': 'CGOVFREQEN',
    'Grid Under Freq Enable': 'CGUFREQEN',
    'Grid Missing Enable': 'CGMISEN',
    'Earth LKG Enable': 'CELKGEN',
    'Over Temp Enable': 'COTEMPEN',
    'PVGFD Detection Enable': 'CPVGFDDETEN',
    'Islanding Detection Enable': 'CILNDDETEN',
    'Islanding Freq': 'CILNDFREQ',
    'Islanding Envelope': 'CILNDENV',
    'Islanding Normal': 'CILNDNOR',

    // Staging Parameters
    'Id Pk Stg1': 'CIDPKSTG1',
    'Id Pk Stg1 Fr': 'CPKSTG1FR',
    'Stg1 Fr Th': 'CSTG1FRTH',
    'Id Pk Stg2': 'CIDPKSTG2',
    'Id Pk Stg2 Fr': 'CPKSTG2FR',
    'Stg2 Fr Th': 'CSTG2FRTH',
    'Id Pk Stg3': 'CIDPKSTG3',
    'Id Pk Stg3 Fr': 'CPKSTG3FR',
    'Stg3 Fr Th': 'CSTG3FRTH',
  };

  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003/api'
    : 'http://localhost:8003/api';

  // State management
  const [state, setState] = React.useState({
    device: 'Device1',
    component: 'Solar Pump',
    readAll: false,
    imei: imei || '',
    paramBoxes: [],
    activeCategory: null,
    isLoading: false,
    snackbarOpen: false,
    snackbarMessage: '',
    snackbarSeverity: 'error',
  });

  const [deviceConfig, setDeviceConfig] = useState({})
  const [motorData, setMotorData] = useState({})
  const apiCalledRef = useRef(false);

  const [deviceDataFilter, setDeviceDataFilter] = useState([]);
  const [deviceData, setDeviceData] = useState([]);
  const [excelFile, setExcelFile] = useState(null);

  const [isWebSocketReady, setIsWebSocketReady] = useState(false);
  const [isMotorOn, setIsMotorOn] = useState(false);
  const [motorStatus, setMotorStatus] = useState('')
  const [isStatusReceived, setIsStatusReceived] = useState(false);
  const [isRelayOn, setIsRelayOn] = useState(false);
  const [relayStatus, setRelayStatus] = useState('');
  const [ctLoading, setCtLoading] = useState(false);
  const [allParamValues, setAllParamValues] = useState({});
  const role = localStorage.getItem("role");
  const [locationModeRead, setLocationModeRead] = useState(false);
  const [locationModeValue, setLocationModeValue] = useState(null);

  const SELECT_PARAMS = {
    // "Motor Type": [
    //   { label: "Induction Motor", value: 0 },
    //   { label: "PMSM Motor", value: 1 },
    //   { label: "SynRM Motor", value: 2 }
    // ],
    // "Application Mode": [
    //   { label: "SOLAR", value: 0 },
    //   { label: "GRID", value: 1 }
    // ],
    // "Control Mode": [
    //   { label: "Scalar", value: 1 },
    //   { label: "Vector", value: 2 }
    // ],
    // "Select Speed mode from Display/485/RMS": [
    //   { label: "Auto", value: 1 },
    //   { label: "Manual", value: 3 }
    // ],
    "Mode of Location": [
      { value: 1, label: 'AUTO' },
      { value: 2, label: 'Manual' },
    ],
  };


  const [constants, setConstants] = useState({
    parameterTypes: {
      'Application Parameters': [
        'Grid IEC Strict',
        'Grid IEC Relaxed',
        'Grid Tied Mode',
        'Off Grid Mode',
        'Hybrid Mode',
        'Hybrid Mode Custom 1',
        'Hybrid Mode Custom 2'
      ],
      'PV Parameters': [
        'PV Voltage Min',
        'PV Voltage Max',
        'PV Current Max',
        'PV Power Max',
        'DC Bus OV Volt',
        'DC Bus Under Voltage',
        'Boost OV Current',
        'Countdown Time',
        'MPPT'
      ],
      'Grid Parameters': [
        'Grid Volt Nominal',
        'Grid Volt Min',
        'Grid Volt Max',
        'Grid Freq Nominal',
        'Grid Freq Min',
        'Grid Freq Max',
        'Grid Curr Max',
        'Grid Pwr Max'
      ],
      'General Parameters': [
        'Energy ER Flag',
        'Max Boost Temp',
        'Max Inv Temp'
      ],
      'Control Parameters': [
        'KP Boost',
        'KI Boost',
        'KP VDC Inv',
        'KI VDC Inv',
        'KR Curr Loop',
        'KI Curr Loop',
        'KP PLL',
        'KI PLL'
      ],
      'Protection Enable': [
        'DC Bus OV Enable',
        'PV UV Enable',
        'PV OV Enable',
        'PV OC Enable',
        'Grid OV Voltage Enable',
        'Grid OV Current Enable',
        'Grid UV Enable',
        'Grid OV Freq Enable',
        'Grid Under Freq Enable',
        'Grid Missing Enable',
        'Earth LKG Enable',
        'Over Temp Enable',
        'PVGFD Detection Enable',
        'Islanding Detection Enable',
        'Islanding Freq',
        'Islanding Envelope',
        'Islanding Normal'
      ],
      'Staging Parameters': [
        'Id Pk Stg1',
        'Id Pk Stg1 Fr',
        'Stg1 Fr Th',
        'Id Pk Stg2',
        'Id Pk Stg2 Fr',
        'Stg2 Fr Th',
        'Id Pk Stg3',
        'Id Pk Stg3 Fr',
        'Stg3 Fr Th'
      ],
    }
  });

  const [pendingRead, setPendingRead] = useState({
    id: null,
    apiKey: null
  });


  // useEffect(() => {
  //   if (!deviceType) return;

  //   // Create a new parameterTypes object with the correct order
  //   const updatedConstants = {
  //     parameterTypes: {
  //     }
  //   };

  //   // First, remove any existing motor parameters from the original constants
  //   const {
  //     'Motor Parameter IM': _removedIM,
  //     'Motor Parameter PMSM': _removedPMSM,
  //     'Motor Parameter SynRM': _removedSynRM,
  //     'PID IM': _pidIm,
  //     'PID PMSM': _pidPmsm,
  //     'PID SynRM': _pidSynrm,
  //     // 'Application Parameter': _appParam, // We already have this
  //     ...otherParameterTypes
  //   } = constants.parameterTypes;

  //   // Add the appropriate motor parameter based on deviceType
  //   if (deviceType === "IM") {
  //     updatedConstants.parameterTypes['Motor Parameter IM'] = [
  //       // 'Induction Motor Nominal Voltage',
  //       'Induction Motor Nominal Current',
  //       'Induction Motor Nominal Frequency',
  //       'Induction Motor Nominal Speed',
  //       'Induction Motor Nominal Power',
  //       // 'Induction Motor Nominal PF',
  //       // 'Induction Motor Nominal Slip',
  //       // 'Induction Motor stator Resistance',
  //       // 'Induction Motor rotor Resistance',
  //       // 'Induction Motor Llr',
  //       // 'Induction Motor Lls',
  //       // 'Induction Motor Lm',
  //       'Induction Motor poles',
  //       // 'Induction Stall Torque perc limit',
  //     ];
  //     //  PID IM
  //     updatedConstants.parameterTypes['PID IM'] = [
  //       'MPPT KP',
  //       'MPPT KI',
  //       'MPPT Step',
  //       'Max Freq',
  //     ];
  //   } else if (deviceType === "PMSM") {
  //     updatedConstants.parameterTypes['Motor Parameter PMSM'] = [
  //       'PMSM Motor Nominal Voltage',
  //       'PMSM Motor Nominal Current',
  //       'PMSM Motor Nominal Freq',
  //       'PMSM Motor Nominal Speed',
  //       'PMSM Motor Nominal Power',
  //       'PMSM Motor Nominal PF',
  //       'PMSM Motor stator Resistance',
  //       'PMSM Motor Ld',
  //       'PMSM Motor Lq',
  //       'PMSM Motor poles',
  //       'PMSM Stall Torque perc limit',
  //       'PMSM Impedence Factor',
  //     ];
  //     //  PID PMSM
  //     updatedConstants.parameterTypes['PID PMSM'] = [
  //       'Max Frequency',
  //       'Parking Enable',
  //       'Speed KP',
  //       'Speed KI',
  //       'Theta Factor',
  //       'Min RPM',
  //       'Ramp Time',
  //       'Initial Vp Factor',
  //       'IQ Limit',
  //       'ID Limit',
  //       'Current KP',
  //       'Current KI',
  //       'Current Error Limit',
  //       'Voltage Output Limit',
  //       'Start Current Limit',
  //       'Start Current Factor',
  //       'MPPT Calling Frequency',
  //       'Id Reference Limit',
  //       'MPPT Step',
  //       'MPPT KP',
  //       'MPPT KI',

  //     ];
  //   } else if (deviceType === "SynRM") {
  //     updatedConstants.parameterTypes['Motor Parameter SynRM'] = [
  //       'SynRm Motor Nominal Voltage',
  //       'SynRm Motor Nominal Current',
  //       'SynRm Motor Nominal Frequency',
  //       'SynRm Motor Nominal Speed',
  //       'SynRm Motor Nominal Power',
  //       'SynRm Motor Nominal PF',
  //       'SynRM Motor stator Resistance',
  //       'SynRM Motor Ld',
  //       'SynRM Motor Lq',
  //       'SynRm Motor poles',
  //       'SynRm Stall Torque perc limit',
  //     ];
  //   }

  //   // Add all other parameter types after the motor parameter
  //   updatedConstants.parameterTypes = {
  //     ...updatedConstants.parameterTypes,
  //     ...otherParameterTypes
  //   };

  //   setConstants(updatedConstants);
  // }, [deviceType]);




  const FetchDevice = async () => {
    try {
      const response = await axios.get(`${baseURL}/devices-list`, {
        headers: {
          'Authorization': `Bearer ${token}`,
          'Content-Type': 'application/json'
        }
      });
      const { data } = response.data;

      setDeviceData(data);
      setDeviceDataFilter(data); // Initially show all
    } catch (error) {
      console.error('Search error:', error);
      // enqueueSnackbar('Error searching devices', { variant: 'error' });
    }
  };

  useEffect(() => {
    FetchDevice();
  }, []);


  // Handler functions
  const handleChange = (key) => (event) => {
    setState(prev => ({ ...prev, [key]: event.target.value }));
    if (key === 'imei') {
      filterDeviceByIMEI(event.target.value);
    }
  };

  const filterDeviceByIMEI = (searchValue) => {
    if (!searchValue) {
      setDeviceDataFilter(deviceData); // Show all if input is empty
      return;
    }

    const filtered = deviceData.filter(device =>
      device.imei.includes(searchValue)
    );

    setDeviceDataFilter(filtered);
  };


  const handleSnackbarClose = () => {
    setState(prev => ({ ...prev, snackbarOpen: false }));
  };

  const showSnackbar = (message, severity = 'error') => {
    setState(prev => ({
      ...prev,
      snackbarOpen: true,
      snackbarMessage: message,
      snackbarSeverity: severity,
    }));
  };


  const loadParameters2 = async (params, type) => {
    const newParamBoxes = params.map(param => ({
      id: Date.now() + Math.random(),
      param,
      value: '',
      type,
      hasBeenRead: false,
      apiKey: parameterKeys[param] === '' ? null : parameterKeys[param],
      isLoading: false
    }));

    setIdValue(newParamBoxes[0]?.id)

    setState(prev => ({
      ...prev,
      paramBoxes: [...newParamBoxes],
      activeCategory: type,
    }));
  };



  const loadParameters = (params, type) => {
    setState(prev => {
      const newParamBoxes = params.map(param => {
        const apiKey = parameterKeys[param];

        return {
          id: `${type}-${param}`,   // stable id
          param,
          type,
          apiKey,

          //  VALUE YAHAN SE AAYEGI
          value: allParamValues?.[apiKey?.toUpperCase()] ?? '',

          // READ STATUS
          hasBeenRead:
            allParamValues?.[apiKey?.toUpperCase()] !== undefined,

          isLoading: false
        };
      });

      return {
        ...prev,
        paramBoxes: newParamBoxes,
        activeCategory: type
      };
    });
  };

  useEffect(() => {
  const params = constants.parameterTypes['Application Parameters'];

  if (params) {
    loadParameters(params, 'Application Parameters');
  }
}, []);

  const handleParamValueChange = (id, value) => {
    setState(prev => ({
      ...prev,
      paramBoxes: prev.paramBoxes.map(box =>
        box.id === id ? { ...box, value } : box
      )
    }));
  };


  const handleRestart = async () => {
    if (!state.imei) {
      showSnackbar("Please select a device first (IMEI required)");
      return;
    }

    try {
      const payload = {
        topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
        timestamp: new Date().toISOString(),
        type: "config",
        cmd: "write",
        msgid: Date.now().toString(),
        imei: state.imei,
        RESTART: 1
      };

      await axios.post(`${baseURL}/set-realtime-frequency`, payload);
      showSnackbar("Restart command sent", "success");
    } catch (error) {
      console.error("Restart error:", error);
      showSnackbar("Restart failed: " + error.message);
    }
  };


  const directReadMoterType = async () => {
    await loadParameters2('Application Parameters')
    if (apiCalledRef.current) return;
    apiCalledRef.current = true;

    let box = {
      param: "Motor Type",
      value: "",
      type: "Application Parameters",
      hasBeenRead: false,
      apiKey: "CMTYPE",
      isLoading: false
    }

    setPendingRead({
      idValue,
      apiKey: box.apiKey.toLowerCase()
    });

    try {
      if (imei) {
        const payload = {
          topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
          timestamp: new Date().toISOString(),
          type: "config",
          cmd: "read",
          msgid: "130",
          imei: imei,
          [box.apiKey]: 0
        };
        await axios.post(`${baseURL}/set-realtime-frequency`, payload);
      }

    } catch (error) {
      console.error('Error reading parameter:', error);
      showSnackbar(`Error reading parameter: ${error.message}`);
    } finally {
      // if()
    }
  }

  useEffect(() => {
    directReadMoterType();
  }, []);


  // Handle Excel file upload
  const handleFileUpload = (event) => {
    const file = event.target.files[0];
    if (file) {
      setExcelFile(file);
    }
  };

  // Bulk write from Excel file
  const handleBulkWriteFromExcel = async () => {
    if (!excelFile) {
      showSnackbar('Please select an Excel file first');
      return;
    }

    if (!state.imei) {
      showSnackbar('Please select a device first (IMEI required)');
      return;
    }

    setState(prev => ({ ...prev, isLoading: true }));

    try {
      const data = await excelFile.arrayBuffer();
      const workbook = XLSX.read(data);
      const worksheet = workbook.Sheets[workbook.SheetNames[0]];
      const jsonData = XLSX.utils.sheet_to_json(worksheet);


      // Create payload with all parameters from Excel
      const payload = {
        topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
        timestamp: new Date().toISOString(),
        type: "config",
        cmd: "write",
        msgid: "131",
        imei: state.imei
      };

      // Add parameters from Excel to payload
      jsonData.forEach(row => {
        const paramCode = row.ParameterCode?.toString().trim();
        if (paramCode) { // Only add if parameter code exists
          payload[paramCode] = parseFloat(row.Value) || 0;
        }
      });

      // Send bulk write request
      await axios.post(`${baseURL}/set-realtime-frequency`, payload);

      showSnackbar('Bulk write request sent successfully', 'success');

      // Optionally: Refresh parameters after write
      // handleReadAllParameters();
    } catch (error) {
      console.error('Error in bulk write:', error);
      showSnackbar(`Bulk write failed: ${error.message}`);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };

  const downloadExcelTemplate = () => {
    // Get all parameter codes that are relevant for the current device type
    const paramCodes = [];

    // Always include common parameters
    const commonParams = [
      'CMTYPE', 'CAPPMODE', 'CCTLMODE', 'CSPDMODE', 'CSETRPM',
      'CINUBEN', 'CUVEN', 'COVEN', 'COVTEMPEN', 'COCEN', 'COVLOADEN', 'COVSPDEN', 'CDRYRUNEN',
      'CINUBLMT', 'CDCOVLMT', 'CDCUVLMT', 'COVTEMPVLMT1', 'COVTEMPVLMT2', 'COVTEMPVLMT3',
      'COVCURLMT', 'PMAXFREQ1', 'CDRYCURLMT', 'CDRYPWRLMT', 'COVVOLLMT', 'CTRQMINLMT',
      'CSPDMINLMT', 'CFLTRST', 'CDIRROT',
      'PDCVOC1', 'PMAXDCV1', 'PMAXDCI1', 'PMAXKW1', 'CMINPWR', 'PMAXFLW1', 'CTMPDERFAC', 'CTMPDERSTR',
      'CPOW1', 'CD1', 'CPOW2', 'CD2', 'CPOW3', 'CD3', 'CPOW4', 'CD4', 'CPOW5', 'CD5', 'CHEAD',
      'PTOTKWH1', 'POPTOTWD1', 'PTOTHR1'
    ];

    paramCodes.push(...commonParams);


    // Create worksheet data
    const wsData = [
      ['ParameterCode', 'Value', 'Description'], // Header row
      ...paramCodes.map(code => {
        // Find the parameter name for description
        const paramName = Object.entries(parameterKeys).find(
          ([name, key]) => key === code)?.[0] || '';
        return [code, 0, paramName];
      })
    ];

    const ws = XLSX.utils.aoa_to_sheet(wsData);
    const wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, 'Parameters');

    // Generate Excel file and trigger download
    const fileName = `parameter_template_${deviceType || 'ALL'}.xlsx`;
    XLSX.writeFile(wb, fileName);
  };

  useEffect(() => {
    if (deviceConfig?.stinterval !== undefined) {
      setState(prev => ({ ...prev, stinterval: deviceConfig.stinterval }));
      setCtLoading(false);
    }
  }, [deviceConfig]);


  useEffect(() => {
    const handleDeviceConfigData = (data) => {
      setDeviceConfig(prev => ({ ...prev, ...data }));
      setMotorData(data)
    };

    if (state || isMotorOn || isStatusReceived) {

      webSocketService.connect();
      webSocketService.subscribe('device-config', handleDeviceConfigData);

      // Add periodic connection check
      const connectionChecker = setInterval(() => {
        if (!webSocketService.getConnectionState()) {
          webSocketService.connect();
        }
      }, 5000);

      return () => {
        console.log("Cleaning up WebSocket subscriptions");
        clearInterval(connectionChecker);
        // webSocketService.unsubscribe('device-config', handleDeviceConfigData);
      };
    } else {
      webSocketService.unsubscribe('device-config', handleDeviceConfigData);
    }
  }, [state, webSocketService, isMotorOn, isStatusReceived]);


  useEffect(() => {
    const handleDeviceConfigData = (data) => {
      setDeviceConfig(prev => ({ ...prev, ...data }));
      setIsWebSocketReady(true); // Mark WebSocket as ready when we receive data
    };

    if (imei && idValue) {
      webSocketService.connect();
      webSocketService.subscribe('device-config', handleDeviceConfigData);

      const connectionChecker = setInterval(() => {
        if (!webSocketService.getConnectionState()) {
          webSocketService.connect();
        }
      }, 5000);

      return () => {
        clearInterval(connectionChecker);
        webSocketService.unsubscribe('device-config', handleDeviceConfigData);
        setIsWebSocketReady(false); // Reset when unmounting
      };
    } else {
      webSocketService.unsubscribe('device-config', handleDeviceConfigData);
      setIsWebSocketReady(false);
    }
  }, [imei, idValue]);


  useEffect(() => {
    if (!pendingRead.id || !pendingRead.apiKey) return;

    const deviceConfigKey = Object.keys(deviceConfig).find(
      key => key.toLowerCase() === pendingRead.apiKey
    );

    if (deviceConfigKey) {
      const readValue = deviceConfig[deviceConfigKey];

      setState(prev => ({
        ...prev,
        paramBoxes: prev.paramBoxes.map(box =>
          box.id === pendingRead.id ? {
            ...box,
            value: readValue,
            hasBeenRead: true,
            isLoading: false
          } : box
        )
      }));

      if (pendingRead.apiKey.toLowerCase() === 'setlocmod') {
        const mode = Number(readValue);
        setLocationModeRead(true);
        setLocationModeValue(mode);
      }

      setPendingRead({ id: null, apiKey: null });
    }
  }, [deviceConfig, pendingRead]);


  useEffect(() => {
    if (!isWebSocketReady || !idValue) return;

    const deviceConfigKey = 'cmtype';

    if (deviceConfigKey) {
      const readValue = deviceConfig[deviceConfigKey];

      setState(prev => ({
        ...prev,
        paramBoxes: prev.paramBoxes.map(box =>
          box.id === idValue ? {
            ...box,
            value: readValue,
            hasBeenRead: true,
            isLoading: false
          } : box
        )
      }));

      setPendingRead({ id: null, apiKey: null });
    }
  }, [idValue, isWebSocketReady, deviceConfig]);

  const handleRead = async (id) => {
    if (!id) { return; }
    const boxIndex = state.paramBoxes.findIndex(box => box.id === id);
    if (boxIndex === -1) return;

    if (!state.imei) {
      showSnackbar('Please select a device first (IMEI required)');
      return;
    }

    const box = state.paramBoxes[boxIndex];

    if (box.apiKey === null) {
      showSnackbar(`MQTT Config Key is not present`);
      setState(prev => ({
        ...prev,
        paramBoxes: prev.paramBoxes.map(box =>
          box.id === id ? {
            ...box,
            isLoading: false,
            value: ''
          } : box
        )
      }));
      return;
    }

    // Update state and set pending read in the same update
    setState(prev => {
      const updatedBoxes = prev.paramBoxes.map(box =>
        box.id === id ? { ...box, isLoading: true, value: "Loading.." } : box
      );

      // Find the updated box to ensure we have latest data
      const updatedBox = updatedBoxes.find(box => box.id === id);

      // Set pending read immediately after state update
      setPendingRead({
        id,
        apiKey: updatedBox.apiKey.toLowerCase()
      });

      return {
        ...prev,
        paramBoxes: updatedBoxes
      };
    });

    try {
      if (state.imei) {
        const payload = {
          topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
          timestamp: new Date().toISOString(),
          type: "config",
          cmd: "read",
          msgid: "130",
          imei: state.imei,
          [box.apiKey]: 0
        };

        await axios.post(`${baseURL}/set-realtime-frequency`, payload);
      }

      // The actual value will be set by the useEffect when the WebSocket update arrives
    } catch (error) {
      console.error('Error reading parameter:', error);
      showSnackbar(`Error reading parameter: ${error.message}`);
      setPendingRead({ id: null, apiKey: null });
      setState(prev => ({
        ...prev,
        paramBoxes: prev.paramBoxes.map(box =>
          box.id === id ? {
            ...box,
            isLoading: false,
            value: 'Error'
          } : box
        )
      }));
    }
  };

  const handleWrite = async (id) => {
    if (!id) { return; }
    const boxIndex = state.paramBoxes.findIndex(box => box.id === id);
    if (boxIndex === -1) return;

    if (!state.imei) {
      showSnackbar('Please select a device first (IMEI required)');
      return;
    }

    setState(prev => ({
      ...prev,
      paramBoxes: prev.paramBoxes.map(box =>
        box.id === id ? { ...box, isLoading: true } : box
      )
    }));

    try {
      const box = state.paramBoxes[boxIndex];

      if (box.apiKey === null) {
        showSnackbar(`MQTT Config Key is not present`);
        setState(prev => ({
          ...prev,
          paramBoxes: prev.paramBoxes.map(box =>
            box.id === id ? {
              ...box,
              isLoading: false,
              value: ''
            } : box
          )
        }));
        return;
      }

      // Case-insensitive API key lookup (like in handleRead)
      const apiKeyNew = box.apiKey.toLowerCase();
      const deviceConfigKey = Object.keys(deviceConfig).find(
        key => key.toLowerCase() === apiKeyNew
      );
      const resolvedApiKey = deviceConfigKey || box.apiKey;

      if (state.imei) {
        let writeValue = box.value;

        // Latitude / Longitude ke liye direction suffix add karo
        if (box.param === 'Latitude') {
          const value = String(box.value).trim();

          if (value && !/[NS]$/i.test(value)) {
            writeValue = `${value}N`;
          }
        }

        if (box.param === 'Longitude') {
          const value = String(box.value).trim();

          if (value && !/[EW]$/i.test(value)) {
            writeValue = `${value}E`;
          }
        }
        const payload = {
          topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
          timestamp: new Date().toISOString(),
          type: "config",
          cmd: "write",
          msgid: "131",
          imei: state.imei,
          [resolvedApiKey]: writeValue
        };

        await axios.post(`${baseURL}/set-realtime-frequency`, payload);

        setState(prev => ({
          ...prev,
          paramBoxes: prev.paramBoxes.map(box =>
            box.id === id ? {
              ...box,
              isLoading: false,
              hasBeenRead: true,
              // Optionally update with the resolved API key if you want to store it
              apiKey: resolvedApiKey
            } : box
          )
        }));
        showSnackbar('Parameter written successfully', 'success');
      }

    } catch (error) {
      console.error('Error writing parameter:', error);
      showSnackbar(`Error writing parameter: ${error.message}`);
      setState(prev => ({
        ...prev,
        paramBoxes: prev.paramBoxes.map(box =>
          box.id === id ? {
            ...box,
            isLoading: false,
            value: 'Error'
          } : box
        )
      }));
    }
  };


  const getMotorCurrentStatus = async (id) => {
    setMotorStatus('Loading...')

    if (!state.imei) {
      showSnackbar('Please select a device first (IMEI required)');
      return;
    }
    setIsStatusReceived(!isStatusReceived)

    try {

      if (state.imei) {
        const payload = {
          topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
          timestamp: new Date().toISOString(),
          type: "config",
          cmd: "read",
          msgid: "130",
          CMSTATUS: 0
        };

        await axios.post(`${baseURL}/set-realtime-frequency`, payload);
      }

      // showSnackbar('Parameter written successfully', 'success');

    } catch (error) {
      console.error('Error writing parameter:', error);

    }
  };



  const handleMotorOnOff = async (id) => {
    setMotorStatus('Loading...')


    if (!state.imei) {
      showSnackbar('Please select a device first (IMEI required)');
      return;
    }

    setIsMotorOn(!isMotorOn)

    try {

      if (state.imei) {
        const payload = {
          topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
          timestamp: new Date().toISOString(),
          type: "config",
          cmd: "write",
          msgid: "130",
          CMSTATUS: isMotorOn ? 0 : 1
        };

        await axios.post(`${baseURL}/set-realtime-frequency`, payload);
      }

      // showSnackbar('Parameter written successfully', 'success');

    } catch (error) {
      console.error('Error writing parameter:', error);

    }
  };


  const getRelayCurrentStatus = async () => {
    setRelayStatus('Loading...');
    if (!state.imei) {
      showSnackbar("Please select a device first!");
      return;
    }

    try {
      const payload = {
        topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
        timestamp: new Date().toISOString(),
        type: "config",
        cmd: "read",
        msgid: "130",
        imei: state.imei,
        CDO1RELAY: 0
      };

      console.log('getRelayCurrentStatus payload:', payload);
      const resp = await axios.post(`${baseURL}/set-realtime-frequency`, payload, {
        headers: { 'Content-Type': 'application/json', ...authHeader }
      });
      console.log('getRelayCurrentStatus response:', resp?.data);

      // If backend returns value immediately in response
      if (resp?.data?.data && typeof resp.data.data.CDO1RELAY !== 'undefined') {
        const val = resp.data.data.CDO1RELAY;
        setRelayStatus(val === 1 ? "Relay ON" : "Relay OFF");
        setIsRelayOn(val === 1);
      } else {
        showSnackbar('Read Relay Status request sent.', 'info');
      }
    } catch (err) {
      console.error('getRelayCurrentStatus error:', err);
      setRelayStatus('Error');
      showSnackbar('Read failed: ' + (err.message || err));
    }
  };

  const handleRelayOnOff = async () => {
    if (!state.imei) {
      showSnackbar("Please select a device first!");
      return;
    }

    const newStatus = !isRelayOn;
    // optimistic UI update
    setRelayStatus(newStatus ? "Relay ON" : "Relay OFF");
    setIsRelayOn(newStatus);

    try {
      const payload = {
        topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
        timestamp: new Date().toISOString(),
        type: "config",
        cmd: "write",
        msgid: Date.now().toString(),
        imei: state.imei,
        CDO1RELAY: newStatus ? 1 : 0
      };

      console.log('handleRelayOnOff payload:', payload);
      const resp = await axios.post(`${baseURL}/set-realtime-frequency`, payload, {
        headers: { 'Content-Type': 'application/json', ...authHeader }
      });
      console.log('handleRelayOnOff response:', resp?.data);

      if (resp?.data?.success === false) {
        // rollback if server says failed
        setRelayStatus(!newStatus ? "Relay ON" : "Relay OFF");
        setIsRelayOn(!newStatus);
        showSnackbar('Relay switching failed on server', 'error');
      } else {
        showSnackbar('Relay switching request sent', 'success');
      }
      // final authority = websocket device-config update (wait for that)
    } catch (err) {
      console.error('Error in handleRelayOnOff:', err);
      // rollback optimistic update
      setRelayStatus(!newStatus ? "Relay ON" : "Relay OFF");
      setIsRelayOn(!newStatus);
      showSnackbar("Relay switching failed: " + (err.message || err));
    }
  };





  const getMotorSpecificPayload = (deviceType) => {
    const suffix = deviceType || 'IM'; // Default to IM if not specified

    return {
      [`CRTDVOL${suffix}`]: 0,
      [`CRTDCUR${suffix}`]: 0,
      [`CRTDFREQ${suffix}`]: 0,
      [`CRTDOMG${suffix}`]: 0,
      [`CRTDPWR${suffix}`]: 0,
      [`CCOS${suffix}`]: 0,
      ...(suffix === 'IM' ? { [`CSLP${suffix}`]: 0 } : {}),
      [`CRS${suffix}`]: 0,
      ...(suffix === 'IM' ? { [`CRR${suffix}`]: 0 } : {}),
      ...(suffix === 'IM' ? { [`CLLR${suffix}`]: 0 } : {}),
      [`CLLS${suffix}`]: 0,
      [`CLM${suffix}`]: 0,
      [`CRTDPOL${suffix}`]: 0,
      [`CTRQ${suffix}`]: 0,
      ...(suffix === 'IM' ? { [`CMAXFREQ${suffix}`]: 0 } : {})
    };
  };

  const handleReadAllParameters = async () => {
    if (!state.imei) {
      showSnackbar('Please select a device first (IMEI required)');
      return;
    }
    setCtLoading(true);
    setState(prev => ({ ...prev, stinterval: 'Waiting for response...' }));
    setState(prev => ({ ...prev, isLoading: true }));

    try {
      // Create the bulk read payload
      const payload = {
        topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
        timestamp: new Date().toISOString(),
        type: "config",
        cmd: "read",
        msgid: "130",
        imei: state.imei,
        // Include all possible parameters
        ...Object.fromEntries(
          Object.values(parameterKeys)
            .filter(key => key && key !== '')
            .map(key => [key, 0])
        )
      };

      // Send the bulk read request
      await axios.post(`${baseURL}/set-realtime-frequency`, payload);

      // Prepare UI for showing ALL parameters
      const allParameters = [];
      Object.entries(constants.parameterTypes).forEach(([type, params]) => {
        params.forEach(param => {
          allParameters.push({
            param,
            type,
            apiKey: parameterKeys[param] || null
          });
        });
      });

      const newParamBoxes = allParameters.map(param => ({
        id: Date.now() + Math.random(),
        ...param,
        value: 'Waiting for response...',
        hasBeenRead: false,
        isLoading: true
      }));

      setState(prev => ({
        ...prev,
        paramBoxes: newParamBoxes,
        activeCategory: 'All Parameters' // Show all parameters
      }));

      showSnackbar('Bulk read request sent successfully', 'success');

    } catch (error) {
      console.error('Error in bulk read:', error);
      showSnackbar(`Bulk read failed: ${error.message}`);
    } finally {
      setState(prev => ({ ...prev, isLoading: false }));
    }
  };
  // new read all parameters sequentially one by one in a loop
  // const handleReadParameters = async () => {
  //   if (!state.imei) {
  //     showSnackbar('Please select a device first (IMEI required)');
  //     return;
  //   }
  //   setCtLoading(true);
  //   setState(prev => ({ ...prev, ctInterval: 'Waiting for response...' }));
  //   setState(prev => ({ ...prev, isLoading: true }));

  //   try {
  //     // Prepare UI for showing ALL parameters
  //     const allParameters = [];
  //     Object.entries(constants.parameterTypes).forEach(([type, params]) => {
  //       params.forEach(param => {
  //         allParameters.push({
  //           param,
  //           type,
  //           apiKey: parameterKeys[param] || null
  //         });
  //       });
  //     });

  //     const newParamBoxes = allParameters.map(param => ({
  //       id: Date.now() + Math.random(),
  //       ...param,
  //       value: 'Waiting for response...',
  //       hasBeenRead: false,
  //       isLoading: true
  //     }));

  //     setState(prev => ({
  //       ...prev,
  //       paramBoxes: newParamBoxes,
  //       activeCategory: 'All Parameters' // Show all parameters
  //     }));

  //     // Extract unique non-empty parameter keys
  //     const keysToSend = Array.from(
  //       new Set(
  //         Object.values(parameterKeys).filter(key => key && key !== '')
  //       )
  //     );

  //     // Send each parameter one by one in a loop with mandatory fields
  //     for (let i = 0; i < keysToSend.length; i++) {
  //       const paramKey = keysToSend[i];
  //       const payload = {
  //         topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
  //         timestamp: new Date().toISOString(),
  //         type: "config",
  //         cmd: "read",
  //         msgid: String(130 + i),
  //         imei: state.imei,
  //         [paramKey]: 0
  //       };

  //       await axios.post(`${baseURL}/read-config-param`, payload);

  //       // Optional small pause between sends to prevent broker message congestion
  //       if (i < keysToSend.length - 1) {
  //         await new Promise(resolve => setTimeout(resolve, 100));
  //       }
  //     }

  //     showSnackbar('All read requests sent successfully', 'success');

  //   } catch (error) {
  //     console.error('Error in sequential read:', error);
  //     showSnackbar(`Read failed: ${error.message}`);
  //   } finally {
  //     setState(prev => ({ ...prev, isLoading: false }));
  //   }
  // };



  useEffect(() => {
    const handleBulkConfigData = (data) => {
      setDeviceConfig(prev => ({ ...prev, ...data }));
      setAllParamValues(prev => ({
        ...prev,
        ...Object.fromEntries(
          Object.entries(data).map(([k, v]) => [k.toUpperCase(), v])
        )
      }));

      setState(prev => {
        const updatedBoxes = prev.paramBoxes.map(box => {
          if (!box.apiKey) return box;

          const dataKey = Object.keys(data).find(
            key => key.toLowerCase() === box.apiKey.toLowerCase()
          );

          if (dataKey) {
            return {
              ...box,
              value: data[dataKey],
              hasBeenRead: true,
              isLoading: false
            };
          }
          return box;
        });

        return { ...prev, paramBoxes: updatedBoxes };
      });
    };

    webSocketService.subscribe('device-config', handleBulkConfigData);

    return () => {
      webSocketService.unsubscribe('device-config', handleBulkConfigData);
    };
  }, []);


  const styles = {
    textField: {
      width: 200,
      input: { color: '#fff' },
      '& .MuiOutlinedInput-root': {
        '& fieldset': { borderColor: 'rgba(0, 150, 255, 0.5)' },
        '&:hover fieldset': { borderColor: '#00c8d6' }
      },
      '& .MuiInputLabel-root': { color: '#0096ff' }
    },
    button: {
      minWidth: 100,
      backgroundColor: 'transparent',
      color: 'white',
      '&:hover': { backgroundColor: 'rgba(0, 234, 255, 0.1)' }
    },
    paramBox: {
      display: "flex",
      alignItems: "center",
      justifyContent: "space-between",
      gap: 2,
      p: 2,
      mb: 2,
      borderRadius: 2,
      background: "#f9fbff",
      border: "1px solid #e0e7ff",
      transition: "0.2s",
      "&:hover": {
        background: "#eef2ff",
      },
    },
    categoryButton: {
      backgroundColor: 'rgba(0, 150, 255, 0.1)',
      color: '#0026ff',
      border: '1px solid rgba(0, 150, 255, 0.3)',
      // fontWeight:"500",
      '&:hover': {
        backgroundColor: 'rgba(0, 150, 255, 0.2)',
        borderColor: '#00eeff'
      },
      width: '100%',
      height: '80px',
      display: 'flex',
      flexDirection: 'column',
      justifyContent: 'center',
      alignItems: 'center',
      whiteSpace: 'normal',
      textAlign: 'center',
      padding: '8px',
      wordBreak: 'break-word',
      lineHeight: '1.2',
    },
    activeCategory: {
      backgroundColor: 'rgba(0, 150, 255, 0.3)',
      borderColor: '#00c8d6 !important'
    }
  };

  // useEffect(() => {
  //   if (state && state?.activeCategory === 'Application Parameters') {
  //     if (state?.paramBoxes[0]?.value === 0) {
  //       setDeviceType("IM")
  //     } else if (state?.paramBoxes[0]?.value === 1) {
  //       setDeviceType("PMSM")
  //     } else if (state?.paramBoxes[0]?.value === 2) {
  //       setDeviceType("SynRM")
  //     } else {
  //       // setDeviceType("")
  //     }
  //   }
  // }, [state, imei])

  console.log(motorData, state)

  useEffect(() => {
    if ((motorData && state.searchValue) || (motorData && state.imei)) {
      if (motorData?.cmstatus === 1) {
        setMotorStatus('Motor is On')
        setIsMotorOn(true)
      } else if (motorData?.cmstatus === 0) {
        setMotorStatus('Motor is Off')
        setIsMotorOn(false)
      } else {
        setMotorStatus('No Data Found')
        setIsMotorOn(true)
      }
    }

  }, [motorData])



  useEffect(() => {
    if (deviceConfig?.CDO1RELAY !== undefined || deviceConfig?.cdo1relay !== undefined) {
      const relayVal = deviceConfig?.CDO1RELAY ?? deviceConfig?.cdo1relay;

      setRelayStatus(relayVal === 1 ? "Relay ON" : "Relay OFF");
      setIsRelayOn(relayVal === 1);
    }

  }, [deviceConfig]);


  const getMessageForParam = (param, value) => {
    switch (param) {
      case "Control Mode":
        if (value === 1) return "Scalar";
        if (value === 2) return "Vector";
        return null;

      case "Application Mode":
        if (value === 1) return "GRID";
        if (value === 0) return "SOLAR";
        return null;

      case "Motor Type":
        if (value === 0) return "Induction Motor";
        if (value === 1) return "PMSM Motor";
        if (value === 2) return "SYnRM Motor";
        return null;

      case "Select Speed mode from Display/485/RMS":
        if (value === 1) return "Auto";
        if (value === 3) return "Manual";
        return null;

      case "Location":
        if (value === 1) return "AUTO";
        if (value === 2) return "Manual";
        return null;

      default:
        return null;
    }
  };

  return (
    <Box sx={{
      minHeight: "100vh",
      background: "linear-gradient(135deg, #eef2f3 0%, #dfe9f3 100%)",
      p: { xs: 2, md: 4 },
    }}>
      {/* Snackbar for showing messages */}
      <Snackbar
        open={state.snackbarOpen}
        autoHideDuration={6000}
        onClose={() => setState(prev => ({ ...prev, snackbarOpen: false }))}
        anchorOrigin={{ vertical: 'bottom', horizontal: 'left' }}
        sx={{
          zIndex: 1400,
          bottom: '24px',
          left: '24px'
        }}
      >
        <Alert
          onClose={() => setState(prev => ({ ...prev, snackbarOpen: false }))}
          severity={state.snackbarSeverity}
          sx={{
            width: '100%',
            boxShadow: 3
          }}
        >
          {state.snackbarMessage}
        </Alert>
      </Snackbar>


      <Box
        sx={{
          position: "sticky",
          top: 1,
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
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background:
                "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff",
            }}
          >
            <Settings />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Device Configuration
            </Typography>
          </Box>
        </Box>

        <Button
          variant="contained"
          onClick={handleReadAllParameters}
          disabled={state.paramBoxes.length === 0 || state.isLoading}
          sx={{
            backgroundColor: '#db4fee',
            color: '#fff',
            minWidth: 220,
            right: 145,
            height: 50,
            textTransform: 'none',
            fontWeight: 700,
            fontSize:16,
            '&:hover': { backgroundColor: '#9e00b3' },
            '&:disabled': {
              backgroundColor: 'rgba(76, 175, 80, 0.4)',
              color: 'rgba(255, 255, 255, 0.6)',
            },
          }}
        >
          {state.isLoading ? 'Reading...' : 'Read All Parameters'}
        </Button>

        {role === "itAdmin" && (
          <Button
            onClick={handleRestart}
            variant="contained"
            sx={{
              position: "absolute",
              right: 20,
              color: "#ffffff",
              textTransform: "none",
              fontWeight: 700,
              px: 5,
              minWidth: 140,
              height: 50,
              fontSize:16,
              transform: "scale(1)",
              transition: "transform 0.3s cubic-bezier(0.4, 0, 0.2, 1)",
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              overflow: "hidden",
              zIndex: 0,

              "&::before": {
                content: '""',
                position: "absolute",
                inset: 0,
                background: "#ff0000",
                opacity: 0,
                transition: "opacity 0.4s ease",
                zIndex: -1,
              },
              "&:hover::before": {
                opacity: 1,
              },
              "&:hover": {
                transform: "scale(1.03)",
                color: "#fff",
              },
            }}
          >
            Restart
          </Button>
        )}
      </Box>
      <Box sx={{ margin: '0 auto' }}>
        <Paper elevation={3} sx={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'space-between',
          gap: 2,
          p: 2,
          mb: 2,
          background: "#ffffff",
          borderRadius: 3,
          boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
          border: "none",
          borderRadius: 1
        }}>
          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            <Chip
              label={`IMEI: ${state.imei || 'Not specified'}`}
              sx={{
                background: "linear-gradient(135deg,#667eea,#764ba2)",
                color: "#fff",
                fontWeight: 500,
                letterSpacing: 0.2,
                height: 36,
                border: '1px solid',
                borderColor: 'rgba(0, 150, 255, 0.3)',
                transition: 'all 0.3s ease',
                '&:hover': {
                  backgroundColor: 'rgba(0, 150, 255, 0.25)'
                }
              }}
            />

            {state.activeCategory && (
              <Chip
                label={`Category: ${state.activeCategory}`}
                sx={{
                  backgroundColor: 'rgba(0, 150, 255, 0.1)',
                  color: '#5900ff'
                }}
              />
            )}
          </Box>
          {/* motor control */}
          {/* <Box sx={{ display: 'flex', gap: 2 }}>
           
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              background: 'linear-gradient(142deg, #ffffff, #c08bf5)',
              px: 3,
              py: 1,
              borderRadius: 1,
              position: 'relative'
            }}>
              {
                ((motorData && state.searchValue) || (motorData && state.imei)) &&
                <Chip
                  label={motorStatus}
                  sx={{
                    backgroundColor: isMotorOn ? 'rgba(76, 175, 80, 0.15)' : 'rgba(244, 67, 54, 0.15)',
                    color: isMotorOn ? '#4caf50' : '#ff1100',
                    fontWeight: 600,
                    border: isMotorOn ? '1px solid #4caf50' : '1px solid #ff1100',
                    transition: 'all 0.3s ease',
                    '& .MuiChip-icon': {
                      color: isMotorOn ? '#4caf50' : '#ff1100'
                    }
                  }}
                  icon={
                    <Box sx={{
                      width: 10,
                      height: 10,
                      borderRadius: '50%',
                      backgroundColor: isMotorOn ? '#4caf50' : '#f44336',
                      ml: 0.5,
                      mr: -0.5
                    }} />
                  }
                />
              }
              <Button
                variant="contained"
                onClick={getMotorCurrentStatus}
                sx={{
                  backgroundColor: 'success.main',
                  color: '#ffffff',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 3,
                  minWidth: 120,
                  transform: 'scale(1)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                }}
              >
                Get Status
              </Button>
            </Box>

      
            <Box sx={{
              display: 'flex',
              alignItems: 'center',
              gap: 2,
              background: 'linear-gradient(142deg, #ffffff, #c08bf5)',
              px: 3,
              py: 1,
              borderRadius: 1,
              position: 'relative'
            }}>
              <Box sx={{
                position: 'absolute',
                left: 8,
                width: 8,
                height: 8,
                borderRadius: '50%',
                backgroundColor: isMotorOn ? 'error.main' : 'success.main',
                boxShadow: `0 0 8px ${isMotorOn ? 'rgba(244, 67, 54, 0.7)' : 'rgba(76, 175, 80, 0.7)'}`,
                animation: isMotorOn ? 'pulse 1.5s infinite' : 'none'
              }} />

              <Typography variant="subtitle1" sx={{
                color: 'rgb(0, 0, 0)',
                fontWeight: 500,
                pl: 2
              }}>
                Motor
              </Typography>

              <Button
                variant="contained"
                onClick={handleMotorOnOff}
                sx={{
                  backgroundColor: isMotorOn ? 'error.main' : 'success.main',
                  color: '#ffffff',
                  textTransform: 'none',
                  fontWeight: 600,
                  px: 3,
                  minWidth: 120,
                  transform: 'scale(1)',
                  transition: 'all 0.3s cubic-bezier(0.4, 0, 0.2, 1)',
                  '&:hover': {
                    backgroundColor: isMotorOn ? 'error.dark' : 'success.dark',
                    boxShadow: '0 2px 12px rgba(0, 0, 0, 0.4)',
                    transform: 'scale(1.03)'
                  },
                  '&:active': {
                    transform: 'scale(0.98)'
                  },
                  '&:disabled': {
                    backgroundColor: 'rgba(255, 255, 255, 0.12)',
                    color: 'rgba(255, 255, 255, 0.5)'
                  }
                }}
              >
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 1
                }}>
                  {isMotorOn ? (
                    <>
                      <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: '#fff',
                        animation: 'blink 1s infinite',
                        '@keyframes blink': {
                          '0%, 100%': { opacity: 1 },
                          '50%': { opacity: 0.3 }
                        }
                      }} />
                      Turn Off
                    </>
                  ) : (
                    <>
                      <Box sx={{
                        width: 8,
                        height: 8,
                        borderRadius: '50%',
                        backgroundColor: '#fff',
                        opacity: 0.6
                      }} />
                      Turn On
                    </>
                  )}
                </Box>
              </Button>
            </Box>

       
          </Box> */}

          <Box sx={{ display: 'flex', gap: 2, alignItems: 'center' }}>
            {/* <Button
              variant="contained"
              component="label"
              sx={{
                background: "linear-gradient(135deg,#667eea,#764ba2)",
                color: "#fff",
                "&:hover": {
                  background: "linear-gradient(135deg,#5a6fd1,#6a3ea1)",
                }
              }}
            >
              Upload Excel
              <input
                type="file"
                hidden
                accept=".xlsx, .xls"
                onChange={handleFileUpload}
              />
            </Button>

            {excelFile && (
              <Chip
                label={excelFile.name}
                onDelete={() => setExcelFile(null)}
                sx={{
                  backgroundColor: 'rgba(25, 118, 210, 0.1)',
                  color: '#1976d2'
                }}
              />
            )}

            <Button
              variant="outlined"
              onClick={downloadExcelTemplate}
              sx={{
                backgroundColor: 'transparent',
                color: '#1976d2',
                borderColor: '#1976d2',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': {
                  backgroundColor: 'rgba(25, 118, 210, 0.1)',
                  borderColor: '#1565c0'
                }
              }}
            >
              Download Excel Template
            </Button>

            <Button
              variant="contained"
              onClick={handleBulkWriteFromExcel}
              disabled={!excelFile || state.isLoading}
              sx={{
                backgroundColor: '#d32f2f',
                color: '#fff',
                textTransform: 'none',
                fontWeight: 600,
                '&:hover': { backgroundColor: '#b71c1c' },
                '&:disabled': {
                  backgroundColor: 'rgba(211, 47, 47, 0.4)',
                  color: 'rgba(255, 255, 255, 0.6)',
                },
              }}
            >
              {state.isLoading ? 'Writing...' : 'Write All from Excel'}
            </Button>
 */}






            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}

            {state.imei === "864524072281003" && (
              <>
                {/* Get Relay Status */}
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  background: 'linear-gradient(142deg, #ffffff, #c08bf5)',
                  px: 3,
                  py: 1,
                  borderRadius: 1,
                  position: 'relative'
                }}>
                  <Chip
                    label={relayStatus || "Relay Status Unknown"}
                    sx={{
                      backgroundColor: isRelayOn ? 'rgba(76, 175, 80, 0.15)' : 'rgba(244, 67, 54, 0.15)',
                      color: isRelayOn ? '#4caf50' : '#f44336',
                      fontWeight: 600,
                      border: isRelayOn ? '1px solid #4caf50' : '1px solid #f44336',
                      transition: 'all 0.3s ease'
                    }}
                    icon={
                      <Box sx={{
                        width: 10,
                        height: 10,
                        borderRadius: '50%',
                        backgroundColor: isRelayOn ? '#4caf50' : '#f44336',
                        ml: 0.5,
                        mr: -0.5
                      }} />
                    }
                  />

                  <Button
                    variant="contained"
                    onClick={getRelayCurrentStatus}
                    sx={{
                      backgroundColor: 'success.main',
                      color: '#fff',
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3,
                      minWidth: 120
                    }}
                  >
                    Get Relay Status
                  </Button>
                </Box>

                {/* Relay Control */}
                <Box sx={{
                  display: 'flex',
                  alignItems: 'center',
                  gap: 2,
                  background: 'linear-gradient(142deg, #ffffff, #c08bf5)',
                  px: 3,
                  py: 1,
                  borderRadius: 1,
                  position: 'relative'
                }}>
                  <Box sx={{
                    position: 'absolute',
                    left: 8,
                    width: 8,
                    height: 8,
                    borderRadius: '50%',
                    backgroundColor: isRelayOn ? 'error.main' : 'success.main',
                    boxShadow: `0 0 8px ${isRelayOn ? 'rgba(244, 67, 54, 0.7)' : 'rgba(76, 175, 80, 0.7)'}`,
                    animation: isRelayOn ? 'pulse 1.5s infinite' : 'none'
                  }} />
                  <Typography sx={{ color: 'rgb(0, 0, 0)' }}>Relay</Typography>

                  <Button
                    variant="contained"
                    onClick={handleRelayOnOff}
                    sx={{
                      backgroundColor: isRelayOn ? 'error.main' : 'success.main',
                      color: '#fff',
                      textTransform: 'none',
                      fontWeight: 600,
                      px: 3,
                      minWidth: 120
                    }}
                  >
                    {isRelayOn ? "Turn OFF" : "Turn ON"}
                  </Button>
                </Box>
              </>
            )}


            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}
            {/* ==============  realy ========= */}


          </Box>

          <Box sx={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: "space-between",
            gap: 2,
          }}>
            <Typography sx={{ color: 'var(--accent-blue)', fontWeight: 600 }}>
              Data Interval
            </Typography>

            <TextField
              size="small"
              placeholder={ctLoading ? "Loading..." : "Value"}
              value={state.stinterval || ""}
              onChange={(e) => setState(prev => ({ ...prev, stinterval: e.target.value }))}
              sx={{
                maxWidth: 120,
                input: { color: '#000' },
                '& .MuiOutlinedInput-root': {
                  '& fieldset': { borderColor: 'rgba(0, 150, 255, 0.5)' },
                  '&:hover fieldset': { borderColor: '#00c8d6' }
                }
              }}
            />
            <Button
              sx={{ borderColor: '#00eaff', color: '#0064ff' }}
              variant="outlined"
              onClick={async () => {
                try {
                  setCtLoading(true);
                  setState(prev => ({ ...prev, stinterval: 'Waiting for response...' }));

                  const payload = {
                    topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
                    timestamp: new Date().toISOString(),
                    type: "config",
                    cmd: "read",
                    msgid: "130",
                    imei: state.imei,
                    STINTERVAL: 0
                  };

                  await axios.post(`${baseURL}/set-realtime-frequency`, payload);
                } catch (err) {
                  setCtLoading(false);
                  showSnackbar("Read failed: " + err.message);
                }
              }}>
              Read
            </Button>

            <Button
              variant="outlined"
              onClick={async () => {
                // Write CT Interval
                try {
                  const payload = {
                    topic: `rtsg-1/ongridrooftop/${state.imei}/config/sub`,
                    timestamp: new Date().toISOString(),
                    type: "config",
                    cmd: "write",
                    msgid: "131",
                    imei: state.imei,
                    STINTERVAL: parseFloat(state.stinterval) || 0
                  };
                  await axios.post(`${baseURL}/set-realtime-frequency`, payload);
                  showSnackbar("Data Interval updated", "success");
                } catch (err) {
                  showSnackbar("Write failed: " + err.message);
                }
              }}
              sx={{ borderColor: '#00ff7f', color: '#0064ff' }}
            >
              Write
            </Button>
          </Box>

        </Paper>

        <Grid container spacing={3}>
          {/* Parameter Categories Panel */}
          <Grid item xs={12} md={4} lg={3}>
            <Paper elevation={3} sx={{
              p: 2,
              height: '95%',
              background: "#ffffff",
              borderRadius: 3,
              boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
              border: "none",
              // borderRadius: 1
            }}>
              <Typography variant="h6" sx={{
                color: '#0096ff',
                mb: 2,
                fontWeight: 600,
                textAlign: 'center'
              }}>
                Parameter Categories
              </Typography>

              <Divider sx={{ borderColor: '#2c2c2c', mb: 2 }} />

              <Grid container spacing={2}>
                {Object.entries(constants.parameterTypes).map(([type, params]) => (
                  <Grid item xs={6} sm={6} md={12} lg={6} xl={6} key={type}>
                    <Button
                      variant="outlined"
                      onClick={() => loadParameters(params, type)}
                      sx={{
                        ...styles.categoryButton,
                        ...(state.activeCategory === type && styles.activeCategory)
                      }}
                    >
                      {type}
                    </Button>
                  </Grid>
                ))}
              </Grid>
            </Paper>
          </Grid>

          {/* Parameters Panel */}
          <Grid item xs={12} md={8} lg={9}>
            <Paper elevation={3} sx={{
              p: 2,
              height: '95%',
              minHeight: '500px',
              background: "#ffffff",
              borderRadius: 3,
              boxShadow: "0 8px 25px rgba(0,0,0,0.08)",
              border: "none",
              borderRadius: 1,
              // border: '1px solid #2c2c2c',
            }}>
              <Box sx={{
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                mb: 2
              }}>
                <Typography variant="h6" sx={{
                  color: '#0096ff',
                  fontWeight: 600
                }}>
                  {state.activeCategory || 'No Category Selected'}
                </Typography>
                {state.paramBoxes.length > 0 && (
                  <Chip
                    label={`${state.paramBoxes.length} parameters`}
                    sx={{
                      backgroundColor: 'rgba(0, 150, 255, 0.1)',
                      color: '#9e00b3'
                    }}
                  />
                )}
              </Box>
              <Divider sx={{ borderColor: '#2c2c2c', mb: 3 }} />

              {state.paramBoxes.length > 0 ? (
                <Box
                  sx={{
                    maxHeight: "50vh",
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
                  {state.paramBoxes.map(box => {
                    // 1. Location ka current value check karein (1 = AUTO, 2 = Manual)
                    const locationModeBox = state.paramBoxes.find(
                      b => b.param === 'Mode of Location'
                    );

                    const locationMode = Number(locationModeBox?.value);

                    const isLatOrLong =
                      box.param === 'Latitude' ||
                      box.param === 'Longitude';

                    const canEditLatLong =
                      locationModeRead === true &&
                      locationModeValue === 2;

                    const isFieldDisabled =
                      isLatOrLong && !canEditLatLong;


                    return (
                      <Box key={box.id} sx={styles.paramBox}>
                        <Typography
                          sx={{
                            color: '#0026ff',
                            fontWeight: 500,
                            flex: 1,
                            minWidth: '200px'
                          }}
                        >
                          {box.param}
                        </Typography>

                        {SELECT_PARAMS[box.param] ? (
                          <TextField
                            select
                            size="small"
                            value={box.value}
                            disabled={!box.hasBeenRead}
                            onChange={(e) =>
                              handleParamValueChange(box.id, Number(e.target.value))
                            }
                            sx={{
                              flex: 0.5,
                              maxWidth: '150px',
                            }}
                          >
                            {SELECT_PARAMS[box.param].map(opt => (
                              <MenuItem
                                key={opt.value}
                                value={opt.value}
                                sx={{ color: '#000' }}
                              >
                                {opt.label}
                              </MenuItem>
                            ))}
                          </TextField>
                        ) : (
                          <TextField
                            size="small"
                            value={box.value}
                            placeholder="Value"
                            disabled={isFieldDisabled}
                            onChange={(e) => handleParamValueChange(box.id, e.target.value)}
                            sx={{
                              flex: 0.5,
                              maxWidth: '150px',
                              input: { color: isFieldDisabled ? '#888' : '#000' },
                            }}
                          />
                        )}

                        <Box sx={{ display: 'flex', gap: 1 }}>
                          <Button
                            variant="outlined"
                            onClick={() => handleRead(box.id)}
                            sx={{
                              ...styles.button,
                              borderColor: '#00eaff',
                              minWidth: '80px',
                              color: '#0064ff'
                            }}
                          >
                            {'Read'}
                          </Button>

                          {box.type !== "Cumulative Parameters" && (
                            <Button
                              variant="outlined"
                              onClick={() => handleWrite(box.id)}
                              sx={{
                                ...styles.button,
                                borderColor: '#00ff7f',
                                opacity: (box.hasBeenRead && !isFieldDisabled) ? 1 : 0.7,
                                minWidth: '80px',
                                color: '#0064ff',
                                '&:disabled': {
                                  color: '#666',
                                  borderColor: '#666'
                                }
                              }}
                              disabled={!box.hasBeenRead || box.isLoading || isFieldDisabled}
                            >
                              {'Write'}
                            </Button>
                          )}
                        </Box>
                      </Box>
                    );
                  })}
                </Box>
              ) : (
                <Box sx={{
                  display: 'flex',
                  flexDirection: 'column',
                  alignItems: 'center',
                  justifyContent: 'center',
                  height: '400px',
                  textAlign: 'center'
                }}>
                  <Settings sx={{
                    color: 'rgba(0, 150, 255, 0.3)',
                    fontSize: '4rem',
                    mb: 2
                  }} />
                  <Typography variant="h6" sx={{
                    color: 'rgba(0, 150, 255, 0.7)',
                    mb: 1
                  }}>
                    No Parameters Selected
                  </Typography>
                  <Typography variant="body2" sx={{
                    color: 'rgba(255, 255, 255, 0.5)',
                    maxWidth: '300px'
                  }}>
                    Select a parameter category from the left panel to view and edit parameters
                  </Typography>
                </Box>
              )
              }
            </Paper>
          </Grid>
        </Grid>
      </Box>
    </Box>
  );
};

export default DeviceParameters;