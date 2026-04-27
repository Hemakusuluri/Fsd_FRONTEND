import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { appointmentApi, prescriptionApi } from '../../services/api'
import { CalendarDays, FileText, CheckCircle, Clock } from 'lucide-react'

export default function DoctorDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      appointmentApi.getByDoctor(user.userId),
      prescriptionApi.getByDoctor(user.userId)
    ]).then(([a, p]) => { setAppointments(a.data); setPrescriptions(p.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  const today = new Date().toISOString().split('T')[0]
  const todayAppts = appointments.filter(a => a.appointmentDate === today)
  const pending = appointments.filter(a => a.status === 'PENDING')
  const completed = appointments.filter(a => a.status === 'COMPLETED')

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Good day, {user.fullName.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Here's your practice overview</p>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label: "Today's Appointments", value: todayAppts.length, icon: CalendarDays, color:'cyan' },
          { label: 'Pending', value: pending.length, icon: Clock, color:'amber' },
          { label: 'Completed', value: completed.length, icon: CheckCircle, color:'green' },
          { label: 'Total Prescriptions', value: prescriptions.length, icon: FileText, color:'purple' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}><s.icon size={20}/></div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="section-grid">
        <div className="card">
          <div className="card-header"><span className="card-title">Upcoming Appointments</span></div>
          {appointments.filter(a => ['PENDING','CONFIRMED'].includes(a.status)).slice(0,5).length === 0 ? (
            <div className="empty-state" style={{ padding:'30px 0' }}>
              <div className="empty-icon"><CalendarDays size={24}/></div>
              <p className="text-muted text-sm">No upcoming appointments</p>
            </div>
          ) : appointments.filter(a => ['PENDING','CONFIRMED'].includes(a.status)).slice(0,5).map(a => (
            <div key={a.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight:500, marginBottom:2 }}>{a.patient?.user?.fullName}</div>
                <div className="text-sm text-muted">{a.appointmentDate} • {a.appointmentTime}</div>
              </div>
              <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                <span className={`badge ${a.type?.toLowerCase()?.replace('_','-')}`}>{a.type}</span>
                <span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Recent Prescriptions</span></div>
          {prescriptions.slice(0,5).length === 0 ? (
            <div className="empty-state" style={{ padding:'30px 0' }}>
              <div className="empty-icon"><FileText size={24}/></div>
              <p className="text-muted text-sm">No prescriptions issued</p>
            </div>
          ) : prescriptions.slice(0,5).map(p => (
            <div key={p.id} style={{ display:'flex', alignItems:'center', justifyContent:'space-between', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight:500, marginBottom:2 }}>{p.patient?.user?.fullName}</div>
                <div className="text-sm text-muted">{p.diagnosis?.substring(0,40)}…</div>
              </div>
              <span className={`badge ${p.status?.toLowerCase()}`}>{p.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
