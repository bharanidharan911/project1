import React, { useState, useEffect } from 'react';
import { collection, query, onSnapshot, where, getDocs } from 'firebase/firestore';
import { ref, onValue } from 'firebase/database';
import { db, rtdb } from '../firebase/config';

const AdminDashboard = ({ user }) => {
  const [users, setUsers] = useState([]);
  const [buses, setBuses] = useState([]);
  const [emergencies, setEmergencies] = useState([]);
  const [stats, setStats] = useState({
    totalStudents: 0,
    totalDrivers: 0,
    totalAdmins: 0,
    absentToday: 0,
    activeBuses: 0,
    activeEmergencies: 0
  });

  // Fetch all users
  useEffect(() => {
    const q = query(collection(db, 'users'));
    const unsubscribe = onSnapshot(q, (snapshot) => {
      const usersList = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setUsers(usersList);

      // Calculate statistics
      const students = usersList.filter(u => u.role === 'student');
      const drivers = usersList.filter(u => u.role === 'driver');
      const admins = usersList.filter(u => u.role === 'admin');
      const absent = students.filter(s => s.isAbsent);

      setStats(prev => ({
        ...prev,
        totalStudents: students.length,
        totalDrivers: drivers.length,
        totalAdmins: admins.length,
        absentToday: absent.length
      }));
    });

    return unsubscribe;
  }, []);

  // Listen for active buses
  useEffect(() => {
    const busesRef = ref(rtdb, 'buses');
    const unsubscribe = onValue(busesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const busList = Object.entries(data).map(([id, info]) => ({
          id,
          ...info
        }));
        setBuses(busList);
        setStats(prev => ({ ...prev, activeBuses: busList.length }));
      } else {
        setBuses([]);
        setStats(prev => ({ ...prev, activeBuses: 0 }));
      }
    });

    return unsubscribe;
  }, []);

  // Listen for emergencies
  useEffect(() => {
    const emergenciesRef = ref(rtdb, 'emergencies');
    const unsubscribe = onValue(emergenciesRef, (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const emergencyList = Object.values(data);
        setEmergencies(emergencyList);
        setStats(prev => ({ ...prev, activeEmergencies: emergencyList.length }));
      } else {
        setEmergencies([]);
        setStats(prev => ({ ...prev, activeEmergencies: 0 }));
      }
    });

    return unsubscribe;
  }, []);

  return (
    <div className="admin-dashboard">
      <div className="dashboard-grid">
        {/* Statistics Cards */}
        <div className="stats-grid">
          <div className="stat-card">
            <div className="stat-icon">🎓</div>
            <div className="stat-info">
              <h3>{stats.totalStudents}</h3>
              <p>Total Students</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">🚗</div>
            <div className="stat-info">
              <h3>{stats.totalDrivers}</h3>
              <p>Total Drivers</p>
            </div>
          </div>
          <div className="stat-card">
            <div className="stat-icon">👨‍💼</div>
            <div className="stat-info">
              <h3>{stats.totalAdmins}</h3>
              <p>Total Admins</p>
            </div>
          </div>
          <div className="stat-card absent">
            <div className="stat-icon">❌</div>
            <div className="stat-info">
              <h3>{stats.absentToday}</h3>
              <p>Absent Today</p>
            </div>
          </div>
          <div className="stat-card active">
            <div className="stat-icon">🚍</div>
            <div className="stat-info">
              <h3>{stats.activeBuses}</h3>
              <p>Active Buses</p>
            </div>
          </div>
          <div className="stat-card emergency">
            <div className="stat-icon">🚨</div>
            <div className="stat-info">
              <h3>{stats.activeEmergencies}</h3>
              <p>Active Emergencies</p>
            </div>
          </div>
        </div>

        {/* Active Emergencies */}
        <div className="dashboard-card">
          <h2>🚨 Active Emergencies</h2>
          {emergencies.length > 0 ? (
            <div className="emergency-list">
              {emergencies.map(emergency => (
                <div key={emergency.emergencyId} className="emergency-item">
                  <div className="emergency-header">
                    <span className={`badge ${emergency.emergencyType}`}>
                      {emergency.emergencyType}
                    </span>
                    <span className="time">{new Date(emergency.timestamp).toLocaleString()}</span>
                  </div>
                  <p><strong>Driver:</strong> {emergency.driverName}</p>
                  <p><strong>Route:</strong> {emergency.routeId}</p>
                  <p><strong>Issue:</strong> {emergency.message}</p>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">✅ No active emergencies</p>
          )}
        </div>

        {/* Users Management */}
        <div className="dashboard-card">
          <h2>👥 Users Management</h2>
          <div className="table-container">
            <table className="users-table">
              <thead>
                <tr>
                  <th>Name</th>
                  <th>Email</th>
                  <th>Role</th>
                  <th>Route</th>
                  <th>Status</th>
                </tr>
              </thead>
              <tbody>
                {users.map(user => (
                  <tr key={user.id}>
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>
                      <span className={`role-badge ${user.role}`}>
                        {user.role}
                      </span>
                    </td>
                    <td>{user.routeId || '-'}</td>
                    <td>
                      {user.role === 'student' && (
                        <span className={user.isAbsent ? 'status-absent' : 'status-present'}>
                          {user.isAbsent ? 'Absent' : 'Present'}
                        </span>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Active Buses */}
        <div className="dashboard-card">
          <h2>🚍 Active Buses</h2>
          {buses.length > 0 ? (
            <div className="buses-list">
              {buses.map(bus => (
                <div key={bus.id} className="bus-item">
                  <div className="bus-info">
                    <h4>Bus {bus.id}</h4>
                    <p>📍 Location: {bus.location?.lat.toFixed(4)}, {bus.location?.lng.toFixed(4)}</p>
                    <p className="update-time">
                      Last update: {new Date(bus.location?.timestamp).toLocaleString()}
                    </p>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <p className="no-data">🚫 No buses are currently active</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
