import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import './login.css';
import axios from "axios";

const LoginPage = ({ setToken, setRole }) => {
  const { t } = useTranslation();
  const [passwordHide, setPasswordHide] = useState(false);
  const [formData, setFormData] = useState({
    email: "",
    password: ""
  });
  const [errors, setErrors] = useState({});
  const navigate = useNavigate();

  const baseURL =
    import.meta.env.VITE_APP_DEVSERVER === "true"
      ? "http://128.185.150.51:8003/api"
      : "http://localhost:8003/api";

  const handleSubmit = async (e) => {
    e.preventDefault();
    setErrors({});

    try {
      const response = await axios.post(`${baseURL}/user/auth/login`, {
        formData,
      });

      if (response?.data?.success) {
        const { token, user } = response.data;

        localStorage.setItem("authToken", token);

        localStorage.setItem("role", user?.role || "");
        localStorage.setItem(
          "userName",
          user?.userName || user?.name || ""
        );
        localStorage.setItem("email", user?.email || "");

        // ADMIN & IT ADMIN
        if (user?.role === "admin" || user?.role === "itAdmin") {
          localStorage.setItem("adminId", user?.adminId || "");
          localStorage.setItem("adminType", user?.adminType || "");
        }

        // CUSTOMER
        if (user?.role === "customerUser") {
          localStorage.setItem("customerName", user?.customerName || "");
          localStorage.setItem("customerId", user?.customerId || "");
        }

        if (typeof setToken === "function") setToken(token);
        if (typeof setRole === "function") setRole(user?.role || "");

        navigate("/dashboard");
      }

      else {
        setErrors({ form: t("Login failed") });
      }
    } catch (error) {
      console.error("Login error:", error);

      if (error.response?.status === 401) {
        setErrors({
          form: t("Invalid email or password"),
          email: true,
          password: true,
        });
      } else {
        setErrors({
          form:
            error.response?.data?.message ||
            error.message ||
            t("Login failed. Please try again."),
        });
      }
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-wrapper">
        <h2 className="auth-title">{t("RMS")}</h2>

        <form onSubmit={handleSubmit}>
          <div className="auth-input-group">
            <label htmlFor="email">{t("Email")}</label>
            <input
              className="auth-input"
              type="text"
              id="email"
              name="email"
              placeholder={t("Enter your email")}
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
            />
            {errors.email && (
              <span className="error-message">{errors.email}</span>
            )}
          </div>

          <div className="auth-input-group">
            <label htmlFor="password">{t("Password")}</label>
            <div className="password-wrapper">
              <input
                className="auth-input"
                type={passwordHide ? "text" : "password"}
                id="password"
                name="password"
                placeholder={t("Enter your password")}
                value={formData.password}
                onChange={(e) =>
                  setFormData({ ...formData, password: e.target.value })
                }
              />
              <button
                type="button"
                className="password-toggle"
                onClick={() => setPasswordHide(!passwordHide)}
              >
                {passwordHide ? "" : ""}
              </button>
            </div>
            {errors.password && (
              <span className="error-message">{errors.password}</span>
            )}
          </div>

          <button type="submit" className="auth-button">
            {t("Login")}
          </button>

          {errors.form && (
            <p style={{ color: "red", marginTop: 10 }}>{errors.form}</p>
          )}

          {/* Register link untouched, as requested */}
          {/* <div className="auth-footer">
            {t("Don't have an account?")}
            <Link to="/register" className="auth-link">
              {t("Register here")}
            </Link>
          </div> */}
        </form>
      </div>
    </div>
  );
};

export default LoginPage;
