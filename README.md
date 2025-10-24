# 🚍 Smart College Bus Tracking & Alert System

A comprehensive real-time bus tracking system built with React and Firebase, featuring role-based dashboards for Students, Drivers, and Admins with emergency alert capabilities.

## ✨ Features

### For Students 🎓
- **Real-time Bus Tracking**: View live location of your assigned bus on Google Maps
- **Attendance Management**: Mark yourself present or absent for the day
- **Automatic Notifications**: Driver gets notified if you're absent
- **Route Information**: View your route details and bus stop information

### For Drivers 🚗
- **Live Location Sharing**: Automatically share your GPS location with students
- **Absent Student Alerts**: Get notified which students are absent to skip unnecessary stops
- **Emergency Alert System**: Send emergency alerts to nearby buses
- **Driver-to-Driver Communication**: Coordinate with other drivers during breakdowns or emergencies

### For Admins 👨‍💼
- **System Overview**: Monitor all buses, users, and emergencies
- **User Management**: View all students, drivers, and their details
- **Real-time Statistics**: See active buses, absent students, and emergency situations
- **Emergency Monitoring**: Track and manage all active emergencies

## 🛠️ Technology Stack

| Layer | Technology |
|-------|-----------|
| **Frontend** | React 18.2 with Hooks |
| **Routing** | React Router DOM v6 |
| **Backend** | Firebase (Authentication, Firestore, Realtime Database) |
| **Maps** | Google Maps Embed API |
| **Build Tool** | Vite |
| **Styling** | Custom CSS3 with CSS Variables |

## 📋 Prerequisites

Before you begin, ensure you have the following installed:
- **Node.js** (v16 or higher)
- **npm** or **yarn**
- **Firebase Account** (free tier works fine)
- **Google Maps API Key** (optional but recommended)

## 🚀 Installation & Setup

### Step 1: Clone the Repository

```bash
git clone <your-repository-url>
cd smart-bus-tracking-system
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Firebase Setup

1. Go to [Firebase Console](https://console.firebase.google.com/)
2. Create a new project (e.g., "college-bus-tracking")
3. Enable the following services:

#### Authentication
- Go to **Authentication** → **Sign-in method**
- Enable **Email/Password** authentication

#### Firestore Database
- Go to **Firestore Database** → **Create database**
- Start in **test mode** (update security rules later)
- Choose your preferred location

#### Realtime Database
- Go to **Realtime Database** → **Create database**
- Start in **test mode**
- Choose your preferred location

4. Get your Firebase configuration:
   - Go to **Project Settings** → **Your Apps** → **Web App**
   - Copy the Firebase configuration object

### Step 4: Configure Firebase

Edit `/src/firebase/config.js` and replace the placeholder values with your Firebase configuration:

```javascript
const firebaseConfig = {
  apiKey: "YOUR_FIREBASE_API_KEY",
  authDomain: "YOUR_PROJECT_ID.firebaseapp.com",
  projectId: "YOUR_PROJECT_ID",
  storageBucket: "YOUR_PROJECT_ID.appspot.com",
  messagingSenderId: "YOUR_MESSAGING_SENDER_ID",
  appId: "YOUR_APP_ID",
  databaseURL: "https://YOUR_PROJECT_ID-default-rtdb.firebaseio.com"
};
```

### Step 5: Firestore Database Structure

Create these collections in Firestore (they will be created automatically when you register users):

#### `users` Collection
```javascript
{
  uid: "user-id",
  name: "John Doe",
  email: "john@example.com",
  role: "student" | "driver" | "admin",
  routeId: "route1",
  stopName: "Main Gate", // for students only
  isAbsent: false,
  createdAt: timestamp
}
```

#### `emergencies` Collection
```javascript
{
  driverId: "driver-uid",
  driverName: "Driver Name",
  routeId: "route1",
  emergencyType: "breakdown" | "accident" | "traffic" | "weather" | "medical" | "other",
  message: "Description of emergency",
  location: { lat: 11.275, lng: 77.608 },
  status: "active" | "accepted" | "resolved",
  createdAt: timestamp
}
```

#### `notifications` Collection
```javascript
{
  toDriverId: "recipient-driver-uid",
  fromDriverId: "sender-driver-uid",
  fromDriverName: "Sender Name",
  emergencyId: "emergency-doc-id",
  type: "emergency_alert" | "emergency_accepted",
  message: "Notification message",
  status: "unread" | "read",
  createdAt: timestamp
}
```

### Step 6: Realtime Database Structure

The Realtime Database will automatically be populated when drivers start tracking. Structure:

```json
{
  "buses": {
    "route1": {
      "location": {
        "lat": 11.275,
        "lng": 77.608,
        "timestamp": "2025-10-24T10:30:00Z"
      }
    }
  },
  "emergencies": {
    "emergency-id": {
      "emergencyId": "emergency-id",
      "driverId": "driver-uid",
      "driverName": "Driver Name",
      "emergencyType": "breakdown",
      "message": "Engine issue",
      "location": { "lat": 11.275, "lng": 77.608 },
      "timestamp": "2025-10-24T10:30:00Z",
      "status": "active"
    }
  }
}
```

### Step 7: Run the Application

```bash
npm run dev
```

The application will open at `http://localhost:3000`

## 👥 User Roles & Access

### Creating Test Accounts

1. **Admin Account**
   - Email: admin@college.edu
   - Role: Admin
   - No route required

2. **Driver Account**
   - Email: driver@college.edu
   - Role: Driver
   - Route ID: route1 (or any identifier)

3. **Student Account**
   - Email: student@college.edu
   - Role: Student
   - Route ID: route1
   - Stop Name: Main Gate

## 📱 Usage Guide

### For Students

1. **Login** with your student credentials
2. **Mark Attendance**: Click "Mark Present" or "Mark Absent"
3. **Track Bus**: View real-time bus location on the map
4. **View Route Info**: See your route and stop details

### For Drivers

1. **Login** with your driver credentials
2. **Start Tracking**: Click "Start Tracking" to share your location
   - Location updates every 10 seconds automatically
   - Students can see your live location
3. **View Absent Students**: See which students are absent to skip stops
4. **Emergency Alerts**: 
   - Select emergency type
   - Add details
   - Click "Send Emergency Alert"
   - Nearby drivers will be notified
5. **Respond to Emergencies**: Accept or dismiss emergency requests from other drivers

### For Admins

1. **Login** with admin credentials
2. **Monitor System**: View statistics and system overview
3. **Manage Users**: See all students, drivers, and their status
4. **Track Emergencies**: Monitor active emergency situations
5. **View Active Buses**: See all buses currently tracking

## 🔒 Security Considerations

### Production Deployment

Before deploying to production, update Firebase Security Rules:

#### Firestore Rules
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /users/{userId} {
      allow read: if request.auth != null;
      allow write: if request.auth.uid == userId || 
                     get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'admin';
    }
    
    match /emergencies/{emergencyId} {
      allow read: if request.auth != null;
      allow create: if request.auth != null && 
                      get(/databases/$(database)/documents/users/$(request.auth.uid)).data.role == 'driver';
      allow update: if request.auth != null;
    }
    
    match /notifications/{notificationId} {
      allow read: if request.auth != null && 
                    resource.data.toDriverId == request.auth.uid;
      allow create: if request.auth != null;
      allow update: if request.auth != null && 
                      resource.data.toDriverId == request.auth.uid;
    }
  }
}
```

#### Realtime Database Rules
```json
{
  "rules": {
    "buses": {
      "$routeId": {
        ".read": true,
        ".write": "auth != null"
      }
    },
    "emergencies": {
      ".read": "auth != null",
      ".write": "auth != null"
    }
  }
}
```

## 🌐 Deployment

### Deploy to Firebase Hosting

1. **Install Firebase CLI**:
```bash
npm install -g firebase-tools
```

2. **Login to Firebase**:
```bash
firebase login
```

3. **Initialize Firebase**:
```bash
firebase init
```
- Select **Hosting**
- Choose your Firebase project
- Set build directory to `dist`
- Configure as single-page app: **Yes**

4. **Build and Deploy**:
```bash
npm run build
firebase deploy
```

### Alternative: Deploy to Vercel

1. **Install Vercel CLI**:
```bash
npm install -g vercel
```

2. **Deploy**:
```bash
vercel
```

## 🎨 Customization

### Changing Colors
Edit CSS variables in `/src/App.css`:

```css
:root {
  --primary-color: #4a90e2;
  --secondary-color: #2c3e50;
  --success-color: #27ae60;
  --danger-color: #e74c3c;
  --warning-color: #f39c12;
}
```

### Adding More Routes
Simply use different route IDs when registering users (e.g., route1, route2, route3)

### Custom Map Markers
Replace the Google Maps embed with Google Maps JavaScript API for custom markers

## 🐛 Troubleshooting

### Location Not Updating
- Ensure browser has location permissions enabled
- Check if HTTPS is being used (required for geolocation)
- Verify Firebase Realtime Database rules allow writes

### Maps Not Loading
- Verify Google Maps API key is correct
- Check if Embed API is enabled in Google Cloud Console
- Ensure proper URL encoding for coordinates

### Authentication Errors
- Check Firebase Authentication is enabled
- Verify email/password provider is enabled
- Check browser console for specific error messages

### Data Not Syncing
- Verify Firebase configuration is correct
- Check Firestore and Realtime Database rules
- Ensure internet connection is stable

## 📊 Future Enhancements

- [ ] Push notifications using Firebase Cloud Messaging
- [ ] ETA calculation using Google Maps Distance Matrix API
- [ ] Route optimization and planning
- [ ] Historical tracking data
- [ ] Student check-in/check-out system
- [ ] Parent portal for tracking
- [ ] SMS alerts for emergencies
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Mobile app (React Native)

## 🤝 Contributing

Contributions are welcome! Please feel free to submit a Pull Request.

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

## 👨‍💻 Developer

Created as a final year project demonstrating:
- Real-time data synchronization
- Role-based access control
- Location-based services
- Emergency response systems
- Modern web development practices

## 📞 Support

For questions or issues:
- Create an issue in the GitHub repository
- Contact: your-email@example.com

---

**Made with ❤️ for making college bus transportation smarter and safer**
