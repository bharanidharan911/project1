import React, { useState, useEffect } from 'react';
import { collection, query, where, onSnapshot, updateDoc, doc, addDoc, serverTimestamp, getDocs } from 'firebase/firestore';
import { ref, onValue, off, remove } from 'firebase/database';
import { db, rtdb } from '../firebase/config';

const DriverNotifications = ({ user }) => {
  const [notifications, setNotifications] = useState([]);
  const [emergencies, setEmergencies] = useState([]);

  // Listen for real-time emergency alerts from Realtime Database
  useEffect(() => {
    const emergenciesRef = ref(rtdb, 'emergencies');
    
    const handleEmergency = (snapshot) => {
      const data = snapshot.val();
      if (data) {
        const emergencyList = Object.values(data).filter(
          emergency => emergency.driverId !== user.uid && emergency.status === 'active'
        );
        setEmergencies(emergencyList);
      } else {
        setEmergencies([]);
      }
    };

    onValue(emergenciesRef, handleEmergency);
    return () => off(emergenciesRef, 'value', handleEmergency);
  }, [user.uid]);

  // Listen for Firestore notifications
  useEffect(() => {
    if (!user?.uid) return;

    const q = query(
      collection(db, 'notifications'),
      where('toDriverId', '==', user.uid),
      where('status', 'in', ['unread', 'read'])
    );

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const notifs = snapshot.docs.map(doc => ({
        id: doc.id,
        ...doc.data()
      }));
      setNotifications(notifs);
    });

    return unsubscribe;
  }, [user?.uid]);

  const markAsRead = async (notificationId) => {
    try {
      await updateDoc(doc(db, 'notifications', notificationId), {
        status: 'read'
      });
    } catch (error) {
      console.error('Error marking notification as read:', error);
    }
  };

  const acceptEmergencyRequest = async (emergency) => {
    try {
      // Update emergency status in Firestore
      const emergenciesQuery = query(
        collection(db, 'emergencies'),
        where('driverId', '==', emergency.driverId),
        where('status', '==', 'active')
      );
      
      const snapshot = await getDocs(emergenciesQuery);
      if (!snapshot.empty) {
        const emergencyDocRef = snapshot.docs[0].ref;
        await updateDoc(emergencyDocRef, {
          status: 'accepted',
          acceptedBy: user.uid,
          acceptedByName: user.name,
          acceptedAt: serverTimestamp()
        });
      }

      // Remove from real-time database
      const emergencyRef = ref(rtdb, `emergencies/${emergency.emergencyId}`);
      await remove(emergencyRef);

      // Send acceptance notification to requesting driver
      await addDoc(collection(db, 'notifications'), {
        toDriverId: emergency.driverId,
        fromDriverId: user.uid,
        fromDriverName: user.name,
        type: 'emergency_accepted',
        message: `✅ ${user.name} is coming to assist you!`,
        status: 'unread',
        createdAt: serverTimestamp()
      });

      alert(`✅ You have accepted the emergency request from ${emergency.driverName}`);
    } catch (error) {
      console.error('Error accepting emergency:', error);
      alert('Failed to accept emergency: ' + error.message);
    }
  };

  const dismissEmergency = async (emergencyId) => {
    try {
      const emergencyRef = ref(rtdb, `emergencies/${emergencyId}`);
      await remove(emergencyRef);
    } catch (error) {
      console.error('Error dismissing emergency:', error);
    }
  };

  const getEmergencyIcon = (type) => {
    const icons = {
      breakdown: '🚗',
      accident: '🚨',
      traffic: '🚦',
      weather: '🌧️',
      medical: '🏥',
      other: '❓'
    };
    return icons[type] || '⚠️';
  };

  return (
    <div className="driver-notifications">
      <h3>📢 Notifications & Alerts</h3>
      
      {/* Real-time Emergency Alerts */}
      <div className="emergency-alerts">
        <h4>🚨 Active Emergencies</h4>
        {emergencies.length > 0 ? (
          <div className="emergency-list">
            {emergencies.map(emergency => (
              <div key={emergency.emergencyId} className="emergency-card">
                <div className="emergency-header">
                  <span className={`emergency-badge ${emergency.emergencyType}`}>
                    {getEmergencyIcon(emergency.emergencyType)} {emergency.emergencyType.toUpperCase()}
                  </span>
                  <span className="emergency-time">
                    {new Date(emergency.timestamp).toLocaleTimeString()}
                  </span>
                </div>
                <div className="emergency-body">
                  <p><strong>From:</strong> {emergency.driverName} (Route: {emergency.routeId})</p>
                  <p><strong>Issue:</strong> {emergency.message}</p>
                  <p><strong>Location:</strong> {emergency.location.lat.toFixed(4)}, {emergency.location.lng.toFixed(4)}</p>
                </div>
                <div className="emergency-actions">
                  <button 
                    onClick={() => acceptEmergencyRequest(emergency)}
                    className="accept-button"
                  >
                    ✅ Accept & Assist
                  </button>
                  <button 
                    onClick={() => dismissEmergency(emergency.emergencyId)}
                    className="dismiss-button"
                  >
                    ❌ Dismiss
                  </button>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="no-emergencies">✅ No active emergencies</p>
        )}
      </div>

      {/* Regular Notifications */}
      <div className="notification-list">
        <h4>📋 Recent Notifications</h4>
        {notifications.length > 0 ? (
          notifications.map(notif => (
            <div 
              key={notif.id} 
              className={`notification-item ${notif.status}`}
              onClick={() => markAsRead(notif.id)}
            >
              <div className="notification-content">
                <p className="notification-message">{notif.message}</p>
                <span className="notification-time">
                  {notif.createdAt?.toDate().toLocaleString()}
                </span>
              </div>
              {notif.status === 'unread' && <div className="unread-dot"></div>}
            </div>
          ))
        ) : (
          <p className="no-notifications">📭 No notifications</p>
        )}
      </div>
    </div>
  );
};

export default DriverNotifications;
