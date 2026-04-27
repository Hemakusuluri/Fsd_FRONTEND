import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { prescriptionApi } from '../../services/api'
import { FileText, ChevronDown, ChevronUp, Pill } from 'lucide-react'

export default function PatientPrescriptions() {
  const { user } = useAuth()
  const [prescriptions, setPrescriptions] = useState([])
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    prescriptionApi.getByPatient(user.userId).then(r => setPrescriptions(r.data)).catch(console.error).finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">My Prescriptions</h1>
          <p className="page-subtitle">{prescriptions.length} prescriptions received</p>
        </div>
      </div>

      {prescriptions.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><FileText size={28}/></div>
            <div className="empty-title">No Prescriptions</div>
            <p className="empty-desc">E-prescriptions from your doctors will appear here after consultations.</p>
          </div>
        </div>
      ) : (
        <div style={{ display:'grid', gap:14 }}>
          {prescriptions.map(p => (
            <div className="card" key={p.id} style={{ padding:0, overflow:'hidden' }}>
              <div
                style={{ padding:'20px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', cursor:'pointer' }}
                onClick={() => setExpanded(e => e === p.id ? null : p.id)}
              >
                <div>
                  <div style={{ fontWeight:600, marginBottom:4 }}>Dr. {p.doctor?.user?.fullName}</div>
                  <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:4 }}>{p.diagnosis}</div>
                  <div style={{ fontSize:12, color:'var(--text-faint)', display:'flex', gap:16 }}>
                    <span>Issued: {p.issuedDate}</span>
                    <span>Valid Until: {p.validUntil}</span>
                    <span>{p.medications?.length || 0} medications</span>
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span className={`badge ${p.status?.toLowerCase()}`}>{p.status}</span>
                  {expanded === p.id ? <ChevronUp size={16}/> : <ChevronDown size={16}/>}
                </div>
              </div>

              {expanded === p.id && (
                <div style={{ borderTop:'1px solid var(--border)', background:'var(--bg-elevated)', padding:'20px 24px' }}>
                  {p.instructions && (
                    <div style={{ background:'var(--accent-dim)', border:'1px solid rgba(0,212,255,0.2)', borderRadius:'var(--radius)', padding:'10px 14px', marginBottom:16, fontSize:13 }}>
                      <strong style={{ color:'var(--accent)' }}>Instructions:</strong> {p.instructions}
                    </div>
                  )}
                  <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(200px, 1fr))', gap:12 }}>
                    {p.medications?.map((m, i) => (
                      <div key={i} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'14px 16px' }}>
                        <div style={{ display:'flex', alignItems:'center', gap:8, marginBottom:8 }}>
                          <div style={{ width:28, height:28, background:'var(--accent-dim)', borderRadius:8, display:'flex', alignItems:'center', justifyContent:'center' }}>
                            <Pill size={13} style={{ color:'var(--accent)' }}/>
                          </div>
                          <span style={{ fontWeight:600, fontSize:14 }}>{m.medicationName}</span>
                        </div>
                        <div style={{ fontSize:12, color:'var(--text-muted)', lineHeight:1.9 }}>
                          <div>Dosage: <span style={{ color:'var(--text)' }}>{m.dosage}</span></div>
                          <div>Frequency: <span style={{ color:'var(--text)' }}>{m.frequency}</span></div>
                          <div>Duration: <span style={{ color:'var(--text)' }}>{m.duration}</span></div>
                          {m.quantity && <div>Qty: <span style={{ color:'var(--text)' }}>{m.quantity}</span></div>}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
