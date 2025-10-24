import React, { useState } from 'react';
import { collection, addDoc, serverTimestamp, query, where, getDocs } from 'firebase/firestore';
import { ref, set } from 'firebase/database';
import { db, rtdb } from '../firebase/config';

const EmergencyAlert = ({ user, currentLocation }) => {
  const [emergencyType, setEmergencyType] = useState('breakdown');
  const [message, setMessage] = useState('');
  const [isSending, setIsSending] = useState(false);

  const emergencyTypes = [
    { value: 'breakdown', label: '🚗 Vehicle Breakdown', color: '#ff6b6b' },
    { value: 'accident', label: '🚨 Accident', color: '#ee5a6f' },
    { value: 'traffic', label: '🚦 Heavy Traffic', color: '#ffd93d' },
    { value: 'weather', label: '🌧️ Bad Weather', color: '#95b8d1' },
    { value: 'medical', label: '🏥 Medical Emergency', color: '#ff6348' },
    { value: 'other', label: '❓ Other Issue', color: '#a29bfe' }
  ];

  const sendEmergencyAlert = async () => {
    if (!currentLocation) {
      alert('⚠️ Location not available. Please enable GPS and start tracking first.');
      return;
    }

    if (!message.trim()) {
      alert('⚠️ Please provide details about the emergency.');
      return;
    }

    setIsSending(true);
    try {
      // 1. Create emergency record in Firestore
      const emergencyDoc = await addDoc(collection(db, 'emergencies'), {
        driverId: user.uid,
        driverName: user.name,
        routeId: user.routeId,
        emergencyType,
        message,
        location: currentLocation,
        status: 'active', // active, accepted, resolved
        createdAt: serverTimestamp(),
        expiresAt: new Date(Date.now() + 2 * 60 * 60 * 1000) // 2 hours expiry
      });

      // 2. Find nearby buses (same or nearby routes)
      const nearbyBuses = await findNearbyBuses(user.routeId, user.uid);
      
      // 3. Send notifications to nearby buses
      await sendNotificationsToDrivers(nearbyBuses, emergencyDoc.id);
      
      // 4. Update real-time database for instant alerts
      await set(ref(rtdb, `emergencies/${emergencyDoc.id}`), {
        emergencyId: emergencyDoc.id,
        driverId: user.uid,
        driverName: user.name,
        routeId: user.routeId,
        emergencyType,
        message,
        location: currentLocation,
        timestamp: new Date().toISOString(),
        status: 'active'
      });

      alert('🚨 Emergency alert sent successfully to nearby buses!');
      setMessage(''); // Reset message
    } catch (error) {
      console.error('Error sending emergency alert:', error);
      alert('❌ Failed to send emergency alert: ' + error.message);
    }
    setIsSending(false);
  };

  const findNearbyBuses = async (currentRouteId, currentDriverId) => {
    try {
      // Find all drivers (you can add distance calculation logic here)
      const busesQuery = query(
        collection(db, 'users'),
        where('role', '==', 'driver')
      );

      const busesSnapshot = await getDocs(busesQuery);
      const nearbyBuses = [];

      busesSnapshot.forEach((doc) => {
        const busData = doc.data();
        // Exclude current driver and include all other drivers
        if (busData.uid !== currentDriverId) {
          nearbyBuses.push({
            driverId: busData.uid,
            driverName: busData.name,
            routeId: busData.routeId
          });
        }
      });

      return nearbyBuses;
    } catch (error) {
      console.error('Error finding nearby buses:', error);
      return [];
    }
  };

  const sendNotificationsToDrivers = async (nearbyBuses, emergencyId) => {
    try {
      const notifications = nearbyBuses.map(bus => 
        addDoc(collection(db, 'notifications'), {
          toDriverId: bus.driverId,
          fromDriverId: user.uid,
          fromDriverName: user.name,
          emergencyId,
          type: 'emergency_alert',
          message: `🚨 Emergency: ${emergencyType} - ${message}`,
          status: 'unread',
          createdAt: serverTimestamp(),
          location: currentLocation
        })
      );

      await Promise.all(notifications);
    } catch (error) {
      console.error('Error sending notifications:', error);
    }
  };

  return (
    <div className="emergency-alert">
      <h3>🚨 Emergency Alert System</h3>
      
      <div className="emergency-form">
        <div className="form-group">
          <label>Emergency Type</label>
          <select 
            value={emergencyType} 
            onChange={(e) => setEmergencyType(e.target.value)}
            className="emergency-select"
          >
            {emergencyTypes.map(type => (
              <option key={type.value} value={type.value}>
                {type.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Details</label>
          <textarea
            placeholder="Describe the emergency situation..."
            value={message}
            onChange={(e) => setMessage(e.target.value)}
            rows="3"
            className="emergency-textarea"
          />
        </div>

        <button 
          onClick={sendEmergencyAlert}
          disabled={isSending || !currentLocation}
          className="emergency-button"
        >
          {isSending ? '📡 Sending Alert...' : '🚨 Send Emergency Alert'}
        </button>

        <div className="emergency-tips">
          <p><strong>💡 How it works:</strong></p>
          <ul>
            <li>Alert sent to all nearby bus drivers</li>
            <li>They can accept and come to assist you</li>
            <li>Students on your route will be notified</li>
            <li>Stay safe and wait for help</li>
          </ul>
        </div>
      </div>
    </div>
  );
};

export default EmergencyAlert;
