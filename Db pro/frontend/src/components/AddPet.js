import React, { useState } from 'react';

const API_BASE = 'http://localhost:5000/api';

function AddPet() {
  const [form, setForm] = useState({ name: '', age: '', pet_type: '', breed: '', gender: '', color: '', description: '', health_status: '', vaccinated: false, spayed_neutered: false });
  const [msg, setMsg] = useState('');

  const handleChange = e => {
    const { name, value, type, checked } = e.target;
    setForm(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
  };

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      const res = await fetch(`${API_BASE}/add`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name: form.name,
          age: parseInt(form.age || 0, 10),
          pet_type: form.pet_type,
          breed: form.breed,
          gender: form.gender,
          color: form.color,
          description: form.description,
          health_status: form.health_status,
          vaccinated: form.vaccinated,
          spayed_neutered: form.spayed_neutered,
        }),
      });

      if (res.ok) {
        const data = await res.json();
        setMsg('Pet added successfully');
        setForm({ name: '', age: '', pet_type: '', breed: '', gender: '', color: '', description: '', health_status: '', vaccinated: false, spayed_neutered: false });
      } else {
        // Try to parse JSON error, otherwise show text
        try {
          const err = await res.json();
          setMsg(err.message || JSON.stringify(err) || `Server returned ${res.status}`);
        } catch (e) {
          const text = await res.text();
          setMsg(text || `Server returned ${res.status}`);
        }
      }
    } catch (err) {
      setMsg(`Network error: ${err.message}`);
    }
  };

  return (
    <div style={{ maxWidth: 700, margin: '0 auto', padding: '1rem' }}>
      <h2>Add a New Pet</h2>
      {msg && <div style={{ marginBottom: 12 }}>{msg}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <label>Name</label><br />
          <input name="name" value={form.name} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Age</label><br />
          <input name="age" type="number" value={form.age} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Type</label><br />
          <input name="pet_type" value={form.pet_type} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Breed</label><br />
          <input name="breed" value={form.breed} onChange={handleChange} style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Gender</label><br />
          <select name="gender" value={form.gender} onChange={handleChange} style={{ width: '100%', padding: 8 }}>
            <option value="">Select</option>
            <option value="Male">Male</option>
            <option value="Female">Female</option>
          </select>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Color</label><br />
          <input name="color" value={form.color} onChange={handleChange} style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Description</label><br />
          <textarea name="description" value={form.description} onChange={handleChange} rows={4} style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Health Status</label><br />
          <select name="health_status" value={form.health_status} onChange={handleChange} style={{ width: '100%', padding: 8 }}>
            <option value="">Select</option>
            <option value="healthy">Healthy</option>
            <option value="needs_care">Needs Care</option>
            <option value="under_treatment">Under Treatment</option>
          </select>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label><input type="checkbox" name="vaccinated" checked={form.vaccinated} onChange={handleChange} /> Vaccinated</label>
        </div>
        <div style={{ marginBottom: 8 }}>
          <label><input type="checkbox" name="spayed_neutered" checked={form.spayed_neutered} onChange={handleChange} /> Spayed/Neutered</label>
        </div>
        <button type="submit" style={{ padding: '8px 16px' }}>Add Pet</button>
      </form>
    </div>
  );
}

export default AddPet;
