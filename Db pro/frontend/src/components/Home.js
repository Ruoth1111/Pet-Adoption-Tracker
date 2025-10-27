import React, { useEffect, useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function Home({ user }) {
  const [pets, setPets] = useState([]);
  const [adoptedPets, setAdoptedPets] = useState([]);
  const [form, setForm] = useState({ name: '', age: '', pet_type: '' });
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState('all');
  const [adopterName, setAdopterName] = useState('');

  useEffect(() => {
    fetchPets();
    fetchAdopted();
  }, []);

  const fetchPets = async () => {
    setLoading(true);
    const res = await fetch(`${API_BASE}/pets`);
    const data = await res.json();
    setPets(data);
    setLoading(false);
  };

  const fetchAdopted = async () => {
    const res = await fetch(`${API_BASE}/adopted`);
    const data = await res.json();
    setAdoptedPets(data);
  };

  const handleInput = e => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleAddPet = async e => {
    e.preventDefault();
    await fetch(`${API_BASE}/add`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      credentials: 'include',
      body: JSON.stringify(form),
    });
    setForm({ name: '', age: '', pet_type: '' });
    fetchPets();
    fetchAdopted();
  };

  const handleAdopt = async (id) => {
    try {
      const response = await fetch(`${API_BASE}/adopt/${id}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ adopter_name: adopterName }),
      });
      const data = await response.json();
      if (data.success) {
        alert('Adoption request submitted! Waiting for approval.');
        setAdopterName('');
        fetchPets();
        fetchAdopted();
      } else {
        alert(data.error || 'Failed to submit adoption request');
      }
    } catch (error) {
      alert('Failed to connect to server');
    }
  };

  return (
    <div className="main-bg" style={{
      minHeight: '100vh',
      background: 'linear-gradient(135deg, #f8ffae 0%, #43c6ac 100%)',
      padding: 0,
    }}>
      <style>{`
        .pet-card {
          background: rgba(255,255,255,0.95);
          border-radius: 16px;
          box-shadow: 0 4px 24px rgba(67,198,172,0.15);
          padding: 24px;
          margin-bottom: 32px;
        }
        .tab-btn {
          background: linear-gradient(90deg, #43c6ac 0%, #191654 100%);
          color: #fff;
          border: none;
          border-radius: 24px;
          padding: 10px 28px;
          margin-right: 10px;
          font-size: 1rem;
          font-weight: 600;
          box-shadow: 0 2px 8px rgba(25,22,84,0.08);
          cursor: pointer;
          transition: transform 0.1s, box-shadow 0.1s;
        }
        .tab-btn:disabled {
          opacity: 0.7;
          cursor: default;
        }
        .action-btn {
          background: linear-gradient(90deg, #ff512f 0%, #dd2476 100%);
          color: #fff;
          border: none;
          border-radius: 20px;
          padding: 7px 18px;
          font-size: 1rem;
          font-weight: 600;
          margin-left: 5px;
          cursor: pointer;
          box-shadow: 0 2px 8px rgba(221,36,118,0.08);
          transition: transform 0.1s, box-shadow 0.1s;
        }
        .action-btn:active {
          transform: scale(0.97);
        }
        .adopt-input {
          border-radius: 12px;
          border: 1px solid #43c6ac;
          padding: 6px 10px;
          margin-right: 5px;
        }
        .pet-table th, .pet-table td {
          padding: 10px 16px;
        }
        .pet-table {
          width: 100%;
          border-collapse: collapse;
        }
        .pet-table th {
          background: #43c6ac;
          color: #fff;
        }
        .pet-table tr:nth-child(even) {
          background: #f8ffae44;
        }
      `}</style>
      <div style={{ maxWidth: 800, margin: '0 auto', padding: '40px 0' }}>
        <div style={{ marginBottom: 30, textAlign: 'center' }}>
          <button className="tab-btn" onClick={() => setTab('all')} disabled={tab === 'all'}>All Pets</button>
          <button className="tab-btn" onClick={() => setTab('adopted')} disabled={tab === 'adopted'}>Adopted Pets</button>
          {user && user.role === 'admin' && (
            <button className="tab-btn" onClick={() => setTab('add')} disabled={tab === 'add'}>Add Pet</button>
          )}
        </div>
        {tab === 'all' && (
          <div className="pet-card">
            <h2 style={{ color: '#191654' }}>All Pets</h2>
            {loading ? <p>Loading...</p> : (
              <table className="pet-table">
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Age</th>
                    <th>Type</th>
                    <th>Status</th>
                    <th>Action</th>
                  </tr>
                </thead>
                <tbody>
                  {pets.map(pet => (
                    <tr key={pet.id}>
                      <td>{pet.name}</td>
                      <td>{pet.age}</td>
                      <td>{pet.pet_type}</td>
                      <td>{pet.status || (pet.adopted ? 'Adopted' : 'Available')}</td>
                      <td>
                        {pet.status !== 'adopted' && !pet.adopted ? (
                          user ? (
                            <form onSubmit={e => { e.preventDefault(); handleAdopt(pet.id); }} style={{ display: 'flex', alignItems: 'center' }}>
                              <input
                                type="text"
                                className="adopt-input"
                                placeholder="Adopter Name"
                                value={adopterName}
                                onChange={e => setAdopterName(e.target.value)}
                                required
                              />
                              <button className="action-btn" type="submit">Adopt</button>
                            </form>
                          ) : (
                            <span style={{ color: '#666' }}>Login to adopt</span>
                          )
                        ) : (
                          <span>-</span>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )}
          </div>
        )}
        {tab === 'adopted' && (
          <div className="pet-card">
            <h2 style={{ color: '#191654' }}>Adopted Pets</h2>
            <table className="pet-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Age</th>
                  <th>Type</th>
                </tr>
              </thead>
              <tbody>
                {adoptedPets.map(pet => (
                  <tr key={pet.id}>
                    <td>{pet.name}</td>
                    <td>{pet.age}</td>
                    <td>{pet.pet_type}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        {tab === 'add' && user && user.role === 'admin' && (
          <div className="pet-card">
            <h2 style={{ color: '#191654' }}>Add a New Pet</h2>
            <form onSubmit={handleAddPet} style={{ maxWidth: 400, margin: '0 auto' }}>
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontWeight: 600 }}>Name: </label>
                <input type="text" name="name" value={form.name} onChange={handleInput} required className="adopt-input" />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontWeight: 600 }}>Age: </label>
                <input type="number" name="age" value={form.age} onChange={handleInput} required className="adopt-input" />
              </div>
              <div style={{ marginBottom: 18 }}>
                <label style={{ fontWeight: 600 }}>Type: </label>
                <input type="text" name="pet_type" value={form.pet_type} onChange={handleInput} required className="adopt-input" />
              </div>
              <button className="action-btn" type="submit">Add Pet</button>
            </form>
          </div>
        )}
      </div>
    </div>
  );
}

export default Home;

