// Header.jsx
import React, { useEffect, useState, useCallback } from "react";
import {
  AppBar,
  Toolbar,
  Button,
  IconButton,
  Box,
} from "@mui/material";
import {
  ExitToApp,
  Menu as MenuIcon,
} from "@mui/icons-material";
import { motion } from "framer-motion";
import axios from "axios";

import castLogo from "./assets/test1.png";
import silverLogo from "./assets/247.png";

const MotionButton = motion(Button);

const Header = ({ onLogout, onMenuClick }) => {
  const [logoSrc, setLogoSrc] = useState(null);
  const [logoLoading, setLogoLoading] = useState(true);

  /* ===============================
     LOGO PICKER
  =============================== */
  const pickLogo = useCallback(async () => {
    try {
      setLogoLoading(true);

      const role = (localStorage.getItem("role") || "").toLowerCase();
      const adminType = (localStorage.getItem("adminType") || "").toLowerCase();
      const customerName = (localStorage.getItem("customerName") || "").toLowerCase();
      const customerId = localStorage.getItem("customerId");

      /* ---------- customerUser ---------- */
      if (role === "customeruser" && customerId) {
        try {
          const res = await axios.get(
            `${import.meta.env.VITE_API_BASE_URL || "http://localhost:8003/api"}/customers/basic-list`
          );

          const customers = res.data?.data || [];
          const matched = customers.find(
            (c) => c.customerId === customerId
          );

          if (matched?.logo) {
            setLogoSrc(
              `${import.meta.env.VITE_FILE_BASE_URL || "http://localhost:8003"}/${matched.logo.replace(/\\/g, "/")}`
            );
          } else {
            setLogoSrc(silverLogo);
          }
          return;
        } catch (err) {
          console.error("Customer logo fetch failed", err);
          setLogoSrc(silverLogo);
          return;
        }
      }

      /* ---------- itAdmin ---------- */
      if (role === "itadmin") {
        setLogoSrc(castLogo);
        return;
      }

      /* ---------- silver admin ---------- */
      if (adminType.includes("silver") || customerName.includes("silver")) {
        setLogoSrc(silverLogo);
        return;
      }

      /* ---------- default ---------- */
      setLogoSrc(castLogo);

    } catch (err) {
      console.error("pickLogo error", err);
      setLogoSrc(castLogo);
    } finally {
      setLogoLoading(false);
    }
  }, []);

  /* ===============================
     INIT + STORAGE LISTENER
  =============================== */
  useEffect(() => {
    pickLogo();

    const onStorage = (e) => {
      if (
        !e.key ||
        ["authToken", "role", "adminType", "customerId", "customerName"].includes(e.key)
      ) {
        pickLogo();
      }
    };

    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, [pickLogo]);

  /* ---------- image fallback ---------- */
  const handleImgError = (e) => {
    e.currentTarget.onerror = null;
    setLogoSrc(castLogo);
  };

  /* ---------- logout ---------- */
  const handleLogout = () => {
    localStorage.clear();
    sessionStorage.clear();
    if (onLogout) onLogout();
  };

  return (
    <AppBar
      position="sticky"
      elevation={0}
      sx={{

        // background: "linear-gradient(299deg, #edeffd 0%, #acb6fa 100%)",
        background: "linear-gradient(135deg, #EEF2FF 0%, #F5F3FF 50%, #EDE9FE 100%)",
        borderBottom: "1px solid #e0e6f5",
        backdropFilter: "blur(10px)",
      }}
    >
      <Toolbar
        sx={{
          minHeight: "72px",
          px: 3,
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          position: "relative",
        }}
      >
        {/* ---------- LEFT ---------- */}
        <Box sx={{ display: "flex", alignItems: "center" }}>
          <IconButton
            size="large"
            edge="start"
            onClick={onMenuClick}
            sx={{
              color: "#4F6FEA",
              "&:hover": {
                backgroundColor: "#eef2ff",
              },
            }}
          >
            <MenuIcon fontSize="large" />
          </IconButton>
        </Box>

        {/* ---------- CENTER LOGO ---------- */}
        <Box
          sx={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            background: "#000-",
          }}
        >
          {!logoLoading && logoSrc && (
            <Box
              component="img"
              src={logoSrc}
              alt="Logo"
              onError={handleImgError}
              sx={{
                height: 42,
                maxWidth: 240,
                objectFit: "contain",
                transition: "0.3s",
              }}
            />
          )}
        </Box>

        {/* ---------- RIGHT ---------- */}
        <Box sx={{ display: "flex", alignItems: "center", gap: 1 }}>
          <MotionButton
            onClick={handleLogout}
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.97 }}
            variant="contained"
            startIcon={<ExitToApp />}
            sx={{
              background:
                "linear-gradient(135deg, rgb(255, 0, 51) 0%, #e45151 100%)",
              color: "#fff",
              borderRadius: "12px",
              textTransform: "none",
              fontWeight: 600,
              fontSize: "0.95rem",
              px: 3,
              py: 1,
              boxShadow:
                "0 6px 20px rgba(255,94,98,0.4)",
              "&:hover": {
                background:
                  "linear-gradient(135deg,#ff7b4d,#ff3b5c)",
              },
            }}
          >
            Logout
          </MotionButton>
        </Box>
      </Toolbar>
    </AppBar>
  );
};

export default Header;