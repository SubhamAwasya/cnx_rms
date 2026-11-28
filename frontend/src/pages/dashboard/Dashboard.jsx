import React, { useState, useEffect, useRef } from "react";
import { Box, Typography, Card, CardContent, IconButton, TextField, InputAdornment, Table, TableBody, TableCell, TableRow, Modal } from '@mui/material';
import axios from 'axios';
import VisibilityIcon from '@mui/icons-material/Visibility';
import webSocketService from '../../_services/websocket.service';
import QueryStatsIcon from "@mui/icons-material/QueryStats";
import { useNavigate } from "react-router-dom";
import { format } from 'date-fns';
import CheckCircleIcon from '@mui/icons-material/CheckCircle';
import PowerOffIcon from '@mui/icons-material/PowerOff';
import SummarizeIcon from '@mui/icons-material/Summarize';
import CancelIcon from '@mui/icons-material/Cancel';
import DashboardIcon from '@mui/icons-material/Dashboard';
import AccessTimeIcon from '@mui/icons-material/AccessTime';
import RefreshIcon from '@mui/icons-material/Refresh';
import SignalWifiStatusbar4BarIcon from '@mui/icons-material/SignalWifiStatusbar4Bar';
import SignalWifiStatusbarConnectedNoInternet4Icon from '@mui/icons-material/SignalWifiStatusbarConnectedNoInternet4';
import SyncProblemIcon from '@mui/icons-material/SyncProblem';
import { LocationOn } from '@mui/icons-material';
import Button from "@mui/material/Button";
import MarkerClusterGroup from "react-leaflet-cluster";

import {
  Search as SearchIcon,
  PowerSettingsNew as PowerIcon,
  Error as ErrorIcon,
  SignalCellularAlt as SignalIcon,
  Person as PersonIcon,
  Phone as PhoneIcon
} from '@mui/icons-material';

import { MapContainer, TileLayer, Marker, Popup, useMap } from 'react-leaflet';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import "./dashboard.css"
// Dark Theme CSS
const darkThemeStyles = `
:root {
  --bg-primary: #121212;
  --bg-secondary: #1e1e1e;
  --bg-card: black;
  --text-primary: #ffffff;
  --text-secondary: #e0e0e0;
  --accent-grey: #ffd000;
  --accent-blue: #1e88e5;
  --accent-white: #ffffff;
  --accent-green: #00ff08;
  --accent-orange: #ffb300;
  --accent-red: #ff1100;
  // --border-grey: #949494;
}

.dashboard-container {
  background-color: var(--bg-primary);
  color: var(--text-primary);
  min-height: 100vh;
  padding: 1rem;
}

.dashboard-inner {
  max-width: 1440px;
  margin: 0 auto;
}

/* Header and search styles */
.dashboard-header {
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: 1.5rem;
}

.search-container {
  margin-bottom: 1.5rem;
}

/* Cards grid */
.cards-grid {
  display: flex;
  flex-wrap: nowrap;
  gap: 7rem;
  overflow-x: auto;
  padding: 1rem 0;
  margin-bottom: 2rem;
}

/* Optional: smooth scroll */
.cards-grid::-webkit-scrollbar {
  height: 8px;
}
.cards-grid::-webkit-scrollbar-thumb {
  background-color: rgba(255, 255, 255, 0.2);
  border-radius: 4px;
}
.status-card {
  background: var(--bg-card);
  border-radius: 8px;
  border: 1px solid var(--border-dark);
}

.card-header {
  display: flex;
  justify-content: space-between;
}

.css-bhp9pd-MuiPaper-root-MuiCard-root {
    color: rgba(0, 0, 0, 0.87);
    -webkit-transition: box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms;
    transition: box-shadow 300ms cubic-bezier(0.4, 0, 0.2, 1) 0ms;
    border-radius: 4px;
    box-shadow: 0px 2px 1px -1px rgba(0, 0, 0, 0.2), 0px 1px 1px 0px rgba(0, 0, 0, 0.14), 0px 1px 3px 0px rgba(0, 0, 0, 0.12);
    overflow: hidden;
}

.card-value {
  font-size: 2rem;
  font-weight: 700;
  margin: 0.5rem 0;
}

/* Status colors */
.status-online { color: var(--accent-green); }
.status-connected { color: var(--accent-blue); }
.status-disconnected { color: var(--accent-orange); }
.status-faulty { color: var(--accent-red); }

.MuiCard-root {
  color: #00fff2 !important;
}


/* Improve text visibility */
.MuiCard-root h3,
.MuiCard-root h6,
.MuiCard-root {
  color: #ffffff !important;
}

/* Map styles */
.map-container {
  height: 500px;
  border-radius: 8px;
  overflow: hidden;
  margin-bottom: 2rem;
}

/* Table styles */
.device-table {
  width: 100%;
}

.device-table .MuiTableCell-root {
  border-bottom: 1px solid var(--border-dark);
}

/* Responsive */
@media (max-width: 768px) {
  .cards-grid {
    flex-wrap: wrap;
    background-color: #121212;
    justify-content: center;
    overflow-x: hidden;
  }
}

/* Phones */
@media (max-width: 576px) {
  .cards-grid {
    flex-direction: column;
    background-color: #121212;
    align-items: center;
  }
}
  .leaflet-popup-content-wrapper {
  background: #ffffff !important;
  color: #000 !important;
  border-radius: 8px;
}

.leaflet-popup-content {
  color: #000 !important;
  margin: 8px 12px;
}

.leaflet-popup-tip {
  background: #ffffff !important;
}
`;

// Add styles to head
const styleElement = document.createElement('style');
styleElement.innerHTML = darkThemeStyles;
document.head.appendChild(styleElement);

// Fix leaflet icons
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
});

const createCustomIcon = (color) => new L.Icon({
  iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${color}.png`,
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});


const MapViewUpdater = ({ center }) => {
  const map = useMap();
  useEffect(() => {
    map.setView(center);
  }, [center, map]);
  return null;
};

const markerIcons = {
  green: createCustomIcon("green"),
  blue: createCustomIcon("blue"),
  orange: createCustomIcon("orange"),
  red: createCustomIcon("red"),
  grey: createCustomIcon("grey"),
};

const Dashboard = () => {
  const token = localStorage.getItem('authToken');

  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true'
    ? 'http://128.185.150.51:8003/api'
    : 'http://localhost:8003/api';
  const [searchTerm, setSearchTerm] = useState('');
  const [pumpData, setPumpData] = useState({})
  const [selectedDevice, setSelectedDevice] = useState(null);
  const [mapCenter, setMapCenter] = useState([20.5937, 78.9629]);
  const [openModal, setOpenModal] = useState(false);
  const [lastRefresh, setLastRefresh] = useState(new Date());
  const [mapReady, setMapReady] = useState(false);
  const [showMap, setShowMap] = useState(false);
  const [devices, setDevices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [ws, setWs] = useState(null);
  const [locationName, setLocationName] = useState('');
  const [mapType, setMapType] = useState('map'); // 'map' | 'satellite'
  const locationCache = useRef({});
  const [summary, setSummary] = useState({
    online: 0,
    offline: 0,
    faulty: 0,
    total: 0,
  });

  const navigate = useNavigate();

  useEffect(() => {
    setMapReady(true);
  }, []);

  const formatDate = (dateString) => {
    return format(new Date(dateString), 'dd/MM/yyyy HH:mm:ss');
  };

  function getDeviceStatusColor(device) {
    if (!device || !device.lastData) return "grey";
    const now = new Date();
    const lastTimestamp = new Date(device.lastData.TIMESTAMP || device.lastHeartbeat || device.lastData.time);
    if (isNaN(lastTimestamp)) return "grey";

    const hoursDiff = (now - lastTimestamp) / (1000 * 60 * 60);
    const TIME_THRESHOLD_HOURS = 5;
    const moreThanThreshold = hoursDiff > TIME_THRESHOLD_HOURS;
    const withinThreshold = hoursDiff <= TIME_THRESHOLD_HOURS;
    const within1Hour = hoursDiff <= 1;

    // Faulty takes top priority (if pumpData present)
    if (pumpData?.data?.FAULTCODE !== 0 && device?.imei === pumpData?.imei) {
      return "red";
    }
    if (moreThanThreshold) {
      return "grey";
    }
    if (device.lastData.ONLINE === 1 && within1Hour && device.motorStatus === 'on') {
      return "green";
    }

    if (device.lastData.ONLINE === 1 && within1Hour && device.motorStatus === 'off') {
      return "blue";
    }
    return "orange";
  }

  const fetchDevices = async (search = "") => {
    setLoading(true);

    try {
      const tokenLocal = localStorage.getItem("authToken");

      const endpoint = search
        ? `${baseURL}/devices?search=${encodeURIComponent(search)}`
        : `${baseURL}/dashboard-map`;

      const response = await axios.get(endpoint, {
        headers: {
          Authorization: `Bearer ${tokenLocal}`,
        },
      });

      const apiDevices = Array.isArray(response.data?.data)
        ? response.data.data
        : [];

      const normalized = apiDevices.map((d) => {
        const coords = Array.isArray(d?.location?.coordinates)
          ? d.location.coordinates
          : [0, 0];

        return {
          ...d,
          location: {
            type: "Point",
            coordinates: [Number(coords[0]), Number(coords[1])],
          },
          lastData: d.lastData || {},
          lastHeartbeat:
            d.lastHeartbeat || d.updatedAt || d.createdAt || null,
        };
      });

      setDevices(normalized);

      const first = normalized.find((dev) => {
        const c = dev.location?.coordinates;
        return (
          Array.isArray(c) &&
          Number(c[0]) !== 0 &&
          Number(c[1]) !== 0
        );
      });

      if (first) {
        setMapCenter([
          Number(first.location.coordinates[1]),
          Number(first.location.coordinates[0]),
        ]);
      }
    } catch (err) {
      console.error(err);
      setDevices([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    return () => { };
  }, []);

  const fetchDashboardSummary = async () => {
    try {
      const token = localStorage.getItem("authToken");

      const response = await axios.get(
        `${baseURL}/dashboard-summary`,
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      if (response.data.success) {
        setSummary(response.data.data);
      }
    } catch (err) {
      console.error("Summary Error", err);
    }
  };


  useEffect(() => {
    fetchDashboardSummary();
  }, []);


  const handleSearch = (e) => {
    setSearchTerm(e.target.value);
    if (e.target.value) {
      const searchValue = e.target.value.toLowerCase();
      const foundDevice = devices.find(device => {
        const id = device.id ? device.id.toLowerCase() : '';
        const serialNo = device.serialNo ? device.serialNo : '';
        const imei = device.imei ? device.imei.toLowerCase() : '';

        return id.includes(searchValue) ||
          serialNo.includes(e.target.value) ||
          imei.includes(searchValue);
      });

      if (foundDevice && foundDevice.lat && foundDevice.lng) {
        setMapCenter([foundDevice.lat, foundDevice.lng]);
      }
    }
  };


  const handleRefresh = () => {
    setLastRefresh(new Date());
    if (selectedDevice) {
      fetchDeviceHistory(selectedDevice.imei);
    }
  };


  // const createMarkerIcon = (color) => {
  //   // allowed colors in the repo of marker images:
  //   // red, blue, green, orange, yellow, violet, grey, black, white
  //   const safeColor = color && typeof color === 'string' ? color : 'grey';
  //   const mappedColor = safeColor === 'white' ? 'grey' : safeColor; // avoid white transparent markers

  //   return new L.Icon({
  //     iconUrl: `https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-2x-${mappedColor}.png`,
  //     shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  //     iconSize: [25, 41],
  //     iconAnchor: [12, 41],
  //     popupAnchor: [1, -34],
  //     shadowSize: [41, 41]
  //   });
  // };

  const handleMarkerClick = async (device) => {
    const lat = device?.location?.coordinates?.[1];
    const lng = device?.location?.coordinates?.[0];

    if (!lat || !lng) return;

    const key = `${lat}_${lng}`;
    if (locationCache.current[key]) {
      setLocationName(locationCache.current[key]);
    } else {
      try {
        const res = await axios.get(
          `https://nominatim.openstreetmap.org/reverse`,
          {
            params: {
              format: "jsonv2",
              lat,
              lon: lng
            }
          }
        );

        const name = res.data?.display_name || "Unknown Location";
        locationCache.current[key] = name;

        setLocationName(name);

      } catch (err) {
        console.error("Location fetch error:", err);
        setLocationName("Unable to fetch location");
      }
    }

    setSelectedDevice(device);
    setOpenModal(true);
  };

  const handleCloseModal = () => {
    setOpenModal(false);
    setLocationName('')
    setSelectedDevice(null)
  };

  const filteredDevices = searchTerm
    ? devices.filter(device => {
      const searchLower = searchTerm.toLowerCase();
      const imei = device.imei ? device.imei.toLowerCase() : '';
      const serialNo = device.serialNo ? device.serialNo.toLowerCase() : '';

      return imei.includes(searchLower) ||
        serialNo.includes(searchLower);
    })
    : devices;

  // const deviceCounts = devices.reduce((acc, device) => {
  //   const status = device.status?.toLowerCase();
  //   const lastActive = new Date(device?.lastData?.TIMESTAMP);
  //   const now = new Date();
  //   const timeDiff = now - lastActive;



  //   const ONE_HOUR_ONLINE = 1 * 60 * 60 * 1000;
  //   const ONE_HOUR_OFFLINE = 1 * 60 * 60 * 1000;

  //   const within1Hour = timeDiff <= ONE_HOUR_ONLINE;
  //   const moreThan24Hours = timeDiff > ONE_HOUR_OFFLINE;

  //   if ((status === 'online' && within1Hour)) {
  //     acc['Online'] = (acc['Online'] || 0) + 1;
  //   } else {
  //     acc['Online'] = (acc['Online'] || 0);
  //   }

  //   if ((moreThan24Hours)) {
  //     acc['Offline'] = (acc['Offline'] || 0) + 1;
  //   } else {
  //     acc['Offline'] = (acc['Offline'] || 0)
  //   }

  //   if (pumpData?.data?.FAULTCODE !== 0 && (device?.imei === pumpData?.imei)) {
  //     acc['faulty'] = (acc['faulty'] || 0) + 1;
  //   } else {
  //     acc['faulty'] = (acc['faulty'] || 0)
  //   }

  //   acc['total'] = (acc['total'] || 0) + 1;

  //   return acc;
  // }, {});

  const getSignalStrength = (RSSI) => {
    if (RSSI === 1 || !RSSI) return { label: 'Weak', color: '#f44336' };
    if (RSSI === 2) return { label: 'Average', color: '#ff9800' };
    if (RSSI === 3) return { label: 'Good', color: '#4782dbff' };
    if (RSSI === 4) return { label: 'Excellent', color: '#00ff08ff' };
    return { label: 'Excellent', color: '#4caf50' };
  };

  useEffect(() => {
    const handleDeviceData = (data) => {
      setPumpData(prev => ({ ...prev, ...data }));
    };

    if (pumpData) {
      console.log("Initializing WebSocket connection");
      webSocketService.connect();
      webSocketService.subscribe('pump-history-data', handleDeviceData);

      // Add periodic connection check
      const connectionChecker = setInterval(() => {
        if (!webSocketService.getConnectionState()) {
          console.log("Reconnecting WebSocket...");
          webSocketService.connect();
        }
      }, 5000);

      return () => {
        console.log("Cleaning up WebSocket subscriptions");
        clearInterval(connectionChecker);
        webSocketService.unsubscribe('pump-history-data', handleDeviceData);
      };
    } else {
      webSocketService.unsubscribe('pump-history-data', handleDeviceData);
    }
  }, [pumpData, webSocketService]);

  const validDevicesWithLocation = filteredDevices.filter(
    device => device.location.coordinates[0] !== 0 && device.location.coordinates[1] !== 0
  );


  return (

    // <div style={{ padding: '20px' }}>
    <Box
      sx={{
        minHeight: "85vh",
        background: "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
        p: { xs: 2, md: 5 }
      }}
    >


      <Box
        sx={{
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          p: 3,
          mb: 2,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap"
        }}
      >
        <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background: "linear-gradient(135deg,#667eea,#764ba2)",
              color: "#fff"
            }}
          >
            <DashboardIcon />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Device Monitoring Dashboard
            </Typography>
            <Typography variant="body2" color="text.secondary">
              {devices.length} devices monitored
            </Typography>
          </Box>
        </Box>

        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <AccessTimeIcon sx={{ color: "#667eea" }} />
          <Typography variant="body2">
            Last updated: {lastRefresh.toLocaleTimeString()}
          </Typography>

          {/* <IconButton onClick={handleRefresh}>
            <RefreshIcon />
          </IconButton> */}
        </Box>
      </Box>


      <Box
        sx={{
          mb: 2,
          p: 2.5,
          borderRadius: 3,
          background: "rgba(255,255,255,0.85)",
          backdropFilter: "blur(10px)",
          boxShadow: "0 8px 24px rgba(0,0,0,0.06)",
        }}
      >
        <TextField
          fullWidth
          placeholder="Search devices by IMEI or Serial No"
          value={searchTerm}
          onChange={handleSearch}
          size="small"
          sx={{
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
          InputProps={{
            startAdornment: (
              <InputAdornment position="start">
                <SearchIcon sx={{ color: "#667eea" }} />
              </InputAdornment>
            ),
          }}
        />
      </Box>



      <div
        style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '16px',
          marginBottom: '32px'
        }}
      >


        {['Online', 'faulty', 'Offline', 'total'].map((status) => {
          const mapStatusValue = (s) => {
            if (s === 'Online') return 'online';
            if (s === 'Offline') return 'offline';
            if (s === 'faulty') return 'fault';
            if (s === 'total') return '';
            return '';
          };
          const statusColor = `var(--${status === 'Online'
            ? 'accent-green'
            : status === 'faulty'
              ? 'accent-red'
              : status === 'Offline'
                ? 'accent-grey'
                : 'accent-black'})`;

          return (
            <Card
              key={status}
              onClick={() => {
                if (status === 'faulty') {
                  navigate(`/monitor?fault=fault`);
                } else if (status === 'total') {
                  navigate('/monitor');
                } else {
                  const sv = mapStatusValue(status);
                  navigate(`/monitor?status=${encodeURIComponent(sv)}`);
                }
              }}

              // sx={{
              //   borderRadius: '10px',
              //   backgroundColor: 'rgba(10, 10, 10, 0.8)',
              //   backdropFilter: 'blur(6px)',
              //   transition: 'all 0.3s ease',
              //   cursor: 'pointer',
              //   '&:hover': {
              //     boxShadow: `0 0 12px ${statusColor}, 0 0 5px ${statusColor}`,
              //     // boxShadow: `1px 1px 2px ${statusColor}, 1px 1px 2px ${statusColor}`,
              //   },
              // }}

              sx={{
                borderRadius: 3,
                background: "linear-gradient(155deg,#617eea,#764ba2)",
                boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                transition: "all .25s ease",
                cursor: "pointer",

                "&:hover": {
                  transform: "translateY(-3px)",
                  // boxShadow: "0 15px 40px rgba(24, 24, 24, 0.18)",
                }
              }}
            >
              <CardContent sx={{
                padding: '24px',
                display: 'flex',
                flexDirection: 'column',
                gap: '12px'
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <Typography
                    variant="h6"
                    sx={{
                      color: statusColor,
                      fontWeight: 700,
                      letterSpacing: '0.5px',
                      textTransform: 'uppercase',
                      fontSize: '0.9rem'
                    }}
                  >
                    {status !== 'Ideal' ? status : "Ideal Devices"}
                  </Typography>
                  {status === 'Online' && <SignalWifiStatusbar4BarIcon fontSize="medium" sx={{ color: statusColor }} />}
                  {status === 'Offline' && <SignalWifiStatusbarConnectedNoInternet4Icon fontSize="medium" sx={{ color: statusColor }} />}
                  {status === 'faulty' && <SyncProblemIcon fontSize="medium" sx={{ color: statusColor }} />}
                  {status === 'total' && <SummarizeIcon fontSize="medium" sx={{ color: statusColor }} />}
                </div>

                <Typography variant="h3" sx={{ color: statusColor, fontWeight: 800, fontSize: '2rem', lineHeight: 1.1 }}>
                  {
                    status === "Online"
                      ? summary.online
                      : status === "Offline"
                        ? summary.offline
                        : status === "faulty"
                          ? summary.faulty
                          : summary.total
                  }
                </Typography>

                <Typography variant="subtitle1" sx={{ color: statusColor, fontWeight: 800, fontSize: '0.95rem', opacity: 0.9, marginTop: '4px' }}>
                  {status === 'total' ? 'All monitored devices' : `${status.charAt(0).toUpperCase() + status.slice(1)} devices`}
                </Typography>
              </CardContent>
            </Card>
          );
        })}


      </div>

      <Box
        sx={{
          backdropFilter: "blur(10px)",
          background: "rgba(255,255,255,0.85)",
          borderRadius: 3,
          p: 1.5,
          mb: 2,
          boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
          display: "flex",
          justifyContent: "space-between",
          alignItems: "center",
          flexWrap: "wrap",
          width: "23rem"
        }}
      > <Box sx={{ display: "flex", alignItems: "center", gap: 2 }}>
          <Box
            sx={{
              p: 1.5,
              borderRadius: 3,
              background:
                "linear-gradient(135deg, #667eea, #764ba2)",
              color: "#fff",
            }}
          >
            <LocationOn />
          </Box>

          <Box>
            <Typography variant="h5" fontWeight={700}>
              Device Locations
            </Typography>
          </Box>
          <Button
            variant="contained"
            onClick={() => {
              setShowMap(true);
              fetchDevices();
            }}
          >
            Load Map
          </Button>
        </Box>

      </Box>


      {showMap && (

        <Card
          className="map-container"
          sx={{
            position: 'relative',
            overflow: 'hidden',
            borderRadius: '12px',
            backgroundColor: 'rgba(0, 0, 0, 0.8)',
            backdropFilter: 'blur(6px)',
            border: '10px solid #fff',
            boxShadow: '0 0 10px rgba(0, 255, 255, 0.2)',
            '&:hover': {
              boxShadow: '0 0 8px #858585, 0 0 1px #666666, 0 0 10px #838383',
            },
          }}
        >
          <Box
            sx={{
              position: 'absolute',
              top: 12,
              right: 12,
              zIndex: 1000,
            }}
          >
            <IconButton
              onClick={() =>
                setMapType(prev => (prev === 'map' ? 'satellite' : 'map'))
              }
              sx={{
                backgroundColor: '#000',
                color: '#fff',
                borderRadius: '20px',
                px: 2,
                '&:hover': {
                  backgroundColor: '#111',
                },
              }}
            >
              <LocationOn sx={{ mr: 0.5 }} />
              <Typography variant="body2" sx={{ color: '#fff', fontWeight: 600 }}>
                {mapType === 'map' ? 'Satellite' : 'Map'}
              </Typography>
            </IconButton>
          </Box>

          {mapReady && (
            <MapContainer
              center={mapCenter}
              zoom={4}
              style={{ height: '100%', width: '100%' }}
            >
              {mapType === 'map' ? (
                <TileLayer
                  url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                  attribution="&copy; OpenStreetMap contributors"
                />
              ) : (
                <TileLayer
                  url="https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                  attribution="Tiles &copy; Esri"
                />
              )}

              <MapViewUpdater center={mapCenter} />


              <MarkerClusterGroup
                chunkedLoading
                animate
                animateAddingMarkers
                spiderfyOnMaxZoom
                removeOutsideVisibleBounds
                maxClusterRadius={60}
              >

                {validDevicesWithLocation.map((device) => (
                  <Marker
                    key={device.imei || device.serialNo}
                    position={[
                      device.location.coordinates[1],
                      device.location.coordinates[0],
                    ]}
                    // icon={createMarkerIcon(getDeviceStatusColor(device))}
                    icon={markerIcons[getDeviceStatusColor(device)] || markerIcons.grey}
                    eventHandlers={{
                      click: () => handleMarkerClick(device),
                    }}
                  >
                    {/* <Popup>
                      <Box>
                        <Typography variant="subtitle" sx={{ color: "#000000" }}>
                          {device.imei}
                        </Typography>

                        <Typography variant="body2" sx={{ color: "#000" }}>
                          Status: {device.status}
                        </Typography>

                        <Typography variant="body2" sx={{ color: "#000" }}>
                          RSSI: {device.rssi}
                        </Typography>

                        <Typography variant="body2" sx={{ color: "#000" }}>
                          Last Update: {formatDate(device.lastHeartbeat)}
                        </Typography>
                      </Box>
                    </Popup> */}
                  </Marker>
                ))}

              </MarkerClusterGroup>
            </MapContainer>
          )}
        </Card>
      )}
      <Modal open={openModal} onClose={handleCloseModal}>
        <Box sx={{
          position: 'absolute',
          top: '50%',
          left: '50%',
          transform: 'translate(-50%, -50%)',
          width: '90%',
          maxWidth: '600px',
          bgcolor: '#000000',
          borderRadius: 3,
          boxShadow: '0 20px 60px rgba(255, 0, 0, 0.2)',
          boxShadow: 24,
          p: 3,
          borderRadius: '8px',
          outline: 'none',
          border: '1px solid #333',
          background: "#fff"
        }}>
          {selectedDevice && (
            <>
              <Box sx={{
                display: 'flex',
                alignItems: 'center',
                gap: 1,
                marginBottom: 2
              }}>
              </Box>
              <Table>
                <TableBody>
                  <Typography variant="h5" fontWeight={700}>Decive Info</Typography>
                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Phone
                    </TableCell>
                    <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#03a008', fontSize: '16px', fontWeight: 500, borderBottom: '1px solid #444' }}>
                      <PhoneIcon fontSize="small" sx={{ color: '#46be4a' }} />
                      {selectedDevice.mobileNumber || "9099878956"}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Status
                    </TableCell>
                    <TableCell
                      sx={{
                        display: 'flex',
                        alignItems: 'center',
                        gap: 1,
                        fontWeight: 600,
                        fontSize: '16px',
                        color:
                          selectedDevice.status === 'Active' ? '#4caf50' :
                            selectedDevice.status === 'connected' ? '#2196f3' :
                              selectedDevice.status === 'faulty' ? '#f44336' :
                                '#ff9800',
                        borderBottom: '1px solid #444'
                      }}
                    >
                      {selectedDevice.status === 'Active' && <CheckCircleIcon fontSize="small" />}
                      {selectedDevice.status === 'Faulty' && <ErrorIcon fontSize="small" />}
                      {selectedDevice.status === 'Offline' && <PowerIcon fontSize="small" />}
                      {selectedDevice.status.charAt(0).toUpperCase() + selectedDevice.status.slice(1)}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Position
                    </TableCell>
                    <TableCell sx={{ fontSize: '16px', color: '#000000', fontWeight: 500, borderBottom: '1px solid #444' }}>
                      <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
                        <Box sx={{ display: 'flex', gap: 2 }}>
                          <Box sx={{ border: '1px solid #555', borderRadius: 1, px: 1, py: 0.5 }}>
                            Lat: {selectedDevice?.lastData?.LAT || selectedDevice?.location.coordinates[1] || 'N/A'}
                          </Box>
                          <Box sx={{ border: '1px solid #555', borderRadius: 1, px: 1, py: 0.5 }}>
                            Lng: {selectedDevice?.lastData?.LONG || selectedDevice?.location.coordinates[0] || 'N/A'}
                          </Box>
                        </Box>
                        <Box sx={{ border: '1px solid #555', borderRadius: 1, px: 1, py: 0.5, color: '#008afc' }}>
                          {locationName}
                        </Box>
                      </Box>
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Model
                    </TableCell>
                    <TableCell sx={{ color: '#d000f5', fontWeight: 500, fontSize: '16px', borderBottom: '1px solid #444' }}>
                      {selectedDevice?.imei}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Last HeartBeat
                    </TableCell>
                    <TableCell sx={{ color: '#008afc', fontWeight: 500, fontSize: '16px', borderBottom: '1px solid #444' }}>
                      {new Date(selectedDevice?.lastHeartbeat).toLocaleString()}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Signal
                    </TableCell>
                    <TableCell sx={{ display: 'flex', alignItems: 'center', gap: 1, color: '#ff9900', fontSize: '16px', fontWeight: 500, borderBottom: '1px solid #444' }}>
                      {(() => {
                        const { label, color } = getSignalStrength(selectedDevice?.lastData?.RSSI);
                        return (
                          <>
                            <SignalIcon fontSize="small" sx={{ color }} />
                            {label}
                          </>
                        );
                      })()}
                    </TableCell>
                  </TableRow>
                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Last Data Time
                    </TableCell>
                    <TableCell sx={{ color: '#cfcc00', fontSize: '16px', fontWeight: 500, borderBottom: '1px solid #444' }}>
                      {new Date(selectedDevice?.lastData?.TIMESTAMP).toLocaleString() || new Date(selectedDevice?.createdAt).toLocaleString()}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Motor Status
                    </TableCell>
                    <TableCell sx={{ color: '#fd6095', fontSize: '16px', fontWeight: 500, borderBottom: '1px solid #444' }}>
                      {selectedDevice.motorStatus.toUpperCase()}
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Live Data
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #444' }}>
                      <Box sx={{ display: 'flex', gap: 3 }}>
                        <QueryStatsIcon
                          sx={{ color: '#2196f3', cursor: 'pointer' }}
                          onClick={() => navigate(`/realtime-devices-data/${selectedDevice?.imei}`)}
                        />
                        <VisibilityIcon
                          sx={{ color: '#2196f3', cursor: 'pointer' }}
                          onClick={() => navigate(`/realtime-devices-data/${selectedDevice?.imei}`)}
                        />
                      </Box>
                    </TableCell>
                  </TableRow>

                  <TableRow>
                    <TableCell sx={{ color: '#000000', fontWeight: 600, fontSize: '15px', borderBottom: '1px solid #444' }}>
                      Device Configuration
                    </TableCell>
                    <TableCell sx={{ borderBottom: '1px solid #444' }}>
                      <Box sx={{ display: 'flex', gap: 3 }}>
                        <VisibilityIcon
                          sx={{ color: '#2196f3', cursor: 'pointer' }}
                          onClick={() => navigate(`/device-configuration/${selectedDevice?.imei}`)}
                        />
                      </Box>
                    </TableCell>
                  </TableRow>
                </TableBody>
              </Table>
              <Box sx={{ display: 'flex', justifyContent: 'flex-end', mt: 2 }}>
                <IconButton onClick={handleCloseModal} sx={{ color: 'red', cursor: "pointer" }}>
                  <CancelIcon />
                </IconButton>
              </Box>
            </>
          )}
        </Box>
      </Modal>
    </Box>
    // </div>
  );
};
export default Dashboard;
