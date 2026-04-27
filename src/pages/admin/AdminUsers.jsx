import { useState, useEffect } from 'react'
import { adminApi } from '../../services/api'
import { UserX, UserCheck, Trash2, Search } from 'lucide-react'

export default function AdminUsers() {
  const [users, setUsers] = useState([])
  const [filtered, setFiltered] = useState([])
  const [search, setSearch] = useState('')
  const [roleFilter, setRoleFilter] = useState('ALL')
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    adminApi.getUsers().then(r => { setUsers(r.data); setFiltered(r.data) }).finally(() => setLoading(false))
  }, [])

  useEffect(() => {
    let result = users
    if (roleFilter !== 'ALL') result = result.filter(u => u.role === roleFilter)
    if (search) result = result.filter(u => u.fullName.toLowerCase().includes(search.toLowerCase()) || u.email.toLowerCase().includes(search.toLowerCase()))
    setFiltered(result)
  }, [search, roleFilter, users])

  const toggleActive = async (id) => {
    await adminApi.toggleActive(id)
    setUsers(prev => prev.map(u => u.id === id ? { ...u, isActive: !u.isActive } : u))
  }

  const deleteUser = async (id) => {
    if (!confirm('Delete this user?')) return
    await adminApi.deleteUser(id)
    setUsers(prev => prev.filter(u => u.id !== id))
  }

  if (loading) return <div className="loading-screen"><div className="spinner" /></div>

  return (
    <div>
      <div className="page-header">
        <div className="page-header-left">
          <h1 className="page-title">User Management</h1>
          <p className="page-subtitle">{users.length} total users registered</p>
        </div>
      </div>

      <div className="card">
        <div style={{ display: 'flex', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
          <div style={{ position: 'relative', flex: 1, minWidth: 200 }}>
            <Search size={15} style={{ position:'absolute', left:12, top:'50%', transform:'translateY(-50%)', color:'var(--text-muted)' }} />
            <input className="form-control" placeholder="Search users…" value={search} onChange={e => setSearch(e.target.value)} style={{ paddingLeft: 36 }} />
          </div>
          <select className="form-control" style={{ width: 160 }} value={roleFilter} onChange={e => setRoleFilter(e.target.value)}>
            <option value="ALL">All Roles</option>
            <option>ADMIN</option><option>DOCTOR</option><option>PATIENT</option><option>PHARMACIST</option>
          </select>
        </div>

        <div className="table-wrapper">
          <table>
            <thead>
              <tr><th>#</th><th>Name</th><th>Email</th><th>Phone</th><th>Role</th><th>Status</th><th>Actions</th></tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr><td colSpan={7} style={{ textAlign:'center', color:'var(--text-muted)', padding:40 }}>No users found</td></tr>
              ) : filtered.map(u => (
                <tr key={u.id}>
                  <td style={{ color:'var(--text-muted)' }}>{u.id}</td>
                  <td>
                    <div style={{ display:'flex', alignItems:'center', gap:10 }}>
                      <div className="avatar" style={{ width:32, height:32, fontSize:12 }}>{u.fullName.charAt(0)}</div>
                      {u.fullName}
                    </div>
                  </td>
                  <td style={{ color:'var(--text-muted)' }}>{u.email}</td>
                  <td style={{ color:'var(--text-muted)' }}>{u.phone || '—'}</td>
                  <td><span className={`badge ${u.role.toLowerCase()}`}>{u.role}</span></td>
                  <td>
                    <span className={`badge ${u.isActive ? 'completed' : 'cancelled'}`}>
                      {u.isActive ? 'Active' : 'Inactive'}
                    </span>
                  </td>
                  <td>
                    <div style={{ display:'flex', gap:6 }}>
                      <button className={`btn btn-sm ${u.isActive ? 'btn-danger' : 'btn-success'}`} onClick={() => toggleActive(u.id)} title={u.isActive ? 'Deactivate' : 'Activate'}>
                        {u.isActive ? <UserX size={13}/> : <UserCheck size={13}/>}
                        {u.isActive ? 'Deactivate' : 'Activate'}
                      </button>
                      <button className="btn btn-sm btn-danger" onClick={() => deleteUser(u.id)} title="Delete">
                        <Trash2 size={13}/>
                      </button>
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
