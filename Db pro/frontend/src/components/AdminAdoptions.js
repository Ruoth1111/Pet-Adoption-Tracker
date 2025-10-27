import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function AdminAdoptions() {
  const [adoptions, setAdoptions] = useState([]);

  useEffect(() => {
    fetchAdoptions();
  }, []);

  const fetchAdoptions = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/adoptions`, { credentials: 'include' });
      const data = await res.json();
      setAdoptions(data);
    } catch (err) {
      console.error(err);
    }
  };

  const approve = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/adoption/${id}/approve`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) fetchAdoptions();
      else alert(data.error || 'Failed to approve');
    } catch (err) {
      alert('Network error');
    }
  };

  const reject = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/admin/adoption/${id}/reject`, {
        method: 'POST',
        credentials: 'include'
      });
      const data = await res.json();
      if (data.success) fetchAdoptions();
      else alert(data.error || 'Failed to reject');
    } catch (err) {
      alert('Network error');
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 1000, margin: '0 auto' }}>
      <h2>Manage Adoptions</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#eee' }}>
            <th style={{ padding: 8 }}>ID</th>
            <th style={{ padding: 8 }}>Pet</th>
            <th style={{ padding: 8 }}>Adopter</th>
            <th style={{ padding: 8 }}>Status</th>
            <th style={{ padding: 8 }}>Date</th>
            <th style={{ padding: 8 }}>Actions</th>
          </tr>
        </thead>
        <tbody>
          {adoptions.map(a => (
            <tr key={a.id}>
              <td style={{ padding: 8 }}>{a.id}</td>
              <td style={{ padding: 8 }}>{a.pet_name || `#${a.pet_id}`}</td>
              <td style={{ padding: 8 }}>{a.adopter_name}</td>
              <td style={{ padding: 8 }}>{a.status}</td>
              <td style={{ padding: 8 }}>{a.adoption_date ? new Date(a.adoption_date).toLocaleDateString() : (a.created_at ? new Date(a.created_at).toLocaleDateString() : '')}</td>
              <td style={{ padding: 8 }}>
                {a.status === 'pending' ? (
                  <>
                    <button onClick={() => approve(a.id)} style={{ marginRight: 8 }}>Approve</button>
                    <button onClick={() => reject(a.id)}>Reject</button>
                  </>
                ) : (
                  <span>-</span>
                )}
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminAdoptions;
