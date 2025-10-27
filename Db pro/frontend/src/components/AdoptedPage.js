import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function AdoptedPage() {
  const [pets, setPets] = useState([]);

  useEffect(() => {
    fetchAdopted();
  }, []);

  const fetchAdopted = async () => {
    try {
      const res = await fetch(`${API_BASE}/adopted`);
      const data = await res.json();
      setPets(data);
    } catch (err) {
      console.error(err);
    }
  };

  return (
    <div style={{ maxWidth: 900, margin: '0 auto', padding: 20 }}>
      <h2>Adopted Pets</h2>
      <table style={{ width: '100%', borderCollapse: 'collapse' }}>
        <thead>
          <tr style={{ background: '#eee' }}>
            <th style={{ padding: 8 }}>Name</th>
            <th style={{ padding: 8 }}>Age</th>
            <th style={{ padding: 8 }}>Type</th>
          </tr>
        </thead>
        <tbody>
          {pets.map(pet => (
            <tr key={pet.id}>
              <td style={{ padding: 8 }}>{pet.name}</td>
              <td style={{ padding: 8 }}>{pet.age}</td>
              <td style={{ padding: 8 }}>{pet.pet_type}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

export default AdoptedPage;
