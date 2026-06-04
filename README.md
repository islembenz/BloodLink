# BloodLink 🩸

**BloodLink** is a comprehensive blood donation management ecosystem designed to bridge the gap between donors and patients in urgent need. The project consists of two specialized portals: a **Mobile Application** for donors and a **Web Dashboard** for administrative management.

---

## 🏗️ Project Architecture

The ecosystem is divided into two main components:

### 1. Donor Portal (Mobile App)
A real-time React Native application that empowers donors to:
- **Receive Alerts**: Get instant notifications for urgent blood requests in their area.
- **Respond to Requests**: "Accept" a request and coordinate with the requester via integrated **Real-time Chat**.
- **Self-Service Tools**: Take eligibility quizzes, track donation history, and view live statistics.
- **Emergency Requests**: Citizens can create SOS requests for their loved ones.

### 2. Admin & Management Portal (Web App)
A React-based dashboard for hospital staff and administrators to:
- **Request Management**: Approve and monitor the status of all blood requests.
- **User Management**: Oversee donor profiles, scores, and activity.
- **Truck Planning**: Manage mobile donation units and their schedules.
- **Resource Tracking**: Real-time monitoring of blood stocks and donation center performance.

---

## 🛠️ Technology Stack

| Component | Technology |
| :--- | :--- |
| **Mobile Frontend** | React Native (Expo), TypeScript, Lucide Icons |
| **Web Frontend** | React.js, Tailwind CSS, Leaflet Maps |
| **Backend / Database** | Firebase (Firestore, Authentication, Storage) |
| **Styling** | React Native Stylesheet (Mobile), Vanilla CSS/Tailwind (Web) |
| **State Management** | React Context API |

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18 or higher)
- npm or yarn
- Expo Go app (for mobile testing)

### Installation

1. **Clone the repository**:
   ```bash
   git clone <repository-url>
   cd BloodLink
   ```

2. **Setup Mobile App**:
   ```bash
   cd BloodLinkMobile
   npm install
   npx expo start
   ```

3. **Setup Web App**:
   ```bash
   cd bloodlink-web
   npm install
   npm start
   ```

---

## 📂 Project Structure

```text
BloodLink/
├── BloodLinkMobile/       # Donor Application (React Native)
│   ├── src/
│   │   ├── screens/       # Login, Register, Home, Map, etc.
│   │   ├── components/    # Reusable UI elements
│   │   └── context/       # Auth and Global State
├── bloodlink-web/         # Admin Dashboard (React)
│   ├── src/
│   │   ├── pages/         # Dashboard, User/Center Management
│   │   └── firebase/      # Connection to backend
├── bloodlink_database_schema.sql  # SQL representation of Firestore schema
└── README.md              # Main project documentation
```

---

## 🌐 Live Deployments

- **Web Dashboard**: (Currently offline / Deploy on-demand)
- **Mobile APK**: (Generate via Expo servers using `eas build -p android`)

---

## 📊 Database Schema
The project uses **Firebase Firestore** (NoSQL). For architectural clarity, a relational equivalent (`.sql`) is provided in the root directory to help understand the core entities:
- `users`: Donor and Admin profiles.
- `blood_requests`: Metadata for SOS and Hospital requests.
- `acceptances`: Tracking which donor responded to which request.
- `chats/messages`: Real-time communication data.

---

## 🤝 Contributing
For internal development by the BloodLink team. Please follow the feature-branch workflow and ensure all code is linted before pushing.

---
*Developed for the BloodLink Project - Saving lives, one link at a time.*
