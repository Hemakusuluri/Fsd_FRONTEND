import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { prescriptionApi } from '../../services/api'
import { FileText, ChevronDown, ChevronUp } from 'lucide-react'

function PrescriptionRow({ p }) {
  const [expanded, setExpanded] = useState(false)
  return (
    <>
      <tr style={{ cursor:'pointer' }} onClick={() => setExpanded(e => !e)}>
        <td>{p.patient?.user?.fullName}</td>
        <td style={{ color:'var(--text-muted)', fontSize:13 }}>{p.diagnosis?.substring(0,50)}…</td>
        <td>{p.issuedDate}</td>
        <td>{p.validUntil}</td>
        <td><span className={`badge ${p.status?.toLowerCase()}`}>{p.status}</span></td>
        <td>{expanded ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}</td>
      </tr>
      {expanded && (
        <tr>
          <td colSpan={6} style={{ padding:0 }}>
            <div style={{ background:'var(--bg-elevated)', padding:'16px 20px', borderBottom:'1px solid var(--border)' }}>
              <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:12 }}><strong style={{ color:'var(--text)' }}>Instructions:</strong> {p.instructions || 'None'}</p>
              <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(220px, 1fr))', gap:10 }}>
                {p.medications?.map((m, i) => (
                  <div key={i} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'12px 14px' }}>
                    <div style={{ fontWeight:600, marginBottom:6, color:'var(--accent)', fontSize:14 }}>{m.medicationName}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)', lineHeight:1.8 }}>
                      <span>Dosage: {m.dosage}</span><br/>
                      <span>Frequency: {m.frequency}</span><br/>
                      <span>Duration: {m.duration}</span>
                      {m.quantity && <><br/><span>Qty: {m.quantity}</span></>}
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </td>
        </tr>
      )}
    </>
  )
}

export default function DoctorPrescriptions() {
  const { user } = useAuth()
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    prescriptionApi.getByDoctor(user.userId).then(r => setPrescriptions(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Prescriptions Issued</h1>
          <p className="page-subtitle">{prescriptions.length} total prescriptions</p>
        </div>
      </div>

      {prescriptions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><FileText size={28}/></div>
            <div className="empty-title">No Prescriptions Yet</div>
            <p className="empty-desc">Prescriptions you issue after consultations will appear here.</p>
          </div>
        </div>
      ) : (
        <div className="card">
          <div className="table-wrapper">
            <table>
              <thead>
                <tr><th>Patient</th><th>Diagnosis</th><th>Issued</th><th>Valid Until</th><th>Status</th><th></th></tr>
              </thead>
              <tbody>
                {prescriptions.map(p => <PrescriptionRow key={p.id} p={p} />)}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  )
}
