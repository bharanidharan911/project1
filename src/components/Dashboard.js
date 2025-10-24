import React from 'react';
import { auth, db } from '../firebase/config';
import { useAuthState } from 'react-firebase-hooks/auth';
import { useDocumentData } from 'react-firebase-hooks/firestore';
import { doc } from 'firebase/firestore';
import StudentDashboard from './StudentDashboard';
import DriverDashboard from './DriverDashboard';
import AdminDashboard from './AdminDashboard';

const Dashboard = () => {
  const [user] = useAuthState(auth);
  const [userData, loading] = useDocumentData(
    user ? doc(db, 'users', user.uid) : null
  );

  const handleLogout = () => {
    if (window.confirm('Are you sure you want to logout?')) {
      auth.signOut();
    }
  };

  if (loading) {
    return (
      <div className="loading-container">
        <div className="loading-spinner"></div>
        <p>Loading user data...</p>
      </div>
    );
  }

  if (!userData) {
    return (
      <div className="error-container">
        <p>Error loading user data. Please try logging in again.</p>
        <button onClick={handleLogout}>Logout</button>
      </div>
    );
  }

  const renderDashboard = () => {
    switch (userData.role) {
      case 'student':
        return <StudentDashboard user={userData} />;
      case 'driver':
        return <DriverDashboard user={userData} />;
      case 'admin':
        return <AdminDashboard user={userData} />;
      default:
        return <div>Invalid role</div>;
    }
  };

  return (
    <div className="dashboard">
      <header className="dashboard-header">
        <div className="header-left">
          <h1>🚍 Smart Bus Tracking System</h1>
        </div>
        <div className="header-right">
          <div className="user-info">
            <span className="user-name">👋 {userData.name}</span>
            <span className={`user-role role-${userData.role}`}>
              {userData.role.toUpperCase()}
            </span>
          </div>
          <button onClick={handleLogout} className="btn-logout">
            Logout
          </button>
        </div>
      </header>
      <main className="dashboard-main">
        {renderDashboard()}
      </main>
    </div>
  );
};

export default Dashboard;
