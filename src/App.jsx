import React, { useState, useEffect } from 'react';
import { Book, Search, Star, TrendingUp, Users, BookOpen, Heart, Clock, LogOut, User, Key, UserPlus, LogIn, RefreshCw, Mail } from 'lucide-react';

const LibraryRecommendationSystem = () => {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [currentUser, setCurrentUser] = useState(null);
  const [authView, setAuthView] = useState('login');
  const [books, setBooks] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [activeTab, setActiveTab] = useState('recommendations');
  const [resetCode, setResetCode] = useState('');
  const [showResetCode, setShowResetCode] = useState(false);
  const [cache, setCache] = useState({});
  const [loading, setLoading] = useState(false);

  // Form states
  const [loginForm, setLoginForm] = useState({ email: '', password: '' });
  const [signupForm, setSignupForm] = useState({
    email: '',
    password: '',
    name: '',
    major: '',
    yearOfStudy: '',
    preferredTopics: [],
    readingLevel: 'intermediate'
  });
  const [resetForm, setResetForm] = useState({ email: '', newPassword: '', code: '' });

  const majors = ['Computer Science', 'Engineering', 'Business', 'Literature', 'History', 'Biology', 'Psychology', 'Mathematics', 'Physics', 'Chemistry'];
  const topics = ['Fiction', 'Non-Fiction', 'Science', 'Technology', 'History', 'Biography', 'Fantasy', 'Mystery', 'Romance', 'Self-Help', 'Philosophy', 'Art', 'Politics', 'Economics'];
  const categories = ['Fiction', 'Non-Fiction', 'Science Fiction', 'Fantasy', 'Mystery', 'Romance', 'Biography', 'History', 'Science', 'Technology', 'Philosophy', 'Self-Help', 'Business', 'Psychology'];

  // Initialize database with 1000 books
  useEffect(() => {
    initializeDatabase();
    checkSession();
  }, []);

  const initializeDatabase = () => {
    const storedBooks = localStorage.getItem('library_books');
    if (storedBooks) {
      setBooks(JSON.parse(storedBooks));
    } else {
      const generatedBooks = generateBooks();
      localStorage.setItem('library_books', JSON.stringify(generatedBooks));
      setBooks(generatedBooks);
    }
  };

  const generateBooks = () => {
    const authors = ['Jane Austen', 'Mark Twain', 'Charles Dickens', 'Ernest Hemingway', 'F. Scott Fitzgerald', 'George Orwell', 'J.K. Rowling', 'Stephen King', 'Agatha Christie', 'Isaac Asimov', 'Ray Bradbury', 'Arthur C. Clarke', 'Philip K. Dick', 'Ursula K. Le Guin', 'Neil Gaiman', 'Margaret Atwood', 'Haruki Murakami', 'Gabriel García Márquez', 'Toni Morrison', 'Maya Angelou', 'Malcolm Gladwell', 'Yuval Noah Harari', 'Michelle Obama', 'Barack Obama', 'Walter Isaacson'];
    
    const titlePrefixes = ['The', 'A', 'An', 'The Art of', 'Journey to', 'Tales of', 'The Secret', 'Beyond', 'Into', 'The Complete'];
    const titleWords = ['Adventure', 'Mystery', 'Journey', 'World', 'Dreams', 'Time', 'Space', 'Future', 'Past', 'Light', 'Shadow', 'Mind', 'Heart', 'Soul', 'Life', 'Death', 'Love', 'War', 'Peace', 'Hope', 'Truth', 'Freedom', 'Power', 'Wisdom', 'Knowledge'];
    
    const books = [];
    for (let i = 1; i <= 1000; i++) {
      const category = categories[Math.floor(Math.random() * categories.length)];
      const author = authors[Math.floor(Math.random() * authors.length)];
      const prefix = titlePrefixes[Math.floor(Math.random() * titlePrefixes.length)];
      const word1 = titleWords[Math.floor(Math.random() * titleWords.length)];
      const word2 = titleWords[Math.floor(Math.random() * titleWords.length)];
      
      books.push({
        id: i,
        title: `${prefix} ${word1} ${word2 !== word1 ? word2 : titleWords[(Math.floor(Math.random() * titleWords.length))]}`,
        author: author,
        category: category,
        rating: (3.5 + Math.random() * 1.5).toFixed(1),
        borrowCount: Math.floor(Math.random() * 500),
        isbn: `978-${Math.floor(Math.random() * 10)}${Math.floor(Math.random() * 1000000000)}`,
        year: 1950 + Math.floor(Math.random() * 75),
        description: `An engaging ${category.toLowerCase()} book that explores fascinating themes and ideas.`,
        pages: 150 + Math.floor(Math.random() * 500),
        language: 'English',
        publisher: ['Penguin', 'Random House', 'HarperCollins', 'Simon & Schuster', 'Macmillan'][Math.floor(Math.random() * 5)]
      });
    }
    return books;
  };

  const checkSession = () => {
    const session = localStorage.getItem('library_session');
    if (session) {
      const sessionData = JSON.parse(session);
      const users = JSON.parse(localStorage.getItem('library_users') || '[]');
      const user = users.find(u => u.id === sessionData.userId);
      if (user && sessionData.expiresAt > Date.now()) {
        setCurrentUser(user);
        setIsAuthenticated(true);
      } else {
        localStorage.removeItem('library_session');
      }
    }
  };

  const handleSignup = () => {
    if (!signupForm.email || !signupForm.password || !signupForm.name || !signupForm.major || !signupForm.preferredTopics.length) {
      alert('Please fill in all required fields and select at least one topic');
      return;
    }

    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    
    if (users.find(u => u.email === signupForm.email)) {
      alert('Email already registered');
      return;
    }

    const newUser = {
      id: Date.now(),
      ...signupForm,
      borrowedBooks: [],
      ratings: {},
      createdAt: Date.now()
    };

    users.push(newUser);
    localStorage.setItem('library_users', JSON.stringify(users));

    createSession(newUser);
    setCurrentUser(newUser);
    setIsAuthenticated(true);
    setSignupForm({ email: '', password: '', name: '', major: '', yearOfStudy: '', preferredTopics: [], readingLevel: 'intermediate' });
  };

  const handleLogin = () => {
    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    const user = users.find(u => u.email === loginForm.email && u.password === loginForm.password);

    if (user) {
      createSession(user);
      setCurrentUser(user);
      setIsAuthenticated(true);
      setLoginForm({ email: '', password: '' });
    } else {
      alert('Invalid email or password');
    }
  };

  const createSession = (user) => {
    const session = {
      userId: user.id,
      createdAt: Date.now(),
      expiresAt: Date.now() + (7 * 24 * 60 * 60 * 1000) // 7 days
    };
    localStorage.setItem('library_session', JSON.stringify(session));

    // Store session in sessions database
    const sessions = JSON.parse(localStorage.getItem('library_sessions') || '[]');
    sessions.push(session);
    localStorage.setItem('library_sessions', JSON.stringify(sessions));
  };

  const handleLogout = () => {
    localStorage.removeItem('library_session');
    setIsAuthenticated(false);
    setCurrentUser(null);
    setCache({});
  };

  const generateResetCode = () => {
    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    const user = users.find(u => u.email === resetForm.email);

    if (!user) {
      alert('Email not found');
      return;
    }

    const code = Math.random().toString(36).substring(2, 8).toUpperCase();
    setResetCode(code);
    setShowResetCode(true);

    // Store reset code temporarily
    const resetCodes = JSON.parse(localStorage.getItem('reset_codes') || '{}');
    resetCodes[resetForm.email] = { code, expiresAt: Date.now() + (15 * 60 * 1000) }; // 15 minutes
    localStorage.setItem('reset_codes', JSON.stringify(resetCodes));
  };

  const handlePasswordReset = () => {
    const resetCodes = JSON.parse(localStorage.getItem('reset_codes') || '{}');
    const storedCode = resetCodes[resetForm.email];

    if (!storedCode || storedCode.code !== resetForm.code || storedCode.expiresAt < Date.now()) {
      alert('Invalid or expired reset code');
      return;
    }

    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    const userIndex = users.findIndex(u => u.email === resetForm.email);

    if (userIndex !== -1) {
      users[userIndex].password = resetForm.newPassword;
      localStorage.setItem('library_users', JSON.stringify(users));
      
      delete resetCodes[resetForm.email];
      localStorage.setItem('reset_codes', JSON.stringify(resetCodes));

      alert('Password reset successful!');
      setResetForm({ email: '', newPassword: '', code: '' });
      setShowResetCode(false);
      setResetCode('');
      setAuthView('login');
    }
  };

  const toggleTopic = (topic) => {
    const topics = signupForm.preferredTopics.includes(topic)
      ? signupForm.preferredTopics.filter(t => t !== topic)
      : [...signupForm.preferredTopics, topic];
    setSignupForm({ ...signupForm, preferredTopics: topics });
  };

  // Recommendation algorithm with caching
  const generateRecommendations = () => {
    if (!currentUser) return;

    const cacheKey = `rec_${currentUser.id}`;
    if (cache[cacheKey] && Date.now() - cache[cacheKey].timestamp < 300000) { // 5 min cache
      setRecommendations(cache[cacheKey].data);
      return;
    }

    setLoading(true);

    setTimeout(() => {
      const userPreferences = currentUser.preferredTopics;
      const userMajor = currentUser.major;
      const borrowedSet = new Set(currentUser.borrowedBooks);

      const scored = books
        .filter(book => !borrowedSet.has(book.id))
        .map(book => {
          let score = 0;

          // Category matching
          if (userPreferences.includes(book.category)) {
            score += 5;
          }

          // Major relevance
          if (book.category.toLowerCase().includes(userMajor.toLowerCase()) || 
              book.title.toLowerCase().includes(userMajor.toLowerCase())) {
            score += 3;
          }

          // Popularity
          score += (book.borrowCount / 500) * 2;

          // Rating
          score += parseFloat(book.rating) / 5;

          // Collaborative filtering (simplified)
          const users = JSON.parse(localStorage.getItem('library_users') || '[]');
          users.forEach(otherUser => {
            if (otherUser.id !== currentUser.id) {
              const commonBooks = otherUser.borrowedBooks.filter(bid => borrowedSet.has(bid));
              if (commonBooks.length > 0) {
                const similarity = commonBooks.length / Math.sqrt(currentUser.borrowedBooks.length * otherUser.borrowedBooks.length + 1);
                if (otherUser.borrowedBooks.includes(book.id)) {
                  score += similarity * 2;
                }
              }
            }
          });

          return { ...book, score };
        })
        .sort((a, b) => b.score - a.score)
        .slice(0, 12);

      setRecommendations(scored);
      setCache({ ...cache, [cacheKey]: { data: scored, timestamp: Date.now() } });
      setLoading(false);
    }, 500);
  };

  useEffect(() => {
    if (isAuthenticated && currentUser) {
      generateRecommendations();
    }
  }, [currentUser, isAuthenticated, books]);

  const borrowBook = (bookId) => {
    const updatedUser = {
      ...currentUser,
      borrowedBooks: [...currentUser.borrowedBooks, bookId]
    };

    const users = JSON.parse(localStorage.getItem('library_users') || '[]');
    const userIndex = users.findIndex(u => u.id === currentUser.id);
    users[userIndex] = updatedUser;
    localStorage.setItem('library_users', JSON.stringify(users));

    setCurrentUser(updatedUser);

    // Update book borrow count
    const updatedBooks = books.map(b => 
      b.id === bookId ? { ...b, borrowCount: b.borrowCount + 1 } : b
    );
    setBooks(updatedBooks);
    localStorage.setItem('library_books', JSON.stringify(updatedBooks));

    // Clear cache to regenerate recommendations
    setCache({});
  };

  const filteredBooks = books.filter(book => {
    const matchesSearch = book.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         book.author.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesCategory = selectedCategory === 'all' || book.category === selectedCategory;
    return matchesSearch && matchesCategory;
  });

  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-pink-50 via-red-50 to-orange-50 p-6 flex items-center justify-center">
        <div className="w-full max-w-md">
          <div className="bg-white rounded-2xl shadow-2xl overflow-hidden border-4 border-pink-200">
            <div className="bg-gradient-to-r from-pink-600 to-red-600 p-6 text-white">
              <div className="flex items-center justify-center gap-3 mb-2">
                <BookOpen className="w-10 h-10" />
                <h1 className="text-3xl font-bold">University Library</h1>
              </div>
              <p className="text-center text-pink-100">AI-Powered Book Recommendations</p>
            </div>

            <div className="p-8">
              <div className="flex gap-2 mb-6">
                <button
                  onClick={() => setAuthView('login')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    authView === 'login' 
                      ? 'bg-gradient-to-r from-pink-600 to-red-600 text-white shadow-lg' 
                      : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                  }`}
                >
                  <LogIn className="w-4 h-4 inline mr-2" />
                  Login
                </button>
                <button
                  onClick={() => setAuthView('signup')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    authView === 'signup' 
                      ? 'bg-gradient-to-r from-pink-600 to-red-600 text-white shadow-lg' 
                      : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                  }`}
                >
                  <UserPlus className="w-4 h-4 inline mr-2" />
                  Sign Up
                </button>
                <button
                  onClick={() => setAuthView('reset')}
                  className={`flex-1 py-2 rounded-lg font-semibold transition-all ${
                    authView === 'reset' 
                      ? 'bg-gradient-to-r from-pink-600 to-red-600 text-white shadow-lg' 
                      : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                  }`}
                >
                  <Key className="w-4 h-4 inline mr-2" />
                  Reset
                </button>
              </div>

              {authView === 'login' && (
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                    <input
                      type="email"
                      value={loginForm.email}
                      onChange={(e) => setLoginForm({ ...loginForm, email: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                      placeholder="your.email@university.edu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Password</label>
                    <input
                      type="password"
                      value={loginForm.password}
                      onChange={(e) => setLoginForm({ ...loginForm, password: e.target.value })}
                      className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                  <button
                    onClick={handleLogin}
                    className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white py-3 rounded-lg font-bold hover:from-pink-700 hover:to-red-700 transition-all shadow-lg"
                  >
                    Login to Library
                  </button>
                </div>
              )}

              {authView === 'signup' && (
                <div className="space-y-4 max-h-96 overflow-y-auto pr-2">
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Full Name *</label>
                    <input
                      type="text"
                      value={signupForm.name}
                      onChange={(e) => setSignupForm({ ...signupForm, name: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                      placeholder="John Doe"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Email *</label>
                    <input
                      type="email"
                      value={signupForm.email}
                      onChange={(e) => setSignupForm({ ...signupForm, email: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                      placeholder="your.email@university.edu"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Password *</label>
                    <input
                      type="password"
                      value={signupForm.password}
                      onChange={(e) => setSignupForm({ ...signupForm, password: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                      placeholder="••••••••"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Major *</label>
                    <select
                      value={signupForm.major}
                      onChange={(e) => setSignupForm({ ...signupForm, major: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                    >
                      <option value="">Select your major</option>
                      {majors.map(major => (
                        <option key={major} value={major}>{major}</option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Year of Study</label>
                    <select
                      value={signupForm.yearOfStudy}
                      onChange={(e) => setSignupForm({ ...signupForm, yearOfStudy: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                    >
                      <option value="">Select year</option>
                      <option value="1">Year 1</option>
                      <option value="2">Year 2</option>
                      <option value="3">Year 3</option>
                      <option value="4">Year 4</option>
                      <option value="graduate">Graduate</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Reading Level</label>
                    <select
                      value={signupForm.readingLevel}
                      onChange={(e) => setSignupForm({ ...signupForm, readingLevel: e.target.value })}
                      className="w-full px-4 py-2 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                    >
                      <option value="beginner">Beginner</option>
                      <option value="intermediate">Intermediate</option>
                      <option value="advanced">Advanced</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-semibold text-gray-700 mb-2">Preferred Topics * (Select at least one)</label>
                    <div className="grid grid-cols-2 gap-2 max-h-48 overflow-y-auto p-2 border-2 border-pink-200 rounded-lg">
                      {topics.map(topic => (
                        <button
                          key={topic}
                          onClick={() => toggleTopic(topic)}
                          className={`px-3 py-2 rounded-lg text-sm font-medium transition-all ${
                            signupForm.preferredTopics.includes(topic)
                              ? 'bg-gradient-to-r from-pink-600 to-red-600 text-white'
                              : 'bg-pink-100 text-pink-700 hover:bg-pink-200'
                          }`}
                        >
                          {topic}
                        </button>
                      ))}
                    </div>
                  </div>
                  <button
                    onClick={handleSignup}
                    className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white py-3 rounded-lg font-bold hover:from-pink-700 hover:to-red-700 transition-all shadow-lg"
                  >
                    Create Account
                  </button>
                </div>
              )}

              {authView === 'reset' && (
                <div className="space-y-4">
                  {!showResetCode ? (
                    <>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Email</label>
                        <input
                          type="email"
                          value={resetForm.email}
                          onChange={(e) => setResetForm({ ...resetForm, email: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                          placeholder="your.email@university.edu"
                        />
                      </div>
                      <button
                        onClick={generateResetCode}
                        className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white py-3 rounded-lg font-bold hover:from-pink-700 hover:to-red-700 transition-all shadow-lg"
                      >
                        <RefreshCw className="w-4 h-4 inline mr-2" />
                        Generate Reset Code
                      </button>
                    </>
                  ) : (
                    <>
                      <div className="bg-pink-100 border-2 border-pink-300 rounded-lg p-4 text-center">
                        <p className="text-sm text-pink-800 mb-2 font-semibold">Your Reset Code:</p>
                        <p className="text-3xl font-bold text-pink-600 tracking-wider">{resetCode}</p>
                        <p className="text-xs text-pink-700 mt-2">Valid for 15 minutes</p>
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">Enter Reset Code</label>
                        <input
                          type="text"
                          value={resetForm.code}
                          onChange={(e) => setResetForm({ ...resetForm, code: e.target.value.toUpperCase() })}
                          className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none text-center text-xl tracking-wider font-bold"
                          placeholder="XXXXXX"
                        />
                      </div>
                      <div>
                        <label className="block text-sm font-semibold text-gray-700 mb-2">New Password</label>
                        <input
                          type="password"
                          value={resetForm.newPassword}
                          onChange={(e) => setResetForm({ ...resetForm, newPassword: e.target.value })}
                          className="w-full px-4 py-3 border-2 border-pink-200 rounded-lg focus:border-pink-500 focus:outline-none"
                          placeholder="••••••••"
                        />
                      </div>
                      <button
                        onClick={handlePasswordReset}
                        className="w-full bg-gradient-to-r from-pink-600 to-red-600 text-white py-3 rounded-lg font-bold hover:from-pink-700 hover:to-red-700 transition-all shadow-lg"
                      >
                        Reset Password
                      </button>
                      <button
                        onClick={() => {
                          setShowResetCode(false);
                          setResetCode('');
                        }}
                        className="w-full bg-pink-100 text-pink-700 py-2 rounded-lg font-semibold hover:bg-pink-200 transition-all"
                      >
                        Cancel
                      </button>
                    </>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-pink-50 via-red-50 to-orange-50 p-6">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="bg-white rounded-2xl shadow-xl p-6 mb-6 border-4 border-pink-200">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <BookOpen className="w-10 h-10 text-pink-600" />
              <div>
                <h1 className="text-3xl font-bold bg-gradient-to-r from-pink-600 to-red-600 bg-clip-text text-transparent">University Library</h1>
                <p className="text-gray-600">Personalized for {currentUser?.name}</p>
              </div>
            </div>
            <div className="flex items-center gap-4">
              <div className="text-right">
                <p className="text-sm text-gray-600">Major: {currentUser?.major}</p>
                <p className="text-xs text-gray-500">{currentUser?.borrowedBooks.length} books borrowed</p>
              </div>
              <button
                onClick={handleLogout}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-pink-600 to-red-600 text-white rounded-lg font-semibold hover:from-pink-700 hover:to-red-700 transition-all shadow-lg"
              >
                <LogOut className="w-4 h-4" />
                Logout
              </button>
            </div>
          </div>
        </div>

        {/* Tabs */}
        <div className="bg-white rounded-2xl shadow-xl mb-6 border-4 border-pink-200">
          <div className="flex border-b border-pink-200">
            <button
              onClick={() => setActiveTab('recommendations')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                activeTab === 'recommendations' 
                  ? 'text-pink-600 border-b-4 border-pink-600 bg-pink-50' 
                  : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
              }`}
            >
              <TrendingUp className="w-5 h-5" />
              Recommended for You
            </button>
            <button
              onClick={() => setActiveTab('browse')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                activeTab === 'browse' 
                  ? 'text-pink-600 border-b-4 border-pink-600 bg-pink-50' 
                  : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
              }`}
            >
              <Search className="w-5 h-5" />
              Browse All Books
            </button>
            <button
              onClick={() => setActiveTab('history')}
              className={`flex items-center gap-2 px-6 py-4 font-semibold transition-all ${
                activeTab === 'history' 
                  ? 'text-pink-600 border-b-4 border-pink-600 bg-pink-50' 
                  : 'text-gray-600 hover:text-pink-600 hover:bg-pink-50'
              }`}
            >
              <Clock className="w-5 h-5" />
              My Library
            </button>
          </div>
        </div>

        {/* Recommendations Tab */}
        {activeTab === 'recommendations' && (
          <div className="space-y-6">
            <div className="bg-gradient-to-r from-pink-600 to-red-600 rounded-2xl shadow-xl p-6 text-white border-4 border-pink-300">
              <h2 className="text-2xl font-bold mb-2">Your Personalized Recommendations</h2>
              <p className="text-pink-100">Based on your interests: {currentUser?.preferredTopics.slice(0, 4).join(', ')}</p>
              <p className="text-sm text-pink-200 mt-2">Major: {currentUser?.major} • Reading Level: {currentUser?.readingLevel}</p>
            </div>

            {loading ? (
              <div className="flex items-center justify-center py-12">
                <div className="animate-spin rounded-full h-16 w-16 border-4 border-pink-600 border-t-transparent"></div>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {recommendations.map(book => (
                  <div key={book.id} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all border-4 border-pink-200 hover:border-pink-400">
                    <div className="bg-gradient-to-r from-pink-500 to-red-500 p-4">
                      <Book className="w-12 h-12 text-white mx-auto" />
                    </div>
                    <div className="p-5">
                      <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-2">{book.title}</h3>
                      <p className="text-gray-600 mb-3">{book.author}</p>
                      <p className="text-sm text-gray-500 mb-3 line-clamp-2">{book.description}</p>
                      <div className="flex items-center justify-between mb-3">
                        <span className="inline-block bg-pink-100 text-pink-800 text-xs px-3 py-1 rounded-full font-semibold">
                          {book.category}
                        </span>
                        <div className="flex items-center gap-1">
                          <Star className="w-4 h-4 text-yellow-500 fill-current" />
                          <span className="text-sm font-semibold">{book.rating}</span>
                        </div>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-600 mb-4">
                        <span>📚 {book.borrowCount} borrows</span>
                        <span>📄 {book.pages} pages</span>
                      </div>
                      <button
                        onClick={() => borrowBook(book.id)}
                        disabled={currentUser?.borrowedBooks.includes(book.id)}
                        className={`w-full py-2 rounded-lg font-semibold transition-all ${
                          currentUser?.borrowedBooks.includes(book.id)
                            ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                            : 'bg-gradient-to-r from-pink-600 to-red-600 text-white hover:from-pink-700 hover:to-red-700 shadow-lg'
                        }`}
                      >
                        {currentUser?.borrowedBooks.includes(book.id) ? '✓ Already Borrowed' : 'Borrow Book'}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        )}

        {/* Browse Tab */}
        {activeTab === 'browse' && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6 border-4 border-pink-200">
              <div className="flex flex-col md:flex-row gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-pink-400 w-5 h-5" />
                  <input
                    type="text"
                    placeholder="Search by title or author..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 border-2 border-pink-300 rounded-lg focus:border-pink-500 focus:outline-none"
                  />
                </div>
                <select
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                  className="px-4 py-3 border-2 border-pink-300 rounded-lg focus:border-pink-500 focus:outline-none font-semibold"
                >
                  <option value="all">All Categories</option>
                  {categories.map(cat => (
                    <option key={cat} value={cat}>{cat}</option>
                  ))}
                </select>
              </div>
              <p className="text-sm text-gray-600 mt-4">Showing {filteredBooks.length} books</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
              {filteredBooks.slice(0, 100).map(book => (
                <div key={book.id} className="bg-white rounded-2xl shadow-xl overflow-hidden hover:shadow-2xl transition-all border-4 border-pink-200 hover:border-pink-400">
                  <div className="bg-gradient-to-r from-red-500 to-pink-500 p-3">
                    <Book className="w-10 h-10 text-white mx-auto" />
                  </div>
                  <div className="p-4">
                    <h3 className="text-lg font-bold text-gray-800 mb-1 line-clamp-2">{book.title}</h3>
                    <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                    <div className="flex items-center justify-between mb-2">
                      <span className="inline-block bg-pink-100 text-pink-800 text-xs px-2 py-1 rounded-full font-semibold">
                        {book.category}
                      </span>
                      <div className="flex items-center gap-1">
                        <Star className="w-3 h-3 text-yellow-500 fill-current" />
                        <span className="text-xs font-semibold">{book.rating}</span>
                      </div>
                    </div>
                    <div className="text-xs text-gray-500 mb-3">
                      {book.year} • {book.pages}p
                    </div>
                    <button
                      onClick={() => borrowBook(book.id)}
                      disabled={currentUser?.borrowedBooks.includes(book.id)}
                      className={`w-full py-2 rounded-lg font-semibold text-sm transition-all ${
                        currentUser?.borrowedBooks.includes(book.id)
                          ? 'bg-gray-300 text-gray-600 cursor-not-allowed'
                          : 'bg-gradient-to-r from-pink-600 to-red-600 text-white hover:from-pink-700 hover:to-red-700 shadow-lg'
                      }`}
                    >
                      {currentUser?.borrowedBooks.includes(book.id) ? 'Borrowed' : 'Borrow'}
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* History Tab */}
        {activeTab === 'history' && currentUser && (
          <div className="space-y-6">
            <div className="bg-white rounded-2xl shadow-xl p-6 border-4 border-pink-200">
              <h2 className="text-2xl font-bold text-gray-800 mb-4">Your Library</h2>
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6">
                <div className="bg-gradient-to-br from-pink-100 to-red-100 p-4 rounded-xl border-2 border-pink-300">
                  <p className="text-sm text-gray-600">Books Borrowed</p>
                  <p className="text-3xl font-bold text-pink-600">{currentUser.borrowedBooks.length}</p>
                </div>
                <div className="bg-gradient-to-br from-red-100 to-pink-100 p-4 rounded-xl border-2 border-red-300">
                  <p className="text-sm text-gray-600">Favorite Topics</p>
                  <p className="text-lg font-bold text-red-600">{currentUser.preferredTopics.length}</p>
                </div>
                <div className="bg-gradient-to-br from-pink-100 to-orange-100 p-4 rounded-xl border-2 border-pink-300">
                  <p className="text-sm text-gray-600">Major</p>
                  <p className="text-sm font-bold text-pink-600">{currentUser.major}</p>
                </div>
                <div className="bg-gradient-to-br from-red-100 to-pink-100 p-4 rounded-xl border-2 border-red-300">
                  <p className="text-sm text-gray-600">Reading Level</p>
                  <p className="text-sm font-bold text-red-600 capitalize">{currentUser.readingLevel}</p>
                </div>
              </div>
              
              <h3 className="text-xl font-bold text-gray-800 mb-4">Borrowed Books</h3>
              {currentUser.borrowedBooks.length === 0 ? (
                <div className="text-center py-12 bg-pink-50 rounded-xl border-2 border-pink-200">
                  <Book className="w-16 h-16 text-pink-300 mx-auto mb-4" />
                  <p className="text-gray-600 font-semibold">You haven't borrowed any books yet</p>
                  <p className="text-sm text-gray-500 mt-2">Check out our recommendations!</p>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {currentUser.borrowedBooks.map(bookId => {
                    const book = books.find(b => b.id === bookId);
                    if (!book) return null;
                    return (
                      <div key={bookId} className="flex gap-4 p-4 bg-gradient-to-r from-pink-50 to-red-50 rounded-xl border-2 border-pink-200 hover:border-pink-400 transition-all">
                        <Book className="w-16 h-16 text-pink-600 flex-shrink-0" />
                        <div className="flex-1">
                          <h3 className="font-bold text-gray-800 mb-1">{book.title}</h3>
                          <p className="text-sm text-gray-600 mb-2">{book.author}</p>
                          <div className="flex items-center gap-2 flex-wrap">
                            <span className="text-xs bg-pink-200 text-pink-800 px-2 py-1 rounded-full font-semibold">
                              {book.category}
                            </span>
                            <div className="flex items-center gap-1">
                              <Star className="w-3 h-3 text-yellow-500 fill-current" />
                              <span className="text-xs font-semibold">{book.rating}</span>
                            </div>
                            <span className="text-xs text-gray-500">{book.pages} pages</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>

            <div className="bg-white rounded-2xl shadow-xl p-6 border-4 border-pink-200">
              <h3 className="text-xl font-bold text-gray-800 mb-4">Your Interests</h3>
              <div className="flex flex-wrap gap-2">
                {currentUser.preferredTopics.map(topic => (
                  <span key={topic} className="bg-gradient-to-r from-pink-600 to-red-600 text-white px-4 py-2 rounded-full font-semibold shadow-lg">
                    {topic}
                  </span>
                ))}
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};

export default LibraryRecommendationSystem;