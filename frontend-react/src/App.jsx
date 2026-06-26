// ini utk font
import "@fontsource/inter";
import "@fontsource/inter/400.css";
import "@fontsource/inter/700.css";
//========================================================

import { Routes, Route, Navigate } from 'react-router-dom'
import { NotificationContainer } from './components/common/Notification/Notification.jsx';

// ADMIN
import { LoginAdmin } from './pages/admin/login-admin/login.jsx';
import Dashboard from './pages/admin/dashboard-admin/dashboard.jsx';
import Service from './pages/admin/data-perbaikan/service.jsx';
import DataPelanggan from './pages/admin/data-pelanggan/dtpelanggan.jsx';
import DetailPerbaikanAdm from "./pages/admin/detail-perbaikan/detail-servadm.jsx";
import DetailMaintenanceAdm from "./pages/admin/detail-maintenanceadm/detail-maintenanceadm.jsx";
import AdminLayout from './layouts/AdminLayout.jsx';
import Laporan from "./pages/admin/laporan-admin/laporan.jsx";
import QrScan from "./pages/admin/qr-scan/qrscan.jsx";
import ProfileAdmin from "./pages/admin/profile-admin/profile-admin.jsx";
import UlasanAdmin from "./pages/admin/ulasan-admin/ulasan-admin";
import DataTeknisi from "./pages/admin/data-teknisi/DataTeknisi";
import CatatanTeknisiAdmin from "./pages/admin/catatan-teknisi/catatanteknisi.jsx";


// USER
import { DaftarAkun } from "./pages/user/daftar-akun/DaftarAkun";
import { Login } from "./pages/user/login-akun/LoginAkun";
import { LoginSuccess } from "./pages/user/login-success/LoginSuccess";
import { ForgotPassword } from "./pages/user/forgot-password/ForgotPassword";
import { ResetPassword } from "./pages/user/reset-password/ResetPassword";
import { Home } from "./pages/user/home/Home";
import { FormLayanan } from "./pages/user/form-pengajuan/FormPengajuan";
import { IdService } from "./pages/user/id-service/IdService";
import { CekStatus } from "./pages/user/cek-status/CekStatus";
import { Riwayat } from "./pages/user/riwayat/Riwayat";
import { DetailLayanan } from "./pages/user/detail-layanan/DetailLayanan";
import { Pembayaran } from "./pages/user/pembayaran/Pembayaran";
import { VirtualAccount } from "./pages/user/virtual-account/VirtualAccount";
import { QrCode } from "./pages/user/qr-code/QrCode";
import { DetailLayananSelesai } from "./pages/user/completed/Completed";
import { Profile } from "./pages/user/profile/Profile";
import { UbahKataSandi } from "./pages/user/ubah-kata-sandi/UbahKataSandi";
import { Ulasan } from "./pages/user/ulasan/Ulasan";
import UserLayout from './layouts/UserLayout.jsx';

// TEKNISI
import { LoginTech } from './pages/teknisi/login-tech/login-tech.jsx';
import TechLayout from './layouts/TechnicianLayout.jsx';
import DashboardTech from './pages/teknisi/dashboard-tech/dashboard-tech.jsx';
import ServiceTech from './pages/teknisi/dtservice-tech/dtservice-tech.jsx';
import DetailServiceTech from "./pages/teknisi/detail-servtech/detail-servtech.jsx";
import DetailMaintenanceTech from "./pages/teknisi/detail-mainttech/detail-mainttech.jsx";
import CatatanTeknisi from "./pages/teknisi/catatan-tech/catatan-tech.jsx";
import TambahCatatanTech from "./pages/teknisi/tambahcatatan-tech/tambahcatatan-tech.jsx";
import EditCatatanTech from "./pages/teknisi/editcatatan-tech/editcatatan-tech.jsx";
import ProfileTeknisi from "./pages/teknisi/teknisi-profile/teknisi-profile.jsx";
import UlasanTeknisi from "./pages/teknisi/ulasan-teknisi/ulasan-teknisi.jsx";

// OWNER
import LoginOwner from './pages/owner/login-owner/LoginOwner.jsx';
import OwnerLayout from './layouts/OwnerLayout.jsx';
import DashboardOwner from './pages/owner/dashboard-owner/DashboardOwner.jsx';
import UlasanOwner from './pages/owner/ulasan-owner/UlasanOwner.jsx';
//ini yg aku tmbhin
import LaporanKeuangan from './pages/owner/laporan-keuangan/laporankeu.jsx';
//=========================
import OwnerProfile from './pages/owner/profile-owner/Profile.jsx';
//ini jg ak tmbhin
import PerformaTeknisi from './pages/owner/performa-teknisi/performaTeknisi.jsx';
import DetailPerforma from './pages/owner/detail-performa/detailPerforma.jsx';
import DataKaryawan from './pages/owner/data-karyawan/data-karyawan.jsx';
import ManajemenPelanggan from './pages/owner/manajemen-pelanggan/manajemen-pelanggan.jsx';
import DetailMP from './pages/owner/detail-mp/detail-mp.jsx';
import EvaluasiOwner from './pages/owner/evaluasi-owner/evaluasi-owner.jsx';



function App() {
  return (
    <>
      <NotificationContainer />
      <Routes>
        <Route path="/" element={<Navigate to="/home" replace />} />

        {/* ROUTE ADMIN */}
        <Route path="/login-admin" element={<LoginAdmin />} />

        <Route element={<AdminLayout />}>
          <Route path="/dashboard-admin" element={<Dashboard />} />
          <Route path="/data-perbaikan" element={<Service />} />
          <Route path="/detail-perbaikan/:id" element={<DetailPerbaikanAdm />} />
          <Route path="/data-pelanggan" element={<DataPelanggan />} />
          <Route path="/data-teknisi" element={<DataTeknisi />} />
          <Route path="/detail-maintenanceadm/:id" element={<DetailMaintenanceAdm />} />
          <Route path="/catatan-teknisi" element={<CatatanTeknisiAdmin />} />
          <Route path="/laporan-adm" element={<Laporan />} />
          <Route path="/admin/scanner" element={<QrScan />} />
          <Route path="/profile-admin" element={<ProfileAdmin />} />
          <Route path="/admin/ulasan" element={<UlasanAdmin />} />
        </Route>

        {/* ROUTE TEKNISI */}
        <Route path="/login-tech" element={<LoginTech />} />

        <Route element={<TechLayout />}>
          <Route path="/dashboard-tech" element={<DashboardTech />} />
          <Route path="/dtservice-tech" element={<ServiceTech />} />
          <Route path="/detail-servtech/:id" element={<DetailServiceTech />} />
          <Route path="/detail-mainttech/:id" element={<DetailMaintenanceTech />} />
          <Route path="/catatan-tech" element={<CatatanTeknisi />} />
          <Route path="/tambahcatatan-tech" element={<TambahCatatanTech />} />
          <Route path="/editcatatan-tech/:id" element={<EditCatatanTech />} />
          <Route path="/teknisi-profile" element={<ProfileTeknisi />} />
          <Route path="/ulasan-teknisi" element={<UlasanTeknisi />} />
        </Route>

        {/* ROUTE OWNER */}
        <Route path="/login-owner" element={<LoginOwner />} />

        <Route element={<OwnerLayout />}>
          <Route path="/dashboard-owner" element={<DashboardOwner />} />
          <Route path="/owner/ulasan" element={<UlasanOwner />} />
          <Route path="/owner/laporan-keuangan" element={<LaporanKeuangan />} />
          <Route path="/owner/profile-owner" element={<OwnerProfile />} />
          <Route path="/owner/performa-teknisi" element={<PerformaTeknisi />} />
          <Route path="/owner/performa-teknisi/:id" element={<DetailPerforma />} />
          <Route path="/owner/data-karyawan" element={<DataKaryawan />} />
          <Route path="/owner/manajemen-pelanggan" element={<ManajemenPelanggan />} />
          <Route path="/owner/manajemen-pelanggan/:id" element={<DetailMP />} />
          <Route path="/owner/evaluasi-owner" element={<EvaluasiOwner />} />
        </Route>

        {/* AUTH USER */}
        <Route path="/daftar-akun" element={<DaftarAkun />} />
        <Route path="/login-akun" element={<Login />} />
        <Route path="/login-success" element={<LoginSuccess />} />
        <Route path="/forgot-password" element={<ForgotPassword />} />
        <Route path="/reset-password" element={<ResetPassword />} />

        {/* MAIN USER - Wrapped with UserLayout */}
        <Route element={<UserLayout />}>
          <Route path="/home" element={<Home />} />
          <Route path="/form-pengajuan" element={<FormLayanan />} />

          {/* SERVICE */}
          <Route path="/id-service/:code" element={<IdService />} />
          <Route path="/cek-status" element={<CekStatus />} />
          <Route path="/cek-status/:code" element={<CekStatus />} />
          <Route path="/riwayat" element={<Riwayat />} />
          <Route path="/detail-layanan/:code" element={<DetailLayanan />} />
          <Route path="/completed/:code" element={<DetailLayananSelesai />} />

          {/* PAYMENT */}
          <Route path="/pembayaran/:id" element={<Pembayaran />} />
          <Route path="/virtual-account/:id" element={<VirtualAccount />} />

          {/* QR & REVIEW */}
          <Route path="/qr-code/:code" element={<QrCode />} />
          <Route path="/ulasan/:code" element={<Ulasan />} />

          {/* PROFILE */}
          <Route path="/profile" element={<Profile />} />
          <Route path="/ubah-kata-sandi" element={<UbahKataSandi />} />
        </Route>
      </Routes>
    </>
  );
}

export default App;
