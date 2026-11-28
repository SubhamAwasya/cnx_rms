import React, { useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useNavigate } from "react-router-dom";
import { APICALLS } from "../../utility/apicall";
import './login.css';
import axios from "axios";
import { Navigate } from "react-router-dom";

const RegisterPage = () => {
  const { t } = useTranslation();
  const [passwordHide, setPasswordHide] = useState(false);
  const [confirmPasswordHide, setConfirmPasswordHide] = useState(false);
  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "admin" // default role
  });
  const [errors, setErrors] = useState({});
  const [isSubmitting, setIsSubmitting] = useState(false);

  const baseURL = import.meta.env.VITE_APP_DEVSERVER === 'true' 
    ? 'http://128.185.150.51:8003/api' 
    : 'http://localhost:8003/api';
  const navigate = useNavigate();

  const roleOptions = [
    { value: "itAdmin", label: "IT Admin" },
    // { value: "admin", label: "Admin" },
    { value: "productionUser", label: "Production User" },
    // { value: "salesUser", label: "Sales User" },
    // { value: "customerUser", label: "Customer User" },
    // { value: "endUser", label: "End User" }
  ];

  const validateForm = () => {
    const newErrors = {};
    
    if (!formData.username.trim()) {
      newErrors.username = t("Username is required");
    }
    
    if (!formData.email.trim()) {
      newErrors.email = t("Email is required");
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = t("Invalid email format");
    }
    
    if (!formData.password) {
      newErrors.password = t("Password is required");
    } else if (formData.password.length < 6) {
      newErrors.password = t("Password must be at least 6 characters");
    }
    
    if (formData.password !== formData.confirmPassword) {
      newErrors.confirmPassword = t("Passwords do not match");
    }
    
    if (!formData.role) {
      newErrors.role = t("Role is required");
    }
    
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!validateForm()) {
      return;
    }
      
    setIsSubmitting(true);

    try {
      const { confirmPassword, ...submitData } = formData;

      const response = await axios.post(`${baseURL}/user/auth/register`, {
        submitData
      });      

      if (response?.data?.success) {
        // Redirect to login with success state
        navigate('/login', { state: { registrationSuccess: true } });
      } else {
        setErrors({ form: response.error || t('Registration failed') });
      }
    } catch (error) {
      console.error('Registration error:', error);
      setErrors({ 
        form: error.response?.data?.error || 
              error.message || 
              t('Registration failed. Please try again.') 
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-form-wrapper">
        <h2 className="auth-title">{t('CREATE ACCOUNT')}</h2>
        {errors.form && (
          <div className="error-message" style={{ textAlign: 'center', marginBottom: '1rem' }}>
            {errors.form}
          </div>
        )}
        <form onSubmit={handleSubmit}>
          <div className="auth-input-group">
            <label htmlFor="username">{t("Username")}</label>
            <input
              className="auth-input"
              type="text"
              id="username"
              name="username"
              value={formData.username}
              placeholder={t("Choose a username")}
              onChange={(e) => setFormData({...formData, username: e.target.value})}
            />
            {errors.username && <span className="error-message">{errors.username}</span>}
          </div>
          
          <div className="auth-input-group">
            <label htmlFor="email">{t("Email")}</label>
            <input
              className="auth-input"
              type="email"
              id="email"
              name="email"
              value={formData.email}
              placeholder={t("Enter your email")}
              onChange={(e) => setFormData({...formData, email: e.target.value})}
            />
            {errors.email && <span className="error-message">{errors.email}</span>}
          </div>
          
         <div className="auth-input-group">
          <label htmlFor="role">{t("Role")}</label>
          <select
            className="auth-select" 
            id="role"
            name="role"
            value={formData.role}
            onChange={(e) => setFormData({...formData, role: e.target.value})}
          >
            {roleOptions.map((option) => (
              <option key={option.value} value={option.value}>
                {t(option.label)}
              </option>
            ))}
          </select>
          {errors.role && <span className="error-message">{errors.role}</span>}
        </div>
          
          <div className="auth-input-group">
            <label htmlFor="password">{t("Password")}</label>
            <div className="password-wrapper">
              <input
                className="auth-input"
                type={passwordHide ? "text" : "password"}
                id="password"
                name="password"
                value={formData.password}
                placeholder={t("Create a password")}
                onChange={(e) => setFormData({...formData, password: e.target.value})}
              />
              <button 
                type="button" 
                className="password-toggle"
                onClick={() => setPasswordHide(!passwordHide)}
              >
                {passwordHide ? "🙈" : "👁️"}
              </button>
            </div>
            {errors.password && <span className="error-message">{errors.password}</span>}
          </div>
          
          <div className="auth-input-group">
            <label htmlFor="confirmPassword">{t("Confirm Password")}</label>
            <div className="password-wrapper">
              <input
                className="auth-input"
                type={confirmPasswordHide ? "text" : "password"}
                id="confirmPassword"
                name="confirmPassword"
                value={formData.confirmPassword}
                placeholder={t("Confirm your password")}
                onChange={(e) => setFormData({...formData, confirmPassword: e.target.value})}
              />
              <button 
                type="button" 
                className="password-toggle"
                onClick={() => setConfirmPasswordHide(!confirmPasswordHide)}
              >
                {confirmPasswordHide ? "🙈" : "👁️"}
              </button>
            </div>
            {errors.confirmPassword && <span className="error-message">{errors.confirmPassword}</span>}
          </div>
          
          <button 
            type="submit" 
            className="auth-button"
            disabled={isSubmitting}
          >
            {isSubmitting ? t("Registering...") : t("Register")}
          </button>
          
          <div className="auth-footer">
            {t("Already have an account?")}
            <Link to="/login" className="auth-link">
              {t("Login here")}
            </Link>
          </div>
        </form>
      </div>
    </div>
  );
};

export default RegisterPage;