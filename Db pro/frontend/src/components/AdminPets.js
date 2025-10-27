import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';

const API_BASE = 'http://localhost:5000/api';

function AdminPets() {
  const [pets, setPets] = useState([]);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    try {
      const res = await fetch(`${API_BASE}/admin/pets`, { credentials: 'include' });
      const data = await res.json();
      setPets(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ padding: 20, maxWidth: 1000, margin: '0 auto' }}>
      <h2>Manage Pets</h2>
      <div style={{ marginBottom: 12 }}>
        <Link to="/add">Add New Pet</Link>
      </div>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#eee' }}>
            <th style={{ padding: 8 }}>ID</th>
            <th style={{ padding: 8 }}>Name</th>
            <th style={{ padding: 8 }}>Type</th>
            <th style={{ padding: 8 }}>Breed</th>
            <th style={{ padding: 8 }}>Age</th>
            <th style={{ padding: 8 }}>Gender</th>
            <th style={{ padding: 8 }}>Status</th>
          </tr>
        </thead>
        <tbody>
          {pets.map(pet => (
            <tr key={pet.id}>
              <td style={{ padding: 8 }}>{pet.id}</td>
              <td style={{ padding: 8 }}>{pet.name}</td>
              <td style={{ padding: 8 }}>{pet.pet_type}</td>
              <td style={{ padding: 8 }}>{pet.breed || 'N/A'}</td>
              <td style={{ padding: 8 }}>{pet.age}</td>
              <td style={{ padding: 8 }}>{pet.gender || 'N/A'}</td>
              <td style={{ padding: 8 }}>{pet.status}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdminPets;
