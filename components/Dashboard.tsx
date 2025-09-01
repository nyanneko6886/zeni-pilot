import React, { useState } from 'react';
import { useStore } from '../hooks/useStore';
import ExpenseManager from './ExpenseManager';
import MemberManager from './MemberManager';
import Summary from './Summary';
import Analysis from './Analysis';
import Footer from './Footer';

type View = 'expenses' | 'members' | 'summary' | 'analysis';

const Dashboard: React.FC = () => {
  const { user, logout } = useStore();
  const [activeView, setActiveView] = useState<View>('expenses');

  const NavButton = ({ view, label }: { view: View; label: string }) => (
    <button
      onClick={() => setActiveView(view)}
      className={`px-4 py-2 text-sm font-medium rounded-md transition-colors ${
        activeView === view
          ? 'bg-indigo-600 text-white'
          : 'text-gray-600 hover:bg-gray-200'
      }`}
    >
      {label}
    </button>
  );

  return (
    <div className="flex flex-col min-h-screen bg-gray-50">
      <header className="sticky top-0 z-10 flex items-center justify-between px-4 py-3 bg-white border-b shadow-sm sm:px-6 lg:px-8">
        <div className="flex items-center space-x-3">
            <svg xmlns="http://www.w3.org/2000/svg" className="w-8 h-8 text-indigo-600" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2L2 7l10 5 10-5-10-5z"/><path d="M2 17l10 5 10-5"/><path d="M2 12l10 5 10-5"/></svg>
            <h1 className="text-xl font-bold text-gray-800">Zeni Pilot</h1>
        </div>
        <div className="flex items-center space-x-4">
          <span className="hidden text-sm text-gray-600 sm:block">ようこそ, {user?.email}さん</span>
          <button
            onClick={logout}
            className="px-3 py-1 text-sm font-medium text-white bg-red-500 rounded-md hover:bg-red-600"
          >
            ログアウト
          </button>
        </div>
      </header>
      
      <main className="flex-grow w-full max-w-6xl p-4 mx-auto sm:p-6 lg:p-8">
        <nav className="flex p-1 mb-6 space-x-2 bg-gray-100 rounded-lg">
          <NavButton view="expenses" label="支出管理" />
          <NavButton view="summary" label="清算" />
          <NavButton view="analysis" label="分析" />
          <NavButton view="members" label="メンバー管理" />
        </nav>
        
        <div className="transition-all duration-300">
          {activeView === 'expenses' && <ExpenseManager />}
          {activeView === 'summary' && <Summary />}
          {activeView === 'analysis' && <Analysis />}
          {activeView === 'members' && <MemberManager />}
        </div>
      </main>
      <Footer />
    </div>
  );
};

export default Dashboard;