# Wellness Monitor Application Documentation

This document contains the complete documentation and code reference for the Wellness Monitor application.

## Features

- Mood tracking with emoji selection
- Sleep quality monitoring
- Stress detection system
- Check-in history
- Dark mode support
- Automatic data saving
- User response tracking
- Camera-based detection features
- Voice input support

## Data Persistence Implementation

The application uses localStorage for automatic data persistence. Here's the complete implementation:

### Custom localStorage Hook
```javascript
// Custom hook for localStorage
const useLocalStorage = (key, initialValue) => {
  // Get initial value from localStorage or use initialValue
  const [storedValue, setStoredValue] = useState(() => {
    try {
      const item = window.localStorage.getItem(key);
      return item ? JSON.parse(item) : initialValue;
    } catch (error) {
      console.error('Error reading from localStorage:', error);
      return initialValue;
    }
  });

  // Update localStorage when value changes
  const setValue = (value) => {
    try {
      const valueToStore = value instanceof Function ? value(storedValue) : value;
      setStoredValue(valueToStore);
      window.localStorage.setItem(key, JSON.stringify(valueToStore));
    } catch (error) {
      console.error('Error writing to localStorage:', error);
    }
  };

  return [storedValue, setValue];
};
```

### Main Component State Management
```javascript
const StressDetectionSystem = () => {
  // UI States
  const [currentView, setCurrentView] = useLocalStorage('currentView', 'dashboard');
  const [posts, setPosts] = useLocalStorage('posts', []);
  const [selectedPost, setSelectedPost] = useState(null);
  const [filterLevel, setFilterLevel] = useLocalStorage('filterLevel', 'all');
  const [stats, setStats] = useLocalStorage('stats', { high: 0, moderate: 0, low: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);
  const [showTrendChart, setShowTrendChart] = useLocalStorage('showTrendChart', false);

  // User Data States
  const [userResponses, setUserResponses] = useLocalStorage('userResponses', {});
  const [responseTime, setResponseTime] = useLocalStorage('responseTime', {});
  const [typingSpeed, setTypingSpeed] = useLocalStorage('typingSpeed', {});
  const [analysisResult, setAnalysisResult] = useLocalStorage('analysisResult', null);
  const [checkInHistory, setCheckInHistory] = useLocalStorage('checkInHistory', []);
  const [currentUserName, setCurrentUserName] = useLocalStorage('currentUserName', '');
};
```

### Check-in Questions Structure
```javascript
const checkInQuestions = [
  {
    id: 'emoji',
    type: 'emoji',
    question: 'How are you feeling right now?',
    subtitle: 'Choose the emoji that best represents your mood',
    helpText: 'Quick emotional check helps us understand your current state',
    options: [
      { emoji: '😊', label: 'Great', value: 5, color: 'green', desc: 'Feeling positive and energized' },
      { emoji: '🙂', label: 'Good', value: 4, color: 'blue', desc: 'Things are going well' },
      { emoji: '😐', label: 'Okay', value: 3, color: 'yellow', desc: 'Neutral, neither good nor bad' },
      { emoji: '😟', label: 'Not great', value: 2, color: 'orange', desc: 'Struggling a bit' },
      { emoji: '😢', label: 'Struggling', value: 1, color: 'red', desc: 'Having a tough time' }
    ]
  },
  {
    id: 'sleep',
    type: 'scale',
    question: 'How would you rate your sleep quality lately?',
    subtitle: 'Sleep affects mood and stress levels significantly',
    helpText: 'Quality sleep is essential for mental wellbeing',
    min: 1,
    max: 10,
    labels: { 1: 'Very Poor', 10: 'Excellent' }
  }
];
```

## Data Storage Details

### What is Saved
The following data is automatically saved to localStorage:
1. User Interface Preferences
   - Current view/page
   - Dark mode setting
   - Filter levels
   - Chart display preferences

2. User Data
   - Check-in responses
   - Response timing data
   - Typing speed measurements
   - Analysis results
   - Check-in history

3. Application State
   - Posts and content
   - Statistics
   - Current user information

### Storage Persistence
- Data persists across browser sessions
- Survives computer restarts and shutdowns
- Remains until explicitly cleared

### Limitations
- Data is browser-specific (not shared across different browsers)
- Limited to the same device (not synced across devices)
- Subject to browser storage limits (usually around 5-10 MB)

### Clearing Data
To clear saved data:
1. Clear browser data through browser settings
2. Use browser developer tools (F12) > Application > Local Storage
3. Use private/incognito browsing (data clears when window closes)

## Implementation Notes

1. The application automatically saves all changes as they happen
2. No manual save action is required
3. Data loads automatically when the application starts
4. Error handling is built into the storage system

To recreate this implementation in a new project:
1. Copy the `useLocalStorage` hook
2. Replace regular `useState` calls with `useLocalStorage`
3. Ensure proper error handling is in place
4. Test data persistence across browser sessions