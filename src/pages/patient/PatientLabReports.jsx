import { useState, useEffect } from 'react'
import { useAuth } from '../../context/AuthContext'
import { labReportApi } from '../../services/api'
import { FlaskConical, CheckCircle, AlertCircle } from 'lucide-react'

export default function PatientLabReports() {
  const { user } = useAuth()
  const [reports, setReports] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    labReportApi.getByPatient(user.userId).then(r => setReports(r.data)).finally(() => setLoading(false))
  }, [user.userId])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Lab Reports</h1>
          <p className="page-subtitle">{reports.length} reports available</p>
        </div>
      </div>

      {reports.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><FlaskConical size={28}/></div>
            <div className="empty-title">No Lab Reports</div>
            <p className="empty-desc">Your lab test results will appear here once uploaded by your doctor.</p>
          </div>
        </div>
      ) : (
        <div style={{ display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(320px, 1fr))', gap:16 }}>
          {reports.map(r => (
            <div className="card" key={r.id}>
              <div style={{ display:'flex', justifyContent:'space-between', alignItems:'flex-start', marginBottom:14 }}>
                <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                  <div style={{ width:42, height:42, background:'var(--accent-dim)', borderRadius:12, display:'flex', alignItems:'center', justifyContent:'center' }}>
                    <FlaskConical size={20} style={{ color:'var(--accent)' }}/>
                  </div>
                  <div>
                    <div style={{ fontWeight:600, fontSize:15 }}>{r.reportName}</div>
                    <div style={{ fontSize:12, color:'var(--text-muted)' }}>{r.reportType}</div>
                  </div>
                </div>
                {r.isNormal !== null && r.isNormal !== undefined && (
                  <span className={`badge ${r.isNormal ? 'normal' : 'abnormal'}`}>
                    {r.isNormal ? <><CheckCircle size={10}/> Normal</> : <><AlertCircle size={10}/> Abnormal</>}
                  </span>
                )}
              </div>
              {r.resultSummary && (
                <div style={{ background:'var(--bg-elevated)', borderRadius:'var(--radius)', padding:'10px 14px', fontSize:13, color:'var(--text-muted)', marginBottom:12 }}>
                  {r.resultSummary}
                </div>
              )}
              <div style={{ display:'flex', justifyContent:'space-between', fontSize:12, color:'var(--text-faint)' }}>
                <span>Date: {r.reportDate}</span>
                {r.doctor && <span>Dr. {r.doctor?.user?.fullName}</span>}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
