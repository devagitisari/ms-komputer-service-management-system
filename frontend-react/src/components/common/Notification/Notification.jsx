import { useEffect, useState } from "react";
import { FaCheckCircle, FaExclamationCircle, FaInfoCircle, FaTimes } from "react-icons/fa";
import { NOTIFICATION_EVENT } from "../../../utils/notification";
import "./Notification.css";

const icons = {
  success: FaCheckCircle,
  error: FaExclamationCircle,
  info: FaInfoCircle,
};

export const NotificationContainer = () => {
  const [notifications, setNotifications] = useState([]);

  useEffect(() => {
    const handleNotification = (event) => {
      const notification = event.detail;
      setNotifications((current) => [...current, notification]);

      window.setTimeout(() => {
        setNotifications((current) =>
          current.filter((item) => item.id !== notification.id)
        );
      }, notification.duration || 4000);
    };

    window.addEventListener(NOTIFICATION_EVENT, handleNotification);
    return () => window.removeEventListener(NOTIFICATION_EVENT, handleNotification);
  }, []);

  const dismiss = (id) => {
    setNotifications((current) => current.filter((item) => item.id !== id));
  };

  return (
    <div className="notification-stack" aria-live="polite" aria-relevant="additions">
      {notifications.map((notification) => {
        const Icon = icons[notification.type] || FaInfoCircle;

        return (
          <div
            key={notification.id}
            className={`notification-toast notification-${notification.type}`}
            role={notification.type === "error" ? "alert" : "status"}
          >
            <Icon className="notification-icon" />
            <div className="notification-content">
              {notification.title && (
                <strong className="notification-title">{notification.title}</strong>
              )}
              {notification.message && (
                <p className="notification-message">{notification.message}</p>
              )}
            </div>
            <button
              type="button"
              className="notification-close"
              onClick={() => dismiss(notification.id)}
              aria-label="Tutup notifikasi"
            >
              <FaTimes />
            </button>
          </div>
        );
      })}
    </div>
  );
};
