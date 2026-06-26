const ADMIN_WHATSAPP_NUMBER = "6285888202616";

export const formatWhatsAppNumber = (number) => {
  if (!number) return "";

  let phone = String(number).replace(/\D/g, "");
  if (phone.startsWith("0")) {
    phone = `62${phone.slice(1)}`;
  } else if (phone && !phone.startsWith("62")) {
    phone = `62${phone}`;
  }

  return phone;
};

export const createWhatsAppUrl = (number, message) => {
  const phone = formatWhatsAppNumber(number);
  if (!phone) return "";

  const text = message ? `?text=${encodeURIComponent(message)}` : "";
  return `https://wa.me/${phone}${text}`;
};

export const createAdminWhatsAppUrl = (message) => (
  createWhatsAppUrl(ADMIN_WHATSAPP_NUMBER, message)
);
