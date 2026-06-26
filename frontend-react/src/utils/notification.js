const NOTIFICATION_EVENT = "app:notification";

export const showNotification = ({
  type = "info",
  title,
  message,
  duration = 4000,
} = {}) => {
  if (typeof window === "undefined") return;

  window.dispatchEvent(
    new CustomEvent(NOTIFICATION_EVENT, {
      detail: {
        id: `${Date.now()}-${Math.random().toString(16).slice(2)}`,
        type,
        title,
        message,
        duration,
      },
    })
  );
};

export const notifySuccess = (message, title = "Berhasil") => {
  showNotification({ type: "success", title, message });
};

export const notifyError = (message, title = "Gagal") => {
  showNotification({ type: "error", title, message, duration: 5000 });
};

export const notifyInfo = (message, title = "Info") => {
  showNotification({ type: "info", title, message });
};

export { NOTIFICATION_EVENT };
