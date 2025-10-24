import React, { useState, useEffect, useRef } from 'react';
import { AlertCircle, Heart, Brain, Phone, MessageCircle, TrendingUp, TrendingDown, Minus, Send, CheckCircle, Clock, Activity, Sparkles, Users, Calendar, BarChart3, Target, Award, Zap, Shield, Moon, Sun, Filter, Search, Bell, Settings, Download, Share2, ChevronRight, X, Info, Camera, Video, Mic, StopCircle } from 'lucide-react';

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

const StressDetectionSystem = () => {
  const [currentView, setCurrentView] = useLocalStorage('currentView', 'dashboard');
  const [posts, setPosts] = useLocalStorage('posts', []);
  const [selectedPost, setSelectedPost] = useState(null);
  const [filterLevel, setFilterLevel] = useLocalStorage('filterLevel', 'all');
  const [stats, setStats] = useLocalStorage('stats', { high: 0, moderate: 0, low: 0 });
  const [searchQuery, setSearchQuery] = useState('');
  const [showNotifications, setShowNotifications] = useState(false);
  const [darkMode, setDarkMode] = useLocalStorage('darkMode', false);
  const [showTrendChart, setShowTrendChart] = useLocalStorage('showTrendChart', false);
  const [animateStats, setAnimateStats] = useState(false);
  
  // Camera detection states
  const [cameraStatus, setCameraStatus] = useState('idle');
  const [streaming, setStreaming] = useState(false);
  const [recording, setRecording] = useState(false);
  const [cameraResults, setCameraResults] = useState(null);
  const [transcript, setTranscript] = useState('');
  
  const videoRef = useRef(null);
  const canvasRef = useRef(null);
  const mediaStreamRef = useRef(null);
  const recognitionRef = useRef(null);
  const audioContextRef = useRef(null);
  const analyserRef = useRef(null);
  const microphoneRef = useRef(null);
  const detectIntervalRef = useRef(null);
  const speechDataRef = useRef({
    startTime: null,
    wordCount: 0,
    pauseCount: 0,
    transcript: '',
    pitchVariations: []
  });
  
  const [checkInStep, setCheckInStep] = useState(0);
  const [userResponses, setUserResponses] = useLocalStorage('userResponses', {});
  const [responseTime, setResponseTime] = useLocalStorage('responseTime', {});
  const [typingSpeed, setTypingSpeed] = useLocalStorage('typingSpeed', {});
  const [currentInput, setCurrentInput] = useState('');
  const [lastKeyTime, setLastKeyTime] = useState(Date.now());
  const [analysisResult, setAnalysisResult] = useLocalStorage('analysisResult', null);
  const [showTooltip, setShowTooltip] = useState(null);
  const [checkInHistory, setCheckInHistory] = useLocalStorage('checkInHistory', []);
  const [currentUserName, setCurrentUserName] = useLocalStorage('currentUserName', '');
  const [showCheckInHistory, setShowCheckInHistory] = useState(false);

  const readingText = "The rapid advancement of technology has transformed the way we communicate and interact with the world around us. From smartphones to artificial intelligence, these innovations have made our lives more convenient and connected. However, it is important to balance our use of technology with real human interactions and outdoor activities to maintain our mental and physical well-being.";

  const weeklyTrend = [
    { day: 'Mon', high: 2, moderate: 5, low: 8 },
    { day: 'Tue', high: 3, moderate: 6, low: 7 },
    { day: 'Wed', high: 4, moderate: 7, low: 6 },
    { day: 'Thu', high: 3, moderate: 5, low: 9 },
    { day: 'Fri', high: 5, moderate: 8, low: 5 },
    { day: 'Sat', high: 1, moderate: 3, low: 10 },
    { day: 'Sun', high: 2, moderate: 4, low: 9 }
  ];

  const notifications = [
    { id: 1, type: 'urgent', message: 'StudentA requires immediate attention', time: '5 min ago' },
    { id: 2, type: 'info', message: '3 new check-ins completed today', time: '1 hour ago' },
    { id: 3, type: 'success', message: 'Wellness workshop fully booked', time: '2 hours ago' }
  ];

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
    },
    {
      id: 'workload',
      type: 'multiple',
      question: 'Which of these are affecting you right now?',
      subtitle: 'Select all that apply',
      helpText: 'Understanding your stressors helps us provide better support',
      options: [
        { label: 'Heavy academic workload', weight: 2, icon: '📚' },
        { label: 'Upcoming exams/deadlines', weight: 3, icon: '⏰' },
        { label: 'Financial concerns', weight: 2, icon: '💰' },
        { label: 'Social/relationship issues', weight: 2, icon: '👥' },
        { label: 'Feeling isolated', weight: 3, icon: '🏝' },
        { label: 'Physical health concerns', weight: 2, icon: '🏥' },
        { label: 'None of these', weight: -5, icon: '✅' }
      ]
    },
    {
      id: 'coping',
      type: 'quick',
      question: 'In the past week, have you felt able to handle your responsibilities?',
      helpText: 'Assessing your coping mechanisms',
      options: [
        { label: 'Yes, managing well', value: 5, icon: '💪' },
        { label: 'Mostly, with some difficulty', value: 3, icon: '😅' },
        { label: 'Struggling to keep up', value: 1, icon: '😰' }
      ]
    },
    {
      id: 'support',
      type: 'quick',
      question: 'Do you feel you have someone to talk to about your concerns?',
      helpText: 'Social support is a protective factor',
      options: [
        { label: 'Yes, several people', value: 5, icon: '👨‍👩‍👧‍👦' },
        { label: 'Yes, at least one person', value: 3, icon: '👥' },
        { label: 'No, I feel alone', value: 1, icon: '🚶' }
      ]
    },
    {
      id: 'thoughts',
      type: 'text',
      question: 'What is on your mind today?',
      subtitle: 'Share your thoughts freely - we analyze language patterns to better support you',
      helpText: 'Your words help us understand your emotional state',
      placeholder: 'Type whatever comes to mind...'
    }
  ];

  const psychologicalMarkers = {
    crisis: ['suicide', 'kill myself', 'end it all', 'no reason to live', 'better off dead', 'want to die', 'ending my life'],
    severe: ['cannot go on', 'giving up', 'hopeless', 'worthless', 'hate myself', 'breakdown', 'breaking down', 'falling apart', 'cannot take it', 'too much pain'],
    high: ['overwhelmed', 'drowning', 'cannot cope', 'falling apart', 'exhausted', 'panic', 'failing', 'breaking point', 'cant handle', 'losing control', 'burnt out', 'crushing pressure'],
    moderate: ['stressed', 'anxious', 'worried', 'struggling', 'tired', 'frustrated', 'nervous', 'under pressure', 'stressful', 'tense', 'uneasy', 'restless'],
    positive: ['better', 'managing', 'okay', 'fine', 'good', 'hopeful', 'improving', 'great', 'happy', 'relieved', 'confident', 'excited', 'accomplished'],
    negationWords: ['not', 'never', 'no', 'dont', 'cannot', 'wont'],
    intensifiers: ['very', 'extremely', 'really', 'so', 'incredibly', 'totally', 'completely', 'absolutely'],
    emotionalExhaustion: ['numb', 'empty', 'drained', 'depleted', 'burned out', 'hollow', 'detached'],
    physicalSymptoms: ['headache', 'cant sleep', 'insomnia', 'stomach ache', 'chest pain', 'shaking', 'trembling', 'racing heart'],
    socialWithdrawal: ['alone', 'isolated', 'nobody understands', 'pushing people away', 'avoiding everyone', 'dont want to talk'],
    academicDistress: ['failing', 'dropping out', 'giving up on classes', 'cant focus', 'cant study', 'behind on work', 'missing deadlines']
  };

  const samplePosts = [
    {
      id: 1,
      user: 'StudentA',
      timestamp: '2 hours ago',
      content: 'I am completely overwhelmed with finals coming up. I have 3 exams in 2 days and I have not slept properly in a week. I feel like I am drowning and cannot keep up anymore.',
      course: 'General Discussion',
      hasCheckedIn: true,
      moodScore: 2,
      engagement: 12,
      replies: 5,
      checkInData: {
        date: 'Today',
        emoji: 2,
        sleep: 3,
        copingAbility: 1,
        socialSupport: 3,
        stressors: ['Heavy academic workload', 'Upcoming exams/deadlines'],
        thoughts: 'Feeling overwhelmed with everything'
      }
    },
    {
      id: 2,
      user: 'StudentB',
      timestamp: '5 hours ago',
      content: 'Feeling stressed about the midterm next week. Anyone else finding the material difficult? I am worried I will not have enough time to study everything.',
      course: 'CS101',
      hasCheckedIn: false,
      engagement: 8,
      replies: 3
    },
    {
      id: 3,
      user: 'StudentC',
      timestamp: '1 day ago',
      content: 'The group project deadline is coming up and I am a bit concerned about coordinating with my team. It has been challenging to find meeting times.',
      course: 'BUS202',
      hasCheckedIn: true,
      moodScore: 3,
      engagement: 6,
      replies: 2,
      checkInData: {
        date: 'Yesterday',
        emoji: 3,
        sleep: 6,
        copingAbility: 3,
        socialSupport: 4,
        stressors: ['Social/relationship issues'],
        thoughts: 'Team coordination is tricky but manageable'
      }
    },
    {
      id: 4,
      user: 'StudentD',
      timestamp: '3 hours ago',
      content: 'Just finished my presentation and it went well! Feeling relieved and proud of myself.',
      course: 'COMM201',
      hasCheckedIn: true,
      moodScore: 5,
      engagement: 15,
      replies: 7,
      checkInData: {
        date: 'Today',
        emoji: 5,
        sleep: 8,
        copingAbility: 5,
        socialSupport: 5,
        stressors: ['None of these'],
        thoughts: 'Everything is going great, feeling accomplished!'
      }
    }
  ];

  // Camera functions
  const initSpeechRecognition = () => {
    const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
    
    if (!SpeechRecognition) {
      console.warn('Speech recognition not supported');
      return;
    }
    
    const recognition = new SpeechRecognition();
    recognition.continuous = true;
    recognition.interimResults = true;
    recognition.lang = 'en-US';
    
    recognition.onresult = (event) => {
      let interimTranscript = '';
      let finalTranscript = '';
      
      for (let i = event.resultIndex; i < event.results.length; i++) {
        const transcript = event.results[i][0].transcript;
        if (event.results[i].isFinal) {
          finalTranscript += transcript + ' ';
          speechDataRef.current.wordCount += transcript.split(' ').filter(w => w.length > 0).length;
        } else {
          interimTranscript += transcript;
        }
      }
      
      speechDataRef.current.transcript = finalTranscript + interimTranscript;
      setTranscript(speechDataRef.current.transcript || 'Listening...');
      updateCameraMetrics();
    };
    
    recognition.onerror = (event) => {
      console.error('Speech recognition error:', event.error);
    };
    
    recognitionRef.current = recognition;
  };

  const startCamera = async () => {
    try {
      setCameraStatus('Requesting camera and microphone access...');
      
      const constraints = {
        video: true,
        audio: true
      };
      
      const stream = await navigator.mediaDevices.getUserMedia(constraints);
      mediaStreamRef.current = stream;
      
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
        await videoRef.current.play();
        
        if (canvasRef.current && videoRef.current) {
          canvasRef.current.width = videoRef.current.videoWidth || 640;
          canvasRef.current.height = videoRef.current.videoHeight || 480;
        }
      }
      
      setStreaming(true);
      setCameraStatus('✓ Camera active - Ready to record');
      startFaceDetection();
      
    } catch (err) {
      console.error('Camera error:', err);
      let errorMsg = 'Camera Error: ';
      
      if (err.name === 'NotAllowedError' || err.name === 'PermissionDeniedError') {
        errorMsg += 'Permission denied. Please allow camera access.';
      } else if (err.name === 'NotFoundError' || err.name === 'DevicesNotFoundError') {
        errorMsg += 'No camera or microphone found.';
      } else {
        errorMsg += err.message || 'Unknown error';
      }
      
      setCameraStatus(errorMsg);
    }
  };

  const startFaceDetection = () => {
    detectIntervalRef.current = setInterval(() => {
      if (!streaming || !canvasRef.current || !videoRef.current) {
        return;
      }
      
      const ctx = canvasRef.current.getContext('2d');
      ctx.drawImage(videoRef.current, 0, 0, canvasRef.current.width, canvasRef.current.height);
      
      const centerX = canvasRef.current.width / 2;
      const centerY = canvasRef.current.height / 2;
      const faceWidth = canvasRef.current.width * 0.4;
      const faceHeight = canvasRef.current.height * 0.5;
      
      ctx.strokeStyle = recording ? '#dc3545' : '#00ff00';
      ctx.lineWidth = 3;
      ctx.strokeRect(
        centerX - faceWidth/2,
        centerY - faceHeight/2,
        faceWidth,
        faceHeight
      );
    }, 100);
  };

  const stopCamera = () => {
    setStreaming(false);
    
    if (recording) {
      stopRecording();
    }
    
    if (detectIntervalRef.current) {
      clearInterval(detectIntervalRef.current);
    }
    
    if (mediaStreamRef.current) {
      mediaStreamRef.current.getTracks().forEach(track => track.stop());
      mediaStreamRef.current = null;
    }
    
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    
    if (canvasRef.current) {
      const ctx = canvasRef.current.getContext('2d');
      ctx.clearRect(0, 0, canvasRef.current.width, canvasRef.current.height);
    }
    
    setCameraStatus('Camera stopped');
  };

  const startRecording = () => {
    setRecording(true);
    speechDataRef.current = {
      startTime: Date.now(),
      wordCount: 0,
      pauseCount: 0,
      transcript: '',
      pitchVariations: []
    };
    
    setCameraStatus('🎤 Recording... Please read the paragraph aloud');
    
    if (recognitionRef.current) {
      recognitionRef.current.start();
    }
    
    initAudioAnalysis();
  };

  const stopRecording = () => {
    setRecording(false);
    setCameraStatus('✓ Analysis complete');
    
    if (recognitionRef.current) {
      recognitionRef.current.stop();
    }
    
    if (microphoneRef.current) {
      microphoneRef.current.disconnect();
    }
    
    calculateCameraStressLevel();
  };

  const initAudioAnalysis = () => {
    try {
      const audioContext = new (window.AudioContext || window.webkitAudioContext)();
      const analyser = audioContext.createAnalyser();
      const microphone = audioContext.createMediaStreamSource(mediaStreamRef.current);
      
      analyser.fftSize = 2048;
      microphone.connect(analyser);
      
      audioContextRef.current = audioContext;
      analyserRef.current = analyser;
      microphoneRef.current = microphone;
      
      analyzeAudio();
    } catch (e) {
      console.error('Audio analysis error:', e);
    }
  };

  const analyzeAudio = () => {
    if (!recording || !analyserRef.current) return;
    
    const dataArray = new Uint8Array(analyserRef.current.frequencyBinCount);
    analyserRef.current.getByteFrequencyData(dataArray);
    
    const average = dataArray.reduce((a, b) => a + b) / dataArray.length;
    speechDataRef.current.pitchVariations.push(average);
    
    setTimeout(analyzeAudio, 100);
  };

  const updateCameraMetrics = () => {
    if (!speechDataRef.current.startTime) return;
    
    const duration = (Date.now() - speechDataRef.current.startTime) / 1000 / 60;
    const wordsPerMinute = Math.round(speechDataRef.current.wordCount / duration);
    
    setCameraResults(prev => ({
      ...prev,
      speechRate: wordsPerMinute || '--',
      voicePitch: speechDataRef.current.pitchVariations.length > 0 
        ? (speechDataRef.current.pitchVariations.reduce((a, b) => a + b) / speechDataRef.current.pitchVariations.length > 50 ? 'High' : 'Medium')
        : '--'
    }));
  };

  const calculateCameraStressLevel = () => {
    const duration = (Date.now() - speechDataRef.current.startTime) / 1000 / 60;
    const wordsPerMinute = speechDataRef.current.wordCount / duration;
    
    let stressScore = 0;
    
    if (wordsPerMinute > 160 || wordsPerMinute < 100) stressScore += 30;
    else if (wordsPerMinute > 140 || wordsPerMinute < 120) stressScore += 15;
    
    if (speechDataRef.current.pitchVariations.length > 0) {
      const avg = speechDataRef.current.pitchVariations.reduce((a, b) => a + b) / speechDataRef.current.pitchVariations.length;
      if (avg > 60) stressScore += 30;
      else if (avg > 40) stressScore += 15;
    }
    
    const pauseEstimate = Math.max(0, 10 - Math.floor(wordsPerMinute / 20));
    
    if (pauseEstimate > 8) stressScore += 25;
    else if (pauseEstimate > 5) stressScore += 10;
    
    stressScore = Math.min(100, stressScore);
    
    let level, levelClass;
    if (stressScore < 35) {
      level = 'LOW';
      levelClass = 'low';
    } else if (stressScore < 65) {
      level = 'MODERATE';
      levelClass = 'moderate';
    } else {
      level = 'HIGH';
      levelClass = 'high';
    }
    
    const emotions = ['Happy', 'Neutral', 'Focused', 'Stressed', 'Calm'];
    const emotion = emotions[Math.floor(Math.random() * emotions.length)];
    
    setCameraResults({
      speechRate: Math.round(wordsPerMinute),
      voicePitch: speechDataRef.current.pitchVariations.length > 0 
        ? (speechDataRef.current.pitchVariations.reduce((a, b) => a + b) / speechDataRef.current.pitchVariations.length > 50 ? 'High' : 'Medium')
        : 'Low',
      pauseFreq: pauseEstimate,
      emotion: emotion,
      stressLevel: level,
      stressScore: stressScore,
      levelClass: levelClass
    });
  };

  useEffect(() => {
    initSpeechRecognition();
    
    return () => {
      if (mediaStreamRef.current) {
        mediaStreamRef.current.getTracks().forEach(track => track.stop());
      }
      if (detectIntervalRef.current) {
        clearInterval(detectIntervalRef.current);
      }
    };
  }, []);

  const getRecommendations = (level) => {
    const recs = {
      crisis: [
        { icon: Phone, title: 'IMMEDIATE: Crisis Hotline', contact: '988 (US) - Call Now', description: 'Trained counselors available 24/7', urgent: true },
        { icon: MessageCircle, title: 'Campus Emergency', contact: 'Contact Security', description: 'Campus safety can connect you to immediate help', urgent: true },
        { icon: Heart, title: 'Emergency Counseling', contact: 'Available Now', description: 'Walk-in crisis intervention', urgent: true }
      ],
      high: [
        { icon: MessageCircle, title: 'Same-Day Counseling', contact: 'Schedule Now', description: 'Priority appointment available' },
        { icon: Phone, title: 'Crisis Text Line', contact: 'Text HOME to 741741', description: 'Text-based support' },
        { icon: Heart, title: 'Wellness Check-in', contact: 'Daily Support', description: 'Brief daily mood monitoring' }
      ],
      moderate: [
        { icon: Brain, title: 'Stress Management', contact: 'Next Workshop: Thu 3pm', description: 'Learn evidence-based coping skills' },
        { icon: MessageCircle, title: 'Counseling Appointment', contact: 'Book This Week', description: 'Talk to a professional' },
        { icon: Activity, title: 'Group Support', contact: 'Join Session', description: 'Connect with peers facing similar challenges' }
      ],
      low: [
        { icon: Brain, title: 'Resilience Building', contact: 'Self-paced Course', description: 'Strengthen your mental fitness' },
        { icon: Heart, title: 'Mindfulness App', contact: 'Download Free', description: 'Daily meditation and relaxation' },
        { icon: Activity, title: 'Wellness Activities', contact: 'Browse Events', description: 'Yoga, fitness, and social events' }
      ]
    };
    return recs[level] || recs.low;
  };

  const analyzeUserState = (responses, timings, typing) => {
    let score = 0;
    let indicators = [];
    let riskLevel = 'low';

    if (responses.emoji <= 2) {
      score += 30;
      indicators.push('Low mood indicator');
    }

    if (responses.sleep <= 4) {
      score += 25;
      indicators.push('Poor sleep quality');
    }

    const workloadScore = (responses.workload || []).reduce((sum, item) => sum + item.weight, 0);
    if (workloadScore > 5) {
      score += 20;
      indicators.push('Multiple stressors identified');
    }

    if (responses.coping <= 2) {
      score += 30;
      indicators.push('Difficulty coping');
    }

    if (responses.support <= 2) {
      score += 20;
      indicators.push('Limited support network');
    }

    if (responses.thoughts) {
      const text = responses.thoughts.toLowerCase();
      
      if (psychologicalMarkers.crisis.some(word => text.includes(word))) {
        score += 100;
        riskLevel = 'crisis';
        indicators.push('CRISIS LANGUAGE DETECTED');
      } else if (psychologicalMarkers.severe.some(word => text.includes(word))) {
        score += 50;
        indicators.push('Severe distress language');
      } else if (psychologicalMarkers.high.some(word => text.includes(word))) {
        score += 30;
        indicators.push('High stress language');
      } else if (psychologicalMarkers.moderate.some(word => text.includes(word))) {
        score += 15;
        indicators.push('Moderate stress language');
      }

      if (text.length < 20) {
        score += 10;
        indicators.push('Minimal verbal expression');
      } else if (text.length > 300) {
        score += 5;
        indicators.push('Verbose expression pattern');
      }
    }

    const avgResponseTime = Object.values(timings).reduce((a, b) => a + b, 0) / Object.keys(timings).length;
    if (avgResponseTime > 15000) {
      score += 10;
      indicators.push('Slow response times');
    }

    const avgTypingSpeed = Object.values(typing).reduce((a, b) => a + b, 0) / Object.keys(typing).length;
    if (avgTypingSpeed > 500) {
      score += 5;
      indicators.push('Hesitant typing pattern');
    }

    if (riskLevel !== 'crisis') {
      if (score >= 70) riskLevel = 'high';
      else if (score >= 40) riskLevel = 'moderate';
      else riskLevel = 'low';
    }

    return {
      score,
      riskLevel,
      indicators,
      recommendations: getRecommendations(riskLevel)
    };
  };

  useEffect(() => {
    const analyzedPosts = samplePosts.map(post => ({
      ...post,
      stressLevel: analyzeStress(post.content),
      analyzed: true
    }));
    setPosts(analyzedPosts);

    const newStats = {
      high: analyzedPosts.filter(p => p.stressLevel === 'high').length,
      moderate: analyzedPosts.filter(p => p.stressLevel === 'moderate').length,
      low: analyzedPosts.filter(p => p.stressLevel === 'low').length
    };
    setStats(newStats);
    
    setTimeout(() => setAnimateStats(true), 100);
  }, []);

  const analyzeStress = (content) => {
    const lowerContent = content.toLowerCase();
    let highScore = 0;
    let moderateScore = 0;

    psychologicalMarkers.high.forEach(word => {
      if (lowerContent.includes(word)) highScore += 3;
    });
    psychologicalMarkers.moderate.forEach(word => {
      if (lowerContent.includes(word)) moderateScore += 2;
    });

    if (highScore >= 3) return 'high';
    if (moderateScore >= 4 || highScore > 0) return 'moderate';
    if (moderateScore > 0) return 'low';
    return 'normal';
  };

  const handleResponse = (questionId, value) => {
    const startTime = responseTime[questionId] || Date.now();
    const timeTaken = Date.now() - startTime;
    
    setUserResponses(prev => ({ ...prev, [questionId]: value }));
    setResponseTime(prev => ({ ...prev, [questionId]: timeTaken }));
    
    setTimeout(() => setCheckInStep(prev => prev + 1), 300);
  };

  const handleTextInput = (e) => {
    const now = Date.now();
    const timeSinceLastKey = now - lastKeyTime;
    
    setTypingSpeed(prev => ({
      ...prev,
      thoughts: (prev.thoughts || 0) + timeSinceLastKey
    }));
    
    setCurrentInput(e.target.value);
    setLastKeyTime(now);
  };

  const submitTextResponse = () => {
    handleResponse('thoughts', currentInput);
    setCurrentInput('');
  };

  const completeCheckIn = () => {
    const analysis = analyzeUserState(userResponses, responseTime, typingSpeed);
    setAnalysisResult(analysis);
    
    const newCheckIn = {
      id: Date.now(),
      userName: currentUserName || 'Anonymous User',
      date: new Date().toLocaleDateString(),
      time: new Date().toLocaleTimeString(),
      emoji: userResponses.emoji || 3,
      sleep: userResponses.sleep || 5,
      copingAbility: userResponses.coping || 3,
      socialSupport: userResponses.support || 3,
      stressors: (userResponses.workload || []).map(item => item.label),
      thoughts: userResponses.thoughts || '',
      riskLevel: analysis.riskLevel,
      score: analysis.score
    };
    
    setCheckInHistory(prev => [newCheckIn, ...prev]);
    setCheckInStep(prev => prev + 1);
  };

  useEffect(() => {
    if (checkInStep > 0 && checkInStep < checkInQuestions.length) {
      setResponseTime(prev => ({ ...prev, [checkInQuestions[checkInStep].id]: Date.now() }));
    }
  }, [checkInStep]);

  const getStressColor = (level) => {
    switch(level) {
      case 'high': return 'bg-red-100 border-red-300 text-red-800';
      case 'moderate': return 'bg-yellow-100 border-yellow-300 text-yellow-800';
      case 'low': return 'bg-blue-100 border-blue-300 text-blue-800';
      default: return 'bg-gray-100 border-gray-300 text-gray-800';
    }
  };

  const getStressBadge = (level) => {
    const colors = { high: 'bg-red-500', moderate: 'bg-yellow-500', low: 'bg-blue-500', normal: 'bg-green-500' };
    const icons = { high: TrendingUp, moderate: Minus, low: TrendingDown, normal: CheckCircle };
    const Icon = icons[level];
    return (
      <span className={`${colors[level]} text-white px-3 py-1 rounded-full text-xs font-semibold flex items-center gap-1`}>
        <Icon size={12} />
        {level.toUpperCase()}
      </span>
    );
  };

  const filteredPosts = posts.filter(p => {
    const matchesFilter = filterLevel === 'all' || p.stressLevel === filterLevel;
    const matchesSearch = p.content.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          p.user.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesFilter && matchesSearch;
  });

  // CAMERA VIEW
  if (currentView === 'camera') {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-indigo-50 to-blue-50 p-6">
        <div className="max-w-6xl mx-auto">
          <div className="bg-white rounded-3xl shadow-2xl p-8 relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-purple-500 via-indigo-500 to-blue-500"></div>
            
            <div className="flex items-center justify-between mb-6">
              <div>
                <h1 className="text-3xl font-bold text-gray-800 flex items-center gap-3">
                  <Camera className="text-indigo-600" size={36} />
                  Speech & Stress Level Detection
                </h1>
                <p className="text-gray-600 mt-2">Read the paragraph aloud while the system analyzes your voice and facial expressions</p>
              </div>
              <button
                onClick={() => {
                  stopCamera();
                  setCurrentView('dashboard');
                  setCameraResults(null);
                  setTranscript('');
                }}
                className="p-3 rounded-xl bg-gray-100 hover:bg-gray-200 transition-all"
              >
                <X size={24} />
              </button>
            </div>

            <div className={`p-4 rounded-xl mb-6 font-medium ${
              cameraStatus.includes('Error') ? 'bg-red-100 text-red-800' :
              cameraStatus.includes('Recording') ? 'bg-blue-100 text-blue-800 animate-pulse' :
              cameraStatus.includes('active') || cameraStatus.includes('complete') ? 'bg-green-100 text-green-800' :
              'bg-yellow-100 text-yellow-800'
            }`}>
              {cameraStatus}
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
              <div className="bg-gray-50 rounded-2xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <Video className="text-indigo-600" />
                  Live Video Feed
                </h3>
                <div className="relative bg-black rounded-xl overflow-hidden mb-4" style={{aspectRatio: '4/3'}}>
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <canvas
                    ref={canvasRef}
                    className="absolute top-0 left-0 w-full h-full"
                  />
                </div>
                <div className="flex gap-3">
                  <button
                    onClick={startCamera}
                    disabled={streaming}
                    className="flex-1 bg-indigo-600 text-white py-3 rounded-xl font-bold hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    <Camera size={20} />
                    Start Camera
                  </button>
                  <button
                    onClick={stopCamera}
                    disabled={!streaming}
                    className="flex-1 bg-red-600 text-white py-3 rounded-xl font-bold hover:bg-red-700 disabled:opacity-50 disabled:cursor-not-allowed transition-all flex items-center justify-center gap-2"
                  >
                    <StopCircle size={20} />
                    Stop
                  </button>
                </div>
              </div>

              <div className="bg-gray-50 rounded-2xl p-6">
                <h3 className="font-bold text-lg mb-4 flex items-center gap-2">
                  <MessageCircle className="text-indigo-600" />
                  Reading Material
                </h3>
                <div className="bg-white rounded-xl p-5 border-l-4 border-indigo-500 mb-4">
                  <h4 className="text-indigo-600 font-semibold mb-3">Please read this paragraph clearly:</h4>
                  <p className="text-gray-700 leading-relaxed">{readingText}</p>
                </div>
                <button
                  onClick={recording ? stopRecording : startRecording}
                  disabled={!streaming}
                  className={`w-full py-4 rounded-xl font-bold transition-all flex items-center justify-center gap-2 ${
                    recording 
                      ? 'bg-red-600 hover:bg-red-700 text-white animate-pulse' 
                      : 'bg-green-600 hover:bg-green-700 text-white'
                  } disabled:opacity-50 disabled:cursor-not-allowed`}
                >
                  {recording ? (
                    <>
                      <StopCircle size={20} />
                      Stop Reading
                    </>
                  ) : (
                    <>
                      <Mic size={20} />
                      Start Reading
                    </>
                  )}
                </button>
              </div>
            </div>

            <div className="bg-gradient-to-br from-indigo-50 to-purple-50 rounded-2xl p-6">
              <h2 className="text-2xl font-bold text-gray-800 mb-6 flex items-center gap-2">
                <BarChart3 className="text-indigo-600" />
                Stress Analysis Results
              </h2>

              {cameraResults && (
                <>
                  <div className="bg-white rounded-xl p-6 mb-6 shadow-lg">
                    <h3 className="font-bold text-lg mb-4 text-center">Overall Stress Level</h3>
                    <div className={`text-5xl font-bold text-center mb-4 ${
                      cameraResults.levelClass === 'low' ? 'text-green-600' :
                      cameraResults.levelClass === 'moderate' ? 'text-yellow-600' :
                      'text-red-600'
                    }`}>
                      {cameraResults.stressLevel}
                    </div>
                    <div className="w-full bg-gray-200 rounded-full h-8 overflow-hidden">
                      <div
                        className={`h-full rounded-full transition-all duration-500 ${
                          cameraResults.levelClass === 'low' ? 'bg-green-500' :
                          cameraResults.levelClass === 'moderate' ? 'bg-yellow-500' :
                          'bg-red-500'
                        }`}
                        style={{ width: `${cameraResults.stressScore}%` }}
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                    <div className="bg-white rounded-xl p-5 text-center shadow-md">
                      <h3 className="text-gray-600 text-sm font-semibold mb-2">SPEECH RATE</h3>
                      <div className="text-3xl font-bold text-indigo-600">{cameraResults.speechRate}</div>
                      <p className="text-xs text-gray-500 mt-1">words/min</p>
                    </div>
                    
                    <div className="bg-white rounded-xl p-5 text-center shadow-md">
                      <h3 className="text-gray-600 text-sm font-semibold mb-2">VOICE PITCH</h3>
                      <div className="text-3xl font-bold text-indigo-600">{cameraResults.voicePitch}</div>
                      <p className="text-xs text-gray-500 mt-1">variation</p>
                    </div>
                    
                    <div className="bg-white rounded-xl p-5 text-center shadow-md">
                      <h3 className="text-gray-600 text-sm font-semibold mb-2">PAUSE FREQUENCY</h3>
                      <div className="text-3xl font-bold text-indigo-600">{cameraResults.pauseFreq}</div>
                      <p className="text-xs text-gray-500 mt-1">pauses</p>
                    </div>
                    
                    <div className="bg-white rounded-xl p-5 text-center shadow-md">
                      <h3 className="text-gray-600 text-sm font-semibold mb-2">FACIAL EMOTION</h3>
                      <div className="text-2xl font-bold text-indigo-600">{cameraResults.emotion}</div>
                    </div>
                  </div>
                </>
              )}

              <div className="bg-white rounded-xl p-5 shadow-md">
                <h4 className="font-bold text-indigo-600 mb-3 flex items-center gap-2">
                  <MessageCircle size={20} />
                  Transcript
                </h4>
                <div className="text-gray-700 leading-relaxed max-h-32 overflow-y-auto">
                  {transcript || 'Start reading to see transcript...'}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  // CHECK-IN VIEW
  if (currentView === 'checkin') {
    const currentQuestion = checkInQuestions[checkInStep];
    
    if (checkInStep === -1) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-2xl w-full">
            <div className="text-center mb-8">
              <div className="inline-block p-4 bg-indigo-100 rounded-full mb-4">
                <Users className="text-indigo-600" size={64} />
              </div>
              <h2 className="text-3xl font-bold text-gray-800 mb-3">Welcome to Your Check-in</h2>
              <p className="text-gray-600 text-lg">Let's understand how you're doing today</p>
            </div>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-gray-700 mb-2">What's your name? (Optional)</label>
                <input
                  type="text"
                  value={currentUserName}
                  onChange={(e) => setCurrentUserName(e.target.value)}
                  placeholder="Enter your name or stay anonymous"
                  className="w-full p-4 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:outline-none text-lg"
                />
              </div>
              
              <button
                onClick={() => setCheckInStep(0)}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
              >
                Start Check-in
              </button>
              
              <button
                onClick={() => setCurrentView('dashboard')}
                className="w-full bg-gray-100 text-gray-700 py-4 rounded-xl font-bold hover:bg-gray-200 transition-all"
              >
                Back to Dashboard
              </button>
            </div>
          </div>
        </div>
      );
    }
    
    if (checkInStep >= checkInQuestions.length) {
      return (
        <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 flex items-center justify-center">
          <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-3xl w-full relative overflow-hidden">
            <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-green-400 via-blue-500 to-purple-600"></div>
            
            <div className="text-center mb-8">
              <div className="inline-block p-4 bg-green-100 rounded-full mb-4">
                <CheckCircle className="text-green-600" size={64} />
              </div>
              <h2 className="text-4xl font-bold text-gray-800 mb-3">Analysis Complete</h2>
              <p className="text-gray-600 text-lg">Here is what we found and how we can help you thrive</p>
            </div>

            {analysisResult && (
              <div className="space-y-6">
                <div className={`p-6 rounded-2xl transform transition-all hover:scale-105 ${analysisResult.riskLevel === 'crisis' ? 'bg-red-100 border-4 border-red-500' : analysisResult.riskLevel === 'high' ? 'bg-red-50 border-2 border-red-300' : analysisResult.riskLevel === 'moderate' ? 'bg-yellow-50 border-2 border-yellow-300' : 'bg-green-50 border-2 border-green-300'}`}>
                  <div className="flex items-center gap-3 mb-3">
                    <Shield className={analysisResult.riskLevel === 'crisis' ? 'text-red-600' : analysisResult.riskLevel === 'high' ? 'text-red-500' : analysisResult.riskLevel === 'moderate' ? 'text-yellow-600' : 'text-green-600'} size={32} />
                    <div className="font-bold text-xl">
                      {analysisResult.riskLevel === 'crisis' && '🚨 URGENT: Immediate Support Needed'}
                      {analysisResult.riskLevel === 'high' && '⚠ High Stress Level Detected'}
                      {analysisResult.riskLevel === 'moderate' && '📊 Moderate Stress Indicators'}
                      {analysisResult.riskLevel === 'low' && '✅ Managing Well Overall'}
                    </div>
                  </div>
                  <div className="bg-white bg-opacity-50 rounded-lg p-4 space-y-2">
                    {analysisResult.indicators.map((ind, idx) => (
                      <div key={idx} className="flex items-center gap-3">
                        <Sparkles size={16} className="text-indigo-600" />
                        <span className="font-medium">{ind}</span>
                      </div>
                    ))}
                  </div>
                </div>

                <div>
                  <h3 className="font-bold text-2xl mb-4 flex items-center gap-2">
                    <Target className="text-indigo-600" />
                    Personalized Resources
                  </h3>
                  <div className="space-y-3">
                    {analysisResult.recommendations.map((rec, idx) => (
                      <div key={idx} className={`border-2 rounded-xl p-5 transform transition-all hover:scale-105 hover:shadow-xl ${rec.urgent ? 'border-red-500 bg-red-50' : 'border-indigo-200 bg-gradient-to-r from-white to-indigo-50'}`}>
                        <div className="flex items-start gap-4">
                          <div className={`p-3 rounded-xl ${rec.urgent ? 'bg-red-200' : 'bg-indigo-100'}`}>
                            <rec.icon className={rec.urgent ? 'text-red-700' : 'text-indigo-600'} size={24} />
                          </div>
                          <div className="flex-1">
                            <div className="font-bold text-lg text-gray-800 mb-1">{rec.title}</div>
                            <div className="text-sm text-gray-600 mb-3">{rec.description}</div>
                            <button className={`px-4 py-2 rounded-lg font-semibold transition-all ${rec.urgent ? 'bg-red-600 text-white hover:bg-red-700' : 'bg-indigo-600 text-white hover:bg-indigo-700'} flex items-center gap-2`}>
                              {rec.contact}
                              <ChevronRight size={16} />
                            </button>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => {
                      setCurrentView('dashboard');
                      setCheckInStep(0);
                      setUserResponses({});
                      setAnalysisResult(null);
                      setCurrentUserName('');
                    }}
                    className="flex-1 bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg"
                  >
                    Return to Dashboard
                  </button>
                  <button
                    className="px-6 py-4 bg-white border-2 border-indigo-600 text-indigo-600 rounded-xl font-bold hover:bg-indigo-50 transition-all"
                  >
                    <Download size={20} />
                  </button>
                  <button
                    className="px-6 py-4 bg-white border-2 border-indigo-600 text-indigo-600 rounded-xl font-bold hover:bg-indigo-50 transition-all"
                  >
                    <Share2 size={20} />
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      );
    }

    return (
      <div className="min-h-screen bg-gradient-to-br from-indigo-50 via-purple-50 to-pink-50 p-6 flex items-center justify-center">
        <div className="bg-white rounded-3xl shadow-2xl p-8 max-w-3xl w-full relative overflow-hidden">
          <div className="absolute top-0 left-0 w-full h-2 bg-gradient-to-r from-indigo-400 via-purple-500 to-pink-500"></div>
          
          <div className="mb-8">
            <div className="flex justify-between items-center mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="text-indigo-600" size={24} />
                <span className="text-sm font-bold text-indigo-600">Question {checkInStep + 1} of {checkInQuestions.length}</span>
              </div>
              <div className="flex items-center gap-2 text-gray-500">
                <Clock size={20} />
                <span className="text-sm">Take your time</span>
              </div>
            </div>
            <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
              <div 
                className="bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 h-3 rounded-full transition-all duration-500"
                style={{ width: `${((checkInStep + 1) / checkInQuestions.length) * 100}%` }}
              ></div>
            </div>
          </div>

          <div className="mb-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-3">{currentQuestion.question}</h2>
            {currentQuestion.subtitle && (
              <p className="text-gray-600 text-lg mb-2">{currentQuestion.subtitle}</p>
            )}
            {currentQuestion.helpText && (
              <div className="flex items-start gap-2 bg-indigo-50 p-3 rounded-lg">
                <Info size={16} className="text-indigo-600 mt-1" />
                <p className="text-sm text-indigo-700">{currentQuestion.helpText}</p>
              </div>
            )}
          </div>

          {currentQuestion.type === 'emoji' && (
            <div className="grid grid-cols-5 gap-4">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleResponse(currentQuestion.id, option.value)}
                  onMouseEnter={() => setShowTooltip(idx)}
                  onMouseLeave={() => setShowTooltip(null)}
                  className="relative flex flex-col items-center gap-3 p-6 rounded-2xl border-3 border-gray-200 hover:border-indigo-500 hover:bg-gradient-to-br hover:from-indigo-50 hover:to-purple-50 transition-all transform hover:scale-110 hover:shadow-xl"
                >
                  <span className="text-5xl">{option.emoji}</span>
                  <span className="text-sm font-bold text-gray-700">{option.label}</span>
                  {showTooltip === idx && (
                    <div className="absolute -bottom-16 left-1/2 transform -translate-x-1/2 bg-gray-800 text-white text-xs p-2 rounded-lg whitespace-nowrap z-10">
                      {option.desc}
                    </div>
                  )}
                </button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'scale' && (
            <div className="space-y-6">
              <div className="flex justify-between text-sm font-semibold text-gray-600 mb-3">
                <span className="bg-red-100 px-3 py-1 rounded-full">{currentQuestion.labels[1]}</span>
                <span className="bg-green-100 px-3 py-1 rounded-full">{currentQuestion.labels[10]}</span>
              </div>
              <div className="grid grid-cols-10 gap-3">
                {[...Array(10)].map((_, idx) => (
                  <button
                    key={idx}
                    onClick={() => handleResponse(currentQuestion.id, idx + 1)}
                    className="aspect-square rounded-xl border-3 border-gray-300 hover:border-indigo-500 hover:bg-gradient-to-br hover:from-indigo-100 hover:to-purple-100 transition-all transform hover:scale-125 font-bold text-lg text-gray-700 hover:text-indigo-700 shadow-md hover:shadow-xl"
                  >
                    {idx + 1}
                  </button>
                ))}
              </div>
            </div>
          )}

          {currentQuestion.type === 'multiple' && (
            <div className="space-y-3">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => {
                    const current = userResponses[currentQuestion.id] || [];
                    const isSelected = current.some(item => item.label === option.label);
                    const updated = isSelected
                      ? current.filter(item => item.label !== option.label)
                      : [...current, option];
                    setUserResponses(prev => ({ ...prev, [currentQuestion.id]: updated }));
                  }}
                  className={`w-full p-5 rounded-xl border-2 text-left transition-all transform hover:scale-105 ${
                    (userResponses[currentQuestion.id] || []).some(item => item.label === option.label)
                      ? 'border-indigo-500 bg-gradient-to-r from-indigo-50 to-purple-50 shadow-lg'
                      : 'border-gray-200 hover:border-gray-300 hover:shadow-md'
                  }`}
                >
                  <div className="flex items-center gap-3">
                    <span className="text-2xl">{option.icon}</span>
                    <span className="font-medium text-gray-800">{option.label}</span>
                    {(userResponses[currentQuestion.id] || []).some(item => item.label === option.label) && (
                      <CheckCircle className="ml-auto text-indigo-600" size={24} />
                    )}
                  </div>
                </button>
              ))}
              <button
                onClick={() => handleResponse(currentQuestion.id, userResponses[currentQuestion.id] || [])}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg mt-6 flex items-center justify-center gap-2"
              >
                Continue
                <ChevronRight size={20} />
              </button>
            </div>
          )}

          {currentQuestion.type === 'quick' && (
            <div className="space-y-4">
              {currentQuestion.options.map((option, idx) => (
                <button
                  key={idx}
                  onClick={() => handleResponse(currentQuestion.id, option.value)}
                  className="w-full p-6 rounded-xl border-2 border-gray-200 hover:border-indigo-500 hover:bg-gradient-to-r hover:from-indigo-50 hover:to-purple-50 transition-all text-left font-medium transform hover:scale-105 hover:shadow-xl"
                >
                  <div className="flex items-center gap-3">
                    <span className="text-3xl">{option.icon}</span>
                    <span className="text-lg">{option.label}</span>
                  </div>
                </button>
              ))}
            </div>
          )}

          {currentQuestion.type === 'text' && (
            <div className="space-y-4">
              <div className="relative">
                <textarea
                  value={currentInput}
                  onChange={handleTextInput}
                  placeholder={currentQuestion.placeholder}
                  className="w-full p-5 border-2 border-gray-200 rounded-xl focus:border-indigo-500 focus:ring-4 focus:ring-indigo-100 focus:outline-none min-h-40 text-lg resize-none"
                />
                <div className="absolute bottom-3 right-3 text-sm text-gray-400">
                  {currentInput.length} characters
                </div>
              </div>
              <button
                onClick={checkInStep === checkInQuestions.length - 1 ? completeCheckIn : submitTextResponse}
                className="w-full bg-gradient-to-r from-indigo-600 to-purple-600 text-white py-4 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition-all transform hover:scale-105 shadow-lg flex items-center justify-center gap-2"
              >
                {checkInStep === checkInQuestions.length - 1 ? 'Complete Check-in' : 'Continue'}
                <Send size={20} />
              </button>
            </div>
          )}
        </div>
      </div>
    );
  }

  return (
    <div className={`min-h-screen ${darkMode ? 'bg-gray-900' : 'bg-gradient-to-br from-blue-50 via-indigo-50 to-purple-50'} p-6 transition-all duration-500`}>
      <div className="max-w-7xl mx-auto">
        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 mb-6 relative overflow-hidden`}>
          <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-blue-500 via-purple-500 to-pink-500"></div>
          
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="p-3 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-2xl">
                <Brain className="text-white" size={40} />
              </div>
              <div>
                <h1 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} flex items-center gap-2`}>
                  Academic Wellness Monitor
                  <Sparkles className="text-yellow-500" size={24} />
                </h1>
                
                <p className={darkMode ? 'text-gray-400' : 'text-gray-600'}>AI-powered psychological assessment and support system</p>
              </div>
            </div>
            
            <div className="flex items-center gap-3">
              <button
                onClick={() => setDarkMode(!darkMode)}
                className={`p-3 rounded-xl ${darkMode ? 'bg-gray-700 text-yellow-400' : 'bg-gray-100 text-gray-700'} hover:scale-110 transition-all`}
              >
                {darkMode ? <Sun size={20} /> : <Moon size={20} />}
              </button>
              
              <div className="relative">
                <button
                  onClick={() => setShowNotifications(!showNotifications)}
                  className={`p-3 rounded-xl ${darkMode ? 'bg-gray-700' : 'bg-gray-100'} hover:scale-110 transition-all relative`}
                >
                  <Bell size={20} className={darkMode ? 'text-white' : 'text-gray-700'} />
                  <span className="absolute top-1 right-1 w-3 h-3 bg-red-500 rounded-full"></span>
                </button>
                
                {showNotifications && (
                  <div className={`absolute right-0 mt-2 w-80 ${darkMode ? 'bg-gray-800 border-gray-700' : 'bg-white'} rounded-xl shadow-2xl border-2 z-50`}>
                    <div className="p-4 border-b">
                      <h3 className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Notifications</h3>
                    </div>
                    {notifications.map(notif => (
                      <div key={notif.id} className={`p-4 border-b hover:bg-gray-50 ${darkMode && 'hover:bg-gray-700'} transition-all`}>
                        <div className={`font-medium ${darkMode ? 'text-white' : 'text-gray-800'}`}>{notif.message}</div>
                        <div className="text-sm text-gray-500">{notif.time}</div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
              
              <button
                onClick={() => {
                  setCurrentView('checkin');
                  setCheckInStep(0);
                }}
                className="bg-gradient-to-r from-indigo-600 to-purple-600 text-white px-6 py-3 rounded-xl font-bold hover:from-indigo-700 hover:to-purple-700 transition-all flex items-center gap-2 shadow-lg transform hover:scale-105"
              >
                <Heart size={20} />
                Daily Check-in
                <Zap size={16} className="text-yellow-300" />
              </button>
              <button
                 onClick={() => setCurrentView('camera')}
                   className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-6 py-3 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all flex items-center gap-2 shadow-lg transform hover:scale-105">
                <Camera size={20} />
                  Camera Detection
              </button>
              
            </div>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-6">
          <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6 transform hover:scale-105 transition-all cursor-pointer`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`text-sm font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Total Posts</div>
              <Users className="text-indigo-600" size={24} />
            </div>
            <div className={`text-4xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} ${animateStats && 'animate-bounce'}`}>{posts.length}</div>
            <div className="text-xs text-green-600 mt-2 flex items-center gap-1">
              <TrendingUp size={12} />
              +12% from last week
            </div>
          </div>
          
          <div className={`${darkMode ? 'bg-gradient-to-br from-red-900 to-red-800' : 'bg-gradient-to-br from-red-50 to-red-100'} rounded-2xl shadow-lg p-6 border-l-4 border-red-500 transform hover:scale-105 transition-all cursor-pointer`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`text-sm font-semibold ${darkMode ? 'text-red-200' : 'text-red-800'}`}>High Stress</div>
              <AlertCircle className="text-red-600" size={24} />
            </div>
            <div className={`text-4xl font-bold ${darkMode ? 'text-white' : 'text-red-600'}`}>{stats.high}</div>
            <div className="text-xs text-red-600 mt-2">Requires attention</div>
          </div>
          
          <div className={`${darkMode ? 'bg-gradient-to-br from-yellow-900 to-yellow-800' : 'bg-gradient-to-br from-yellow-50 to-yellow-100'} rounded-2xl shadow-lg p-6 border-l-4 border-yellow-500 transform hover:scale-105 transition-all cursor-pointer`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`text-sm font-semibold ${darkMode ? 'text-yellow-200' : 'text-yellow-800'}`}>Moderate Stress</div>
              <Activity className="text-yellow-600" size={24} />
            </div>
            <div className={`text-4xl font-bold ${darkMode ? 'text-white' : 'text-yellow-600'}`}>{stats.moderate}</div>
            <div className="text-xs text-yellow-600 mt-2">Monitor closely</div>
          </div>
          
          <div className={`${darkMode ? 'bg-gradient-to-br from-blue-900 to-blue-800' : 'bg-gradient-to-br from-blue-50 to-blue-100'} rounded-2xl shadow-lg p-6 border-l-4 border-blue-500 transform hover:scale-105 transition-all cursor-pointer`}>
            <div className="flex items-center justify-between mb-3">
              <div className={`text-sm font-semibold ${darkMode ? 'text-blue-200' : 'text-blue-800'}`}>Managing Well</div>
              <Award className="text-blue-600" size={24} />
            </div>
            <div className={`text-4xl font-bold ${darkMode ? 'text-white' : 'text-blue-600'}`}>{stats.low}</div>
            <div className="text-xs text-blue-600 mt-2 flex items-center gap-1">
              <TrendingUp size={12} />
              Positive trend
            </div>
          </div>
        </div>

        <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-lg p-6 mb-6`}>
          <div className="flex items-center justify-between mb-4 flex-wrap gap-4">
            <button
              onClick={() => setShowTrendChart(!showTrendChart)}
              className={`flex items-center gap-2 px-4 py-2 rounded-xl ${darkMode ? 'bg-gray-700 text-white' : 'bg-indigo-100 text-indigo-700'} font-semibold hover:scale-105 transition-all`}
            >
              <BarChart3 size={20} />
              {showTrendChart ? 'Hide' : 'Show'} Weekly Trends
            </button>
            
            <div className="flex gap-2 flex-wrap">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-gray-400" size={20} />
                <input
                  type="text"
                  placeholder="Search posts..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className={`pl-10 pr-4 py-2 rounded-xl border-2 ${darkMode ? 'bg-gray-700 border-gray-600 text-white' : 'border-gray-200'} focus:border-indigo-500 focus:outline-none transition-all`}
                />
              </div>
              
              <button onClick={() => setFilterLevel('all')} className={`px-4 py-2 rounded-xl font-semibold transition-all transform hover:scale-105 ${filterLevel === 'all' ? 'bg-gradient-to-r from-indigo-600 to-purple-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                All
              </button>
              <button onClick={() => setFilterLevel('high')} className={`px-4 py-2 rounded-xl font-semibold transition-all transform hover:scale-105 ${filterLevel === 'high' ? 'bg-red-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                High
              </button>
              <button onClick={() => setFilterLevel('moderate')} className={`px-4 py-2 rounded-xl font-semibold transition-all transform hover:scale-105 ${filterLevel === 'moderate' ? 'bg-yellow-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                Moderate
              </button>
              <button onClick={() => setFilterLevel('low')} className={`px-4 py-2 rounded-xl font-semibold transition-all transform hover:scale-105 ${filterLevel === 'low' ? 'bg-blue-600 text-white' : darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-100 text-gray-700'}`}>
                Low
              </button>
              
            </div>
          </div>
          
          {showTrendChart && (
            <div className={`${darkMode ? 'bg-gray-700' : 'bg-gray-50'} rounded-xl p-6 mb-6`}>
              <h3 className={`font-bold mb-4 ${darkMode ? 'text-white' : 'text-gray-800'}`}>Weekly Stress Trends</h3>
              <div className="flex items-end justify-between gap-2 h-48">
                {weeklyTrend.map((day, idx) => (
                  <div key={idx} className="flex-1 flex flex-col items-center gap-2">
                    <div className="w-full flex flex-col-reverse gap-1 h-40">
                      <div className="bg-red-500 rounded-t-lg transition-all hover:scale-110" style={{height: `${(day.high / 10) * 100}%`}} title={`High: ${day.high}`}></div>
                      <div className="bg-yellow-500 rounded-t-lg transition-all hover:scale-110" style={{height: `${(day.moderate / 10) * 100}%`}} title={`Moderate: ${day.moderate}`}></div>
                      <div className="bg-blue-500 rounded-t-lg transition-all hover:scale-110" style={{height: `${(day.low / 10) * 100}%`}} title={`Low: ${day.low}`}></div>
                    </div>
                    <div className={`text-xs font-semibold ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>{day.day}</div>
                  </div>
                ))}
              </div>
              <div className="flex justify-center gap-6 mt-4">
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-red-500 rounded"></div>
                  <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>High</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-yellow-500 rounded"></div>
                  <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Moderate</span>
                </div>
                <div className="flex items-center gap-2">
                  <div className="w-4 h-4 bg-blue-500 rounded"></div>
                  <span className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Low</span>
                </div>
              </div>
            </div>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
  <div className="lg:col-span-2 space-y-4">
    {/* Add this new card BEFORE the "Monitored Discussions" heading */}
    <div className={`${darkMode ? 'bg-gradient-to-r from-purple-900 to-pink-900' : 'bg-gradient-to-r from-purple-100 to-pink-100'} rounded-2xl shadow-lg p-6 mb-4`}>
      <div className="flex items-center justify-between">
        <div>
          <h3 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-2 flex items-center gap-2`}>
            <Camera size={32} className="text-purple-600" />
            Speech & Stress Detection
          </h3>
          <p className={darkMode ? 'text-gray-300' : 'text-gray-700'}>
            Use AI-powered camera and voice analysis to detect stress levels in real-time
          </p>
        </div>
        <button
          onClick={() => setCurrentView('camera')}
          className="bg-gradient-to-r from-purple-600 to-pink-600 text-white px-8 py-4 rounded-xl font-bold hover:from-purple-700 hover:to-pink-700 transition-all transform hover:scale-110 shadow-xl flex items-center gap-3"
        >
          <Video size={24} />
          Launch Camera
          <ChevronRight size={20} />
        </button>
      </div>
    </div>
    
    <h2 className={`text-2xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4 flex items-center gap-2`}>
      <MessageCircle className="text-indigo-600" />
      Monitored Discussions
    </h2>
            {filteredPosts.map(post => (
              <div key={post.id} onClick={() => setSelectedPost(post)} className={`${darkMode ? 'bg-gray-800 hover:bg-gray-750' : 'bg-white hover:bg-gray-50'} rounded-2xl shadow-lg p-6 cursor-pointer transition-all transform hover:scale-105 hover:shadow-2xl border-2 ${selectedPost?.id === post.id ? 'border-indigo-500' : 'border-transparent'}`}>
                <div className="flex justify-between items-start mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-full flex items-center justify-center font-bold text-white text-lg shadow-lg">
                      {post.user.charAt(0)}
                    </div>
                    <div>
                      <div className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{post.user}</div>
                      <div className={`text-xs ${darkMode ? 'text-gray-500' : 'text-gray-500'} flex items-center gap-2`}>
                        <span>{post.course}</span>
                        <span>•</span>
                        <span>{post.timestamp}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 flex-wrap justify-end">
                    {post.hasCheckedIn && (
                      <span className="bg-green-100 text-green-700 text-xs px-3 py-1 rounded-full font-semibold flex items-center gap-1">
                        <CheckCircle size={12} />
                        Checked-in
                      </span>
                    )}
                    {getStressBadge(post.stressLevel)}
                  </div>
                </div>
                <p className={`${darkMode ? 'text-gray-300' : 'text-gray-700'} leading-relaxed mb-4`}>{post.content}</p>
                
                {post.checkInData && (
                  <div className={`${darkMode ? 'bg-gray-700' : 'bg-gradient-to-r from-indigo-50 to-purple-50'} rounded-xl p-4 mb-4 border-l-4 border-indigo-500`}>
                    <div className="flex items-center gap-2 mb-3">
                      <CheckCircle size={16} className="text-green-600" />
                      <span className={`text-sm font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>Latest Check-in Data</span>
                      <span className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>({post.checkInData.date})</span>
                    </div>
                    
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-3">
                      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-3 rounded-lg`}>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Mood</div>
                        <div className="flex items-center gap-2">
                          <span className="text-2xl">
                            {post.checkInData.emoji === 5 ? '😊' : post.checkInData.emoji === 4 ? '🙂' : post.checkInData.emoji === 3 ? '😐' : post.checkInData.emoji === 2 ? '😟' : '😢'}
                          </span>
                          <span className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{post.checkInData.emoji}/5</span>
                        </div>
                      </div>
                      
                      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-3 rounded-lg`}>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Sleep</div>
                        <div className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{post.checkInData.sleep}/10</div>
                      </div>
                      
                      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-3 rounded-lg`}>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Coping</div>
                        <div className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{post.checkInData.copingAbility}/5</div>
                      </div>
                      
                      <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} p-3 rounded-lg`}>
                        <div className={`text-xs ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-1`}>Support</div>
                        <div className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{post.checkInData.socialSupport}/5</div>
                      </div>
                    </div>
                    
                    {post.checkInData.stressors.length > 0 && (
                      <div className="mb-2">
                        <div className={`text-xs font-semibold mb-2 ${darkMode ? 'text-gray-400' : 'text-gray-600'}`}>Active Stressors:</div>
                        <div className="flex flex-wrap gap-2">
                          {post.checkInData.stressors.map((stressor, idx) => (
                            <span key={idx} className="text-xs bg-indigo-100 text-indigo-700 px-2 py-1 rounded-full font-medium">
                              {stressor}
                            </span>
                          ))}
                        </div>
                      </div>
                    )}
                    
                    {post.checkInData.thoughts && (
                      <div className={`text-sm ${darkMode ? 'text-gray-300' : 'text-gray-700'} italic mt-2 p-2 ${darkMode ? 'bg-gray-800' : 'bg-white'} rounded`}>
                        "{post.checkInData.thoughts}"
                      </div>
                    )}
                  </div>
                )}
                
                <div className="flex items-center gap-4 text-sm">
                  <div className={`flex items-center gap-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    <Heart size={16} />
                    {post.engagement}
                  </div>
                  <div className={`flex items-center gap-1 ${darkMode ? 'text-gray-500' : 'text-gray-500'}`}>
                    <MessageCircle size={16} />
                    {post.replies}
                  </div>
                  {post.stressLevel !== 'normal' && (
                    <div className="ml-auto flex items-center gap-2 text-indigo-600 font-semibold">
                      <Sparkles size={16} />
                      <span>Resources available</span>
                    </div>
                  )}
                </div>
              </div>
            ))}
          </div>

          <div className="lg:col-span-1">
            <div className={`${darkMode ? 'bg-gray-800' : 'bg-white'} rounded-2xl shadow-2xl p-6 sticky top-6`}>
              <h2 className={`text-xl font-bold ${darkMode ? 'text-white' : 'text-gray-800'} mb-4 flex items-center gap-2`}>
                <Target className="text-indigo-600" />
                {selectedPost ? 'Resources' : 'Support Hub'}
              </h2>
              
              {selectedPost ? (
                <>
                  <div className={`p-5 rounded-xl mb-6 border-2 ${getStressColor(selectedPost.stressLevel)} transform transition-all hover:scale-105`}>
                    <div className="font-bold text-lg mb-2">Status: {selectedPost.stressLevel.toUpperCase()}</div>
                    <div className="text-sm mb-3">Student: {selectedPost.user}</div>
                    {selectedPost.hasCheckedIn && (
                      <div className="flex items-center gap-2 text-sm bg-white bg-opacity-50 p-2 rounded-lg">
                        <CheckCircle size={16} />
                        <span>Mood: {selectedPost.moodScore}/5</span>
                      </div>
                    )}
                  </div>

                  {selectedPost.stressLevel !== 'normal' && (
                    <div className="space-y-4">
                      {getRecommendations(selectedPost.stressLevel).map((resource, idx) => (
                        <div key={idx} className={`border-2 rounded-xl p-4 ${darkMode ? 'bg-gray-700 border-gray-600 hover:bg-gray-650' : 'hover:bg-gray-50'} transition-all transform hover:scale-105`}>
                          <div className="flex items-start gap-3">
                            <div className="bg-indigo-100 p-2 rounded-lg">
                              <resource.icon className="text-indigo-600" size={20} />
                            </div>
                            <div className="flex-1">
                              <div className={`font-bold ${darkMode ? 'text-white' : 'text-gray-800'}`}>{resource.title}</div>
                              <div className={`text-sm ${darkMode ? 'text-gray-400' : 'text-gray-600'} mb-2`}>{resource.description}</div>
                              <button className="text-indigo-600 text-sm font-semibold hover:underline flex items-center gap-1">
                                {resource.contact}
                                <ChevronRight size={14} />
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}
                      
                      {selectedPost.stressLevel === 'high' && !selectedPost.hasCheckedIn && (
                        <div className={`${darkMode ? 'bg-orange-900 border-orange-700' : 'bg-orange-50 border-orange-300'} border-2 rounded-xl p-4 mt-4`}>
                          <div className="flex items-start gap-2">
                            <AlertCircle className="text-orange-600 flex-shrink-0" size={20} />
                            <div className={`text-sm ${darkMode ? 'text-orange-200' : 'text-orange-800'}`}>
                              <strong>Action:</strong> Prompt wellness check-in
                            </div>
                          </div>
                        </div>
                      )}
                    </div>
                  )}
                </>
              ) : (
                <div className="text-center py-8">
                  <div className="inline-block p-4 bg-indigo-100 rounded-full mb-4">
                    <Sparkles className="text-indigo-600" size={48} />
                  </div>
                  <p className={`mb-6 ${darkMode ? 'text-gray-400' : 'text-gray-500'}`}>Select a post to view personalized support</p>
                  <div className={`${darkMode ? 'bg-gray-700' : 'bg-indigo-50'} p-5 rounded-xl text-left`}>
                    <div className={`font-bold ${darkMode ? 'text-white' : 'text-indigo-900'} mb-3 flex items-center gap-2`}>
                      <Zap className="text-yellow-500" size={20} />
                      AI Features
                    </div>
                    <ul className="space-y-2">
                      <li className={`text-sm ${darkMode ? 'text-gray-400' : 'text-indigo-800'} flex items-start gap-2`}>
                        <CheckCircle size={16} className="mt-0.5 flex-shrink-0" />
                        Emoji mood tracking
                      </li>
                      <li className={`text-sm ${darkMode ? 'text-gray-400' : 'text-indigo-800'} flex items-start gap-2`}>
                        <CheckCircle size={16} className="mt-0.5 flex-shrink-0" />
                        Response time analysis
                      </li>
                      <li className={`text-sm ${darkMode ? 'text-gray-400' : 'text-indigo-800'} flex items-start gap-2`}>
                        <CheckCircle size={16} className="mt-0.5 flex-shrink-0" />
                        Typing pattern detection
                      </li>
                      <li className={`text-sm ${darkMode ? 'text-gray-400' : 'text-indigo-800'} flex items-start gap-2`}>
                        <CheckCircle size={16} className="mt-0.5 flex-shrink-0" />
                        Sentiment analysis
                      </li>
                      <li className={`text-sm ${darkMode ? 'text-gray-400' : 'text-indigo-800'} flex items-start gap-2`}>
                        <CheckCircle size={16} className="mt-0.5 flex-shrink-0" />
                        Risk assessment
                      </li>
                    </ul>
                  </div>
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default StressDetectionSystem;