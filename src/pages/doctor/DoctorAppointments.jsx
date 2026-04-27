import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { appointmentApi, prescriptionApi } from '../../services/api'
import { CheckCircle, XCircle, FilePlus, X, Plus, Trash2, Video } from 'lucide-react'

function PrescriptionModal({ appointment, onClose, onSaved }) {
  const [form, setForm] = useState({ diagnosis: '', instructions: '' })
  const [medications, setMedications] = useState([{ medicationName:'', dosage:'', frequency:'', duration:'', quantity:'' }])
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const addMed = () => setMedications(p => [...p, { medicationName:'', dosage:'', frequency:'', duration:'', quantity:'' }])
  const removeMed = (i) => setMedications(p => p.filter((_, idx) => idx !== i))
  const setMed = (i, k, v) => setMedications(p => p.map((m, idx) => idx === i ? { ...m, [k]: v } : m))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      await prescriptionApi.create({ appointmentId: appointment.id, ...form, medications })
      onSaved()
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create prescription')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal modal-lg">
        <div className="modal-header">
          <h2 className="modal-title">Issue E-Prescription</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18}/></button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <div style={{ background:'var(--bg-elevated)', borderRadius:'var(--radius)', padding:'12px 16px', marginBottom:20, fontSize:13, color:'var(--text-muted)' }}>
            Patient: <strong style={{ color:'var(--text)' }}>{appointment.patient?.user?.fullName}</strong> &nbsp;•&nbsp; Date: <strong style={{ color:'var(--text)' }}>{appointment.appointmentDate}</strong>
          </div>
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Diagnosis *</label>
              <textarea className="form-control" rows={2} value={form.diagnosis} onChange={e => setForm(p => ({...p, diagnosis:e.target.value}))} required placeholder="Primary diagnosis and findings…" />
            </div>
            <div className="form-group">
              <label className="form-label">Instructions</label>
              <textarea className="form-control" rows={2} value={form.instructions} onChange={e => setForm(p => ({...p, instructions:e.target.value}))} placeholder="General instructions for the patient…" />
            </div>

            <div style={{ display:'flex', alignItems:'center', justifyContent:'space-between', marginBottom:12 }}>
              <label className="form-label" style={{ margin:0 }}>Medications</label>
              <button type="button" className="btn btn-secondary btn-sm" onClick={addMed}><Plus size={13}/> Add Medication</button>
            </div>

            {medications.map((med, i) => (
              <div key={i} style={{ background:'var(--bg-elevated)', borderRadius:'var(--radius)', padding:16, marginBottom:12, border:'1px solid var(--border)' }}>
                <div style={{ display:'flex', justifyContent:'space-between', alignItems:'center', marginBottom:12 }}>
                  <span style={{ fontSize:13, fontWeight:600, color:'var(--text-muted)' }}>Medication {i+1}</span>
                  {medications.length > 1 && <button type="button" className="btn btn-ghost btn-icon btn-sm" onClick={() => removeMed(i)}><Trash2 size={13}/></button>}
                </div>
                <div className="form-grid">
                  <div className="form-group" style={{ marginBottom:8 }}>
                    <label className="form-label">Medicine Name *</label>
                    <input className="form-control" value={med.medicationName} onChange={e => setMed(i,'medicationName',e.target.value)} required placeholder="e.g. Paracetamol 500mg" />
                  </div>
                  <div className="form-group" style={{ marginBottom:8 }}>
                    <label className="form-label">Dosage *</label>
                    <input className="form-control" value={med.dosage} onChange={e => setMed(i,'dosage',e.target.value)} required placeholder="e.g. 1 tablet" />
                  </div>
                  <div className="form-group" style={{ marginBottom:8 }}>
                    <label className="form-label">Frequency *</label>
                    <input className="form-control" value={med.frequency} onChange={e => setMed(i,'frequency',e.target.value)} required placeholder="e.g. Twice daily" />
                  </div>
                  <div className="form-group" style={{ marginBottom:8 }}>
                    <label className="form-label">Duration *</label>
                    <input className="form-control" value={med.duration} onChange={e => setMed(i,'duration',e.target.value)} required placeholder="e.g. 5 days" />
                  </div>
                  <div className="form-group" style={{ marginBottom:0 }}>
                    <label className="form-label">Quantity</label>
                    <input type="number" className="form-control" value={med.quantity} onChange={e => setMed(i,'quantity',e.target.value)} placeholder="10" />
                  </div>
                </div>
              </div>
            ))}

            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" style={{width:14,height:14}}/> Saving…</> : <><FilePlus size={15}/> Issue Prescription</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

export default function DoctorAppointments() {
  const { user } = useAuth()
  const [appointments, setAppointments] = useState([])
  const [loading, setLoading] = useState(true)
  const [prescribeFor, setPrescribeFor] = useState(null)
  const [statusFilter, setStatusFilter] = useState('ALL')

  const load = () => {
    appointmentApi.getByDoctor(user.userId).then(r => setAppointments(r.data)).finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [user.userId])

  const updateStatus = async (id, status) => {
    await appointmentApi.updateStatus(id, status)
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
  }

  const filtered = statusFilter === 'ALL' ? appointments : appointments.filter(a => a.status === statusFilter)

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      {prescribeFor && <PrescriptionModal appointment={prescribeFor} onClose={() => setPrescribeFor(null)} onSaved={load} />}

      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">My Appointments</h1>
          <p className="page-subtitle">{appointments.length} total appointments</p>
        </div>
        <select className="form-control" style={{ width:160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
          <option value="ALL">All Statuses</option>
          <option>PENDING</option><option>CONFIRMED</option><option>COMPLETED</option><option>CANCELLED</option>
        </select>
      </div>

      <div className="card">
        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Patient</th><th>Date & Time</th><th>Type</th><th>Symptoms</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={6} style={{ textAlign:'center', color:'var(--text-muted)', padding:40 }}>No appointments found</td></tr>
              ) : filtered.map(a => (
                <tr key={a.id}>
                  <td>
                    <div style={{ fontWeight:500 }}>{a.patient?.user?.fullName}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>{a.patient?.user?.email}</div>
                  </td>
                  <td>
                    <div>{a.appointmentDate}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>{a.appointmentTime}</div>
                  </td>
                  <td><span className={`badge ${a.type?.toLowerCase().replace('_','-')}`}>{a.type}</span></td>
                  <td style={{ color:'var(--text-muted)', fontSize:13 }}>{a.symptoms?.substring(0,40) || '—'}</td>
                  <td><span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:6, flexWrap:'wrap' }}>
                      {a.status === 'PENDING' && (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => updateStatus(a.id, 'CONFIRMED')}><CheckCircle size={13}/> Confirm</button>
                          <button className="btn btn-sm btn-danger" onClick={() => updateStatus(a.id, 'CANCELLED')}><XCircle size={13}/> Cancel</button>
                        </>
                      )}
                      {a.status === 'CONFIRMED' && (
                        <>
                          {a.type === 'VIRTUAL' && a.meetingLink && (
                            <a href={a.meetingLink} target="_blank" rel="noreferrer" className="btn btn-sm btn-secondary"><Video size={13}/> Join</a>
                          )}
                          <button className="btn btn-sm btn-primary" onClick={() => setPrescribeFor(a)}><FilePlus size={13}/> Prescribe</button>
                        </>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
