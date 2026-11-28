import React, { useEffect, useState, useCallback } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import LoginPage from "./pages/Login/Login";
import Register from "./pages/Login/Register";
import Dashboard from "./pages/dashboard/Dashboard";
import AppLayout from "./AppLayout";
import DevicesPage from "./pages/DevicesPage";
import ProfilePage from "./pages/ProfilePage";
import DeviceConfiguration from "./pages/ConfigurationDevicePage";
import HistoryPage from "./pages/HistoryPage";
import { styled } from '@mui/material';
import RealTimeDeviceData from "./pages/components/deviceLiveData";
import PumpHistoryData from "./pages/pumpHistoryData/pumpDataHistory";
import RealTimeHeartBeatData from "./pages/MqttClientPage/MqttClientPage";
// import DeviceParameters from "./pages/ConfigurationDevicePage";
import ClientRegistration from "./pages/clientPage/ClientRegistrationPage";
import FaultyDevicesPage from "./pages/FaultyDevice";
import Monitor from "./pages/Monitor";
import CustomerRegister from "./pages/Customers/CustomerRegister";
import CustomerManager from "./pages/Customers/CustomerManager";
import AdminUser from "./pages/Admin/AdminDetailsTable";
// import GeoForm from "./pages/Geo Information/GeoForm";
import IdleTimer from "./pages/components/IdleTimer";
import TpsList from "./pages/TpsFormdata/TpsList";
import TpsForm from "./pages/TpsFormdata/TpsForm";
import TpsView from "./pages/TpsFormdata/TpsList";
import PortalData from "./pages/SNAData/PoratlData";
import Managedata from "./pages/Managedata/Managedata"
import OtaPage from "./pages/OtaPage";
import ZeroVersionDevices from "./pages/ZeroVersionDevices";
import OneZeroOneVersionDevices from "./pages/OneZeroOneVersionDevices";
import ExcelUploadTPS from "./pages/ExcelUploadTPS"
import EndUserRegister from "./pages/EndUser/EndUserRegister";
import EndUserList from "./pages/EndUser/EndUserList";
import DeviceVersionPage from "./pages/DeviceVersionPage";
import Page from "./page";
import StaticDashboard from "./pages/StaticDashboard/StaticDashboard"; 



// ROLES and routePermissions (kept as you had)
const ROLES = {
  ITADMIN: 'itAdmin',
  ADMIN: 'admin',
  PRODUCTION_USER: 'productionUser',
  SALES_USER: 'salesUser',
  CUSTOMER_USER: 'customerUser',
  END_USER: 'endUser'
};
const routePermissions = {
  '/generate': [ROLES.ITADMIN],
  '/admin': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/dashboard': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  // '/geo': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/customer': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER],
  '/customer/register': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER],
  '/devices-management': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/devices-faulty': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/pump-history/:imei': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/pump-history': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/register-mqtt-device': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/register-client': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.SALES_USER],
  '/realtime-devices-data/:imei': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/device-configuration/:imei': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/history': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER],
  '/profile': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/device-configuration': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER],
  '/monitor': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER, ROLES.END_USER],
  '/manage-data': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.CUSTOMER_USER,],
  '/portal-data': [ROLES.ITADMIN],
  '/tps-list': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER,],
  '/tps-new': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/tps-edit/:id': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER],
  '/tps-view/:id': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER,],
  '/ota': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER,],
  '/zero-version-devices': [ROLES.ITADMIN],
  '/one-zero-one-version-devices': [ROLES.ITADMIN],
  '/excel-upload': [ROLES.ITADMIN],
  '/endUser': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER],
  '/EndUserRegister': [ROLES.ITADMIN, ROLES.ADMIN, ROLES.PRODUCTION_USER, ROLES.SALES_USER, ROLES.CUSTOMER_USER],
  '/deviceVersionPage': [ROLES.ITADMIN],
  '/static-dashboard': [    ROLES.ITADMIN,
    ROLES.ADMIN,],


};

const App = () => {
  const [token, setToken] = useState(localStorage.getItem("authToken"));
  const [role, setRole] = useState(localStorage.getItem("role"));

  useEffect(() => {
    const storedRole = localStorage.getItem("role");
    setRole(storedRole);
  }, [token]);

  const handleLogout = () => {
    localStorage.removeItem("authToken");
    localStorage.removeItem("role");
    setToken(null);
    setRole(null);
  };

  const hasPermission = (path) => {
    if (!role) return false;

    // Normalize path by removing dynamic segments
    const basePath = Object.keys(routePermissions).find(key =>
      path.match(new RegExp(`^${key.replace(/:[^/]+/g, '[^/]+')}$`))
    ) || path.split('/:')[0];

    const allowedRoles = routePermissions[basePath] || [];
    return allowedRoles.includes(role);
  };

  const MainContainer = styled('div')({
    width: '100%',
    height: '100vh',
    display: 'flex',
    flexDirection: 'column',
    overflow: 'hidden',
  });

  const ContentContainer = styled('div')({
    flex: 1,
    overflowY: 'auto',
    WebkitOverflowScrolling: 'touch',
    scrollbarWidth: 'none',
    '&::-webkit-scrollbar': {
      display: 'none',
    },
  });

  const ProtectedRoute = ({ children, path }) => {
    if (!token) return <Navigate to="/login" replace />;
    if (!hasPermission(path)) return <Navigate to="/dashboard" replace />;
    return children;
  };

  return (
    <MainContainer>
      <Router>
        <ContentContainer>
          <IdleTimer token={token} onLogout={handleLogout} timeoutMs={600000} />

          <Routes>
            <Route
              path="/login"
              element={token ? <Navigate to="/dashboard" replace /> : <LoginPage setToken={t => { localStorage.setItem('authToken', t); setToken(t); }} setRole={r => { localStorage.setItem('role', r); setRole(r); }} />}
            />
            <Route
              path="/register"
              element={token ? <Navigate to="/dashboard" replace /> : <Register />}
            />
            <Route
              path="/"
              element={token ? <Navigate to="/dashboard" replace /> : <Navigate to="/login" replace />}
            />
            <Route
              path="/*"
              element={
                token ? (
                  <AppLayout onLogout={handleLogout} role={role}>
                    <Routes>
                      <Route path="/generate" element={<ProtectedRoute path="/generate"><Page /></ProtectedRoute>} />
                      <Route path="/admin" element={<ProtectedRoute path="/admin"><AdminUser /></ProtectedRoute>} />
                      <Route path="/dashboard" element={<ProtectedRoute path="/dashboard"><Dashboard /></ProtectedRoute>} />
                      {/* <Route path="/geo" element={<ProtectedRoute path="/geo"><GeoForm /></ProtectedRoute>} /> */}
                      <Route path="/customer" element={<ProtectedRoute path="/customer"><CustomerManager /></ProtectedRoute>} />
                      <Route path="/customer/register" element={<ProtectedRoute path="/customer/register"><CustomerRegister /></ProtectedRoute>} />
                      <Route path="/devices-management" element={<ProtectedRoute path="/devices-management"><DevicesPage /></ProtectedRoute>} />
                      <Route path="/monitor" element={<ProtectedRoute path="/monitor"><Monitor /></ProtectedRoute>} />
                      <Route path="/devices-faulty" element={<ProtectedRoute path="/devices-faulty"><FaultyDevicesPage /></ProtectedRoute>} />
                      <Route  path="/pump-history/:imei"  element={  <ProtectedRoute path="/pump-history/:imei">  <PumpHistoryData />  </ProtectedRoute>  }  />
                      <Route path="/pump-history" element={<ProtectedRoute path="/pump-history"><PumpHistoryData /></ProtectedRoute>} />
                      <Route path="/manage-data/:imei" element={<ProtectedRoute path="/manage-data/:imei"><Managedata /></ProtectedRoute>} />
                      <Route path="/register-mqtt-device" element={<ProtectedRoute path="/register-mqtt-device"><RealTimeHeartBeatData /></ProtectedRoute>} />
                      <Route path="/register-client" element={<ProtectedRoute path="/register-client"><ClientRegistration /></ProtectedRoute>} />
                      <Route path="/realtime-devices-data/:imei" element={<ProtectedRoute path="/realtime-devices-data/:imei"><RealTimeDeviceData /></ProtectedRoute>} />
                      <Route path="/device-configuration/:imei" element={<ProtectedRoute path="/device-configuration/:imei"><DeviceConfiguration /></ProtectedRoute>} />
                      <Route path="/history" element={<ProtectedRoute path="/history"><HistoryPage /></ProtectedRoute>} />
                      <Route path="/profile" element={<ProtectedRoute path="/profile"><ProfilePage /></ProtectedRoute>} />
                      <Route path="/device-configuration" element={<ProtectedRoute path="/device-configuration"><DeviceConfiguration /></ProtectedRoute>} />
                      <Route path="/portal-data" element={<ProtectedRoute path="/portal-data"><PortalData /></ProtectedRoute>} />
                      <Route path="/tps-list" element={<ProtectedRoute path="/tps-list"><TpsList /></ProtectedRoute>} />
                      <Route path="/tps-new" element={<ProtectedRoute path="/tps-new"><TpsForm /></ProtectedRoute>} />
                      <Route path="/tps-edit/:id" element={<ProtectedRoute path="/tps-edit/:id"><TpsForm /></ProtectedRoute>} />
                      <Route path="/tps-view/:id" element={<ProtectedRoute path="/tps-view/:id"><TpsView /></ProtectedRoute>} />
                      <Route path="/ota" element={<ProtectedRoute path="/ota"><OtaPage /></ProtectedRoute>} />
                      <Route path="/zero-version-devices" element={<ProtectedRoute path="/zero-version-devices"><ZeroVersionDevices /></ProtectedRoute>} />
                      <Route path="/one-zero-one-version-devices" element={<ProtectedRoute path="/one-zero-one-version-devices"> <OneZeroOneVersionDevices /> </ProtectedRoute>} />
                      <Route path="/excel-upload" element={<ProtectedRoute path="/excel-upload"> <ExcelUploadTPS /> </ProtectedRoute>} />
                      <Route path="/deviceVersionPage" element={<ProtectedRoute path="/deviceVersionPage"><DeviceVersionPage /></ProtectedRoute>} />
                      <Route path="/endUSer" element={<ProtectedRoute path="/endUser"><EndUserList /></ProtectedRoute>} />
                      <Route path="/EndUserRegister" element={<ProtectedRoute path="/EndUserRegister"><EndUserRegister /></ProtectedRoute>} />
                      <Route path="*" element={<Navigate to="/dashboard" replace />} />
                      <Route path="/static-dashboard" element={<ProtectedRoute path="/dashboard"> <StaticDashboard /></ProtectedRoute>  }/>
                    </Routes>
                  </AppLayout>
                ) : (
                  <Navigate to="/login" replace />
                )
              }
            />
          </Routes>
        </ContentContainer>
      </Router>
    </MainContainer>
  );
};

export default App;





