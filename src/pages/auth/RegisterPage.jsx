import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../../context/AuthContext'
import { authApi } from '../../services/api'

const ROLES = ['PATIENT', 'DOCTOR', 'PHARMACIST']

export default function RegisterPage() {
  const [form, setForm] = useState({ fullName:'', email:'', password:'', phone:'', role:'PATIENT', specialization:'', licenseNumber:'', experienceYears:'', consultationFee:'', dateOfBirth:'', gender:'MALE', bloodGroup:'', pharmacyName:'', pharmacyAddress:'' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)
  const { login } = useAuth()
  const navigate = useNavigate()
  const set = (k) => (e) => setForm(p => ({ ...p, [k]: e.target.value }))

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setLoading(true)
    try {
      const res = await authApi.register(form)
      login(res.data)
      const routes = { ADMIN: '/admin', DOCTOR: '/doctor', PATIENT: '/patient', PHARMACIST: '/pharmacist' }
      navigate(routes[res.data.role] || '/')
    } catch (err) {
      setError(err.response?.data?.error || 'Registration failed.')
    } finally {
      setLoading(false)
    }
  }

  return (
    <div className="auth-page">
      <div className="auth-bg-glow cyan" />
      <div className="auth-bg-glow green" />
      <div className="auth-card" style={{ maxWidth: 560 }}>
        <div className="auth-logo">
          <div className="logo-icon">⚕️</div>
          <span style={{ fontFamily:'var(--font-display)', fontSize:22, fontWeight:800, color:'var(--text)' }}>MediConnect</span>
        </div>
        <h1 className="auth-title">Create account</h1>
        <p className="auth-subtitle">Join MediConnect to access healthcare services</p>
        {error && <div className="alert alert-error">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Full Name</label>
              <input className="form-control" placeholder="John Doe" value={form.fullName} onChange={set('fullName')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Role</label>
              <select className="form-control" value={form.role} onChange={set('role')}>
                {ROLES.map(r => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
          </div>
          <div className="form-group">
            <label className="form-label">Email</label>
            <input type="email" className="form-control" placeholder="you@example.com" value={form.email} onChange={set('email')} required />
          </div>
          <div className="form-grid">
            <div className="form-group">
              <label className="form-label">Password</label>
              <input type="password" className="form-control" placeholder="Min 8 characters" value={form.password} onChange={set('password')} required />
            </div>
            <div className="form-group">
              <label className="form-label">Phone</label>
              <input className="form-control" placeholder="+91 9876543210" value={form.phone} onChange={set('phone')} />
            </div>
          </div>

          {form.role === 'DOCTOR' && (
            <>
              <hr className="divider" />
              <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16, fontWeight:500 }}>Doctor Information</p>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Specialization</label>
                  <input className="form-control" placeholder="Cardiology" value={form.specialization} onChange={set('specialization')} />
                </div>
                <div className="form-group">
                  <label className="form-label">License Number</label>
                  <input className="form-control" placeholder="MCI-2024-XXXX" value={form.licenseNumber} onChange={set('licenseNumber')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Experience (years)</label>
                  <input type="number" className="form-control" placeholder="5" value={form.experienceYears} onChange={set('experienceYears')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Consultation Fee (₹)</label>
                  <input type="number" className="form-control" placeholder="500" value={form.consultationFee} onChange={set('consultationFee')} />
                </div>
              </div>
            </>
          )}

          {form.role === 'PATIENT' && (
            <>
              <hr className="divider" />
              <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16, fontWeight:500 }}>Patient Information</p>
              <div className="form-grid">
                <div className="form-group">
                  <label className="form-label">Date of Birth</label>
                  <input type="date" className="form-control" value={form.dateOfBirth} onChange={set('dateOfBirth')} />
                </div>
                <div className="form-group">
                  <label className="form-label">Gender</label>
                  <select className="form-control" value={form.gender} onChange={set('gender')}>
                    <option>MALE</option><option>FEMALE</option><option>OTHER</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Blood Group</label>
                  <select className="form-control" value={form.bloodGroup} onChange={set('bloodGroup')}>
                    <option value="">Select</option>
                    {['A+','A-','B+','B-','O+','O-','AB+','AB-'].map(g => <option key={g}>{g}</option>)}
                  </select>
                </div>
              </div>
            </>
          )}

          {form.role === 'PHARMACIST' && (
            <>
              <hr className="divider" />
              <p style={{ fontSize:13, color:'var(--text-muted)', marginBottom:16, fontWeight:500 }}>Pharmacy Information</p>
              <div className="form-group">
                <label className="form-label">Pharmacy Name</label>
                <input className="form-control" placeholder="City Pharmacy" value={form.pharmacyName} onChange={set('pharmacyName')} />
              </div>
              <div className="form-group">
                <label className="form-label">Pharmacy Address</label>
                <textarea className="form-control" rows={2} placeholder="123 Medical Street…" value={form.pharmacyAddress} onChange={set('pharmacyAddress')} />
              </div>
            </>
          )}

          <button type="submit" className="btn btn-primary" style={{ width:'100%', justifyContent:'center', padding:'12px', marginTop:8 }} disabled={loading}>
            {loading ? <><span className="spinner" style={{width:16,height:16}}/> Creating account…</> : 'Create Account'}
          </button>
        </form>
        <div className="auth-footer">Already have an account? <Link to="/login">Sign in</Link></div>
      </div>
    </div>
  )
}
