import { Outlet, useLocation } from 'react-router-dom'
import Sidebar from '../components/Sidebar'
import { LayoutDashboard, Users, CalendarDays, FileText, FlaskConical, Pill, Package, ClipboardList } from 'lucide-react'

const pageTitles = {
  '/admin': 'Dashboard', '/admin/users': 'User Management', '/admin/appointments': 'All Appointments',
  '/doctor': 'Dashboard', '/doctor/appointments': 'My Appointments', '/doctor/prescriptions': 'Prescriptions',
  '/patient': 'Dashboard', '/patient/appointments': 'My Appointments', '/patient/prescriptions': 'My Prescriptions',
  '/patient/records': 'Medical Records', '/patient/lab-reports': 'Lab Reports',
  '/pharmacist': 'Dashboard', '/pharmacist/orders': 'Medication Orders',
}

function LayoutShell({ navItems, basePath, children }) {
  const location = useLocation()
  const title = pageTitles[location.pathname] || 'MediConnect'
  return (
    <div className="app-shell">
      <Sidebar navItems={navItems} basePath={basePath} />
      <div className="main-content">
        <header className="topbar">
          <span className="topbar-title">{title}</span>
        </header>
        <main className="page-content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}

export function AdminLayout() {
  return <LayoutShell basePath="/admin" navItems={[
    { path: '', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/users', label: 'Users', icon: Users },
    { path: '/appointments', label: 'Appointments', icon: CalendarDays },
  ]} />
}

export function DoctorLayout() {
  return <LayoutShell basePath="/doctor" navItems={[
    { path: '', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/appointments', label: 'Appointments', icon: CalendarDays },
    { path: '/prescriptions', label: 'Prescriptions', icon: FileText },
  ]} />
}

export function PatientLayout() {
  return <LayoutShell basePath="/patient" navItems={[
    { path: '', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/appointments', label: 'Book Appointment', icon: CalendarDays },
    { path: '/prescriptions', label: 'Prescriptions', icon: FileText },
    { path: '/records', label: 'Medical Records', icon: ClipboardList },
    { path: '/lab-reports', label: 'Lab Reports', icon: FlaskConical },
  ]} />
}

export function PharmacistLayout() {
  return <LayoutShell basePath="/pharmacist" navItems={[
    { path: '', label: 'Dashboard', icon: LayoutDashboard },
    { path: '/orders', label: 'Medication Orders', icon: Package },
  ]} />
}

export default AdminLayout
