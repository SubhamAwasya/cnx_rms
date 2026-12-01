// import React, { useState, useRef, useEffect } from "react";
// import {
//     Box,
//     Typography,
//     Divider,
//     Card,
//     CardContent,
//     Button,
//     Chip,
//     Table,
//     TableHead,
//     TableRow,
//     TableCell,
//     TableBody,
// } from "@mui/material";
// import UploadFileIcon from "@mui/icons-material/UploadFile";
// import CloudUploadIcon from '@mui/icons-material/CloudUpload';
// import StopCircleIcon from '@mui/icons-material/StopCircle';
// import DownloadIcon from "@mui/icons-material/Download";
// import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
// import socket from "../_services/websocket.service";
// import * as XLSX from "xlsx";
// import axios from "axios";
// /* ---------- helpers ---------- */

// const OFFLINE_THRESHOLD_MS = 12 * 60 * 1000;

// const isOffline = (ts) =>
//     !ts || Date.now() - new Date(ts).getTime() > OFFLINE_THRESHOLD_MS;

// const normalize = (v) =>
//     String(v ?? "").trim().replace(/^0+/, "").replace(/\.0+$/, "");

// /* ---------- component ---------- */

// const OtaManagement = () => {
//     const excelInputRef = useRef(null);
//     const socketBound = useRef(false);
//     const role = localStorage.getItem("role");
//     const [rows, setRows] = useState([]);
//     const [deviceMap, setDeviceMap] = useState({});
//     const [loading, setLoading] = useState(false);
//     const [error, setError] = useState("");

//     // 
//     /* ---------- Fatch Version For DEVICES ---------- */

//     // const fetchDeviceVersion = async (imei) => {
//     //     try {
//     //         const token = localStorage.getItem("authToken");

//     //         const res = await axios.get(
//     //             `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/mobile/last-history/${imei}`,
//     //             {
//     //                 headers: {
//     //                     Authorization: `Bearer ${token}`,
//     //                 },
//     //             }
//     //         );

//     //         return (
//     //             res.data?.data?.CNXVER ||
//     //             res.data?.data?.CMAINVER ||
//     //             "--"
//     //         );
//     //     } catch (err) {
//     //         console.warn("Version fetch failed for", imei);
//     //         return "--";
//     //     }
//     // };


//     const fetchDeviceVersion = async (imei) => {
//         try {
//             const token = localStorage.getItem("authToken");

//             const res = await axios.get(
//                 `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/mobile/last-history/${imei}`,
//                 {
//                     headers: {
//                         Authorization: `Bearer ${token}`,
//                     },
//                 }
//             );

//             return {
//                 cnxver: res.data?.data?.CNXVER || "--",
//                 cmainver: res.data?.data?.CMAINVER || "--",
//             };
//         } catch (err) {
//             console.warn("Version fetch failed for", imei);

//             return {
//                 cnxver: "--",
//                 cmainver: "--",
//             };
//         }
//     };



//     /* ---------- LOAD DEVICES ---------- */

//     useEffect(() => {
//         (async () => {
//             try {
//                 const token = localStorage.getItem("authToken");
//                 const res = await axios.get(
//                     `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/devices`,
//                     { headers: { Authorization: `Bearer ${token}` } }
//                 );

//                 const map = {};
//                 res.data.data.forEach((d) => (map[d.imei] = d));
//                 setDeviceMap(map);
//             } catch {
//                 setError("Failed to load devices");
//             }
//         })();
//     }, []);

//     /* ---------- SOCKET (REALTIME) ---------- */

//     useEffect(() => {
//         if (socketBound.current) return;
//         socketBound.current = true;

//         const onDeviceStatus = (msg) => {
//             setRows((prev) =>
//                 prev.map((r) =>
//                     r.imei === msg.imei
//                         ? {
//                             ...r,
//                             deviceStatus: msg.status,
//                             lastSeen: msg.timestamp,
//                             otaStatus:
//                                 msg.status === "offline"
//                                     ? "BLOCKED"
//                                     : r.otaStatus === "BLOCKED"
//                                         ? "PENDING"
//                                         : r.otaStatus

//                         }
//                         : r
//                 )
//             );
//         };
//         const onPumpHistory = (msg) => {
//             console.log("PUMP HISTORY SOCKET:", msg);

//             const imei = msg?.imei || msg?.data?.imei;
//             const payload = msg?.data?.payload || msg?.payload;

//             if (!imei || !payload) return;

//             const newVersion = payload.CNXVER || payload.CMAINVER;

//             if (!newVersion) return;

//             setRows(prev => {
//                 const index = prev.findIndex(r => r.imei === imei);
//                 if (index === -1) return prev;

//                 const updated = [...prev];
//                 updated[index] = {
//                     ...updated[index], version: newVersion, cnxver: payload.CNXVER || "--",
//                     cmainver: payload.CMAINVER || "--",
//                 };

//                 return updated;
//             });
//         };

//         socket.subscribe("device-status", onDeviceStatus);
//         socket.subscribe("pump-history-data", onPumpHistory);

//         return () => {
//             socket.unsubscribe("device-status", onDeviceStatus);
//             socket.unsubscribe("pump-history-data", onPumpHistory);
//             socketBound.current = false;
//         };
//     }, []);

//     /* ---------- EXCEL TEMPLATE ---------- */

//     const downloadTemplate = () => {
//         const worksheet = XLSX.utils.json_to_sheet([
//             { IMEI: "864524072126208", TARGET_VERSION: "3.08" },
//             { IMEI: "864524072228723", TARGET_VERSION: "3.09" },
//             { IMEI: "864524072154838", TARGET_VERSION: "3.10" },
//         ]);

//         const workbook = XLSX.utils.book_new();
//         XLSX.utils.book_append_sheet(workbook, worksheet, "OTA_TARGET");
//         XLSX.writeFile(workbook, "ota_template.xlsx");
//     };

//     /* ---------- EXCEL UPLOAD ---------- */

//     const handleExcelUpload = async (e) => {
//         const file = e.target.files[0];
//         if (!file) return;

//         const reader = new FileReader();

//         reader.onload = async (evt) => {
//             const wb = XLSX.read(evt.target.result, { type: "array" });
//             const sheet = wb.Sheets[wb.SheetNames[0]];
//             const data = XLSX.utils.sheet_to_json(sheet);

//             setLoading(true);

//             const prepared = await Promise.all(
//                 data.map(async (r) => {
//                     const imei = String(r.IMEI).trim();
//                     const targetVersion = String(r.TARGET_VERSION).trim();
//                     const dev = deviceMap[imei];
//                     const offline = isOffline(dev?.lastHeartbeat);
//                     // const version = await fetchDeviceVersion(imei);
//                     const versionData = await fetchDeviceVersion(imei);

//                     return {
//                         imei,
//                         targetVersion,

//                         version: versionData.cnxver || versionData.cmainver,

//                         cnxver: versionData.cnxver,
//                         cmainver: versionData.cmainver,

//                         deviceStatus: offline ? "offline" : "online",
//                         lastSeen: dev?.lastHeartbeat || null,
//                         otaInitiatedAt: null,
//                         otaStatus: offline ? "BLOCKED" : "PENDING",
//                     };
//                 })
//             );

//             setRows(prepared);
//             setLoading(false);
//         };

//         reader.readAsArrayBuffer(file);
//     };


//     /* ---------- START AUTO OTA ---------- */

//     const startAutoOTA = async () => {
//         try {
//             setLoading(true);

//             await axios.post("/api/ota/bulk", {
//                 devices: rows.map((r) => ({
//                     imei: r.imei,
//                     targetVersion: r.targetVersion,
//                 })),
//             });
//             await axios.post("/api/ota/engine/start");
//         } catch {
//             setError("Failed to start Auto OTA");
//         } finally {
//             setLoading(false);
//         }
//     };


//     /* ---------- START AUTO OTA ---------- */

//     useEffect(() => {
//         const timer = setInterval(async () => {
//             try {
//                 const res = await axios.get("/api/ota/ota/state");
//                 const backendState = res.data?.data || {};

//                 setRows(prevRows =>
//                     prevRows.map(r => {
//                         const s = backendState[r.imei];
//                         if (!s) return r;

//                         return {
//                             ...r,
//                             otaStatus: s.status,
//                             otaInitiatedAt: s.otaInitiatedAt
//                                 ? new Date(s.otaInitiatedAt)
//                                 : r.otaInitiatedAt,
//                         };
//                     })
//                 );
//             } catch {
//                 console.warn("OTA poll failed");
//             }
//         }, 5000);

//         return () => clearInterval(timer);
//     }, []);

//     /* ---------- UI ---------- */

//     return (
//         <Box sx={{ bgcolor: "#121212", minHeight: "100vh", p: 3 }}>
//             <Box
//                 sx={{
//                     display: "flex",
//                     alignItems: "center",
//                     gap: 2,
//                     mb: 1.5
//                 }}
//             >
//                 <CloudUploadIcon
//                     sx={{ color: "var(--accent-blue)", fontSize: 60 }}
//                 />

//                 <Typography
//                     variant="h5"
//                     sx={{ color: "var(--accent-blue)", fontWeight: 600, marginTop: "14px" }}
//                 >
//                     OTA / FOTA Management
//                 </Typography>
//             </Box>

//             <Box
//                 className="monitor-header"
//                 sx={{
//                     display: "flex",
//                     justifyContent: "space-between",
//                     alignItems: "center",
//                     width: "100%",
//                 }}
//             >
//             </Box>

//             <Divider sx={{ bgcolor: "rgba(255,255,255,0.1)", mb: 3 }} />

//             <Card sx={{ bgcolor: "#00000000" }}>
//                 <CardContent>
//                     <Box sx={{ display: "flex", gap: 2, mb: 3 }}>

//                         <Button
//                             variant="outlined"
//                             startIcon={<UploadFileIcon />}
//                             component="label"
//                             sx={{
//                                 backgroundColor: "#EEEEEE",
//                                 borderColor: "#EEEEEE",
//                                 marginBottom: "12px",
//                                 marginLeft: "3px",
//                                 color: "#000000",
//                                 fontWeight: "700",
//                                 "&:hover": {
//                                     borderColor: "#29b6f6",
//                                     color: "#ffffff",
//                                     backgroundColor: "rgba(79,195,247,0.08)",
//                                 },
//                             }}
//                         >
//                             Upload Excel
//                             <input hidden type="file" onChange={handleExcelUpload} />
//                         </Button>




//                         <Button
//                             variant="outlined"
//                             startIcon={<DownloadIcon />}
//                             onClick={downloadTemplate}
//                             component="label"
//                             sx={{
//                                 backgroundColor: "#DCCFC0",
//                                 borderColor: "#DCCFC0",
//                                 marginBottom: "12px",
//                                 marginLeft: "3px",
//                                 color: "#000000",
//                                 fontWeight: "700",
//                                 "&:hover": {
//                                     borderColor: "#29b6f6",
//                                     color: "#ffffff",
//                                     backgroundColor: "rgba(79,195,247,0.08)",
//                                 },
//                             }}
//                         >
//                             Download Sample
//                         </Button>




//                         <Button
//                             variant="contained"
//                             startIcon={<RocketLaunchIcon />}
//                             disabled={loading || rows.length === 0}
//                             onClick={startAutoOTA}
//                             sx={{
//                                 backgroundColor: "#A2AF9B",
//                                 borderColor: "#A2AF9B",
//                                 marginBottom: "12px",
//                                 marginLeft: "3px",
//                                 color: "#000000",
//                                 fontWeight: "700",
//                                 "&:hover": {
//                                     borderColor: "#29b6f6",
//                                     color: "#ffffff",
//                                     backgroundColor: "rgba(49, 83, 99, 0.08)",
//                                 },
//                             }}
//                         >
//                             {loading ? "Starting..." : "Start Auto OTA"}
//                         </Button>

//                         {/* <Button
//                             variant="contained"
//                             startIcon={<StopCircleIcon />}
//                             onClick={async () => {
//                                 try {
//                                     await axios.post("/api/ota/engine/stop");
//                                 } catch (err) {
//                                     console.error(err);
//                                 }
//                             }}
//                             sx={{
//                                 backgroundColor: "#ff0400",
//                                 color: "#fff",
//                                 fontWeight: "700",
//                                 marginBottom: "12px",
//                                 marginLeft: "3px",
//                                 "&:hover": {
//                                     backgroundColor: "#d41d1d",
//                                 },
//                             }}
//                         >
//                             Stop OTA
//                         </Button> */}
//                     </Box>

//                     {error && <Chip label={error} color="error" sx={{ mb: 2 }} />}

//                     {rows.length > 0 && (
//                         <Table size="small">
//                             <TableHead>
//                                 <TableRow>
//                                     <TableCell sx={th}>S.No</TableCell>
//                                     <TableCell sx={th}>IMEI</TableCell>
//                                     <TableCell sx={th}>Current Version</TableCell>
//                                     <TableCell sx={th}>Targeted Version</TableCell>
//                                     {role === "itAdmin" && (
//                                         <>
//                                             {/* <TableCell sx={th}>Display Version</TableCell> */}
//                                             <TableCell sx={th}>Controller Version</TableCell>
//                                         </>
//                                     )}
//                                     <TableCell sx={th}>Device Status</TableCell>
//                                     <TableCell sx={th}>Last Seen</TableCell>
//                                     <TableCell sx={th}>OTA Initiate Time</TableCell>
//                                     <TableCell sx={th}>OTA Status</TableCell>
//                                 </TableRow>
//                             </TableHead>

//                             <TableBody>
//                                 {rows.map((r, i) => (
//                                     <TableRow key={r.imei}>
//                                         <TableCell sx={td}>{i + 1}</TableCell>
//                                         <TableCell sx={td}>{r.imei}</TableCell>
//                                         <TableCell sx={td}>{r.version}</TableCell>
//                                         <TableCell sx={td}>{r.targetVersion}</TableCell>
//                                         {role === "itAdmin" && (
//                                             <>
//                                                 {/* <TableCell sx={td}>{r.cnxver}</TableCell> */}
//                                                 <TableCell sx={td}>{r.cmainver}</TableCell>
//                                             </>
//                                         )}
//                                         <TableCell
//                                             sx={{
//                                                 ...td,
//                                                 color:
//                                                     r.deviceStatus === "online"
//                                                         ? "#4caf50"
//                                                         : "#f44336",
//                                             }}
//                                         >
//                                             {r.deviceStatus}
//                                         </TableCell>
//                                         <TableCell sx={td}>
//                                             {r.lastSeen
//                                                 ? new Date(r.lastSeen).toLocaleString()
//                                                 : "--"}
//                                         </TableCell>
//                                         <TableCell sx={td}>
//                                             {r.otaInitiatedAt
//                                                 ? new Date(r.otaInitiatedAt).toLocaleString()
//                                                 : "--"}
//                                         </TableCell>
//                                         <TableCell
//                                             sx={{
//                                                 ...td,
//                                                 color:
//                                                     r.otaStatus === "DONE"
//                                                         ? "#4caf50"
//                                                         : r.otaStatus === "FAILED"
//                                                             ? "#f44336"
//                                                             : r.otaStatus?.startsWith("OTA_INITIATED")
//                                                                 ? "#2196f3"   // blue for OTA in progress
//                                                                 : "#ffb300"

//                                             }}
//                                         >
//                                             {r.otaStatus}
//                                         </TableCell>
//                                     </TableRow>
//                                 ))}
//                             </TableBody>
//                         </Table>
//                     )}
//                 </CardContent>
//             </Card>
//         </Box>
//     );
// };

// /* ---------- styles ---------- */

// const th = {
//     color: "rgba(255,255,255,0.7)",
//     fontWeight: 600,
// };

// const td = {
//     color: "white",
// };

// export default OtaManagement;



import React, { useState, useRef, useEffect } from "react";
import {
    Box,
    Typography,
    Divider,
    Card,
    CardContent,
    Button,
    Chip,
    Table,
    TableHead,
    TableRow,
    TableCell,
    TableBody,
    CircularProgress,
    Paper,
} from "@mui/material";
import UploadFileIcon from "@mui/icons-material/UploadFile";
import CloudUploadIcon from "@mui/icons-material/CloudUpload";
import DownloadIcon from "@mui/icons-material/Download";
import RocketLaunchIcon from "@mui/icons-material/RocketLaunch";
import socket from "../_services/websocket.service";
import * as XLSX from "xlsx";
import axios from "axios";

/* ---------- helpers ---------- */

const OFFLINE_THRESHOLD_MS = 12 * 60 * 1000;

const isOffline = (ts) =>
    !ts || Date.now() - new Date(ts).getTime() > OFFLINE_THRESHOLD_MS;

const normalize = (v) =>
    String(v ?? "").trim().replace(/^0+/, "").replace(/\.0+$/, "");

/* ---------- component ---------- */

const OtaManagement = () => {
    const excelInputRef = useRef(null);
    const socketBound = useRef(false);
    const role = localStorage.getItem("role");
    const [rows, setRows] = useState([]);
    const [deviceMap, setDeviceMap] = useState({});
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState("");

    /* ---------- FETCH VERSION ---------- */

    const fetchDeviceVersion = async (imei) => {
        try {
            const token = localStorage.getItem("authToken");

            const res = await axios.get(
                `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/mobile/last-history/${imei}`,
                {
                    headers: {
                        Authorization: `Bearer ${token}`,
                    },
                }
            );

            return {
                cnxver: res.data?.data?.CNXVER || "--",
                cmainver: res.data?.data?.CMAINVER || "--",
            };
        } catch (err) {
            console.warn("Version fetch failed for", imei);

            return {
                cnxver: "--",
                cmainver: "--",
            };
        }
    };

    /* ---------- LOAD DEVICES ---------- */

    useEffect(() => {
        (async () => {
            try {
                const token = localStorage.getItem("authToken");
                const res = await axios.get(
                    `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/devices`,
                    { headers: { Authorization: `Bearer ${token}` } }
                );

                const map = {};
                res.data.data.forEach((d) => (map[d.imei] = d));
                setDeviceMap(map);
            } catch {
                setError("Failed to load devices");
            }
        })();
    }, []);

    /* ---------- SOCKET ---------- */

    useEffect(() => {
        if (socketBound.current) return;
        socketBound.current = true;

        const onDeviceStatus = (msg) => {
            setRows((prev) =>
                prev.map((r) =>
                    r.imei === msg.imei
                        ? {
                            ...r,
                            deviceStatus: msg.status,
                            lastSeen: msg.timestamp,
                            otaStatus:
                                msg.status === "offline"
                                    ? "BLOCKED"
                                    : r.otaStatus === "BLOCKED"
                                        ? "PENDING"
                                        : r.otaStatus,
                        }
                        : r
                )
            );
        };

        const onPumpHistory = (msg) => {
            const imei = msg?.imei || msg?.data?.imei;
            const payload = msg?.data?.payload || msg?.payload;

            if (!imei || !payload) return;

            const cnxver = payload.CNXVER || "--";
            const cmainver = payload.CMAINVER || "--";

            setRows((prev) =>
                prev.map((r) =>
                    r.imei === imei
                        ? {
                            ...r,
                            version: cnxver,
                            cmainver: cmainver,
                        }
                        : r
                )
            );
        };

        socket.subscribe("device-status", onDeviceStatus);
        socket.subscribe("pump-history-data", onPumpHistory);

        return () => {
            socket.unsubscribe("device-status", onDeviceStatus);
            socket.unsubscribe("pump-history-data", onPumpHistory);
            socketBound.current = false;
        };
    }, []);

    /* ---------- EXCEL ---------- */

    const downloadTemplate = () => {
        const worksheet = XLSX.utils.json_to_sheet([
            { IMEI: "864524072126208", TARGET_VERSION: "3.08" },
        ]);
        const workbook = XLSX.utils.book_new();
        XLSX.utils.book_append_sheet(workbook, worksheet, "OTA_TARGET");
        XLSX.writeFile(workbook, "ota_template.xlsx");
    };


    /* ---------- EXCEL UPLOAD ---------- */


    const handleExcelUpload = async (e) => {
        const file = e.target.files[0];
        if (!file) return;

        const reader = new FileReader();

        reader.onload = async (evt) => {
            const wb = XLSX.read(evt.target.result, { type: "array" });
            const sheet = wb.Sheets[wb.SheetNames[0]];
            const data = XLSX.utils.sheet_to_json(sheet);

            setLoading(true);

            const prepared = await Promise.all(
                data.map(async (r) => {
                    const imei = String(r.IMEI).trim();
                    const targetVersion = String(r.TARGET_VERSION).trim();
                    const dev = deviceMap[imei];
                    const offline = isOffline(dev?.lastHeartbeat);
                    const versionData = await fetchDeviceVersion(imei);

                    return {
                        imei,
                        targetVersion,
                        // Current version
                        version: versionData.cnxver || "--",
                        // Controller version - only shown to itAdmin
                        cmainver: versionData.cmainver || "--",
                        deviceStatus: offline ? "Offline" : "Online",
                        lastSeen: dev?.lastHeartbeat || null,
                        otaInitiatedAt: null,
                        otaStatus: offline ? "BLOCKED" : "PENDING",
                    };
                })
            );

            setRows(prepared);
            setLoading(false);
        };

        reader.readAsArrayBuffer(file);
    };

    const startAutoOTA = async () => {
        try {
            setLoading(true);
            await axios.post("/api/ota/bulk", {
                devices: rows.map((r) => ({
                    imei: r.imei,
                    targetVersion: r.targetVersion,
                })),
            });
        } catch {
            setError("Failed to start Auto OTA");
        } finally {
            setLoading(false);
        }
    };

    //     /* ---------- START AUTO OTA ---------- */

    useEffect(() => {
        const timer = setInterval(async () => {
            try {
                const res = await axios.get("/api/ota/ota/state");
                const backendState = res.data?.data || {};

                setRows(prevRows =>
                    prevRows.map(r => {
                        const s = backendState[r.imei];
                        if (!s) return r;

                        return {
                            ...r,
                            otaStatus: s.status,
                            otaInitiatedAt: s.otaInitiatedAt
                                ? new Date(s.otaInitiatedAt)
                                : r.otaInitiatedAt,
                        };
                    })
                );
            } catch {
                console.warn("OTA poll failed");
            }
        }, 5000);

        return () => clearInterval(timer);
    }, []);


    /* ---------- UI ---------- */

    return (
        <Box
            sx={{
                minHeight: "84.7vh",
                background:
                    "linear-gradient(135deg,#eef2f3 0%,#dfe9f3 100%)",
                p: { xs: 2, md: 5 },
            }}
        >
            {/* HEADER */}
            <Box
                sx={{
                    position: "sticky",
                    top: 0,
                    zIndex: 10,
                    backdropFilter: "blur(10px)",
                    background: "rgba(255,255,255,0.9)",
                    borderRadius: 3,
                    p: 3,
                    mb: 2,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                    display: "flex",
                    alignItems: "center",
                    gap: 2,
                }}
            >
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 3,
                        background:
                            "linear-gradient(135deg,#667eea,#764ba2)",
                        color: "#fff",
                    }}
                >
                    <CloudUploadIcon />
                </Box>

                <Typography variant="h5" fontWeight={700}>
                    OTA / FOTA Management
                </Typography>
            </Box>

            {/* ACTIONS */}
            <Paper
                sx={{
                    p: 3,
                    mb: 3,
                    borderRadius: 3,
                    boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
                    display: "flex",
                    gap: 2,
                    flexWrap: "wrap",
                }}
            >
                <Button
                    variant="outlined"
                    startIcon={<UploadFileIcon />}
                    component="label"
                >
                    Upload Excel
                    <input hidden type="file" onChange={handleExcelUpload} />
                </Button>

                <Button
                    variant="outlined"
                    startIcon={<DownloadIcon />}
                    onClick={downloadTemplate}
                >
                    Download Sample
                </Button>

                <Button
                    variant="contained"
                    startIcon={<RocketLaunchIcon />}
                    disabled={loading || rows.length === 0}
                    onClick={startAutoOTA}
                >
                    {loading ? "Starting..." : "Start Auto OTA"}
                </Button>
            </Paper>

            {error && <Chip label={error} color="error" sx={{ mb: 2 }} />}

            {/* TABLE */}
            {rows.length > 0 && (
                <Paper
                    sx={{
                        borderRadius: 4,
                        overflow: "hidden",
                        boxShadow: "0 20px 50px rgba(0,0,0,0.08)",
                        height: "65vh",
                        display: "flex",
                        flexDirection: "column",
                    }}
                >
                    <Box sx={{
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
                    }}>
                        <Table stickyHeader size="small">
                            <TableHead>
                                <TableRow sx={{ backgroundColor: "#f8fafc" }}>
                                    {[
                                        "S.No",
                                        "IMEI",
                                        "Current Version",
                                        "Targeted Version",
                                        ...(role === "itAdmin" ? ["Controller Version"] : []),
                                        "Device Status",
                                        "Last Seen",
                                        "OTA Initiate Time",
                                        "OTA Status",
                                    ].map((h) => (
                                        <TableCell
                                            key={h}
                                            sx={{
                                                fontWeight: 700,
                                                textTransform: "uppercase",
                                                backgroundColor: "#f8fafc",
                                            }}
                                        >
                                            {h}
                                        </TableCell>
                                    ))}
                                </TableRow>
                            </TableHead>

                            <TableBody>
                                {rows.map((r, i) => (
                                    <TableRow key={r.imei} hover>
                                        <TableCell>{i + 1}</TableCell>
                                        <TableCell>
                                            <Chip
                                                label={r.imei}
                                                sx={{
                                                    fontWeight: 600,
                                                    backgroundColor: "#eef2ff",
                                                    color: "#3730a3",
                                                }}
                                            />
                                        </TableCell>
                                        <TableCell>{r.version}</TableCell>
                                        <TableCell>{r.targetVersion}</TableCell>
                                        {role === "itAdmin" && (
                                            <TableCell>
                                                {r.cmainver || "--"}
                                            </TableCell>
                                        )}
                                        <TableCell
                                            sx={{
                                                color:
                                                    r.deviceStatus === "online"
                                                        ? "#16a34a"
                                                        : "#dc2626",
                                                fontWeight: 600,
                                            }}
                                        >
                                            {r.deviceStatus}
                                        </TableCell>
                                        <TableCell>
                                            {r.lastSeen
                                                ? new Date(r.lastSeen).toLocaleString()
                                                : "--"}
                                        </TableCell>
                                        <TableCell>
                                            {r.otaInitiatedAt
                                                ? new Date(
                                                    r.otaInitiatedAt
                                                ).toLocaleString()
                                                : "--"}
                                        </TableCell>
                                        <TableCell
                                            sx={{
                                                fontWeight: 600,
                                                color:
                                                    r.otaStatus === "DONE"
                                                        ? "#16a34a"
                                                        : r.otaStatus === "FAILED"
                                                            ? "#dc2626"
                                                            : "#f59e0b",
                                            }}
                                        >
                                            {r.otaStatus}
                                        </TableCell>
                                    </TableRow>
                                ))}
                            </TableBody>
                        </Table>
                    </Box>
                </Paper>
            )}
        </Box>
    );
};

export default OtaManagement;