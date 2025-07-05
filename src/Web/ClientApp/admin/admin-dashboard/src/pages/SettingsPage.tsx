import { useState, useEffect } from 'react';
import Layout from '../components/Layout';
import newOrderSound from '../assets/sounds/newOrder.mp3';

const SettingsPage = () => {
  // Settings state
  const [soundEnabled, setSoundEnabled] = useState(true);
  const [autoRefresh, setAutoRefresh] = useState(true);
  const [refreshInterval, setRefreshInterval] = useState(30);
  const [darkMode, setDarkMode] = useState(false);

  // Load settings from localStorage on component mount
  useEffect(() => {
    const savedSoundEnabled = localStorage.getItem('soundEnabled');
    const savedAutoRefresh = localStorage.getItem('autoRefresh');
    const savedRefreshInterval = localStorage.getItem('refreshInterval');
    const savedDarkMode = localStorage.getItem('darkMode');

    if (savedSoundEnabled !== null) setSoundEnabled(savedSoundEnabled === 'true');
    if (savedAutoRefresh !== null) setAutoRefresh(savedAutoRefresh === 'true');
    if (savedRefreshInterval !== null) setRefreshInterval(parseInt(savedRefreshInterval));
    if (savedDarkMode === 'true') {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  // Save non-darkMode settings to localStorage
  useEffect(() => {
    localStorage.setItem('soundEnabled', String(soundEnabled));
    localStorage.setItem('autoRefresh', String(autoRefresh));
    localStorage.setItem('refreshInterval', String(refreshInterval));
  }, [soundEnabled, autoRefresh, refreshInterval]);

  const toggleDarkMode = () => {
    const newValue = !darkMode;
    setDarkMode(newValue);
    localStorage.setItem('darkMode', String(newValue));

    if (newValue) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  };

  const playTestSound = () => {
    console.log("Audio Source:", newOrderSound);
    const audio = new Audio(newOrderSound);
    audio.play();
  };

  return (
    <Layout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold">Settings</h1>
        <p className="text-text-gray dark:text-gray-300">Customize your kitchen dashboard experience</p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Notification Settings</h2>

          {/* Sound notifications */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Sound Notifications</h3>
                <p className="text-sm text-text-gray dark:text-gray-300">
                  Play a sound when new orders arrive
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={soundEnabled}
                  onChange={() => setSoundEnabled(!soundEnabled)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
              </label>
            </div>
            {soundEnabled && (
              <div className="mt-3">
                <button
                  onClick={playTestSound}
                  className="btn bg-gray-200 text-text-dark hover:bg-gray-300 dark:bg-neutral-700 dark:text-white dark:hover:bg-neutral-600 py-1 px-3 text-sm"
                >
                  Test Sound
                </button>
              </div>
            )}
          </div>

          {/* Auto-refresh */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Auto-Refresh</h3>
                <p className="text-sm text-text-gray dark:text-gray-300">
                  Automatically refresh order data
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={autoRefresh}
                  onChange={() => setAutoRefresh(!autoRefresh)}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
              </label>
            </div>
            {autoRefresh && (
              <div className="mt-3">
                <label className="block text-sm text-text-gray dark:text-gray-300 mb-1">
                  Refresh Interval (seconds)
                </label>
                <div className="flex items-center">
                  <input
                    type="range"
                    min="5"
                    max="60"
                    step="5"
                    value={refreshInterval}
                    onChange={(e) => setRefreshInterval(parseInt(e.target.value))}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                  <span className="ml-3 w-10 text-center">{refreshInterval}s</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="card mb-6">
          <h2 className="text-xl font-semibold mb-4">Display Settings</h2>

          {/* Dark Mode */}
          <div className="mb-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-medium">Dark Mode</h3>
                <p className="text-sm text-text-gray dark:text-gray-300">
                  Switch between light and dark theme
                </p>
              </div>
              <label className="relative inline-flex items-center cursor-pointer">
                <input
                  type="checkbox"
                  className="sr-only peer"
                  checked={darkMode}
                  onChange={toggleDarkMode}
                />
                <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-primary/20 rounded-full peer dark:bg-gray-700 peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all dark:border-gray-600 peer-checked:bg-primary"></div>
              </label>
            </div>
          </div>
        </div>

        <div className="card">
          <h2 className="text-xl font-semibold mb-4">About</h2>
          <div className="mb-4">
            <h3 className="font-medium">HerrBeggie Admin Dashboard</h3>
            <p className="text-sm text-text-gray dark:text-gray-300">Version 1.0.0</p>
          </div>
          <p className="text-sm text-text-gray dark:text-gray-300">
            This admin dashboard allows kitchen staff to monitor and manage orders in real-time.
            For support, please contact the system administrator.
          </p>
        </div>
      </div>
    </Layout>
  );
};

export default SettingsPage;
