# MS Computer - Frontend React

Frontend aplikasi MS Computer Service Management System menggunakan React + Vite.

## 🚀 Quick Start

### Prerequisites
- Node.js >= 18.x
- npm atau yarn
- Backend Laravel sudah running di `http://127.0.0.1:8000`

### Installation

```bash
# Install dependencies
npm install

# Install QR Code library (jika belum)
npm install qrcode

# Copy environment file
cp .env.example .env

# Edit .env dan sesuaikan konfigurasi
# VITE_API_URL=http://127.0.0.1:8000/api
# VITE_MIDTRANS_CLIENT_KEY=your_midtrans_client_key
```

### Development

```bash
# Run development server
npm run dev

# Server akan berjalan di http://localhost:5173
```

### Build for Production

```bash
# Build production files
npm run build

# Preview production build
npm run preview
```

## 📁 Project Structure

```
frontend-react/
├── src/
│   ├── assets/          # Images, fonts, etc
│   ├── components/      # Reusable components
│   │   └── user/
│   │       └── navbar/
│   ├── config/          # Configuration files
│   │   └── api.js       # API endpoints configuration
│   ├── layouts/         # Layout components
│   │   └── user-layout.jsx
│   ├── pages/           # Page components
│   │   └── user/
│   │       ├── login-akun/
│   │       ├── daftar-akun/
│   │       ├── home/
│   │       ├── form-pengajuan/
│   │       ├── id-service/
│   │       ├── cek-status/
│   │       ├── riwayat/
│   │       ├── detail-layanan/
│   │       ├── pembayaran/
│   │       ├── qr-code/
│   │       ├── ulasan/
│   │       └── profile/
│   ├── utils/           # Utility functions
│   │   └── axios.js     # Axios instance with interceptors
│   ├── App.jsx          # Main app component
│   ├── App.css          # Global styles
│   └── main.jsx         # Entry point
├── public/              # Static files
├── .env.example         # Environment variables template
├── package.json
├── vite.config.js
├── INTEGRATION_GUIDE.md # Detailed integration guide
└── README.md           # This file
```

## 🔧 Configuration

### Environment Variables

Create `.env` file in the root directory:

```env
# API Configuration
VITE_API_URL=http://127.0.0.1:8000/api

# Midtrans Configuration
VITE_MIDTRANS_CLIENT_KEY=your_midtrans_client_key_here

# Google OAuth (optional)
VITE_GOOGLE_CLIENT_ID=your_google_client_id_here
```

### API Endpoints

All API endpoints are configured in `src/config/api.js`:

```javascript
export const API_ENDPOINTS = {
  LOGIN: `${API_BASE_URL}/user/login`,
  REGISTER: `${API_BASE_URL}/user/register`,
  SERVICES: `${API_BASE_URL}/user/services`,
  // ... more endpoints
};
```

## 🎨 Features

### ✅ Implemented Features

- **Authentication**
  - Login with email/password
  - Register new account
  - Google OAuth login
  - Auto logout on token expiry

- **Service Management**
  - Create service request (Service & Maintenance)
  - Track service status
  - View service history
  - View service details with progress timeline

- **Payment**
  - View payment details
  - Pay via Midtrans (Multiple payment methods)
  - Payment status tracking

- **QR Code**
  - Generate QR code for pickup
  - Download QR code
  - Share QR code

- **Review**
  - Submit service review
  - Rating 1-5 stars
  - Add comments

### ⏳ Pending Features

- Profile management (CRUD)
- Image upload for service request
- Real-time notifications
- Chat with technician

## 🔐 Authentication

### Token Management

- Token stored in `localStorage` with key `token`
- Axios interceptor adds token to every request
- Auto redirect to login on 401 response

### Protected Routes

All user routes are protected and require authentication:
- `/form-pengajuan`
- `/riwayat`
- `/detail-layanan/:code`
- `/pembayaran/:id`
- `/qr-code/:code`
- `/ulasan/:code`
- `/profile`

## 📱 Responsive Design

All pages are fully responsive with mobile-first approach:
- Mobile: < 768px
- Tablet: 768px - 1024px
- Desktop: > 1024px

## 🧪 Testing

### Manual Testing

1. **Authentication Flow**
   ```
   Register → Login → Access protected pages → Logout
   ```

2. **Service Flow**
   ```
   Create service → View ID → Track status → View history → View details
   ```

3. **Payment Flow**
   ```
   Service completed → View payment → Pay via Midtrans → Success
   ```

4. **QR Code Flow**
   ```
   Payment success → View QR code → Download/Share
   ```

5. **Review Flow**
   ```
   Service picked up → Submit review → View in details
   ```

## 🐛 Troubleshooting

### CORS Error

If you encounter CORS errors, make sure Laravel backend has proper CORS configuration:

```php
// config/cors.php
'allowed_origins' => ['http://localhost:5173'],
```

### Token Not Working

1. Check if token exists in localStorage
2. Check network tab for Authorization header
3. Verify backend middleware is active
4. Try logout and login again

### Midtrans Not Loading

1. Verify `VITE_MIDTRANS_CLIENT_KEY` is set
2. Check if Snap script is loaded in browser console
3. Use Sandbox mode for testing

### QR Code Not Generated

1. Ensure `qrcode` package is installed
2. Check if service is completed and paid
3. Verify `pickup_token` exists in response

## 📚 Documentation

- [Integration Guide](./INTEGRATION_GUIDE.md) - Detailed integration documentation
- [API Documentation](../INTEGRATION_SUMMARY.md) - API endpoints and flow

## 🛠️ Tech Stack

- **React** 19.x - UI library
- **Vite** 8.x - Build tool
- **React Router** 7.x - Routing
- **Axios** 1.x - HTTP client
- **React Icons** 5.x - Icon library
- **QRCode** 1.x - QR code generation

## 📦 Dependencies

### Production Dependencies

```json
{
  "axios": "^1.15.2",
  "react": "^19.2.5",
  "react-dom": "^19.2.5",
  "react-icons": "^5.6.0",
  "react-router-dom": "^7.14.2",
  "qrcode": "^1.5.x"
}
```

### Development Dependencies

```json
{
  "@vitejs/plugin-react": "^6.0.1",
  "vite": "^8.0.10",
  "eslint": "^10.2.1"
}
```

## 🤝 Contributing

1. Fork the repository
2. Create feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to branch (`git push origin feature/AmazingFeature`)
5. Open Pull Request

## 📄 License

This project is proprietary software for MS Computer.

## 👥 Team

- Frontend Developer: [Your Name]
- Backend Developer: [Your Name]
- UI/UX Designer: [Your Name]

## 📞 Support

For support, email support@mscomputer.com or contact via WhatsApp.

---

**Version**: 1.0.0  
**Last Updated**: May 2, 2026  
**Status**: Production Ready (90%)
