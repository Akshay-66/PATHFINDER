import React from 'react';
import Card from './Card';
import Button from './Button';
import { UserContext } from '../types';
import { Moon, Sun, Trash2, LogOut, User as UserIcon } from 'lucide-react';
import { storageService } from '../services/storageService';

interface SettingsViewProps {
  user: UserContext;
  onUpdateUser: (user: UserContext) => void;
  onLogout: () => void;
}

const SettingsView: React.FC<SettingsViewProps> = ({ user, onUpdateUser, onLogout }) => {
  
  const toggleTheme = () => {
    const newTheme: 'light' | 'dark' = user.theme === 'light' ? 'dark' : 'light';
    const updatedUser = { ...user, theme: newTheme };
    storageService.saveUser(updatedUser);
    onUpdateUser(updatedUser);
  };

  const handleClearData = () => {
    if (confirm("Are you sure? This will delete all your learning history and stats permanently.")) {
        storageService.clearUser();
        onLogout();
    }
  };

  return (
    <div className="p-6 max-w-3xl mx-auto space-y-8 animate-fadeIn">
      <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">Settings</h1>

      <Card title="Appearance">
        <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
                <div className={`p-2 rounded-lg ${user.theme === 'dark' ? 'bg-indigo-900 text-indigo-200' : 'bg-orange-100 text-orange-500'}`}>
                    {user.theme === 'dark' ? <Moon size={20} /> : <Sun size={20} />}
                </div>
                <div>
                    <div className="font-medium text-gray-900 dark:text-gray-100">Dark Mode</div>
                    <div className="text-sm text-gray-500">Switch between light and dark themes</div>
                </div>
            </div>
            <button 
                onClick={toggleTheme}
                className={`w-14 h-8 rounded-full p-1 transition-colors duration-200 ease-in-out ${user.theme === 'dark' ? 'bg-pathfinder-teal' : 'bg-gray-300'}`}
            >
                <div className={`w-6 h-6 bg-white rounded-full shadow-sm transform transition-transform duration-200 ease-in-out ${user.theme === 'dark' ? 'translate-x-6' : 'translate-x-0'}`} />
            </button>
        </div>
      </Card>

      <Card title="Account">
         <div className="space-y-6">
             <div className="flex items-center gap-4 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
                 <div className="w-12 h-12 bg-pathfinder-teal text-white rounded-full flex items-center justify-center font-serif text-xl">
                     {user.name.charAt(0)}
                 </div>
                 <div>
                     <div className="font-bold text-gray-900 dark:text-white">{user.name}</div>
                     <div className="text-sm text-gray-500">{user.isGuest ? 'Guest Account' : user.email}</div>
                 </div>
             </div>
             
             <div className="flex flex-col gap-3">
                 <Button variant="outline" fullWidth onClick={onLogout} className="justify-start">
                     <LogOut size={18} /> {user.isGuest ? 'Exit Guest Mode' : 'Sign Out'}
                 </Button>
                 
                 <Button variant="ghost" fullWidth onClick={handleClearData} className="justify-start text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20">
                     <Trash2 size={18} /> Clear Data & Reset
                 </Button>
             </div>
         </div>
      </Card>

      <div className="text-center text-sm text-gray-400">
          Pathfinder v1.0.0
      </div>
    </div>
  );
};

export default SettingsView;