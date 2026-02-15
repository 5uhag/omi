import { useState, useEffect, useRef } from 'react'
import './App.css'

function App() {
  const [monitoring, setMonitoring] = useState(false);
  const [email, setEmail] = useState('');
  const [transcript, setTranscript] = useState('');
  const [status, setStatus] = useState('Idle');
  const [alertSent, setAlertSent] = useState(false);

  // Refs for muteable state in callbacks
  const recognitionRef = useRef(null);
  const keywordCountRef = useRef(0);
  const lastKeywordTimeRef = useRef(0);

  const KEYWORDS = ['help', 'danger', 'emergency'];
  const THRESHOLD_COUNT = 3;
  const TIME_WINDOW = 60000; // 60 seconds

  useEffect(() => {
    // Check browser support
    if (!('webkitSpeechRecognition' in window)) {
      setStatus('Speech API not supported in this browser.');
      return;
    }

    const recognition = new window.webkitSpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';

    recognition.onstart = () => {
      setStatus('Listening...');
    };

    recognition.onerror = (event) => {
      console.error('Speech recognition error', event.error);
      setStatus(`Error: ${event.error}`);
    };

    recognition.onend = () => {
      // Auto-restart if monitoring is true
      if (monitoring) {
        recognition.start();
      } else {
        setStatus('Stopped.');
      }
    };

    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';

      for (let i = event.resultIndex; i < event.results.length; ++i) {
        if (event.results[i].isFinal) {
          finalTranscript += event.results[i][0].transcript;
        } else {
          interimTranscript += event.results[i][0].transcript;
        }
      }

      const currentText = (finalTranscript || interimTranscript).toLowerCase();
      setTranscript(currentText); // Visual feedback

      // Check for keywords
      KEYWORDS.forEach(keyword => {
        if (currentText.includes(keyword)) {
          handleKeywordDetection();
        }
      });
    };

    recognitionRef.current = recognition;

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [monitoring]); // Re-run effect if monitoring changes (though we use refs mostly)

  const handleKeywordDetection = () => {
    const now = Date.now();

    // If excessive time passed since last keyword, reset count
    if (now - lastKeywordTimeRef.current > TIME_WINDOW) {
      keywordCountRef.current = 0;
    }

    lastKeywordTimeRef.current = now;
    keywordCountRef.current += 1;

    console.log(`Keyword detected! Count: ${keywordCountRef.current}`);

    if (keywordCountRef.current >= THRESHOLD_COUNT) {
      triggerAlert();
      keywordCountRef.current = 0; // Reset after trigger to avoid spam
    }
  };

  const triggerAlert = () => {
    if (!email) {
      alert('Please enter an emergency contact email!');
      return;
    }

    setStatus('TRIGGERING ALERT...');

    if (!navigator.geolocation) {
      setStatus('Geolocation not supported');
      return;
    }

    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        sendAlert(latitude, longitude);
      },
      (error) => {
        console.error('Geolocation error:', error);
        setStatus('Error getting location.');
        // Try sending without location or handle error
      }
    );
  };

  const sendAlert = async (lat, lng) => {
    try {
      const response = await fetch('/api/notify', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email, lat, lng })
      });

      if (response.ok) {
        setAlertSent(true);
        setStatus('ALERT SENT SUCCESSFULLY!');
        // Stop monitoring? Maybe not, keep listening?
      } else {
        const data = await response.json();
        setStatus(`Failed to send alert: ${data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Network error:', error);
      setStatus('Network error sending alert.');
    }
  };

  const toggleMonitoring = () => {
    if (monitoring) {
      setMonitoring(false);
      recognitionRef.current.stop();
      setStatus('Stopped.');
    } else {
      if (!email) {
        alert('Enter an email first!');
        return;
      }
      setMonitoring(true);
      setAlertSent(false); // Reset alert state
      keywordCountRef.current = 0; // Reset counter
      recognitionRef.current.start();
    }
  };

  return (
    <div className="container">
      <h1>Omi Safety App</h1>

      <div className="input-group">
        <label>Emergency Contact Email:</label>
        <input
          type="email"
          placeholder="guardian@example.com"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
      </div>

      <div className="status-box">
        <h2>Status: {status}</h2>
        {alertSent && <div className="alert-success">✅ HELP SENT!</div>}
      </div>

      <button
        className={`monitor-btn ${monitoring ? 'active' : ''}`}
        onClick={toggleMonitoring}
      >
        {monitoring ? 'STOP MONITORING' : 'START MONITORING'}
      </button>

      <div className="transcript-box">
        <h3>Live Transcript:</h3>
        <p>{transcript}</p>
      </div>

      <div className="instructions">
        <p>Keywords: <strong>help, danger, emergency</strong></p>
        <p>Trigger: 3 detections in 60 seconds.</p>
      </div>
    </div>
  )
}

export default App
