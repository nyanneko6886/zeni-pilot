import React from 'react';
import { StoreProvider, useStore } from './hooks/useStore';
import Auth from './components/Auth';
import Dashboard from './components/Dashboard';
import Modal from './components/Modal';
import PrivacyPolicy from './components/PrivacyPolicy';

const AppContent: React.FC = () => {
  const { session, loading, isPrivacyPolicyOpen, closePrivacyPolicy } = useStore();

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <div className="w-16 h-16 border-4 border-dashed rounded-full animate-spin border-indigo-600"></div>
      </div>
    );
  }

  return (
    <div className="min-h-screen font-sans text-gray-800">
      {session ? <Dashboard /> : <Auth />}
      
      <Modal isOpen={isPrivacyPolicyOpen} onClose={closePrivacyPolicy}>
        <PrivacyPolicy />
      </Modal>
    </div>
  );
};

const App: React.FC = () => {
  return (
    <StoreProvider>
      <AppContent />
    </StoreProvider>
  );
};

export default App;