import React, { useState, useEffect } from 'react';
import { doc, updateDoc } from 'firebase/firestore';
import { ref, onValue } from 'firebase/database';
import { db, rtdb } from '../firebase/config';
import MapView from './MapView';

const StudentDashboard = ({ user }) => {
  const [isAbsent, setIsAbsent] = useState(user.isAbsent || false);
  const [busLocation, setBusLocation] = useState(null);
  const [loading, setLoading] = useState(false);

  // Update absence status
  const updateAbsenceStatus = async (absent) => {
    setLoading(true);
    try {
      await updateDoc(doc(db, 'users', user.uid), {
        isAbsent: absent
      });
      setIsAbsent(absent);
      alert(`✅ Successfully marked ${absent ? 'absent' : 'present'} for today!`);
    } catch (error) {
      console.error('Error updating status:', error);
      alert('Error updating status: ' + error.message);
    }
    setLoading(false);
  };

  // Listen to bus location updates in real-time
  useEffect(() => {
    if (user.routeId) {
      const busRef = ref(rtdb, `buses/${user.routeId}/location`);
      const unsubscribe = onValue(busRef, (snapshot) => {
        const data = snapshot.val();
        if (data) {
          setBusLocation(data);
        }
      });
      return () => unsubscribe();
    }
  }, [user.routeId]);

  return (
    <div className="student-dashboard">
      <div className="dashboard-grid">
        {/* Status Card */}
        <div className="dashboard-card">
          <h2>📋 Today's Attendance</h2>
          <div className="status-section">
            <div className={`status-indicator ${isAbsent ? 'absent' : 'present'}`}>
              <span className="status-icon">{isAbsent ? '❌' : '✅'}</span>
              <span className="status-text">
                {isAbsent ? 'Marked Absent' : 'Marked Present'}
              </span>
            </div>
            <div className="button-group">
              <button 
                className={`btn-status ${!isAbsent ? 'active' : ''}`}
                onClick={() => updateAbsenceStatus(false)}
                disabled={loading}
              >
                ✅ Mark Present
              </button>
              <button 
                className={`btn-status ${isAbsent ? 'active' : ''}`}
                onClick={() => updateAbsenceStatus(true)}
                disabled={loading}
              >
                ❌ Mark Absent
              </button>
            </div>
            <p className="info-text">
              {isAbsent 
                ? '⚠️ Driver will be notified to skip your stop' 
                : '✓ Driver will stop at your location'}
            </p>
          </div>
        </div>

        {/* Route Info Card */}
        <div className="dashboard-card">
          <h2>🚏 Your Route Information</h2>
          <div className="route-info">
            <div className="info-row">
              <span className="info-label">Route ID:</span>
              <span className="info-value">{user.routeId || 'Not assigned'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Your Stop:</span>
              <span className="info-value">{user.stopName || 'Not specified'}</span>
            </div>
            <div className="info-row">
              <span className="info-label">Bus Status:</span>
              <span className={`info-value ${busLocation ? 'online' : 'offline'}`}>
                {busLocation ? '🟢 Live Tracking Active' : '🔴 Bus Offline'}
              </span>
            </div>
          </div>
        </div>

        {/* Map Card */}
        <div className="dashboard-card map-card">
          <h2>🗺️ Real-Time Bus Location</h2>
          {busLocation ? (
            <div>
              <div className="location-info">
                <p>📍 Current Location: {busLocation.lat.toFixed(6)}, {busLocation.lng.toFixed(6)}</p>
                <p className="update-time">Last updated: {new Date().toLocaleTimeString()}</p>
              </div>
              <MapView 
                latitude={busLocation.lat} 
                longitude={busLocation.lng}
                markerTitle={`Bus ${user.routeId}`}
              />
            </div>
          ) : (
            <div className="no-data">
              <p>🚫 Bus location not available</p>
              <p className="help-text">
                The bus driver hasn't started tracking yet, or your route is not active.
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default StudentDashboard;
