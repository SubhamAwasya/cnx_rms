import React, { useState, useEffect } from "react";
import {
    Box,
    Grid,
    Card,
    Typography,
    TextField,
    Button,
    MenuItem,
    Divider
} from "@mui/material";
import {
    Bolt,
    Speed,
    AccessTime,
    ConfirmationNumber,
    PhoneAndroid,
    Schedule,
    Water,
    Opacity,
    ElectricBolt,
} from "@mui/icons-material";
import MultilineChartIcon from '@mui/icons-material/MultilineChart';
import { useRef } from "react";
import dayjs from "dayjs";
import axios from "axios";
import Highcharts from "highcharts";
import HighchartsReactImport from "highcharts-react-official";
const HighchartsReact =
    HighchartsReactImport?.default ??
    HighchartsReactImport?.HighchartsReact ??
    HighchartsReactImport;

import { MapContainer, TileLayer, Marker, Popup } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useParams } from "react-router-dom";



import HighchartsMore from "highcharts/highcharts-more";
import SolidGauge from "highcharts/modules/solid-gauge";


if (typeof HighchartsMore === "function") {
    HighchartsMore(Highcharts);
} else if (HighchartsMore?.default) {
    HighchartsMore.default(Highcharts);
}

if (typeof SolidGauge === "function") {
    SolidGauge(Highcharts);
} else if (SolidGauge?.default) {
    SolidGauge.default(Highcharts);
}


Highcharts.setOptions({
    time: {
        useUTC: false
    }
});


// ===== FIX LEAFLET =====
delete L.Icon.Default.prototype._getIconUrl;
L.Icon.Default.mergeOptions({
    iconRetinaUrl:
        "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
    iconUrl:
        "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
    shadowUrl:
        "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
});

export default function Managedata() {
    const [latestData, setLatestData] = useState(null);
    const [graphData, setGraphData] = useState([]);
    const [loading, setLoading] = useState(false);
    const { imei } = useParams();
    const imeiNumber = imei;
    const [mapType, setMapType] = useState("normal");
    const chartRef = useRef();
    const [startDate, setStartDate] = useState(dayjs().subtract(3, "day"));
    const [endDate, setEndDate] = useState(dayjs());
    const locationCache = useRef({});


    const dmmToDecimal = (val) => {
        if (val == null) return undefined;

        if (typeof val === "number" && Number.isFinite(val)) {
            return val;
        }

        if (typeof val !== "string") return undefined;

        let s = val.trim().toUpperCase();
        if (!s) return undefined;

        let hemi = null;
        const last = s.slice(-1);

        if (/[NSEW]/.test(last)) {
            hemi = last;
            s = s.slice(0, -1);
        }

        s = s.replace(/[^\d.]/g, "");
        if (!s) return undefined;

        const num = parseFloat(s);
        if (!Number.isFinite(num)) return undefined;

        const parts = s.split(".");

        if (parts[0].length <= 2) {
            return hemi === "S" || hemi === "W" ? -Math.abs(num) : num;
        }

        else if (parts[0].length === 3) {
            const degrees = parseInt(num / 10);
            const minutes = num - degrees * 10;
            let decimal = degrees + minutes / 60;
            if (hemi === "S" || hemi === "W") decimal = -decimal;
            return Number(decimal.toFixed(6));
        }

        else if (parts[0].length === 4) {
            const degrees = parseInt(num / 100);
            const minutes = num - degrees * 100;
            let decimal = degrees + minutes / 60;
            if (hemi === "S" || hemi === "W") decimal = -decimal;
            return Number(decimal.toFixed(6));
        }
    };

    const extractLatLng = (payload) => {
        const rawLat = payload?.CLAT ?? payload?.LAT;
        const rawLng = payload?.CLONG ?? payload?.LONG;

        const lat = dmmToDecimal(rawLat);
        const lng = dmmToDecimal(rawLng);

        if (!Number.isFinite(lat) || !Number.isFinite(lng)) return null;
        if (lat < -90 || lat > 90 || lng < -180 || lng > 180) return null;

        return { lat, lng };
    };

    const location = extractLatLng(latestData);

    const lat = location?.lat || 22.691287;
    const lng = location?.lng || 75.787283;

    const voltage = Number(latestData?.CGRIDVOL) || 0;
    const current = Number(latestData?.CGRIDCUR) || 0;
    const power = Number(latestData?.CGRIDPOW) || 0;
    const frequency = Number(latestData?.CGRIDFREQ) || 0;
    const pvPower = Number(latestData?.DCKW1) || 0;

    // const rpm = frequency ? Math.round(frequency * 30) : 0;
    // const rpmGaugeOptions = useMemo(() => ({
    //     chart: {
    //         type: "gauge",
    //         height: 252,
    //         backgroundColor: "transparent",
    //     },
    //     credits: {
    //         enabled: false
    //     },
    //     title: {
    //         text: "RPM",
    //         style: {
    //             fontSize: "14px",
    //             fontWeight: "bold",
    //             color: "#252525"
    //         }
    //     },
    //     pane: {
    //         startAngle: -90,
    //         endAngle: 90,
    //         center: ["50%", "80%"],
    //         size: "100%",
    //         background: null
    //     },
    //     yAxis: {
    //         min: 0,
    //         max: 6000,
    //         tickInterval: 1000,
    //         tickWidth: 2,
    //         tickLength: 5,
    //         tickColor: "#333",
    //         minorTickWidth: 0,
    //         lineWidth: 0,
    //         labels: {
    //             distance: 15,
    //             style: {
    //                 fontSize: "12px",
    //                 color: "#333"
    //             }
    //         },
    //         plotBands: [
    //             { from: 0, to: 2500, color: "#4be94b", thickness: 20 },
    //             { from: 2500, to: 4500, color: "#f5f51e", thickness: 20 },
    //             { from: 4500, to: 6000, color: "#ff0000", thickness: 20 }
    //         ]
    //     },
    //     series: [{
    //         name: "RPM",
    //         data: [rpm],
    //         dial: {
    //             radius: "85%",
    //             backgroundColor: "#ff0000",
    //             baseWidth: 6,
    //             topWidth: 2
    //         },
    //         pivot: {
    //             backgroundColor: "#ff0000",
    //             radius: 4
    //         },
    //         dataLabels: {
    //             borderWidth: 0,
    //             y: 20,
    //             style: {
    //                 fontSize: "16px",
    //                 fontWeight: "bold",
    //                 color: "#2600fd"
    //             },
    //             formatter: function () {
    //                 return `${Math.round(this.y)} RPM`;
    //             }
    //         }
    //     }]
    // }), [rpm]);

    const getRPMStyleGauge = (label, value, max, unit, color) => ({
        chart: {
            type: "gauge",
            height: 250,
            backgroundColor: "transparent",
        },
        credits: {
            enabled: false
        },
        title: {
            text: label,
            style: {
                fontSize: "14px",
                fontWeight: "bold",
                color: "#252525"
            }
        },

        pane: {
            startAngle: -90,
            endAngle: 90,
            center: ["50%", "80%"],
            size: "100%",
            background: null
        },

        yAxis: {
            min: 0,
            max: max,
            tickInterval: max / 4,
            tickWidth: 2,
            tickLength: 5,
            tickColor: "#333",
            minorTickWidth: 0,
            lineWidth: 0,

            labels: {
                distance: 15,
                style: {
                    fontSize: "12px",
                    color: "#333"
                }
            },

            plotBands: [
                { from: 0, to: max * 0.5, color: "#4be94b", thickness: 20 },
                { from: max * 0.5, to: max * 0.75, color: "#f5f51e", thickness: 20 },
                { from: max * 0.75, to: max, color: "#ff0033", thickness: 20 }
            ]
        },

        series: [{
            data: [value],
            color: color,

            custom: {
                unit: unit
            },

            dial: {
                radius: "85%",
                backgroundColor: color,
                baseWidth: 6,
                topWidth: 2,
            },

            pivot: {
                backgroundColor: color,
                radius: 4
            },

            dataLabels: {
                useHTML: true,
                borderWidth: 0,
                y: 20,
                formatter: function () {
                    return `
                    <div style="
                        text-align:center;
                        font-size:16px;
                        font-weight:bold;
                        color:${this.series.color};
                        text-shadow:none;
                    ">
                        ${Math.round(this.y)} ${this.series.options.custom.unit}
                    </div>
                `;
                }
            }
        }]
    });

    const allParameters = [
        { key: "pvVoltage", label: "PV Voltage (V)", color: "#ff0004" },
        { key: "pvCurrent", label: "PV Current (A)", color: "#0026ff" },
        { key: "pvPower", label: "PV Power (kW)", color: "#ffa801" },
        { key: "gridVoltage", label: "Grid Voltage (V)", color: "#00ff0d" },
        { key: "gridCurrent", label: "Grid Current (A)", color: "#ff9900" },
        { key: "gridFrequency", label: "Grid Frequency (Hz)", color: "#d900ff" },
        { key: "gridPower", label: "Grid Power (kW)", color: "#30a313" },
        { key: "temp", label: "Inverter Temp (°C)", color: "#663e3e" },
        { key: "todayEnergy", label: "Today Generated Energy (kWh)", color: "#00bcd4" },
        { key: "lifetimeEnergy", label: "Lifetime Generated Energy (kWh)", color: "#4caf50" },
        { key: "monthlyEnergy", label: "Monthly Generated Energy (kWh)", color: "#10b981" },
        { key: "todayRunHours", label: "Today Running Hour (Hr)", color: "#ff9800" },
        { key: "lifetimeRunHours", label: "Lifetime Running Hours (Hr)", color: "#ffc107" },
    ];

    const [selectedParams, setSelectedParams] = useState(
        allParameters.map(p => p.key)
    );


    const baseURL =
        import.meta.env.VITE_APP_DEVSERVER === "true"
            ? "http://128.185.150.51:8003/api"
            : "http://localhost:8003/api";

    // ================= FETCH DATA =================
    const fetchLatestData = async () => {
        try {
            setLoading(true);

            const token = localStorage.getItem("authToken");

            const response = await axios.get(`${baseURL}/pump-history-data`, {
                params: {
                    search: imeiNumber,
                    page: 1,
                    limit: 1,
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = response?.data?.data?.[0];

            if (data) {
                setLatestData(data.payload);
            }
        } catch (err) {
            console.error("Dashboard API error:", err);
        } finally {
            setLoading(false);
        }
    };


    const fetchGraphData = async () => {
        try {
            const token = localStorage.getItem("authToken");

            const response = await axios.get(`${baseURL}/pump-history-data`, {
                params: {
                    search: imeiNumber,
                    page: 1,
                    limit: 10000,
                    startDate: startDate.startOf("day").toISOString(),
                    endDate: endDate.endOf("day").toISOString(),
                },
                headers: {
                    Authorization: `Bearer ${token}`,
                },
            });

            const data = response?.data?.data || [];

            const formatted = data.map(item => {
                const p = item.payload;
                const d = dayjs(p.TIMESTAMP, "YYYY-MM-DD HH:mm:ss").toDate();

                return {
                    time: d.getTime(),
                    date: dayjs(p.TIMESTAMP).format("YYYY-MM-DD"),
                    pvVoltage: Number(p.DCV1) || 0,
                    pvCurrent: Number(p.DCI1) || 0,
                    pvPower: Number(p.DCKW1) || 0,
                    gridVoltage: Number(p.CGRIDVOL) || 0,
                    gridCurrent: Number(p.CGRIDCUR) || 0,
                    gridFrequency: Number(p.CGRIDFREQ) || 0,
                    gridPower: Number(p.CGRIDPOW) || 0,
                    temp: Number(p.TEMP) || 0,
                    todayEnergy: Number(p.TKWH) || 0,
                    lifetimeEnergy: Number(p.LKWH) || 0,
                    monthlyEnergy: Number(p.CMGENEN) || 0,
                    todayRunHours: Number(p.TON) || 0,
                    lifetimeRunHours: Number(p.LON) || 0,
                };
            });

            formatted.sort((a, b) => a.time - b.time);

            // ===== ADD GAP LOGIC HERE =====
            let withGaps = [];

            for (let i = 0; i < formatted.length; i++) {
                withGaps.push(formatted[i]);

                if (i < formatted.length - 1) {
                    const current = formatted[i];
                    const next = formatted[i + 1];

                    if (current.date !== next.date) {
                        withGaps.push({
                            time: current.time + (60 * 60 * 1000),
                            pvVoltage: null,
                            pvCurrent: null,
                            pvPower: null,
                            gridVoltage: null,
                            gridCurrent: null,
                            gridFrequency: null,
                            gridPower: null,
                            temp: null,
                            todayEnergy: null,
                            lifetimeEnergy: null,
                            monthlyEnergy: null,
                            todayRunHours: null,
                            lifetimeRunHours: null,
                        });
                    }
                }
            }

            setGraphData(withGaps);

        } catch (err) {
            console.error("Graph API error:", err);
        }
    };

    useEffect(() => {
        fetchLatestData();
        fetchGraphData();
    }, [imeiNumber, startDate, endDate]);

    // ================= CARDS =================

    const cards = [
        { title: "Last Update", value: latestData?.TIMESTAMP ? dayjs(latestData.TIMESTAMP).format("DD-MM-YYYY HH:mm") : "-", icon: <AccessTime /> },
        {
            title: "Device Serial No.",
            value: latestData?.ASN_31 ?? "-",
            icon: <ConfirmationNumber />,
        },
        {
            title: "IMEI", value: latestData?.IMEI || "-", icon: <PhoneAndroid />,
        },
        // {
        //     title: "Today On Time (Hr)",
        //     value: latestData?.TON ?? "-",
        //     icon: <Schedule />,
        // },
        // {
        //     title: "Monthly Generated Energy (kWh)",
        //     value: latestData?.CMGENEN ?? "-",
        //     icon: <Water />,
        // },
        // {
        //     title: "Today Generated Energy (kWh)",
        //     value: latestData?.TKWH ?? "-",
        //     icon: <Bolt />,
        // },
        // {
        //     title: "Lifetime Running Hours (Hr)",
        //     value: latestData?.LON ?? "-",
        //     icon: <Speed />,
        // },
        // {
        //     title: "PV Power (kW)",
        //     value: latestData?.DCKW1 ?? "-",
        //     icon: <Opacity />,
        // },
        // {
        //     title: "Lifetime Generated Energy (kWh)",
        //     value: latestData?.LKWH ?? "-",
        //     icon: <ElectricBolt />,
        // },
    ];

    // const [startDate] = useState(dayjs());
    const dynamicSeries = allParameters
        .filter(param => selectedParams.includes(param.key))
        .map(param => ({
            name: param.label,
            data: graphData.map(d => [d.time, d[param.key]]),
            color: param.color,
        }));



    useEffect(() => {
        if (!graphData.length) {
            console.log("No graph data yet");
            return;
        }

        const chart = chartRef.current?.chart;

        if (!chart) {
            console.log(" Chart not ready");
            return;
        }

        console.log(" Setting extremes AFTER data load");

        const last = graphData[graphData.length - 1].time;
        const min = last - (3 * 24 * 60 * 60 * 1000);
        const max = last;

        console.log(" Min:", new Date(min));
        console.log(" Max:", new Date(max));

        chart.xAxis[0].setExtremes(min, max);

    }, [graphData]);


    const lineOptions = {
        chart: {
            type: "spline",
            height: 350,
            zoomType: "x",
            backgroundColor: "transparent",
        },

        credits: {
            enabled: false
        },
        title: {
            text: null
        },

        xAxis: {
            type: "datetime",
            tickInterval: 3 * 3600 * 1000,
            labels: {
                formatter: function () {
                    const d = dayjs(this.value);
                    const ticks = this.axis.tickPositions;
                    const index = ticks.indexOf(this.value);
                    if (
                        index === 0 ||
                        dayjs(ticks[index - 1]).format("YYYY-MM-DD") !== d.format("YYYY-MM-DD")
                    ) {
                        return d.format("DD MMM");
                    }
                    return d.format("HH:mm");
                }
            }
        },
        tooltip: {
            shared: true,
            xDateFormat: "%d-%m-%Y %H:%M:%S"
        },

        series: dynamicSeries
    };

    const barOptions = {
        chart: { type: "column", height: 320, backgroundColor: "transparent" },
        credits: { enabled: false },
        title: { text: "" },
        xAxis: { categories: [""] },
        yAxis: { title: { text: "" } },
        tooltip: { shared: true },
        series: [
            {
                name: "Lifetime Generated Energy (kWh)",
                data: [Number(latestData?.LKWH) || 0],
                color: "#00e676"
            },
            {
                name: "Lifetime Running Hours (Hr)",
                data: [Number(latestData?.LON) || 0],
                color: "#ff9800"
            },
        ],
    };


    const [placeName, setPlaceName] = useState("");

    const getPlaceName = async (lat, lng) => {
        const key = `${lat}-${lng}`;
        if (locationCache.current[key]) {
            setPlaceName(locationCache.current[key]);
            return;
        }
        try {
            const res = await axios.get(
                `https://nominatim.openstreetmap.org/reverse`,
                {
                    params: {
                        lat,
                        lon: lng,
                        format: "json",
                    },
                }
            );
            const fullAddress = res.data.display_name;
            locationCache.current[key] = fullAddress;
            setPlaceName(fullAddress);
        } catch (err) {
            console.error("Location fetch error:", err);
        }
    };


    useEffect(() => {
        if (lat && lng) {
            getPlaceName(lat, lng);
        }
    }, [lat, lng]);

    return (
        <Box
            sx={{
                p: 5,
                minHeight: "100vh",
                background: "linear-gradient(135deg, #eef2f3 0%, #dfe9f3 100%)",
                "& .MuiCard-root h3, & .MuiCard-root h6, & .MuiCard-root p": {
                    color: "#1e293b !important",
                }
            }}
        >
            {/* ===== HEADER ===== */}

            <Box sx={{ display: "flex", alignItems: "center", gap: 2, mb: 4 }}>
                <Box
                    sx={{
                        p: 1.5,
                        borderRadius: 3,
                        background: "linear-gradient(135deg,#667eea,#764ba2)",
                        color: "#fff",
                    }}
                >
                    <MultilineChartIcon />
                </Box>

                <Box>
                    <Typography variant="h5" fontWeight={700}>
                        Maintenance
                    </Typography>
                    <Typography variant="body2" color="text.secondary">
                        Graphical Data Monitoring System
                    </Typography>
                </Box>
            </Box>


            <Divider
                sx={{
                    border: "none",
                    background: "linear-gradient(135deg,#667eea,#764ba2)",
                    height: "2px",
                    mb: 3,
                }}
            />

            {/* ===== CARDS ===== */}
            <Grid container spacing={2}>
                {cards.map((item, i) => (
                    <Grid item xs={12} sm={6} md={4} key={i}>
                        <Card
                            sx={{
                                p: 2,
                                borderRadius: 1,
                                display: "flex",
                                alignItems: "center",
                                gap: 2,
                                background: "#ffffff",
                                boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
                                transition: "0.3s",
                                "&:hover": {
                                    transform: "translateY(-5px)",
                                    boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
                                },
                            }}
                        >
                            <Box
                                sx={{
                                    p: 1.5,
                                    borderRadius: 1,
                                    background: "linear-gradient(135deg, #48f3ff, #4a81fb)",
                                    color: "#fff",
                                }}
                            >
                                {item.icon}
                            </Box>

                            <Box>
                                <Typography variant="body2" color="text.secondary" style={{ fontWeight: "bold" }}>
                                    {item.title}
                                </Typography>
                                <Typography variant="h6" fontWeight="bold">
                                    {item.value}
                                </Typography>
                            </Box>
                        </Card>
                    </Grid>
                ))}
            </Grid>

            {/* ===== MOTOR ===== */}

            <Card
                sx={{
                    mt: 3,
                    p: 3,
                    borderRadius: 1,
                    bgcolor: "#ffffff",
                    boxShadow: "0 6px 20px rgba(0,0,0,0.08)",
                    transition: "0.3s",
                    "&:hover": {
                        transform: "translateY(-5px)",
                        boxShadow: "0 12px 30px rgba(0,0,0,0.15)",
                    },
                }}
            >
                <Typography fontWeight="bold" mb={8} >
                    Inverter Parameters
                </Typography>

                <Grid container spacing={3} justifyContent="center" alignItems="center" >
                    <Grid container spacing={3} justifyContent="center" alignItems="center">
                        <Grid item xs={6} md={2.4}>
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={getRPMStyleGauge("Grid Voltage", voltage, 600, "V", "#00aeff")}
                            />
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={getRPMStyleGauge("Grid Current", current, 40, "A", "#ff8800")}
                            />
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={getRPMStyleGauge("Grid Power", power, 20, "kW", "#6d54fc")}
                            />
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={getRPMStyleGauge("Grid Frequency", frequency, 100, "Hz", "#e040fb")}
                            />
                        </Grid>
                        <Grid item xs={6} md={2.4}>
                            <HighchartsReact
                                highcharts={Highcharts}
                                options={getRPMStyleGauge("PV Power", pvPower, 15, "kW", "#ffa801")}
                            />
                        </Grid>
                    </Grid>
                </Grid>
            </Card>

            {/* ===== FILTER BAR ===== */}
            <Card sx={{ mt: 3, p: 3, borderRadius: 1 }} >

                <Box display="flex" gap={2} alignItems="center" >
                    <TextField
                        select
                        size="small"
                        SelectProps={{
                            multiple: true,
                            value: selectedParams,
                            renderValue: (selected) => `${selected.length} Parameters Selected`
                        }}
                        onChange={(e) => {
                            const value = e.target.value;
                            if (value.includes("all")) return;
                            setSelectedParams(value);
                        }}
                    >
                        {/* Select All */}
                        <MenuItem
                            value="all"
                            onClick={() => {
                                if (selectedParams.length === allParameters.length) {
                                    setSelectedParams([]);
                                } else {
                                    setSelectedParams(allParameters.map(p => p.key));
                                }
                            }}
                        >
                            <input
                                type="checkbox"
                                checked={selectedParams.length === allParameters.length}
                                readOnly
                                style={{ marginRight: 8 }}
                            />
                            <b>All Parameters</b>
                        </MenuItem>

                        {/* Divider */}
                        <Divider />

                        {/* Parameters */}
                        {allParameters.map(param => (
                            <MenuItem key={param.key} value={param.key}>
                                <input
                                    type="checkbox"
                                    checked={selectedParams.includes(param.key)}
                                    readOnly
                                    style={{ marginRight: 8 }}
                                />
                                {param.label}
                            </MenuItem>
                        ))}

                    </TextField>
                    <Box display="flex" gap={2} alignItems="center" >

                        <TextField
                            // component="label"
                            variant="outlined"
                            label="Start Date"
                            type="date"
                            size="small"
                            value={startDate.format("YYYY-MM-DD")}
                            onChange={(e) => {
                                const newStart = dayjs(e.target.value);

                                // max 3 days window
                                const maxEnd = newStart.add(2, "day");

                                setStartDate(newStart);

                                if (endDate.isAfter(maxEnd)) {
                                    setEndDate(maxEnd);
                                }
                            }}
                            InputLabelProps={{ shrink: true }}
                        />

                        <TextField
                            label="End Date"
                            type="date"
                            size="small"
                            value={endDate.format("YYYY-MM-DD")}
                            onChange={(e) => {
                                const newEnd = dayjs(e.target.value);

                                if (newEnd.diff(startDate, "day") > 2) {
                                    alert("Max 3 days allowed");
                                    return;
                                }

                                setEndDate(newEnd);
                            }}
                            inputProps={{
                                min: startDate.format("YYYY-MM-DD"),
                                max: startDate.add(2, "day").format("YYYY-MM-DD")
                            }}
                            InputLabelProps={{ shrink: true }}
                        />

                    </Box>
                </Box>

            </Card>
            {/* ===== LINE CHART ===== */}
            <Card sx={{ mt: 3, p: 2, borderRadius: 1 }}>
                <Typography fontWeight="bold" mb={2}>
                    Parameters
                </Typography>
                <HighchartsReact
                    highcharts={Highcharts}
                    options={lineOptions}
                    ref={chartRef}
                />
            </Card>

            {/* ===== BOTTOM ===== */}
            <Grid container spacing={2} mt={1}>
                <Grid item xs={12} md={8}>
                    <Card sx={{ p: 2, borderRadius: 1 }}>
                        <Typography fontWeight="bold" mb={2}>
                            Totalizer
                        </Typography>
                        <HighchartsReact highcharts={Highcharts} options={barOptions} />
                    </Card>
                </Grid>

                {/* <Grid item xs={12} md={4}>
                    <Card sx={{ p: 2, borderRadius: 1 }}>
                        <Typography fontWeight="bold" display="flex" justifyContent="space-between">
                            Location



                            <Box display="flex" gap={1} mb={1}>
                                <Button
                                    size="small"
                                    variant={mapType === "normal" ? "contained" : "outlined"}
                                    onClick={() => setMapType("normal")}
                                >
                                    Map
                                </Button>

                                <Button
                                    size="small"
                                    variant={mapType === "satellite" ? "contained" : "outlined"}
                                    onClick={() => setMapType("satellite")}
                                >
                                    Satellite
                                </Button>
                            </Box>
                        </Typography>
                        {location ? (
                            <MapContainer
                                center={[lat, lng]}
                                zoom={12}
                                style={{ height: "320px", borderRadius: "12px" }}
                            >
                                <TileLayer
                                    url={
                                        mapType === "satellite"
                                            ? "https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}"
                                            : "https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
                                    }
                                />

                                <Marker position={[lat, lng]}>
                                    <Popup>
                                        {placeName ? placeName : "Fetching location..."} <br />
                                        IMEI: {imei} <br />
                                        Serial No: {latestData?.ASN_31}
                                    </Popup>
                                </Marker>
                            </MapContainer>
                        ) : (
                            <Typography>No Location Data</Typography>
                        )}
                    </Card>
                </Grid> */}
            </Grid>
        </Box>
    );
}