import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { appointmentApi, prescriptionApi, labReportApi } from '../../services/api'
import { CalendarDays, FileText, FlaskConical, Clock, CheckCircle } from 'lucide-react'
import { Link } from 'react-router-dom'

export default function PatientDashboard() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [labReports, setLabReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([
      appointmentApi.getByPatient(user.userId),
      prescriptionApi.getByPatient(user.userId),
      labReportApi.getByPatient(user.userId),
    ]).then(([a, p, l]) => { setAppointments(a.data); setPrescriptions(p.data); setLabReports(l.data) })
      .catch(console.error)
      .finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  const upcoming = appointments.filter(a => ['PENDING','CONFIRMED'].includes(a.status))
  const completed = appointments.filter(a => a.status === 'COMPLETED')

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Hello, {user.fullName.split(' ')[0]} 👋</h1>
          <p className="page-subtitle">Manage your health from one place</p>
        </div>
        <Link to="/patient/appointments" className="btn btn-primary"><CalendarDays size={15}/> Book Appointment</Link>
      </div>

      <div className="stats-grid">
        {[
          { label:'Upcoming Appointments', value: upcoming.length, icon: CalendarDays, color:'cyan' },
          { label:'Completed Visits', value: completed.length, icon: CheckCircle, color:'green' },
          { label:'Prescriptions', value: prescriptions.length, icon: FileText, color:'purple' },
          { label:'Lab Reports', value: labReports.length, icon: FlaskConical, color:'amber' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}><s.icon size={20}/></div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="section-grid">
        <div className="card">
          <div className="card-header">
            <span className="card-title">Upcoming Appointments</span>
            <Link to="/patient/appointments" style={{ fontSize:13, color:'var(--accent)', textDecoration:'none' }}>View all</Link>
          </div>
          {upcoming.length === 0 ? (
            <div className="empty-state" style={{ padding:'30px 0' }}>
              <div className="empty-icon"><CalendarDays size={24}/></div>
              <p className="text-muted text-sm">No upcoming appointments</p>
              <Link to="/patient/appointments" className="btn btn-primary btn-sm" style={{ marginTop:12 }}>Book Now</Link>
            </div>
          ) : upcoming.slice(0,5).map(a => (
            <div key={a.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight:500, marginBottom:2 }}>Dr. {a.doctor?.user?.fullName}</div>
                <div className="text-sm text-muted">{a.appointmentDate} at {a.appointmentTime}</div>
                <div style={{ fontSize:11, color:'var(--text-faint)' }}>{a.doctor?.specialization}</div>
              </div>
              <div style={{ display:'flex', gap:6, flexDirection:'column', alignItems:'flex-end' }}>
                <span className={`badge ${a.type?.toLowerCase()?.replace('_','-')}`}>{a.type}</span>
                <span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span>
              </div>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header">
            <span className="card-title">Recent Prescriptions</span>
            <Link to="/patient/prescriptions" style={{ fontSize:13, color:'var(--accent)', textDecoration:'none' }}>View all</Link>
          </div>
          {prescriptions.length === 0 ? (
            <div className="empty-state" style={{ padding:'30px 0' }}>
              <div className="empty-icon"><FileText size={24}/></div>
              <p className="text-muted text-sm">No prescriptions yet</p>
            </div>
          ) : prescriptions.slice(0,5).map(p => (
            <div key={p.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight:500, marginBottom:2 }}>Dr. {p.doctor?.user?.fullName}</div>
                <div className="text-sm text-muted">{p.diagnosis?.substring(0,40)}…</div>
                <div style={{ fontSize:11, color:'var(--text-faint)' }}>Issued: {p.issuedDate}</div>
              </div>
              <span className={`badge ${p.status?.toLowerCase()}`}>{p.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
