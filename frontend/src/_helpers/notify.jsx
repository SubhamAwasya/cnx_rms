import { toast } from "react-toastify";
import './notify.css';

/**
 *
 * @param {String} [message]
 * @param {String | 'success' | 'error' | 'warning' | 'info'} [type]
 */
export function notify(message = "", type = "success") {
  return toast[type](message, {
    position: "top-right",
    autoClose: 1000,
    hideProgressBar: true,
    // closeOnClick: true,
    // pauseOnHover: true,
    // draggable: true,
    // closeButton: false,
  });
}

export function notifyStock(message = "", type = "blue-toast") {
  return toast['dark'](message, {
    position: "top-right",
    autoClose: 1000,
    hideProgressBar: true,
    className: type,
    // closeOnClick: true,
    // pauseOnHover: true,
    // draggable: true,
    // closeButton: false,
  });
}

const toastId = "holdingAmountNotification";
export function notifyHoldingAmount(message) {
  if (!toast.isActive(toastId)) {
  
      // const audio = new Audio("/notification.mp3").play();
      // audio.play().catch((err) => console.error("Error playing sound:", err));
  
    toast.error(
      <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
        <span style={{ fontSize: "20px" }}>⚠️</span>
        <div>
          <strong>Notification of current holding amount</strong>
          <p style={{ margin: 0, fontSize: "14px" }}>{`The amount you curretly hold is less than ${message}`}</p>
        </div>
      </div>,
      {
        toastId, // Assign a unique ID to this toast
        position: "bottom-right",
        autoClose: false, // The toast will not close automatically
        hideProgressBar: true,
        closeOnClick: true,
        pauseOnHover: true,
        draggable: true,
        icon: false,
        style: {
          backgroundColor: "#b14444", // Dark red background
          color: "white",
          borderRadius: "8px",
          padding: "10px",
          maxWidth: "300px",
        },
      }
    );
  }
}