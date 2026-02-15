# Omi - Personal Safety Web App

**Omi** is a Minimum Viable Product (MVP) personal safety application designed to detect distress keywords and automatically send an emergency alert with the user's location.

## Features

*   **Voice Activation**: Continuous listening for distress keywords: "help", "danger", "emergency".
*   **Smart Trigger**: Activates only if keywords are detected 3 times within 60 seconds to prevent false alarms.
*   **Geolocation Tracking**: Captures the user's current latitude and longitude.
*   **Email Alerts**: Sends an urgent email to a configured emergency contact with a Google Maps link to the user's location.
*   **Visual Feedback**: Real-time speech transcript and status updates.

## Tech Stack

*   **Frontend**: React (Vite)
*   **Backend**: Node.js, Express
*   **APIs**: Web Speech API, Geolocation API
*   **Email Service**: Nodemailer (Gmail)

## Prerequisites

*   Node.js (v14 or higher)
*   npm
*   A Gmail account with an **App Password** (for sending emails).

## Installation & Setup

### 1. Clone the Repository
```bash
git clone https://github.com/5uhag/omi.git
cd omi
```

### 2. Backend Setup
Navigate to the server directory and install dependencies:
```bash
cd server
npm install
```

Create a `.env` file in the `server` directory with your email credentials:
```env
EMAIL_USER=your-email@gmail.com
EMAIL_PASS=your-gmail-app-password
PORT=3000
```
*> **Note**: You must generate a [Google App Password](https://myaccount.google.com/apppasswords) for `EMAIL_PASS`. Your regular password will not work.*

Start the backend server:
```bash
node server.js
```
*Server will run on http://localhost:3000*

### 3. Frontend Setup
Open a new terminal, navigate to the client directory, and install dependencies:
```bash
cd client
npm install
```

Start the React development server:
```bash
npm run dev
```
*App will run on http://localhost:5173 (usually)*

## Usage

1.  Open the app in your browser (e.g., `http://localhost:5173`).
2.  Enter the **Emergency Contact Email** in the input field.
3.  Click **START MONITORING**.
4.  Allow browser permissions for **Microphone** and **Location**.
5.  In an emergency, speak any of the keywords (**help**, **danger**, **emergency**) clearly.
6.  If detected 3 times within 60 seconds, the app will display "TRIGGERING ALERT..." and send the email.

## Troubleshooting

*   **Speech API not supported**: Ensure you are using a supported browser (Chrome, Edge, Safari).
*   **Email not sending**: Check your `.env` credentials and ensure you are using an App Password, not your login password.
*   **Location error**: Ensure location services are enabled on your device and allowed in the browser.

## License
MIT
