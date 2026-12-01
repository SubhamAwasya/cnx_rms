import React, { useEffect, useState, useCallback } from 'react';
import {
  Drawer,
  List,
  ListItem,
  ListItemIcon,
  ListItemText,
  Divider,
  Typography,
  Box
} from '@mui/material';

import {
  Dashboard as DashboardIcon,
  Settings as SettingsIcon,
  Devices as DevicesIcon
} from '@mui/icons-material';
import AnalyticsIcon from '@mui/icons-material/Analytics';
import AdminIcon from '@mui/icons-material/AdminPanelSettings';
import MonitorHeartIcon from '@mui/icons-material/MonitorHeart';
import CloudUploadIcon from '@mui/icons-material/CloudUpload';
import CloudSyncIcon from '@mui/icons-material/CloudSync';
import Groups2Icon from '@mui/icons-material/Groups2';
import PersonAddAlt1Icon from '@mui/icons-material/PersonAddAlt1';
import RouterIcon from '@mui/icons-material/Router';
import PeopleAltIcon from '@mui/icons-material/PeopleAlt';
import AccountCircleIcon from '@mui/icons-material/AccountCircle';
import PrecisionManufacturingIcon from '@mui/icons-material/PrecisionManufacturing';
import DeviceHubIcon from '@mui/icons-material/DeviceHub';
import BrowserUpdatedIcon from '@mui/icons-material/BrowserUpdated';
import DocumentScannerIcon from '@mui/icons-material/DocumentScanner';
import SyncProblemIcon from '@mui/icons-material/SyncProblem';
import RouteIcon from '@mui/icons-material/Route';
import { Link, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';

import castLogo from './assets/test1.png';
import silverLogo from './assets/247.png';

const ROLES = {
  ITADMIN: 'itAdmin',
  ADMIN: 'admin',
  PRODUCTION_USER: 'productionUser',
  CUSTOMER_USER: 'customerUser',
  END_USER: 'endUser'
};

const menuItemPermissions = {
  '/static-dashboard': [
    ROLES.ITADMIN,
    ROLES.ADMIN,
  ],
  '/admin': [ROLES.ITADMIN],
  '/ota': [ROLES.ITADMIN, ROLES.ADMIN],
  '/zero-version-devices': [ROLES.ITADMIN],
  '/one-zero-one-version-devices': [ROLES.ITADMIN],
  '/excel-upload': [ROLES.ITADMIN],
  '/dashboard': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/monitor': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/devices-management': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/devices-faulty': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/customer': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/customer/register': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/register-mqtt-device': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/register-client': [ROLES.ITADMIN],
  '/profile': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/tps-list': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/endUser': [ROLES.ITADMIN, ROLES.ADMIN],
  '/portal-data': [ROLES.ITADMIN],
  '/deviceVersionPage': [ROLES.ITADMIN],
};

const Navbar = ({ open, onClose }) => {
  const location = useLocation();
  const [role, setRole] = useState(localStorage.getItem("role"));
  const [logoSrc, setLogoSrc] = useState(null);

  useEffect(() => {
    setRole(localStorage.getItem("role"));
  }, []);

  /* -------- LOGO LOGIC (UNCHANGED) -------- */
  const pickLogo = useCallback(async () => {
    const role = (localStorage.getItem("role") || "").toLowerCase();
    const adminType = (localStorage.getItem("adminType") || "").toLowerCase();
    const customerId = localStorage.getItem("customerId");
    const customerName = (localStorage.getItem("customerName") || "").toLowerCase();

    if (role === "customeruser" && customerId) {
      try {
        const res = await fetch(`${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/customers/basic-list`);
        const json = await res.json();
        const customer = json.data?.find(c => c.customerId === customerId);

        if (customer?.logo) {
          setLogoSrc(`${import.meta.env.VITE_FILE_BASE_URL || "http://localhost:8003"}/${customer.logo.replace(/\\/g, "/")}`);
        } else {
          setLogoSrc(silverLogo);
        }
        return;
      } catch {
        setLogoSrc(silverLogo);
        return;
      }
    }

    if (role === "itadmin") {
      setLogoSrc(castLogo);
      return;
    }

    if (adminType.includes("silver") || customerName.includes("silver")) {
      setLogoSrc(silverLogo);
      return;
    }

    setLogoSrc(castLogo);
  }, []);

  useEffect(() => {
    pickLogo();
  }, [pickLogo]);

  const allNavItems = [
    { text: 'Dashboard', icon: <DashboardIcon />, path: '/dashboard' },
    {
      text: 'Statics Dashboard',
      icon: <AnalyticsIcon />,
      path: '/static-dashboard',
    },
    { text: 'Monitor', icon: <MonitorHeartIcon />, path: '/monitor' },
    { text: 'Devices Management', icon: <DevicesIcon />, path: '/devices-management' },
    { text: 'Device Configuration', icon: <SettingsIcon />, path: '/device-configuration' },
    { text: 'Faulty Devices', icon: <SyncProblemIcon />, path: '/devices-faulty' },
    // { text: 'FOTA', icon: <CloudUploadIcon />, path: '/ota' },
    // { text: 'FOTA Versions', icon: <CloudSyncIcon />, path: '/deviceVersionPage' },
    // { text: 'Excel Upload', icon: <DocumentScannerIcon />, path: '/excel-upload' },
    // { text: 'Register TPS', icon: <PrecisionManufacturingIcon />, path: '/tps-new' },
    // { text: 'SNA DATA', icon: <RouteIcon />, path: '/portal-data' },
    // { text: 'TPS DATA', icon: <DeviceHubIcon />, path: '/tps-list' },
    { text: 'MQTT Client Registration', icon: <PersonAddAlt1Icon />, path: '/register-client' },
    { text: 'MQTT Device Registration', icon: <RouterIcon />, path: '/register-mqtt-device' },
    // { text: 'Version-0.01 Devices', icon: <BrowserUpdatedIcon />, path: '/zero-version-devices' },
    // { text: 'Version-1.01 Devices', icon: <BrowserUpdatedIcon />, path: '/one-zero-one-version-devices' },
    { text: 'Admin', icon: <AdminIcon />, path: '/admin' },
    { text: 'Customers', icon: <Groups2Icon />, path: '/customer' },
    { text: 'End Users', icon: <PeopleAltIcon />, path: '/endUser' },
    { text: 'Profile', icon: <AccountCircleIcon />, path: '/profile' },
  ];

  const navItems = allNavItems.filter(item => {
    if (!role) return false;
    const allowedRoles = menuItemPermissions[item.path] || [];
    return allowedRoles.includes(role);
  });

  return (
    <Drawer
      anchor="left"
      open={open}
      onClose={onClose}
      sx={{
        '& .MuiDrawer-paper': {
          width: 310,
          background: '#ffffff',
          borderRight: '1px solid #e5e7eb',
          boxShadow: '4px 0 25px rgba(0,0,0,0.06)',
          paddingTop: 1
        },
      }}
    >
      {/* LOGO HEADER */}
      <Box sx={{
        p: 1.3,
        display: 'flex',
        justifyContent: 'center',
        borderBottom: '1px solid #e5e7eb'
      }}>
        <motion.img
          src={logoSrc}
          alt="Logo"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.3 }}
          style={{ height: 36, objectFit: 'contain' }}
        />
      </Box>
      <List
        sx={{
          px: 2, py: 2,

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
        }}>
        {navItems.map((item) => {
          const isActive = location.pathname === item.path;

          return (
            <motion.div
              key={item.text}
              initial={{ opacity: 0, x: -15 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.25 }}
            >
              <ListItem
                button
                component={Link}
                to={item.path}
                onClick={onClose}
                selected={isActive}
                sx={{
                  borderRadius: 3,
                  mb: 1,
                  px: 2,
                  py: 1.4,
                  transition: 'all 0.25s ease',
                  background: isActive
                    ? 'linear-gradient(135deg,#667eea,#764ba2)'
                    : 'transparent',
                  '&:hover': {
                    backgroundColor: '#d7dbff',
                    transform: 'translateX(5px)'
                  }
                }}
              >
                <ListItemIcon
                  sx={{
                    color: isActive ? '#fff' : '#667eea',
                    minWidth: 38
                  }}
                >
                  {item.icon}
                </ListItemIcon>

                <ListItemText
                  primary={item.text}
                  sx={{
                    '& .MuiTypography-root': {
                      fontWeight: isActive ? 600 : 500,
                      fontSize: '0.95rem',
                      color: isActive ? '#fff' : '#374151'
                    }
                  }}
                />
              </ListItem>
            </motion.div>
          );
        })}
      </List>

      <Box sx={{
        mt: 'auto',
        p: 2,
        textAlign: 'center',
        borderTop: '1px solid #e5e7eb'
      }}>
        <Typography variant="caption" sx={{ color: '#9ca3af' }}>
          v2.0.0 © {new Date().getFullYear()}
        </Typography>
      </Box>
    </Drawer>
  );
};

export default Navbar;