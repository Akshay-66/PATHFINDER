import React, { useState } from 'react';
import Card from './Card';
import Button from './Button';
import { UserContext } from '../types';
import { storageService } from '../services/storageService';
import { User, Clock, Brain, Target, Save } from 'lucide-react';

interface ProfileViewProps {
  user: UserContext;
  onUpdateUser: (user: UserContext) => void;
}

const ProfileView: React.FC<ProfileViewProps> = ({ user, onUpdateUser }) => {
  const [formData, setFormData] = useState(user);
  const [isEditing, setIsEditing] = useState(false);

  const handleSave = () => {
    storageService.saveUser(formData);
    onUpdateUser(formData);
    setIsEditing(false);
  };

  const updateField = (field: keyof UserContext, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const goals = formData.goals || [];

  return (
    <div className="p-6 max-w-4xl mx-auto space-y-8 animate-fadeIn">
      <div className="flex items-center justify-between">
          <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">Your Profile</h1>
          {!isEditing ? (
              <Button variant="secondary" onClick={() => setIsEditing(true)}>Edit Profile</Button>
          ) : (
              <div className="flex gap-2">
                  <Button variant="ghost" onClick={() => { setFormData(user); setIsEditing(false); }}>Cancel</Button>
                  <Button onClick={handleSave}><Save size={18} /> Save Changes</Button>
              </div>
          )}
      </div>

      <div className="grid md:grid-cols-3 gap-6">
          <Card className="md:col-span-1">
              <div className="flex flex-col items-center text-center">
                  <div className="w-24 h-24 bg-gradient-to-tr from-pathfinder-teal to-cyan-300 rounded-full flex items-center justify-center text-white text-3xl font-serif mb-4 shadow-lg">
                      {user.name.charAt(0)}
                  </div>
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white">{user.name}</h2>
                  <p className="text-gray-500 mb-6">{user.age} years old</p>
                  
                  <div className="w-full grid grid-cols-2 gap-2 text-sm">
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                          <div className="font-bold text-pathfinder-teal text-lg">{user.streak}</div>
                          <div className="text-gray-400">Day Streak</div>
                      </div>
                      <div className="bg-gray-50 dark:bg-gray-800 p-3 rounded-lg">
                          <div className="font-bold text-pathfinder-gold text-lg">{user.total_hours_learned}</div>
                          <div className="text-gray-400">Hours</div>
                      </div>
                  </div>
              </div>
          </Card>

          <div className="md:col-span-2 space-y-6">
              <Card title="Core Details" icon={<User size={20} />}>
                  <div className="grid md:grid-cols-2 gap-4">
                      <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">Name</label>
                          <input 
                              disabled={!isEditing}
                              className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-70"
                              value={formData.name}
                              onChange={(e) => updateField('name', e.target.value)}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">Age</label>
                          <input 
                              type="number"
                              disabled={!isEditing}
                              className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-70"
                              value={formData.age}
                              onChange={(e) => updateField('age', parseInt(e.target.value))}
                          />
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">Learning Style</label>
                          <select 
                             disabled={!isEditing}
                             className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-70"
                             value={formData.learning_style}
                             onChange={(e) => updateField('learning_style', e.target.value)}
                          >
                              <option value="visual">Visual</option>
                              <option value="auditory">Auditory</option>
                              <option value="text">Text / Reading</option>
                              <option value="kinesthetic">Kinesthetic</option>
                          </select>
                      </div>
                      <div>
                          <label className="block text-sm font-medium text-gray-500 mb-1">Daily Availability (min)</label>
                          <input 
                              type="number"
                              step="15"
                              disabled={!isEditing}
                              className="w-full p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-70"
                              value={formData.available_time_minutes}
                              onChange={(e) => updateField('available_time_minutes', parseInt(e.target.value))}
                          />
                      </div>
                  </div>
              </Card>

              <Card title="Ambitions" icon={<Target size={20} />}>
                  <div className="space-y-3">
                      {goals.map((goal, i) => (
                          <div key={i} className="flex gap-2">
                              <input 
                                  disabled={!isEditing}
                                  className="flex-1 p-2 bg-gray-50 dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg disabled:opacity-70"
                                  value={goal}
                                  onChange={(e) => {
                                      const newGoals = [...goals];
                                      newGoals[i] = e.target.value;
                                      updateField('goals', newGoals);
                                  }}
                              />
                              {isEditing && (
                                  <button 
                                      className="text-red-500 hover:bg-red-50 p-2 rounded-lg"
                                      onClick={() => {
                                          const newGoals = goals.filter((_, idx) => idx !== i);
                                          updateField('goals', newGoals);
                                      }}
                                  >
                                      &times;
                                  </button>
                              )}
                          </div>
                      ))}
                      {isEditing && (
                          <Button variant="ghost" onClick={() => updateField('goals', [...goals, 'New Goal'])} className="text-sm">
                              + Add Goal
                          </Button>
                      )}
                  </div>
              </Card>
          </div>
      </div>
    </div>
  );
};

export default ProfileView;