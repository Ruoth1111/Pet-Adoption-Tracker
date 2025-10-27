import React, { useState } from 'react';

function RegisterPage() {
  const [form, setForm] = useState({ username: '', email: '', full_name: '', phone: '', password: '' });
  const [msg, setMsg] = useState('');

  const handleChange = e => setForm(prev => ({ ...prev, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    try {
      // register endpoint expects form data (server side expects request.form)
      const body = new URLSearchParams();
      Object.keys(form).forEach(k => body.append(k, form[k]));

  const res = await fetch('http://localhost:5000/register', {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
        body: body.toString(),
      });

      if (res.ok) {
        setMsg('Registration successful. Please login.');
        setForm({ username: '', email: '', full_name: '', phone: '', password: '' });
      } else {
        const text = await res.text();
        setMsg('Registration failed');
        console.error(text);
      }
    } catch (err) {
      setMsg('Failed to connect to server');
    }
  };

  return (
    <div style={{ maxWidth: 600, margin: '0 auto', padding: 20 }}>
      <h2>Register</h2>
      {msg && <div style={{ marginBottom: 12 }}>{msg}</div>}
      <form onSubmit={handleSubmit}>
        <div style={{ marginBottom: 8 }}>
          <label>Username</label><br />
          <input name="username" value={form.username} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Email</label><br />
          <input name="email" type="email" value={form.email} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Full Name</label><br />
          <input name="full_name" value={form.full_name} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Phone</label><br />
          <input name="phone" value={form.phone} onChange={handleChange} style={{ width: '100%', padding: 8 }} />
        </div>
        <div style={{ marginBottom: 8 }}>
          <label>Password</label><br />
          <input name="password" type="password" value={form.password} onChange={handleChange} required style={{ width: '100%', padding: 8 }} />
        </div>
        <button type="submit" style={{ padding: '8px 16px' }}>Register</button>
      </form>
    </div>
  );
}

export default RegisterPage;
