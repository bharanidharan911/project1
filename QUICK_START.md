# 🚀 Quick Start Guide

Get your bus tracking system running in 5 minutes!

## ⚡ Super Quick Setup

### 1. Install Dependencies (1 minute)
```bash
npm install
```

### 2. Create Firebase Project (2 minutes)
- Go to https://console.firebase.google.com/
- Click "Add project"
- Name it `college-bus-tracking`
- Enable Authentication (Email/Password)
- Create Firestore Database (test mode)
- Create Realtime Database (test mode)

### 3. Update Firebase Config (1 minute)
Open `src/firebase/config.js` and paste your Firebase config:
```javascript
const firebaseConfig = {
  apiKey: "YOUR_KEY_HERE",
  authDomain: "YOUR_DOMAIN_HERE",
  projectId: "YOUR_PROJECT_HERE",
  storageBucket: "YOUR_BUCKET_HERE",
  messagingSenderId: "YOUR_ID_HERE",
  appId: "YOUR_APP_ID_HERE",
  databaseURL: "YOUR_DB_URL_HERE"
};
```

### 4. Run the App (30 seconds)
```bash
npm run dev
```

Open http://localhost:3000

### 5. Create Test Accounts (30 seconds)

**Admin:**
- Email: admin@test.com
- Password: admin123
- Role: Admin

**Driver:**
- Email: driver@test.com
- Password: driver123
- Role: Driver
- Route: route1

**Student:**
- Email: student@test.com
- Password: student123
- Role: Student
- Route: route1
- Stop: Main Gate

---

## 🎯 Test It Out

1. **Login as Driver** → Click "Start Tracking" → Allow location
2. **Login as Student** (new window) → See bus location on map
3. **Mark Absent** as student → See alert in driver dashboard
4. **Send Emergency** as driver → Check notifications

---

## ✅ You're Done!

Your bus tracking system is now running!

### Next Steps:
- Read [README.md](README.md) for full documentation
- Check [SETUP_GUIDE.md](SETUP_GUIDE.md) for detailed instructions
- Review [FEATURES.md](FEATURES.md) to understand all features
- See [PROJECT_STRUCTURE.md](PROJECT_STRUCTURE.md) for code organization

---

## 🆘 Having Issues?

**Firebase not connecting?**
- Check if config values are correct
- Ensure Authentication is enabled
- Create Firestore and Realtime Database

**Location not working?**
- Allow location permissions in browser
- Check if HTTPS is used (localhost is ok)

**Need more help?**
Read the detailed [SETUP_GUIDE.md](SETUP_GUIDE.md)

---

**Happy Tracking! 🚍💨**
