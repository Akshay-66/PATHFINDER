import React from 'react';
import { Compass, BookOpen, Target, Clock, Settings, User, ChevronLeft, ChevronRight } from 'lucide-react';

interface SidebarProps {
  activeTab: string;
  setActiveTab: (tab: string) => void;
  collapsed: boolean;
  toggleCollapse: () => void;
}

const Sidebar: React.FC<SidebarProps> = ({ activeTab, setActiveTab, collapsed, toggleCollapse }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <Compass size={24} /> },
    { id: 'learning', label: 'Knowledge', icon: <BookOpen size={24} /> },
    { id: 'goals', label: 'Goals', icon: <Target size={24} /> },
    { id: 'deadtime', label: 'Dead Time', icon: <Clock size={24} /> },
  ];

  const handleLogoClick = () => {
    setActiveTab('dashboard');
  };

  return (
    <div 
      className={`fixed left-0 top-0 h-screen bg-white dark:bg-pathfinder-darksurface border-r border-gray-100 dark:border-gray-800 flex flex-col z-50 transition-all duration-300 ease-in-out ${
        collapsed ? 'w-20' : 'w-20 lg:w-64'
      }`}
    >
      {/* Header */}
      <div 
        className="p-6 flex items-center gap-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors"
        onClick={handleLogoClick}
        title="Go to Dashboard"
      >
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-pathfinder-teal to-pathfinder-gold shrink-0"></div>
        <span 
          className={`font-serif text-xl font-bold tracking-tight text-pathfinder-charcoal dark:text-white transition-opacity duration-200 ${
            collapsed ? 'hidden lg:hidden' : 'hidden lg:block'
          }`}
        >
          PATHFINDER
        </span>
      </div>

      {/* Navigation */}
      <nav className="flex-1 px-3 py-6 space-y-2">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 rounded-xl transition-all duration-200 group relative ${
              activeTab === item.id 
                ? 'bg-pathfinder-teal/10 dark:bg-pathfinder-teal/20 text-pathfinder-teal font-medium' 
                : 'text-gray-500 dark:text-gray-400 hover:bg-gray-50 dark:hover:bg-gray-800 hover:text-pathfinder-teal dark:hover:text-pathfinder-teal'
            } ${collapsed ? 'justify-center' : 'justify-center lg:justify-start'}`}
            title={collapsed ? item.label : undefined}
          >
            <div className="shrink-0">{item.icon}</div>
            <span 
              className={`transition-opacity duration-200 whitespace-nowrap ${
                collapsed ? 'hidden lg:hidden' : 'hidden lg:block'
              }`}
            >
              {item.label}
            </span>
          </button>
        ))}
      </nav>

      {/* Collapse Toggle */}
      <div className="absolute -right-3 top-20 hidden lg:block">
        <button 
          onClick={toggleCollapse}
          className="bg-white dark:bg-pathfinder-darksurface border border-gray-200 dark:border-gray-700 p-1 rounded-full text-gray-400 hover:text-pathfinder-teal hover:border-pathfinder-teal transition-all shadow-sm"
        >
          {collapsed ? <ChevronRight size={14} /> : <ChevronLeft size={14} />}
        </button>
      </div>

      {/* Footer / Settings */}
      <div className="p-3 border-t border-gray-100 dark:border-gray-800 space-y-2 mb-4">
        {[
          { id: 'settings', label: 'Settings', icon: <Settings size={22} /> },
          { id: 'profile', label: 'Profile', icon: <User size={22} /> }
        ].map(item => (
          <button 
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`w-full flex items-center gap-3 px-3 py-3 text-gray-400 dark:text-gray-500 hover:text-gray-600 dark:hover:text-gray-300 rounded-xl hover:bg-gray-50 dark:hover:bg-gray-800 transition-colors ${
              activeTab === item.id ? 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-200' : ''
            } ${collapsed ? 'justify-center' : 'justify-center lg:justify-start'}`}
            title={collapsed ? item.label : undefined}
          >
            <div className="shrink-0">{item.icon}</div>
            <span className={`transition-opacity duration-200 ${collapsed ? 'hidden lg:hidden' : 'hidden lg:block'}`}>
              {item.label}
            </span>
          </button>
        ))}
      </div>
    </div>
  );
};

export default Sidebar;