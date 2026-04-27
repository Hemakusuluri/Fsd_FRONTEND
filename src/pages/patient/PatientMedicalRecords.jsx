import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { medicalRecordApi } from '../../services/api'
import { ClipboardList } from 'lucide-react'

export default function PatientMedicalRecords() {
  const { user } = useAuth()
  const [records, setRecords] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    medicalRecordApi.getByPatient(user.userId).then(r => setRecords(r.data)).finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Medical Records</h1>
          <p className="page-subtitle">{records.length} records in your health history</p>
        </div>
      </div>

      {records.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><ClipboardList size={28}/></div>
            <div className="empty-title">No Medical Records</div>
            <p className="empty-desc">Your medical history and consultation records will appear here.</p>
          </div>
        </div>
      ) : (
        <div style={{ display:'grid', gap:14 }}>
          {records.map(r => (
            <div className="card" key={r.id}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:16 }}>
                <div>
                  <div style={{ fontWeight:600, fontSize:15, marginBottom:4 }}>Dr. {r.doctor?.user?.fullName}</div>
                  <div style={{ fontSize:12, color:'var(--text-muted)' }}>{r.doctor?.specialization} • {r.recordDate}</div>
                </div>
                <span style={{ fontSize:11, color:'var(--text-faint)', background:'var(--bg-elevated)', padding:'4px 10px', borderRadius:999 }}>#{r.id}</span>
              </div>
              <div style={{ display:'grid', gridTemplateColumns:'1fr 1fr', gap:16 }}>
                <div>
                  <div style={{ fontSize:11, fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', color:'var(--text-faint)', marginBottom:6 }}>Diagnosis</div>
                  <div style={{ fontSize:14, color:'var(--text)' }}>{r.diagnosis}</div>
                </div>
                {r.treatment && (
                  <div>
                    <div style={{ fontSize:11, fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', color:'var(--text-faint)', marginBottom:6 }}>Treatment</div>
                    <div style={{ fontSize:14, color:'var(--text)' }}>{r.treatment}</div>
                  </div>
                )}
                {r.notes && (
                  <div style={{ gridColumn:'1/-1' }}>
                    <div style={{ fontSize:11, fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', color:'var(--text-faint)', marginBottom:6 }}>Notes</div>
                    <div style={{ fontSize:14, color:'var(--text-muted)' }}>{r.notes}</div>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
