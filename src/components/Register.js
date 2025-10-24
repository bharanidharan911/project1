import React, { useState } from 'react';
import { createUserWithEmailAndPassword } from 'firebase/auth';
import { doc, setDoc } from 'firebase/firestore';
import { auth, db } from '../firebase/config';
import { useNavigate } from 'react-router-dom';

const Register = () => {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [name, setName] = useState('');
  const [role, setRole] = useState('student');
  const [routeId, setRouteId] = useState('');
  const [stopName, setStopName] = useState('');
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const handleRegister = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const userCredential = await createUserWithEmailAndPassword(auth, email, password);
      const user = userCredential.user;
      
      // Save user data to Firestore
      await setDoc(doc(db, 'users', user.uid), {
        uid: user.uid,
        email,
        name,
        role,
        routeId: role === 'student' || role === 'driver' ? routeId : '',
        stopName: role === 'student' ? stopName : '',
        isAbsent: false,
        createdAt: new Date()
      });

      alert('Registration successful!');
      navigate('/dashboard');
    } catch (error) {
      console.error('Registration error:', error);
      alert('Error: ' + error.message);
    }
    setLoading(false);
  };

  return (
    <div className="auth-container">
      <div className="auth-card">
        <div className="auth-header">
          <h1>🚍 Smart Bus Tracking</h1>
          <h2>Register</h2>
        </div>
        <form onSubmit={handleRegister} className="auth-form">
          <div className="form-group">
            <label>Full Name</label>
            <input
              type="text"
              placeholder="Enter your full name"
              value={name}
              onChange={(e) => setName(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Email</label>
            <input
              type="email"
              placeholder="Enter your email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label>Password</label>
            <input
              type="password"
              placeholder="Create a password (min 6 characters)"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength="6"
            />
          </div>
          <div className="form-group">
            <label>Register as</label>
            <select value={role} onChange={(e) => setRole(e.target.value)}>
              <option value="student">🎓 Student</option>
              <option value="driver">🚗 Driver</option>
              <option value="admin">👨‍💼 Admin</option>
            </select>
          </div>
          
          {(role === 'student' || role === 'driver') && (
            <div className="form-group">
              <label>Route ID</label>
              <input
                type="text"
                placeholder="e.g., route1, route2"
                value={routeId}
                onChange={(e) => setRouteId(e.target.value)}
                required
              />
            </div>
          )}

          {role === 'student' && (
            <div className="form-group">
              <label>Bus Stop Name</label>
              <input
                type="text"
                placeholder="e.g., Main Gate, Library Stop"
                value={stopName}
                onChange={(e) => setStopName(e.target.value)}
                required
              />
            </div>
          )}
          
          <button type="submit" disabled={loading} className="btn-primary">
            {loading ? 'Registering...' : 'Register'}
          </button>
        </form>
        <p className="auth-link">
          Already have an account? <a href="/login">Login here</a>
        </p>
      </div>
    </div>
  );
};

export default Register;
