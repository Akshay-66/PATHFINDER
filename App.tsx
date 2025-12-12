import React, { useState, useEffect } from 'react';
import Sidebar from './components/Sidebar';
import Dashboard from './components/Dashboard';
import Onboarding from './components/Onboarding';
import KnowledgeView from './components/KnowledgeView';
import GoalsView from './components/GoalsView';
import SettingsView from './components/SettingsView';
import ProfileView from './components/ProfileView';
import { UserContext } from './types';
import { storageService } from './services/storageService';

const App: React.FC = () => {
  const [user, setUser] = useState<UserContext | null>(null);
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarCollapsed, setSidebarCollapsed] = useState(false);
  const [openDeadTime, setOpenDeadTime] = useState(false);
  const [initializing, setInitializing] = useState(true);

  // Initialize from storage
  useEffect(() => {
    const storedUser = storageService.getUser();
    if (storedUser) {
      setUser(storedUser);
    }
    setInitializing(false);
  }, []);

  // Theme Handling
  useEffect(() => {
    if (user) {
      if (user.theme === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    }
  }, [user]);

  const handleTabChange = (tab: string) => {
    if (tab === 'deadtime') {
        setActiveTab('dashboard');
        setOpenDeadTime(true);
    } else {
        setActiveTab(tab);
        setOpenDeadTime(false);
    }
  };

  const handleUpdateUser = (updatedUser: UserContext) => {
      setUser(updatedUser);
      storageService.saveUser(updatedUser);
  };

  const handleLogout = () => {
      setUser(null);
      setInitializing(false); // Go back to onboarding
  };

  if (initializing) return null; // Or a loading spinner

  if (!user) {
    return <Onboarding onComplete={(u) => { setUser(u); }} />;
  }

  return (
    <div className="flex min-h-screen bg-pathfinder-cream dark:bg-pathfinder-darkbg font-sans text-pathfinder-charcoal dark:text-gray-100 transition-colors duration-300">
      <Sidebar 
        activeTab={activeTab === 'dashboard' && openDeadTime ? 'deadtime' : activeTab} 
        setActiveTab={handleTabChange} 
        collapsed={sidebarCollapsed}
        toggleCollapse={() => setSidebarCollapsed(!sidebarCollapsed)}
      />
      <main 
        className={`flex-1 overflow-y-auto h-screen transition-all duration-300 ease-in-out ${
            sidebarCollapsed ? 'ml-20' : 'ml-20 lg:ml-64'
        }`}
      >
        {activeTab === 'dashboard' && (
            <Dashboard 
                user={user} 
                openDeadTime={openDeadTime} 
                setOpenDeadTime={setOpenDeadTime} 
                onUpdateUser={handleUpdateUser}
            />
        )}
        {activeTab === 'learning' && <KnowledgeView user={user} />}
        {activeTab === 'goals' && <GoalsView user={user} />}
        {activeTab === 'settings' && <SettingsView user={user} onUpdateUser={handleUpdateUser} onLogout={handleLogout} />}
        {activeTab === 'profile' && <ProfileView user={user} onUpdateUser={handleUpdateUser} />}
      </main>
    </div>
  );
};

export default App;