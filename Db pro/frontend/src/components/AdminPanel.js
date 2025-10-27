import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function AdminPanel({ user }) {
  const [tab, setTab] = useState('dashboard');
  const [stats, setStats] = useState({});
  const [pets, setPets] = useState([]);
  const [users, setUsers] = useState([]);
  const [adoptions, setAdoptions] = useState([]);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    fetchStats();
  }, []);

  useEffect(() => {
    if (tab === 'pets') fetchPets();
    if (tab === 'users') fetchUsers();
    if (tab === 'adoptions') fetchAdoptions();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [tab]);

  const fetchStats = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/stats`, { credentials: 'include' });
      if (!res.ok) return;
      const data = await res.json();
      setStats(data);
    } catch (err) {
      // ignore
    }
  };

  const fetchPets = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/pets`, { credentials: 'include' });
      const data = await res.json();
      setPets(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/users`, { credentials: 'include' });
      const data = await res.json();
      setUsers(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const fetchAdoptions = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/admin/adoptions`, { credentials: 'include' });
      const data = await res.json();
      setAdoptions(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const approve = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/adoption/${id}/approve`, { method: 'POST', credentials: 'include' });
      const data = await res.json();
      if (data.success) fetchAdoptions();
      else alert(data.error || 'Failed to approve');
    } catch (err) {
      alert('Network error');
    }
  };

  const reject = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/adoption/${id}/reject`, { method: 'POST', credentials: 'include' });
      const data = await res.json();
      if (data.success) fetchAdoptions();
      else alert(data.error || 'Failed to reject');
    } catch (err) {
      alert('Network error');
    }
  };

  return (
    <div className="admin-panel container">
      <div className="admin-header">
        <h1>Admin</h1>
        <div className="tabs">
          <button className={tab === 'dashboard' ? 'tab active' : 'tab'} onClick={() => setTab('dashboard')}>Dashboard</button>
          <button className={tab === 'pets' ? 'tab active' : 'tab'} onClick={() => setTab('pets')}>Pets</button>
          <button className={tab === 'users' ? 'tab active' : 'tab'} onClick={() => setTab('users')}>Users</button>
          <button className={tab === 'adoptions' ? 'tab active' : 'tab'} onClick={() => setTab('adoptions')}>Adoptions</button>
        </div>
      </div>

      {tab === 'dashboard' && (
        <div className="grid stats">
          <div className="card">
            <h3>Total Pets</h3>
            <p className="stat-number">{stats.total_pets ?? 0}</p>
          </div>
          <div className="card">
            <h3>Available</h3>
            <p className="stat-number">{stats.available_pets ?? 0}</p>
          </div>
          <div className="card">
            <h3>Pending</h3>
            <p className="stat-number">{stats.pending_pets ?? 0}</p>
          </div>
          <div className="card">
            <h3>Adopted</h3>
            <p className="stat-number">{stats.adopted_pets ?? 0}</p>
          </div>
        </div>
      )}

      {tab === 'pets' && (
        <div>
          <h2>All Pets</h2>
          {loading ? <p>Loading...</p> : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Name</th>
                  <th>Type</th>
                  <th>Breed</th>
                  <th>Age</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {pets.map(p => (
                  <tr key={p.id}>
                    <td>{p.id}</td>
                    <td>{p.name}</td>
                    <td>{p.pet_type}</td>
                    <td>{p.breed || 'N/A'}</td>
                    <td>{p.age}</td>
                    <td>{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'users' && (
        <div>
          <h2>Users</h2>
          {loading ? <p>Loading...</p> : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Username</th>
                  <th>Email</th>
                  <th>Full Name</th>
                  <th>Role</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => (
                  <tr key={u.id}>
                    <td>{u.id}</td>
                    <td>{u.username}</td>
                    <td>{u.email}</td>
                    <td>{u.full_name || 'N/A'}</td>
                    <td>{u.role}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}

      {tab === 'adoptions' && (
        <div>
          <h2>Adoptions</h2>
          {loading ? <p>Loading...</p> : (
            <table className="table">
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Pet</th>
                  <th>Adopter</th>
                  <th>Status</th>
                  <th>Date</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {adoptions.map(a => (
                  <tr key={a.id}>
                    <td>{a.id}</td>
                    <td>{a.pet_name || `#${a.pet_id}`}</td>
                    <td>{a.adopter_name}</td>
                    <td>{a.status}</td>
                    <td>{a.adoption_date ? new Date(a.adoption_date).toLocaleDateString() : (a.created_at ? new Date(a.created_at).toLocaleDateString() : '')}</td>
                    <td>
                      {a.status === 'pending' ? (
                        <>
                          <button className="btn primary" onClick={() => approve(a.id)}>Approve</button>
                          <button className="btn danger" onClick={() => reject(a.id)}>Reject</button>
                        </>
                      ) : <span>-</span>}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}

export default AdminPanel;
