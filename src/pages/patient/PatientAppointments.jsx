import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { appointmentApi, doctorApi } from '../../services/api'
import { CalendarDays, X, Video, Star } from 'lucide-react'

function BookModal({ onClose, onBooked, patientUserId }) {
  const [doctors, setDoctors] = useState([])
  const [form, setForm] = useState({ doctorId:'', date:'', time:'', symptoms:'', type:'VIRTUAL' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')
  const set = k => e => setForm(p => ({...p, [k]: e.target.value}))

  useEffect(() => { doctorApi.getAll().then(r => setDoctors(r.data)) }, [])

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await appointmentApi.book({ patientUserId, ...form })
      onBooked()
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to book appointment')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Book Appointment</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18}/></button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Select Doctor *</label>
              <select className="form-control" value={form.doctorId} onChange={set('doctorId')} required>
                <option value="">Choose a doctor…</option>
                {doctors.map(d => (
                  <option key={d.id} value={d.id}>Dr. {d.user?.fullName} – {d.specialization} (₹{d.consultationFee})</option>
                ))}
              </select>
            </div>
            <div className="form-grid">
              <div className="form-group">
                <label className="form-label">Date *</label>
                <input type="date" className="form-control" value={form.date} onChange={set('date')} required min={new Date().toISOString().split('T')[0]} />
              </div>
              <div className="form-group">
                <label className="form-label">Time *</label>
                <input type="time" className="form-control" value={form.time} onChange={set('time')} required />
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Consultation Type</label>
              <div style={{ display:'flex', gap:10 }}>
                {['VIRTUAL','IN_PERSON'].map(t => (
                  <button key={t} type="button"
                    onClick={() => setForm(p => ({...p, type:t}))}
                    className={`btn ${form.type === t ? 'btn-primary' : 'btn-secondary'} btn-sm`}>
                    {t === 'VIRTUAL' ? <><Video size={13}/> Virtual</> : 'In Person'}
                  </button>
                ))}
              </div>
            </div>
            <div className="form-group">
              <label className="form-label">Symptoms / Reason</label>
              <textarea className="form-control" value={form.symptoms} onChange={set('symptoms')} rows={3} placeholder="Describe your symptoms or reason for visit…" />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" style={{width:14,height:14}}/> Booking…</> : <><CalendarDays size={15}/> Confirm Booking</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function PatientAppointments() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [showBook, setShowBook] = useState(false)
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('upcoming')

  const load = () => {
    appointmentApi.getByPatient(user.userId).then(r => setAppointments(r.data)).catch(console.error).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [user.userId])

  const cancel = async (id) => {
    if (!confirm('Cancel this appointment?')) return
    await appointmentApi.updateStatus(id, 'CANCELLED')
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status:'CANCELLED' } : a))
  }

  const upcoming = appointments.filter(a => ['PENDING','CONFIRMED'].includes(a.status))
  const past = appointments.filter(a => ['COMPLETED','CANCELLED'].includes(a.status))
  const list = tab === 'upcoming' ? upcoming : past

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      {showBook && <BookModal onClose={() => setShowBook(false)} onBooked={load} patientUserId={user.userId} />}

      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">{appointments.length} total appointments</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowBook(true)}><CalendarDays size={15}/> Book Appointment</button>
      </div>

      <div style={{ display:'flex', gap:4, marginBottom:20, background:'var(--bg-card)', borderRadius:'var(--radius)', padding:4, border:'1px solid var(--border)', width:'fit-content' }}>
        {[['upcoming','Upcoming'],['past','Past']].map(([v,l]) => (
          <button key={v} onClick={() => setTab(v)}
            className={`btn btn-sm ${tab===v ? 'btn-primary' : 'btn-ghost'}`} style={{ minWidth:100 }}>{l}</button>
        ))}
      </div>

      {list.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><CalendarDays size={28}/></div>
            <div className="empty-title">{tab==='upcoming' ? 'No Upcoming Appointments' : 'No Past Appointments'}</div>
            {tab==='upcoming' && <><p className="empty-desc">Book your first virtual consultation with a doctor.</p>
            <button className="btn btn-primary" onClick={() => setShowBook(true)}>Book Now</button></>}
          </div>
        </div>
      ) : (
        <div style={{ display:'grid', gap:14 }}>
          {list.map(a => (
            <div className="card" key={a.id} style={{ padding:'20px 24px' }}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', flexWrap:'wrap', gap:12 }}>
                <div>
                  <div style={{ display:'flex', alignItems:'center', gap:10, marginBottom:4 }}>
                    <div className="avatar" style={{ width:40, height:40, fontSize:16, background:'linear-gradient(135deg, var(--accent), var(--purple))' }}>
                      {a.doctor?.user?.fullName?.charAt(0)}
                    </div>
                    <div>
                      <div style={{ fontWeight:600, fontSize:15 }}>Dr. {a.doctor?.user?.fullName}</div>
                      <div style={{ fontSize:12, color:'var(--text-muted)' }}>{a.doctor?.specialization}</div>
                    </div>
                  </div>
                  <div style={{ display:'flex', gap:16, marginTop:8, fontSize:13, color:'var(--text-muted)' }}>
                    <span>📅 {a.appointmentDate}</span>
                    <span>🕐 {a.appointmentTime}</span>
                    {a.symptoms && <span>💬 {a.symptoms.substring(0,40)}</span>}
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center', flexWrap:'wrap' }}>
                  <span className={`badge ${a.type?.toLowerCase()?.replace('_','-')}`}>{a.type}</span>
                  <span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span>
                  {a.status === 'CONFIRMED' && a.type === 'VIRTUAL' && a.meetingLink && (
                    <a href={a.meetingLink} target="_blank" rel="noreferrer" className="btn btn-sm btn-primary">
                      <Video size={13}/> Join Call
                    </a>
                  )}
                  {['PENDING','CONFIRMED'].includes(a.status) && (
                    <button className="btn btn-sm btn-danger" onClick={() => cancel(a.id)}>Cancel</button>
                  )}
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
