import { useState, useEffect } from 'react'
import { pharmacistApi, prescriptionApi } from '../../services/api'
import { Package, Clock, CheckCircle, Truck } from 'lucide-react'

export default function PharmacistDashboard() {
  const [orders, setOrders] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    Promise.all([pharmacistApi.getOrders(), prescriptionApi.getPending()])
      .then(([o, p]) => { setOrders(o.data); setPrescriptions(p.data) })
      .finally(() => setLoading(false))
  }, [])

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  const pending = orders.filter(o => o.status === 'PENDING')
  const processing = orders.filter(o => o.status === 'PROCESSING')
  const delivered = orders.filter(o => o.status === 'DELIVERED')

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Pharmacy Dashboard</h1>
          <p className="page-subtitle">Manage prescriptions and medication orders</p>
        </div>
      </div>

      <div className="stats-grid">
        {[
          { label:'Pending Orders', value: pending.length, icon: Clock, color:'amber' },
          { label:'Processing', value: processing.length, icon: Package, color:'cyan' },
          { label:'Delivered', value: delivered.length, icon: Truck, color:'green' },
          { label:'Pending Prescriptions', value: prescriptions.length, icon: CheckCircle, color:'purple' },
        ].map(s => (
          <div className="stat-card" key={s.label}>
            <div className={`stat-icon ${s.color}`}><s.icon size={20}/></div>
            <div><div className="stat-value">{s.value}</div><div className="stat-label">{s.label}</div></div>
          </div>
        ))}
      </div>

      <div className="section-grid">
        <div className="card">
          <div className="card-header"><span className="card-title">Pending Prescriptions</span></div>
          {prescriptions.length === 0 ? (
            <div className="empty-state" style={{ padding:'30px 0' }}>
              <p className="text-muted text-sm">No pending prescriptions</p>
            </div>
          ) : prescriptions.slice(0,5).map(p => (
            <div key={p.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight:500, marginBottom:2 }}>{p.patient?.user?.fullName}</div>
                <div className="text-sm text-muted">Dr. {p.doctor?.user?.fullName} • {p.issuedDate}</div>
                <div style={{ fontSize:11, color:'var(--text-faint)' }}>{p.medications?.length || 0} medications</div>
              </div>
              <span className={`badge ${p.status?.toLowerCase()}`}>{p.status}</span>
            </div>
          ))}
        </div>

        <div className="card">
          <div className="card-header"><span className="card-title">Recent Orders</span></div>
          {orders.length === 0 ? (
            <div className="empty-state" style={{ padding:'30px 0' }}>
              <p className="text-muted text-sm">No orders yet</p>
            </div>
          ) : orders.slice(0,5).map(o => (
            <div key={o.id} style={{ display:'flex', justifyContent:'space-between', alignItems:'center', padding:'12px 0', borderBottom:'1px solid var(--border)' }}>
              <div>
                <div style={{ fontWeight:500, marginBottom:2 }}>Order #{o.id}</div>
                <div className="text-sm text-muted">{o.prescription?.patient?.user?.fullName}</div>
              </div>
              <span className={`badge ${o.status?.toLowerCase()}`}>{o.status}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
