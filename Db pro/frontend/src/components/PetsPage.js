import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function PetsPage({ user }) {
  const [pets, setPets] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchPets();
  }, []);

  const fetchPets = async () => {
    setLoading(true);
    try {
      const res = await fetch(`${API_BASE}/pets`);
      const data = await res.json();
      setPets(data);
    } catch (err) {
      console.error(err);
    }
    setLoading(false);
  };

  const handleAdopt = async (id) => {
    try {
      const res = await fetch(`${API_BASE}/adopt/${id}`, {
        method: 'POST',
        credentials: 'include',
      });
      const data = await res.json();
      if (data.success) {
        alert('Adoption request submitted');
        fetchPets();
      } else {
        alert(data.error || 'Failed to adopt');
      }
    } catch (err) {
      alert('Failed to connect to server');
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
      <h2>Available Pets</h2>
      {loading ? <p>Loading...</p> : (
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: '#eee' }}>
              <th style={{ padding: 8 }}>Name</th>
              <th style={{ padding: 8 }}>Type</th>
              <th style={{ padding: 8 }}>Breed</th>
              <th style={{ padding: 8 }}>Age</th>
              <th style={{ padding: 8 }}>Gender</th>
              <th style={{ padding: 8 }}>Status</th>
              <th style={{ padding: 8 }}>Action</th>
            </tr>
          </thead>
          <tbody>
            {pets.map(pet => (
              <tr key={pet.id}>
                <td style={{ padding: 8 }}>{pet.name}</td>
                <td style={{ padding: 8 }}>{pet.pet_type}</td>
                <td style={{ padding: 8 }}>{pet.breed || 'N/A'}</td>
                <td style={{ padding: 8 }}>{pet.age}</td>
                <td style={{ padding: 8 }}>{pet.gender || 'N/A'}</td>
                <td style={{ padding: 8 }}>{pet.status}</td>
                <td style={{ padding: 8 }}>
                  {user ? (
                    pet.status === 'available' ? (
                      <button onClick={() => handleAdopt(pet.id)}>Adopt Me</button>
                    ) : (
                      <span>-</span>
                    )
                  ) : (
                    <a href="/login">Login to Adopt</a>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
}

export default PetsPage;
