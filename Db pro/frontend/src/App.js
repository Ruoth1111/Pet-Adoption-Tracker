import React, { useEffect, useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Navigate, Link } from 'react-router-dom';
import Home from './components/Home';
import Login from './components/Login';
import AdminDashboard from './components/AdminDashboard';
import PetsPage from './components/PetsPage';
import AdoptedPage from './components/AdoptedPage';
import RegisterPage from './components/RegisterPage';
import AddPet from './components/AddPet';
import AdminPets from './components/AdminPets';
import AdminUsers from './components/AdminUsers';
import AdminAdoptions from './components/AdminAdoptions';
import './App.css';

const API_BASE = 'http://localhost:5000/api';

function App() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    // Check if user is logged in
    fetch('http://localhost:5000/api/check-auth', { credentials: 'include' })
      .then(res => res.json())
      .then(data => {
        if (data.authenticated) {
          setUser(data.user);
        }
      })
      .catch(err => console.error(err));
  }, []);

  const handleLogout = () => {
  fetch('http://localhost:5000/logout', { credentials: 'include' })
    .then(() => {
      setUser(null);
      window.location.href = '/';
    })
    .catch(err => console.error(err));
};


  return (
    <Router>
      <div className="app-container">
        <nav style={{ background: '#191654', padding: '1rem', marginBottom: '2rem' }}>
          <div style={{ maxWidth: 1200, margin: '0 auto', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
            <h1 style={{ color: 'white', margin: 0 }}>Pet Adoption System</h1>
            <div style={{ display: 'flex', gap: '1rem' }}>
              <Link to="/" style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 1rem' }}>Home</Link>
              {user && user.role === 'admin' && (
                <Link to="/admin" style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 1rem' }}>Admin</Link>
              )}
              {user ? (
                <>
                  <span style={{ color: 'white', padding: '0.5rem 1rem' }}>{user.username}</span>
                  <button onClick={handleLogout} style={{ background: '#ff512f', color: 'white', border: 'none', padding: '0.5rem 1rem', borderRadius: '4px', cursor: 'pointer' }}>
                    Logout
                  </button>
                </>
              ) : (
                <Link to="/login" style={{ color: 'white', textDecoration: 'none', padding: '0.5rem 1rem' }}>Login</Link>
              )}
            </div>
          </div>
        </nav>
        <Routes>
          <Route path="/" element={user ? <Home user={user} /> : <Navigate to="/login" />} />
          <Route path="/pets" element={<PetsPage user={user} />} />
          <Route path="/adopted" element={<AdoptedPage />} />
          <Route path="/register" element={user ? <Navigate to="/" /> : <RegisterPage />} />
          <Route path="/login" element={user ? <Navigate to="/" /> : <Login setUser={setUser} />} />
          <Route path="/add" element={user && user.role === 'admin' ? <AddPet /> : <Navigate to="/login" />} />
          <Route path="/admin" element={user && user.role === 'admin' ? <AdminDashboard user={user} /> : <Navigate to="/login" />} />
          <Route path="/admin/pets" element={user && user.role === 'admin' ? <AdminPets /> : <Navigate to="/login" />} />
          <Route path="/admin/users" element={user && user.role === 'admin' ? <AdminUsers /> : <Navigate to="/login" />} />
          <Route path="/admin/adoptions" element={user && user.role === 'admin' ? <AdminAdoptions /> : <Navigate to="/login" />} />
        </Routes>
      </div>
    </Router>
  );
}

export default App;
