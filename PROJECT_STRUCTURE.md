# 📁 Project Structure

```
smart-bus-tracking-system/
│
├── public/                          # Public assets
│
├── src/                            # Source code
│   ├── components/                 # React components
│   │   ├── Login.js               # Login page
│   │   ├── Register.js            # Registration page
│   │   ├── Dashboard.js           # Main dashboard router
│   │   ├── StudentDashboard.js    # Student interface
│   │   ├── DriverDashboard.js     # Driver interface
│   │   ├── AdminDashboard.js      # Admin interface
│   │   ├── MapView.js             # Google Maps component
│   │   ├── EmergencyAlert.js      # Emergency alert system
│   │   └── DriverNotifications.js # Driver notification system
│   │
│   ├── firebase/                   # Firebase configuration
│   │   └── config.js              # Firebase initialization
│   │
│   ├── App.jsx                    # Main app component with routing
│   ├── App.css                    # Global styles
│   └── main.jsx                   # React entry point
│
├── .env.example                    # Environment variables template
├── .gitignore                      # Git ignore rules
├── index.html                      # HTML entry point
├── package.json                    # Dependencies and scripts
├── vite.config.js                 # Vite configuration
├── README.md                       # Project documentation
├── SETUP_GUIDE.md                 # Detailed setup instructions
└── PROJECT_STRUCTURE.md           # This file

```

## 📦 Component Overview

### Authentication Components

#### `Login.js`
- Email/password login form
- Redirects to dashboard after successful login
- Error handling for invalid credentials

#### `Register.js`
- User registration with role selection
- Fields: name, email, password, role, routeId (for students/drivers), stopName (for students)
- Creates user in Firebase Auth and Firestore

### Dashboard Components

#### `Dashboard.js`
- Role-based routing component
- Checks user role and renders appropriate dashboard
- Common header with user info and logout button

#### `StudentDashboard.js`
- Attendance marking (Present/Absent)
- Route information display
- Real-time bus location tracking
- Map view of assigned bus

#### `DriverDashboard.js`
- GPS location tracking controls
- Absent student alerts
- Emergency alert system
- Driver notifications
- Location sharing every 10 seconds

#### `AdminDashboard.js`
- System statistics overview
- User management table
- Active buses monitoring
- Emergency situations tracking

### Feature Components

#### `MapView.js`
- Google Maps embed integration
- Displays bus location in real-time
- Shows coordinates and updates

#### `EmergencyAlert.js`
- Emergency type selection
- Message input for details
- Sends alerts to nearby buses
- Updates Firestore and Realtime Database

#### `DriverNotifications.js`
- Real-time emergency alerts
- Notification history
- Accept/dismiss emergency requests
- Driver-to-driver communication

## 🔥 Firebase Structure

### Firestore Collections

```
firestore/
├── users/                          # User profiles
│   └── {userId}/
│       ├── uid
│       ├── name
│       ├── email
│       ├── role (student|driver|admin)
│       ├── routeId
│       ├── stopName
│       ├── isAbsent
│       └── createdAt
│
├── emergencies/                    # Emergency records
│   └── {emergencyId}/
│       ├── driverId
│       ├── driverName
│       ├── routeId
│       ├── emergencyType
│       ├── message
│       ├── location {lat, lng}
│       ├── status
│       ├── createdAt
│       └── expiresAt
│
└── notifications/                  # Notification system
    └── {notificationId}/
        ├── toDriverId
        ├── fromDriverId
        ├── fromDriverName
        ├── emergencyId
        ├── type
        ├── message
        ├── status
        └── createdAt
```

### Realtime Database Structure

```
realtimedb/
├── buses/                          # Live bus locations
│   └── {routeId}/
│       └── location/
│           ├── lat
│           ├── lng
│           └── timestamp
│
└── emergencies/                    # Real-time emergency alerts
    └── {emergencyId}/
        ├── emergencyId
        ├── driverId
        ├── driverName
        ├── routeId
        ├── emergencyType
        ├── message
        ├── location {lat, lng}
        ├── timestamp
        └── status
```

## 🎨 Styling Architecture

### CSS Variables (App.css)
```css
:root {
  --primary-color: #4a90e2;      /* Main brand color */
  --secondary-color: #2c3e50;    /* Text and headers */
  --success-color: #27ae60;      /* Success states */
  --danger-color: #e74c3c;       /* Errors and alerts */
  --warning-color: #f39c12;      /* Warnings */
  --info-color: #3498db;         /* Information */
  --light-bg: #f5f7fa;           /* Background */
  --dark-text: #2c3e50;          /* Text */
  --border-color: #e1e8ed;       /* Borders */
  --shadow: 0 2px 10px rgba(0,0,0,0.1);
  --shadow-hover: 0 4px 20px rgba(0,0,0,0.15);
}
```

### Responsive Breakpoints
- Desktop: 1200px+
- Tablet: 768px - 1199px
- Mobile: < 768px

## 🔐 User Roles & Permissions

### Student
- ✅ View own profile
- ✅ Mark attendance
- ✅ View assigned bus location
- ✅ View route information
- ❌ No admin access
- ❌ Cannot send emergency alerts

### Driver
- ✅ View own profile
- ✅ Share GPS location
- ✅ View absent students on their route
- ✅ Send emergency alerts
- ✅ Respond to other emergencies
- ❌ Limited admin access

### Admin
- ✅ View all users
- ✅ Monitor all buses
- ✅ View all emergencies
- ✅ System statistics
- ✅ Full system access
- ❌ Cannot drive (different role)

## 📊 Data Flow

### Location Tracking Flow
```
Driver GPS → Browser Geolocation API → Firebase Realtime DB → Student View
                                                            ↓
                                                        Google Maps
```

### Emergency Alert Flow
```
Driver Alert → Firestore (emergencies) → Find Nearby Drivers
                     ↓                           ↓
           Realtime DB (instant)    → Firestore (notifications)
                     ↓                           ↓
            All Drivers Dashboard    →  Targeted Drivers
```

### Absence Alert Flow
```
Student Marks Absent → Firestore (users.isAbsent = true) → Real-time Query
                                                                   ↓
                                                    Driver Dashboard Update
```

## 🚀 Build & Deployment

### Development
```bash
npm run dev          # Start dev server
```

### Production Build
```bash
npm run build        # Create optimized build in dist/
npm run preview      # Preview production build locally
```

### Firebase Deployment
```bash
firebase init        # Initialize Firebase project
firebase deploy      # Deploy to Firebase Hosting
```

## 📱 Browser Compatibility

- ✅ Chrome 90+
- ✅ Firefox 88+
- ✅ Safari 14+
- ✅ Edge 90+
- ⚠️ IE 11 (not supported)

## 🔧 Key Dependencies

| Package | Version | Purpose |
|---------|---------|---------|
| react | ^18.2.0 | UI framework |
| react-router-dom | ^6.20.0 | Routing |
| firebase | ^10.7.1 | Backend services |
| react-firebase-hooks | ^5.1.1 | Firebase React integration |
| vite | ^5.0.8 | Build tool |

## 🎓 Learning Resources

### React Concepts Used
- Functional Components
- Hooks (useState, useEffect)
- Custom Hooks (useAuthState, useDocumentData)
- Component Composition
- Conditional Rendering
- Event Handling

### Firebase Features Used
- Authentication (Email/Password)
- Firestore (NoSQL database)
- Realtime Database (Real-time sync)
- Security Rules
- Hosting (deployment)

### Modern Web APIs Used
- Geolocation API (GPS tracking)
- LocalStorage (session persistence)
- Fetch API (Firebase communication)

---

**This structure is designed for scalability and maintainability!** 🚀
