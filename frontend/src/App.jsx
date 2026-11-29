import React, { useEffect, useState } from 'react';
import { api, getToken, setToken } from './api';
import Navbar from './components/Navbar';
import LandingPage from './components/LandingPage';
import AuthModal from './components/AuthModal';
import Dashboard from './components/Dashboard';
import OpportunityDiscovery from './components/OpportunityDiscovery';
import OpportunityDetailModal from './components/OpportunityDetailModal';
import DeadlineTracker from './components/DeadlineTracker';
import DocumentChecklist from './components/DocumentChecklist';
import PathBridgeBuddy from './components/PathBridgeBuddy';
import ProfilePage from './components/ProfilePage';
import Footer from './components/Footer';
import { getTranslations } from './i18n';

export default function App() {
  const [activeTab, setActiveTab] = useState('landing');
  const [student, setStudent] = useState(null);
  const [authOpen, setAuthOpen] = useState(false);
  const [selectedOppId, setSelectedOppId] = useState(null);
  const [buddyOppId, setBuddyOppId] = useState('');
  const [lowBandwidth, setLowBandwidth] = useState(false);
  const [darkMode, setDarkMode] = useState(() => {
    return localStorage.getItem('pathbridge_dark_mode') === 'true';
  });
  const [uiLanguage, setUiLanguage] = useState(() => {
    return localStorage.getItem('opendoor_ui_lang') || 'English';
  });

  useEffect(() => {
    localStorage.setItem('opendoor_ui_lang', uiLanguage);
  }, [uiLanguage]);

  const t = getTranslations(uiLanguage);

  useEffect(() => {
    localStorage.setItem('pathbridge_dark_mode', String(darkMode));
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  }, [darkMode]);

  useEffect(() => {
    if (getToken()) {
      api
        .getProfile()
        .then((res) => {
          setStudent(res.student);
          setActiveTab('dashboard');
        })
        .catch(() => {
          setToken('');
          setStudent(null);
        });
    }
  }, []);

  const handleAuthSuccess = (loggedInStudent, isNewUser) => {
    setStudent(loggedInStudent);
    setAuthOpen(false);
    setActiveTab(isNewUser ? 'profile' : 'dashboard');
  };

  const handleLogout = () => {
    setToken('');
    setStudent(null);
    setActiveTab('landing');
  };

  const handleAskBuddy = (oppId) => {
    setSelectedOppId(null);
    setBuddyOppId(oppId);
    setActiveTab('buddy');
  };

  return (
    <div className={`min-h-screen flex flex-col bg-[#FDFBF7] ${lowBandwidth ? 'low-bandwidth' : ''}`}>
      <Navbar
        activeTab={activeTab}
        setActiveTab={setActiveTab}
        student={student}
        onOpenAuth={() => setAuthOpen(true)}
        onLogout={handleLogout}
        lowBandwidth={lowBandwidth}
        setLowBandwidth={setLowBandwidth}
        darkMode={darkMode}
        setDarkMode={setDarkMode}
        uiLanguage={uiLanguage}
        setUiLanguage={setUiLanguage}
        t={t}
      />

      <main className="flex-1">
        {activeTab === 'landing' && (
          <LandingPage
            onGetStarted={() => (student ? setActiveTab('dashboard') : setAuthOpen(true))}
            onExplore={() => setActiveTab('discover')}
            lowBandwidth={lowBandwidth}
            t={t}
          />
        )}

        {activeTab === 'dashboard' && student && (
          <Dashboard
            onSelectOpportunity={(id) => setSelectedOppId(id)}
            onNavigate={setActiveTab}
            lowBandwidth={lowBandwidth}
          />
        )}

        {activeTab === 'discover' && (
          <OpportunityDiscovery
            student={student}
            onSelectOpportunity={(id) => setSelectedOppId(id)}
            onRequireAuth={() => setAuthOpen(true)}
            lowBandwidth={lowBandwidth}
            t={t}
          />
        )}

        {activeTab === 'tracker' && student && (
          <DeadlineTracker onSelectOpportunity={(id) => setSelectedOppId(id)} />
        )}

        {activeTab === 'documents' && student && <DocumentChecklist />}

        {activeTab === 'buddy' && (
          <PathBridgeBuddy initialOppId={buddyOppId} defaultLanguage={uiLanguage} />
        )}

        {activeTab === 'profile' && student && (
          <ProfilePage onProfileUpdated={(updated) => setStudent(updated)} />
        )}
      </main>

      <Footer
        student={student}
        onNavigate={(tab) => {
          setActiveTab(tab);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        lowBandwidth={lowBandwidth}
        onToggleLowBandwidth={() => setLowBandwidth(!lowBandwidth)}
      />

      <AuthModal
        isOpen={authOpen}
        onClose={() => setAuthOpen(false)}
        onSuccess={handleAuthSuccess}
      />

      <OpportunityDetailModal
        oppId={selectedOppId}
        student={student}
        onClose={() => setSelectedOppId(null)}
        onRequireAuth={() => {
          setSelectedOppId(null);
          setAuthOpen(true);
        }}
        onAskBuddy={handleAskBuddy}
      />
    </div>
  );
}
