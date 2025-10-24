# 📚 Complete Setup Guide - Smart Bus Tracking System

## 🎯 Quick Start Checklist

- [ ] Node.js installed (v16+)
- [ ] Firebase account created
- [ ] Project cloned/downloaded
- [ ] Dependencies installed
- [ ] Firebase project configured
- [ ] Firebase config updated in code
- [ ] Application running locally
- [ ] Test accounts created

## 📖 Step-by-Step Setup

### 1️⃣ System Requirements

**Required Software:**
```bash
Node.js v16.0.0 or higher
npm v8.0.0 or higher (comes with Node.js)
```

**Check Your Versions:**
```bash
node --version
npm --version
```

If you don't have Node.js, download from: https://nodejs.org/

---

### 2️⃣ Project Setup

**Navigate to project directory:**
```bash
cd /path/to/smart-bus-tracking-system
```

**Install all dependencies:**
```bash
npm install
```

This will install:
- React 18.2.0
- React Router DOM 6.20.0
- Firebase 10.7.1
- React Firebase Hooks 5.1.1
- Vite 5.0.8

---

### 3️⃣ Firebase Project Creation

#### A. Create Firebase Project

1. Go to https://console.firebase.google.com/
2. Click **"Add project"**
3. Enter project name: `college-bus-tracking`
4. Disable Google Analytics (optional for this project)
5. Click **"Create project"**

#### B. Enable Authentication

1. In Firebase Console, click **"Authentication"** from left sidebar
2. Click **"Get started"**
3. Go to **"Sign-in method"** tab
4. Click on **"Email/Password"**
5. Toggle **"Enable"** switch
6. Click **"Save"**

#### C. Create Firestore Database

1. Click **"Firestore Database"** from left sidebar
2. Click **"Create database"**
3. Select **"Start in test mode"** (we'll secure it later)
4. Choose your location (select closest to your users)
5. Click **"Enable"**

#### D. Create Realtime Database

1. Click **"Realtime Database"** from left sidebar
2. Click **"Create database"**
3. Choose your location
4. Select **"Start in test mode"**
5. Click **"Enable"**

#### E. Get Firebase Configuration

1. Go to **Project Settings** (gear icon near "Project Overview")
2. Scroll down to **"Your apps"** section
3. Click the **web icon** (`</>`) to add a web app
4. Register app with nickname: `Bus Tracking Web`
5. Copy the `firebaseConfig` object that appears

---

### 4️⃣ Configure Your Application

#### Update Firebase Config

Open `/src/firebase/config.js` and replace the placeholder values:

```javascript
const firebaseConfig = {
  apiKey: "AIzaSyXXXXXXXXXXXXXXXXXXXXXXXXXXXXXX",
  authDomain: "college-bus-tracking.firebaseapp.com",
  projectId: "college-bus-tracking",
  storageBucket: "college-bus-tracking.appspot.com",
  messagingSenderId: "123456789012",
  appId: "1:123456789012:web:abcdef123456",
  databaseURL: "https://college-bus-tracking-default-rtdb.firebaseio.com"
};
```

**Important:** Use YOUR actual values from Firebase Console!

---

### 5️⃣ Run the Application

**Start development server:**
```bash
npm run dev
```

**You should see:**
```
  VITE v5.0.8  ready in 500 ms

  ➜  Local:   http://localhost:3000/
  ➜  Network: use --host to expose
  ➜  press h to show help
```

**Open your browser:**
Navigate to `http://localhost:3000`

---

### 6️⃣ Create Test Accounts

#### Create an Admin Account

1. Click **"Register here"** on login page
2. Fill in details:
   - Name: `Admin User`
   - Email: `admin@test.com`
   - Password: `admin123` (minimum 6 characters)
   - Role: Select **"Admin"**
3. Click **"Register"**

#### Create a Driver Account

1. Logout (if logged in)
2. Go to Register page
3. Fill in details:
   - Name: `Driver One`
   - Email: `driver1@test.com`
   - Password: `driver123`
   - Role: Select **"Driver"**
   - Route ID: `route1`
4. Click **"Register"**

#### Create a Student Account

1. Logout
2. Go to Register page
3. Fill in details:
   - Name: `Student One`
   - Email: `student1@test.com`
   - Password: `student123`
   - Role: Select **"Student"**
   - Route ID: `route1` (same as driver)
   - Bus Stop: `Main Gate`
4. Click **"Register"**

---

### 7️⃣ Test the System

#### Test Student Dashboard

1. Login as student (`student1@test.com` / `student123`)
2. You should see:
   - Attendance marking section
   - Route information
   - Map showing "Bus Offline" (until driver starts tracking)

#### Test Driver Dashboard

1. Logout and login as driver (`driver1@test.com` / `driver123`)
2. Click **"Start Tracking"** button
3. Allow location permissions when browser prompts
4. You should see:
   - Your current GPS coordinates
   - Location tracking status: Active
   - No absent students (since student marked present)

#### Test Real-Time Tracking

1. Open a new browser window/tab
2. Login as student
3. In the driver window, keep tracking active
4. In the student window, you should see:
   - "Bus is live tracking"
   - Map with bus location
   - Current coordinates

#### Test Absence Alert

1. In student window, click **"Mark Absent"**
2. In driver window, check "Absent Students Alert" section
3. You should see the student's name listed

#### Test Emergency System

1. As driver, scroll to "Emergency Alert System"
2. Select an emergency type (e.g., "Vehicle Breakdown")
3. Enter details: "Flat tire near main road"
4. Click **"Send Emergency Alert"**
5. Check that alert was sent successfully

#### Test Admin Dashboard

1. Login as admin
2. You should see:
   - Statistics: 1 student, 1 driver, 1 admin
   - Active buses count
   - Users list with all registered users

---

### 8️⃣ Testing Multiple Routes

To test multiple bus routes:

1. Create another driver with `route2`
2. Create students with `route2`
3. Each driver will only see students from their route
4. Students only see their assigned bus

---

### 9️⃣ Troubleshooting

#### Location Not Working?

**Browser Permissions:**
- Chrome: Click padlock icon in address bar → Site Settings → Location → Allow
- Firefox: Click shield icon → Permissions → Location → Allow

**HTTPS Required:**
- Location API works on localhost without HTTPS
- For production, HTTPS is required

#### Firebase Errors?

**Check Configuration:**
```bash
# Verify config in src/firebase/config.js matches Firebase Console
```

**Check Firebase Console:**
- Authentication enabled?
- Firestore created?
- Realtime Database created?

#### App Not Loading?

**Clear Cache:**
```bash
# Stop the server (Ctrl+C)
rm -rf node_modules
rm package-lock.json
npm install
npm run dev
```

**Check Console:**
- Open browser DevTools (F12)
- Check Console tab for errors
- Check Network tab for failed requests

#### Data Not Syncing?

**Firestore Rules:**
Go to Firestore → Rules tab and temporarily use:
```javascript
rules_version = '2';
service cloud.firestore {
  match /databases/{database}/documents {
    match /{document=**} {
      allow read, write: if true; // ONLY FOR TESTING
    }
  }
}
```

**Realtime Database Rules:**
```json
{
  "rules": {
    ".read": true,
    ".write": true
  }
}
```

**⚠️ Warning:** These rules are insecure. Use only for testing!

---

### 🔟 Production Deployment

When ready to deploy:

#### Update Security Rules

See README.md for production-ready security rules.

#### Build for Production

```bash
npm run build
```

This creates optimized files in `dist/` folder.

#### Deploy to Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase init hosting
# Select your project
# Set public directory to: dist
# Configure as SPA: Yes
firebase deploy
```

Your app will be live at: `https://your-project-id.web.app`

---

## 🎉 Success!

You now have a fully functional bus tracking system!

### Next Steps:

1. ✅ Create more test accounts
2. ✅ Test all features thoroughly
3. ✅ Customize colors and branding
4. ✅ Add your college logo
5. ✅ Set up production security rules
6. ✅ Deploy to Firebase Hosting

---

## 📞 Need Help?

Common issues and solutions:

| Issue | Solution |
|-------|----------|
| `npm install` fails | Delete `node_modules` and `package-lock.json`, try again |
| Firebase auth errors | Check Firebase config is correct |
| Location not working | Enable browser location permissions |
| Map not loading | Check internet connection |
| Data not saving | Check Firestore rules allow writes |

---

## 🚀 Advanced Features

Once basic setup works, you can add:

- [ ] Push notifications
- [ ] SMS alerts
- [ ] Email notifications
- [ ] Route optimization
- [ ] Historical data analytics
- [ ] Parent portal
- [ ] Driver performance metrics

---

**Happy Coding! 🚍💨**
