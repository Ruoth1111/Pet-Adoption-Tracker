import React, { useEffect, useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';

function AdminDashboard({ user }) {
  const [stats, setStats] = useState({});
  const navigate = useNavigate();

  useEffect(() => {
    if (!user || user.role !== 'admin') {
      navigate('/login');
      return;
    }

    // Try to fetch admin stats from a JSON API. If the backend doesn't expose
    // `/api/admin/stats`, this will fail gracefully and leave stats empty.
    fetch('http://localhost:5000/api/admin/stats', { credentials: 'include' })
      .then(res => {
        if (!res.ok) throw new Error('no-stats');
        return res.json();
      })
      .then(data => setStats(data))
      .catch(() => {
        // Backend may not provide JSON stats; skip silently to avoid navigation changes.
        setStats({});
      });
  }, [user, navigate]);

  return (
    <div style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>
      <h1 style={{ color: '#191654', marginBottom: '2rem' }}>Admin Dashboard</h1>
      
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '1rem', marginBottom: '2rem' }}>
        <div style={{ background: '#43c6ac', color: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h3>Total Pets</h3>
          <p style={{ fontSize: '2rem', margin: 0 }}>{stats.total_pets || 0}</p>
        </div>
        <div style={{ background: '#43c6ac', color: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h3>Available</h3>
          <p style={{ fontSize: '2rem', margin: 0 }}>{stats.available_pets || 0}</p>
        </div>
        <div style={{ background: '#191654', color: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h3>Adopted</h3>
          <p style={{ fontSize: '2rem', margin: 0 }}>{stats.adopted_pets || 0}</p>
        </div>
        <div style={{ background: '#ff512f', color: 'white', padding: '1.5rem', borderRadius: '8px' }}>
          <h3>Pending</h3>
          <p style={{ fontSize: '2rem', margin: 0 }}>{stats.pending_adoptions || 0}</p>
        </div>
      </div>

      <div style={{ background: 'white', padding: '2rem', borderRadius: '8px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ color: '#191654', marginBottom: '1rem' }}>Manage System</h2>
        <div style={{ display: 'flex', gap: '1rem' }}>
          <Link
            to="/admin/pets"
            style={{
              padding: '1rem 2rem',
              background: 'linear-gradient(90deg, #43c6ac 0%, #191654 100%)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '8px',
            }}
          >
            Manage Pets
          </Link>
          <Link
            to="/admin/users"
            style={{
              padding: '1rem 2rem',
              background: 'linear-gradient(90deg, #43c6ac 0%, #191654 100%)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '8px',
            }}
          >
            Manage Users
          </Link>
          <Link
            to="/admin/adoptions"
            style={{
              padding: '1rem 2rem',
              background: 'linear-gradient(90deg, #43c6ac 0%, #191654 100%)',
              color: 'white',
              textDecoration: 'none',
              borderRadius: '8px',
            }}
          >
            Manage Adoptions
          </Link>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;

