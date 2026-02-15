require('dotenv').config();
const express = require('express');
const cors = require('cors');
const nodemailer = require('nodemailer');

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware
app.use(cors());
app.use(express.json());

// Nodemailer Transporter
// Placeholder credentials - User must flush these out or use .env
const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: process.env.EMAIL_USER || 'YOUR_EMAIL@gmail.com',
        pass: process.env.EMAIL_PASS || 'YOUR_APP_PASSWORD' // App Password, not normal password
    }
});

// Routes
app.post('/api/notify', async (req, res) => {
    const { email, lat, lng } = req.body;

    if (!email || !lat || !lng) {
        return res.status(400).json({ error: 'Missing required fields' });
    }

    const mapLink = `https://www.google.com/maps?q=${lat},${lng}`;
    
    const mailOptions = {
        from: process.env.EMAIL_USER || 'omi-alert@noreply.com',
        to: email,
        subject: '🚨 OMI ALERT: Emergency Assistance Needed!',
        text: `EMERGENCY ALERT!\n\nThe user has triggered an emergency alert.\n\nLocation: ${mapLink}\n\nTime: ${new Date().toLocaleString()}`,
        html: `
            <h2>🚨 OMI Emergency Alert</h2>
            <p>The user has triggered an emergency help request.</p>
            <p><strong>Location:</strong> <a href="${mapLink}" target="_blank">Click to view on Google Maps</a></p>
            <p><strong>Time:</strong> ${new Date().toLocaleString()}</p>
        `
    };

    try {
        const info = await transporter.sendMail(mailOptions);
        console.log('Email sent: ' + info.response);
        res.status(200).json({ message: 'Alert sent successfully', info: info.response });
    } catch (error) {
        console.error('Error sending email:', error);
        res.status(500).json({ error: 'Failed to send alert email', details: error.message });
    }
});

// Start Server
app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
});
