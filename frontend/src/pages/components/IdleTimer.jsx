import { useEffect, useRef } from "react";
import { useNavigate } from "react-router-dom";
 
/**
 * IdleTimer
 * props:
 *  - token: current authToken (string or null)
 *  - onLogout: function to call for logout (should clear localStorage etc.)
 *  - timeoutMs: inactivity timeout in milliseconds (default 10 minutes)
 *
 * Behaviour:
 *  - listens to user events (mousemove, mousedown, keydown, touchstart, scroll)
 *  - updates localStorage.lastActivity with timestamp to sync across tabs
 *  - if inactivity > timeoutMs -> calls onLogout() and navigates to /login
 *  - listens to storage events to sync logout across tabs
 */
export default function IdleTimer({ token, onLogout, timeoutMs = 600000}) {
// export default function IdleTimer({ token, onLogout, timeoutMs = 720000}) {
  const navigate = useNavigate();
  const timeoutRef = useRef(null);
  const lastActivityKey = "lastActivityTimestamp";
  const authKey = "authToken";
 
  // helper to get last activity (fallback to now)
  const getLastActivity = () => {
    const v = localStorage.getItem(lastActivityKey);
    return v ? parseInt(v, 10) : Date.now();
  };
 
  const clearTimer = () => {
    if (timeoutRef.current) {
      clearTimeout(timeoutRef.current);
      timeoutRef.current = null;
    }
  };
 
  const scheduleCheck = () => {
    clearTimer();
    const last = getLastActivity();
    const now = Date.now();
    const diff = now - last;
    const remaining = timeoutMs - diff;
    if (remaining <= 0) {
      // already expired
      doLogout();
      return;
    }
    timeoutRef.current = setTimeout(() => {
      // double-check actual lastActivity (in case storage changed)
      const newLast = getLastActivity();
      if (Date.now() - newLast >= timeoutMs) {
        doLogout();
      } else {
        scheduleCheck(); // reschedule if there was activity
      }
    }, remaining + 50); // small buffer
  };
 
  const updateActivity = () => {
    // write timestamp to localStorage so other tabs see it
    try {
      localStorage.setItem(lastActivityKey, Date.now().toString());
    } catch (e) {
      // ignore
    }
    scheduleCheck();
  };
 
  const doLogout = () => {
    // clear auth in storage and call handler
    try {
      localStorage.removeItem(authKey);
      localStorage.removeItem("role");
      // optionally also clear lastActivity so other tabs see logout
      localStorage.removeItem(lastActivityKey);
    } catch (e) {}
    if (typeof onLogout === "function") onLogout();
    // navigate to login (replace so back button doesn't return)
    try {
      navigate("/login", { replace: true });
    } catch (e) {}
  };
 
  useEffect(() => {
    // only active when token exists
    if (!token) {
      clearTimer();
      return;
    }
 
    // initialize lastActivity if not present
    if (!localStorage.getItem(lastActivityKey)) {
      try {
        localStorage.setItem(lastActivityKey, Date.now().toString());
      } catch (e) {}
    }
 
    // events that count as activity
    const events = ["mousemove", "mousedown", "keydown", "touchstart", "scroll", "wheel"];
    const handler = () => updateActivity();
 
    events.forEach((ev) => window.addEventListener(ev, handler, { passive: true }));
 
    // visibility change: if user returns to tab, update activity
    const visHandler = () => {
      if (!document.hidden) updateActivity();
    };
    document.addEventListener("visibilitychange", visHandler);
 
    // storage event: react to updates from other tabs
    const storageHandler = (e) => {
      if (!e) return;
      if (e.key === lastActivityKey) {
        // other tab had activity -> reschedule
        scheduleCheck();
      } else if (e.key === authKey && !e.newValue) {
        // other tab logged out -> logout here too
        doLogout();
      }
    };
    window.addEventListener("storage", storageHandler);
 
    // start the timer
    scheduleCheck();
 
    return () => {
      clearTimer();
      events.forEach((ev) => window.removeEventListener(ev, handler));
      document.removeEventListener("visibilitychange", visHandler);
      window.removeEventListener("storage", storageHandler);
    };
    // token included so effect restarts when token changes
  }, [token, timeoutMs, onLogout, navigate]);
 
  return null; // no UI
}
 