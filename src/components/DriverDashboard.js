import React, { useState, useEffect } from 'react';
import { ref, set } from 'firebase/database';
import { collection, query, where, onSnapshot } from 'firebase/firestore';
import { rtdb, db } from '../firebase/config';
import EmergencyAlert from './EmergencyAlert';
import DriverNotifications from './DriverNotifications';

const DriverDashboard = ({ user }) => {
  const [location, setLocation] = useState(null);
  const [absentStudents, setAbsentStudents] = useState([]);
  const [isTracking, setIsTracking] = useState(false);
  const [locationError, setLocationError] = useState(null);

  // Update driver's location
  const updateLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (position) => {
          const newLocation = {
            lat: position.coords.latitude,
            lng: position.coords.longitude,
            timestamp: new Date().toISOString()
          };
          setLocation(newLocation);
          setLocationError(null);
          
          // Send to Firebase Realtime Database
          if (user.routeId) {
            set(ref(rtdb, `buses/${user.routeId}/location`), newLocation)
              .catch(error => console.error('Error updating location:', error));
          }
        },
        (error) => {
          console.error('Error getting location:', error);
          setLocationError(error.message);
        },
        {
          enableHighAccuracy: true,
          timeout: 5000,
          maximumAge: 0
        }
      );
    } else {
      setLocationError('Geolocation is not supported by this browser.');
    }
  };

  // Listen for absent students on this route
  useEffect(() => {
    if (user.routeId) {
      const q = query(
        collection(db, 'users'),
        where('routeId', '==', user.routeId),
        where('role', '==', 'student'),
        where('isAbsent', '==', true)
      );

      const unsubscribe = onSnapshot(q, (snapshot) => {
        const absent = snapshot.docs.map(doc => doc.data());
        setAbsentStudents(absent);
      });

      return () => unsubscribe();
    }
  }, [user.routeId]);

  // Auto-update location when tracking is enabled
  useEffect(() => {
    if (isTracking) {
      updateLocation();
      const interval = setInterval(updateLocation, 10000); // Update every 10 seconds
      return () => clearInterval(interval);
    }
  }, [isTracking]);

  const toggleTracking = () => {
    setIsTracking(!isTracking);
    if (!isTracking) {
      updateLocation();
    }
  };

  return (
    <div className="driver-dashboard">
      <div className="dashboard-grid">
        {/* Tracking Control Card */}
        <div className="dashboard-card">
          <h2>📍 Location Tracking</h2>
          <div className="tracking-section">
            <div className={`tracking-status ${isTracking ? 'active' : 'inactive'}`}>
              <span className="status-icon">{isTracking ? '🟢' : '🔴'}</span>
              <span className="status-text">
                {isTracking ? 'Tracking Active' : 'Tracking Inactive'}
              </span>
            </div>
            
            {location && (
              <div className="location-display">
                <p>📍 Lat: {location.lat.toFixed(6)}</p>
                <p>📍 Lng: {location.lng.toFixed(6)}</p>
                <p className="update-time">
                  Updated: {new Date(location.timestamp).toLocaleTimeString()}
                </p>
              </div>
            )}

            {locationError && (
              <div className="error-message">
                ⚠️ {locationError}
              </div>
            )}

            <div className="button-group">
              <button 
                onClick={toggleTracking}
                className={`btn-tracking ${isTracking ? 'stop' : 'start'}`}
              >
                {isTracking ? '⏸️ Stop Tracking' : '▶️ Start Tracking'}
              </button>
              <button 
                onClick={updateLocation}
                className="btn-update"
                disabled={!isTracking}
              >
                🔄 Update Now
              </button>
            </div>

            <p className="info-text">
              {isTracking 
                ? 'Location updates every 10 seconds automatically' 
                : 'Start tracking to share your location with students'}
            </p>
          </div>
        </div>

        {/* Absent Students Alert Card */}
        <div className="dashboard-card">
          <h2>⚠️ Absent Students Alert</h2>
          <div className="alerts-section">
            {absentStudents.length > 0 ? (
              <div className="alert-list">
                <p className="alert-count">
                  {absentStudents.length} student(s) marked absent today
                </p>
                {absentStudents.map(student => (
                  <div key={student.uid} className="alert-item">
                    <div className="alert-icon">❌</div>
                    <div className="alert-content">
                      <p className="student-name">{student.name}</p>
                      <p className="student-stop">Stop: {student.stopName || 'Not specified'}</p>
                      <p className="student-email">{student.email}</p>
                    </div>
                  </div>
                ))}
                <div className="alert-summary">
                  💡 Skip these stops to save time
                </div>
              </div>
            ) : (
              <div className="no-alerts">
                <p>✅ All students are present</p>
                <p className="help-text">No stops to skip today</p>
              </div>
            )}
          </div>
        </div>

        {/* Emergency Alert System */}
        <div className="dashboard-card">
          <EmergencyAlert user={user} currentLocation={location} />
        </div>

        {/* Notifications */}
        <div className="dashboard-card">
          <DriverNotifications user={user} />
        </div>
      </div>
    </div>
  );
};

export default DriverDashboard;
