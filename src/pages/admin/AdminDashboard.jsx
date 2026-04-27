import { useState, useEffect } from 'react'
import { adminApi, appointmentApi } from '../../services/api'
import { Users, UserCheck, CalendarDays, FileText, Activity, Clock } from 'lucide-react'

export default function AdminDashboard() {
  const [stats, setStats] = useState(null)
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([adminApi.getDashboardStats(), appointmentApi.getAll()])
      .then(([s, a]) => { setStats(s.data); setAppointments(a.data.slice(0, 6)) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-screen"><div className="spinner"/></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Platform Overview</h1>
          <p className="page-subtitle">Monitor all activity across MediConnect</p>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label:'Total Users', value: stats?.totalUsers || 0, icon: Users, color:'cyan' },
          { label:'Doctors', value: stats?.totalDoctors || 0, icon: UserCheck, color:'green' },
          { label:'Patients', value: stats?.totalPatients || 0, icon: Activity, color:'purple' },
          { label:'Appointments', value: stats?.totalAppointments || 0, icon: CalendarDays, color:'amber' },
          { label:'Prescriptions', value: stats?.totalPrescriptions || 0, icon: FileText, color:'cyan' },
          { label:'Pending', value: stats?.pendingAppointments || 0, icon: Clock, color:'red' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}><s.icon size={20}/></div>
            <div>
              <div className="stat-value">{s.value}</div>
              <div className="stat-label">{s.label}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="card">
        <div className="card-header">
          <span className="card-title">Recent Appointments</span>
        </div>
        <div className="table-wrapper">
          <table>
            <thead>
              <tr>
                <th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Type</th><th>Status</th>
              </tr>
            </thead>
            <tbody>
              {appointments.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign:'center', color:'var(--text-muted)', padding:40 }}>No appointments found</td></tr>
              ) : appointments.map(a => (
                <tr key={a.id}>
                  <td>{a.patient?.user?.fullName || '—'}</td>
                  <td>{a.doctor?.user?.fullName || '—'}</td>
                  <td>{a.appointmentDate}</td>
                  <td>{a.appointmentTime}</td>
                  <td><span className={`badge ${a.type?.toLowerCase()?.replace('_','-')}`}>{a.type}</span></td>
                  <td><span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
