import { lazy, Suspense } from 'react'
import { Route, Routes } from 'react-router-dom'
import { AppShell } from '@/components/layout/AppShell'
import { GuestOnly, RequireAuth } from '@/components/layout/RouteGuards'
import { PageSkeleton } from '@/components/ui/Feedback'

const Landing = lazy(() => import('@/pages/public/LandingPage'))
const AuthPage = lazy(() => import('@/pages/public/AuthPage'))
const ChangePassword = lazy(() => import('@/pages/public/ChangePasswordPage'))
const NotFound = lazy(() => import('@/pages/public/NotFound'))

const WargaDashboard = lazy(() => import('@/pages/warga/Dashboard'))
const AjukanSetoran = lazy(() => import('@/pages/warga/AjukanSetoran'))
const StatusList = lazy(() => import('@/pages/warga/StatusSetoran').then((m) => ({ default: m.StatusSetoranList })))
const StatusDetail = lazy(() => import('@/pages/warga/StatusSetoran').then((m) => ({ default: m.StatusSetoranDetail })))
const PenarikanWarga = lazy(() => import('@/pages/warga/Penarikan'))
const Riwayat = lazy(() => import('@/pages/warga/Riwayat'))
const DaftarHarga = lazy(() => import('@/pages/warga/DaftarHarga'))

const TugasSaya = lazy(() => import('@/pages/petugas/TugasSaya'))
const InputTimbangan = lazy(() => import('@/pages/petugas/InputTimbangan'))
const AntarSendiri = lazy(() => import('@/pages/petugas/AntarSendiri'))

const AdminDashboard = lazy(() => import('@/pages/admin/Dashboard'))
const VerifikasiWarga = lazy(() => import('@/pages/admin/VerifikasiWarga'))
const KelolaPetugas = lazy(() => import('@/pages/admin/KelolaPetugas'))
const JenisHarga = lazy(() => import('@/pages/admin/JenisHarga'))
const PengajuanSetoran = lazy(() => import('@/pages/admin/PengajuanSetoran'))
const VerifikasiSetoran = lazy(() => import('@/pages/admin/VerifikasiSetoran'))
const PenarikanAdmin = lazy(() => import('@/pages/admin/PenarikanAdmin'))
const StokPenjualan = lazy(() => import('@/pages/admin/StokPenjualan'))
const Laporan = lazy(() => import('@/pages/admin/Laporan'))

export default function App() {
  return (
    <Suspense fallback={<div className="mx-auto max-w-4xl p-8"><PageSkeleton /></div>}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route element={<GuestOnly />}>
          <Route path="/masuk" element={<AuthPage initial="masuk" />} />
          <Route path="/daftar" element={<AuthPage initial="daftar" />} />
        </Route>

        <Route element={<RequireAuth />}>
          <Route element={<AppShell />}>
            <Route path="/ganti-password" element={<ChangePassword />} />
            <Route element={<RequireAuth roles={['warga']} />}>
              <Route path="/warga" element={<WargaDashboard />} />
              <Route path="/warga/ajukan" element={<AjukanSetoran />} />
              <Route path="/warga/setoran" element={<StatusList />} />
              <Route path="/warga/setoran/:id" element={<StatusDetail />} />
              <Route path="/warga/penarikan" element={<PenarikanWarga />} />
              <Route path="/warga/riwayat" element={<Riwayat />} />
              <Route path="/warga/harga" element={<DaftarHarga />} />
            </Route>
            <Route element={<RequireAuth roles={['petugas']} />}>
              <Route path="/petugas" element={<TugasSaya />} />
              <Route path="/petugas/tugas/:id/timbang" element={<InputTimbangan />} />
              <Route path="/petugas/antar-sendiri" element={<AntarSendiri />} />
            </Route>
            <Route element={<RequireAuth roles={['admin']} />}>
              <Route path="/admin" element={<AdminDashboard />} />
              <Route path="/admin/warga" element={<VerifikasiWarga />} />
              <Route path="/admin/petugas" element={<KelolaPetugas />} />
              <Route path="/admin/jenis-harga" element={<JenisHarga />} />
              <Route path="/admin/pengajuan" element={<PengajuanSetoran />} />
              <Route path="/admin/verifikasi" element={<VerifikasiSetoran />} />
              <Route path="/admin/penarikan" element={<PenarikanAdmin />} />
              <Route path="/admin/stok" element={<StokPenjualan />} />
              <Route path="/admin/laporan" element={<Laporan />} />
            </Route>
          </Route>
        </Route>
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  )
}
