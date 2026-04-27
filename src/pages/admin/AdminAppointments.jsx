import { useState, useEffect } from 'react'
import { appointmentApi } from '../../services/api'
import { CheckCircle, XCircle, Search } from 'lucide-react'

export default function AdminAppointments() {
  const [appointments, setAppointments] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [statusFilter, setStatusFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    appointmentApi.getAll().then(r => { setAppointments(r.data); setFiltered(r.data) }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = appointments
    if (statusFilter !== 'ALL') result = result.filter(a => a.status === statusFilter)
    if (search) result = result.filter(a =>
      a.patient?.user?.fullName?.toLowerCase().includes(search.toLowerCase()) ||
      a.doctor?.user?.fullName?.toLowerCase().includes(search.toLowerCase())
    )
    setFiltered(result)
  }, [search, statusFilter, appointments])

  const updateStatus = async (id, status) => {
    await appointmentApi.updateStatus(id, status)
    setAppointments(prev => prev.map(a => a.id === id ? { ...a, status } : a))
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">All Appointments</h1>
          <p className="page-subtitle">{appointments.length} total appointments</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display:'flex', gap:12, marginBottom:20, flexWrap:'wrap' }}>
          <div style={{ position:'relative', flex:1, minWidth:200 }}>
            <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
            <input className="form-control" placeholder="Search by patient or doctor…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft:36 }} />
          </div>
          <select className="form-control" style={{ width:160 }} value={statusFilter} onChange={e => setStatusFilter(e.target.value)}>
            <option value="ALL">All Statuses</option>
            <option>PENDING</option><option>CONFIRMED</option><option>COMPLETED</option><option>CANCELLED</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>Patient</th><th>Doctor</th><th>Date</th><th>Time</th><th>Type</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:40 }}>No appointments found</td></tr>
              ) : filtered.map(a => (
                <tr key={a.id}>
                  <td>{a.patient?.user?.fullName || '—'}</td>
                  <td style={{ color:'var(--accent)' }}>{a.doctor?.user?.fullName || '—'}</td>
                  <td>{a.appointmentDate}</td>
                  <td>{a.appointmentTime}</td>
                  <td><span className={`badge ${a.type?.toLowerCase().replace('_','-')}`}>{a.type}</span></td>
                  <td><span className={`badge ${a.status?.toLowerCase()}`}>{a.status}</span></td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      {a.status === 'PENDING' && (
                        <>
                          <button className="btn btn-sm btn-success" onClick={() => updateStatus(a.id, 'CONFIRMED')}>
                            <CheckCircle size={13}/> Confirm
                          </button>
                          <button className="btn btn-sm btn-danger" onClick={() => updateStatus(a.id, 'CANCELLED')}>
                            <XCircle size={13}/> Cancel
                          </button>
                        </>
                      )}
                      {a.status === 'CONFIRMED' && (
                        <button className="btn btn-sm btn-success" onClick={() => updateStatus(a.id, 'COMPLETED')}>
                          <CheckCircle size={13}/> Complete
                        </button>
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
