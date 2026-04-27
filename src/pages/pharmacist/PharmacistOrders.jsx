import { useState, useEffect } from 'react'
import { pharmacistApi, prescriptionApi } from '../../services/api'
import { Package, Plus, X, ChevronDown, ChevronUp } from 'lucide-react'

function CreateOrderModal({ prescriptions, onClose, onCreated }) {
  const [form, setForm] = useState({ prescriptionId:'', deliveryAddress:'', notes:'' })
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  const handleSubmit = async (e) => {
    e.preventDefault()
    setLoading(true)
    try {
      await pharmacistApi.createOrder(form)
      onCreated()
      onClose()
    } catch (err) {
      setError(err.response?.data?.error || 'Failed to create order')
    } finally { setLoading(false) }
  }

  return (
    <div className="modal-overlay" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="modal">
        <div className="modal-header">
          <h2 className="modal-title">Create Medication Order</h2>
          <button className="btn btn-ghost btn-icon" onClick={onClose}><X size={18}/></button>
        </div>
        <div className="modal-body">
          {error && <div className="alert alert-error">{error}</div>}
          <form onSubmit={handleSubmit}>
            <div className="form-group">
              <label className="form-label">Select Prescription *</label>
              <select className="form-control" value={form.prescriptionId} onChange={e => setForm(p => ({...p, prescriptionId:e.target.value}))} required>
                <option value="">Choose a prescription…</option>
                {prescriptions.map(p => (
                  <option key={p.id} value={p.id}>
                    #{p.id} – {p.patient?.user?.fullName} (Dr. {p.doctor?.user?.fullName})
                  </option>
                ))}
              </select>
            </div>
            <div className="form-group">
              <label className="form-label">Delivery Address</label>
              <textarea className="form-control" rows={2} value={form.deliveryAddress} onChange={e => setForm(p => ({...p, deliveryAddress:e.target.value}))} placeholder="Patient delivery address…" />
            </div>
            <div className="form-group">
              <label className="form-label">Notes</label>
              <textarea className="form-control" rows={2} value={form.notes} onChange={e => setForm(p => ({...p, notes:e.target.value}))} placeholder="Additional notes…" />
            </div>
            <div className="modal-footer">
              <button type="button" className="btn btn-secondary" onClick={onClose}>Cancel</button>
              <button type="submit" className="btn btn-primary" disabled={loading}>
                {loading ? <><span className="spinner" style={{width:14,height:14}}/> Creating…</> : <><Plus size={15}/> Create Order</>}
              </button>
            </div>
          </form>
        </div>
      </div>
    </div>
  )
}

const STATUS_FLOW = { PENDING:'PROCESSING', PROCESSING:'READY', READY:'DELIVERED' }

export default function PharmacistOrders() {
  const [orders, setOrders] = useState([])
  const [prescriptions, setPrescriptions] = useState([])
  const [showCreate, setShowCreate] = useState(false)
  const [expanded, setExpanded] = useState(null)
  const [loading, setLoading] = useState(true)

  const load = () => {
    Promise.all([pharmacistApi.getOrders(), prescriptionApi.getPending()])
      .then(([o, p]) => { setOrders(o.data); setPrescriptions(p.data) })
      .finally(() => setLoading(false))
  }

  useEffect(() => { load() }, [])

  const advance = async (id, currentStatus) => {
    const next = STATUS_FLOW[currentStatus]
    if (!next) return
    await pharmacistApi.updateOrderStatus(id, { status: next })
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: next } : o))
  }

  const cancel = async (id) => {
    await pharmacistApi.updateOrderStatus(id, { status: 'CANCELLED' })
    setOrders(prev => prev.map(o => o.id === id ? { ...o, status: 'CANCELLED' } : o))
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      {showCreate && <CreateOrderModal prescriptions={prescriptions} onClose={() => setShowCreate(false)} onCreated={load} />}

      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">Medication Orders</h1>
          <p className="page-subtitle">{orders.length} total orders</p>
        </div>
        <button className="btn btn-primary" onClick={() => setShowCreate(true)}><Plus size={15}/> Create Order</button>
      </div>

      {orders.length === 0 ? (
        <div className="card">
          <div className="empty-state">
            <div className="empty-icon"><Package size={28}/></div>
            <div className="empty-title">No Orders Yet</div>
            <p className="empty-desc">Create medication orders from pending prescriptions.</p>
            <button className="btn btn-primary" onClick={() => setShowCreate(true)}>Create First Order</button>
          </div>
        </div>
      ) : (
        <div style={{ display:'grid', gap:12 }}>
          {orders.map(o => (
            <div className="card" key={o.id} style={{ padding:0, overflow:'hidden' }}>
              <div
                style={{ padding:'18px 24px', display:'flex', justifyContent:'space-between', alignItems:'center', cursor:'pointer' }}
                onClick={() => setExpanded(e => e === o.id ? null : o.id)}
              >
                <div>
                  <div style={{ fontWeight:600, marginBottom:4 }}>Order #{o.id}</div>
                  <div style={{ fontSize:13, color:'var(--text-muted)' }}>
                    {o.prescription?.patient?.user?.fullName} • Dr. {o.prescription?.doctor?.user?.fullName}
                  </div>
                  <div style={{ fontSize:11, color:'var(--text-faint)', marginTop:3 }}>
                    {o.prescription?.medications?.length || 0} medications • Ordered {o.orderedAt?.split('T')[0]}
                  </div>
                </div>
                <div style={{ display:'flex', gap:8, alignItems:'center' }}>
                  <span className={`badge ${o.status?.toLowerCase()}`}>{o.status}</span>
                  {expanded === o.id ? <ChevronUp size={15}/> : <ChevronDown size={15}/>}
                </div>
              </div>

              {expanded === o.id && (
                <div style={{ borderTop:'1px solid var(--border)', background:'var(--bg-elevated)', padding:'16px 24px' }}>
                  {o.prescription?.medications?.length > 0 && (
                    <div style={{ marginBottom:16 }}>
                      <div style={{ fontSize:11, fontWeight:600, letterSpacing:'0.8px', textTransform:'uppercase', color:'var(--text-faint)', marginBottom:10 }}>Medications</div>
                      <div style={{ display:'flex', flexWrap:'wrap', gap:8 }}>
                        {o.prescription.medications.map((m, i) => (
                          <div key={i} style={{ background:'var(--bg-card)', border:'1px solid var(--border)', borderRadius:'var(--radius)', padding:'8px 12px', fontSize:12 }}>
                            <div style={{ fontWeight:600, marginBottom:2 }}>{m.medicationName}</div>
                            <div style={{ color:'var(--text-muted)' }}>{m.dosage} • {m.frequency}</div>
                            {m.quantity && <div style={{ color:'var(--text-faint)' }}>Qty: {m.quantity}</div>}
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                  {o.deliveryAddress && (
                    <div style={{ fontSize:13, color:'var(--text-muted)', marginBottom:12 }}>
                      📦 Deliver to: {o.deliveryAddress}
                    </div>
                  )}
                  <div style={{ display:'flex', gap:8 }}>
                    {STATUS_FLOW[o.status] && (
                      <button className="btn btn-sm btn-success" onClick={() => advance(o.id, o.status)}>
                        Mark as {STATUS_FLOW[o.status]}
                      </button>
                    )}
                    {!['DELIVERED','CANCELLED'].includes(o.status) && (
                      <button className="btn btn-sm btn-danger" onClick={() => cancel(o.id)}>Cancel</button>
                    )}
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
