import React, { useState } from 'react';
import { UserContext } from '../types';
import Button from './Button';
import { ArrowRight, Check, User, Mail, Lock, Ghost } from 'lucide-react';
import { storageService } from '../services/storageService';

interface OnboardingProps {
  onComplete: (user: UserContext) => void;
}

const Onboarding: React.FC<OnboardingProps> = ({ onComplete }) => {
  const [authMode, setAuthMode] = useState<'intro' | 'signup' | 'login' | 'setup'>('intro');
  const [step, setStep] = useState(1);
  const [formData, setFormData] = useState<Partial<UserContext>>({
    goals: [],
    pain_points: [],
    learning_history: [],
    streak: 0,
    total_hours_learned: 0,
    theme: 'light',
    isGuest: false
  });
  
  // Mock login credentials state
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');

  const handleNext = () => setStep(s => s + 1);
  const handleBack = () => setStep(s => s - 1);

  const updateField = (field: keyof UserContext, value: any) => {
    setFormData(prev => ({ ...prev, [field]: value }));
  };

  const toggleArrayItem = (field: 'goals' | 'pain_points', value: string) => {
    const current = formData[field] || [];
    const updated = current.includes(value) 
      ? current.filter(item => item !== value)
      : [...current, value];
    updateField(field, updated);
  };

  const handleAuth = (isGuest: boolean) => {
      if (isGuest) {
          updateField('isGuest', true);
          setAuthMode('setup');
      } else {
          // Simulate login/signup logic
          if (authMode === 'login') {
              // Check if storage has this user (Mock)
              const stored = storageService.getUser();
              if (stored && stored.email === email) {
                  onComplete(stored);
                  return;
              } else {
                  // Fallback for demo if no persistence match
                  updateField('email', email);
                  setAuthMode('setup');
              }
          } else {
              updateField('email', email);
              setAuthMode('setup');
          }
      }
  };

  const finish = () => {
    if (formData.name && formData.age) {
        const finalData: UserContext = {
            id: crypto.randomUUID(),
            name: formData.name,
            email: formData.email,
            isGuest: formData.isGuest || false,
            age: formData.age,
            goals: formData.goals || ['Grow professionally'],
            pain_points: formData.pain_points || [],
            learning_style: formData.learning_style || 'visual',
            available_time_minutes: formData.available_time_minutes || 60,
            learning_history: [],
            current_focus: 'Onboarding',
            streak: 0,
            total_hours_learned: 0,
            last_login_date: new Date().toISOString().split('T')[0],
            theme: 'light'
        };
        storageService.saveUser(finalData);
        onComplete(finalData);
    }
  };

  if (authMode === 'intro' || authMode === 'login' || authMode === 'signup') {
      return (
        <div className="min-h-screen flex items-center justify-center bg-pathfinder-cream dark:bg-pathfinder-darkbg px-4 transition-colors duration-300">
            <div className="max-w-md w-full bg-white dark:bg-gray-800 p-8 rounded-3xl shadow-xl shadow-pathfinder-teal/5 dark:shadow-none border border-white dark:border-gray-700 animate-fadeIn">
                <div className="text-center mb-8">
                    <div className="w-12 h-12 bg-gradient-to-tr from-pathfinder-teal to-pathfinder-gold rounded-full mx-auto mb-4" />
                    <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">PATHFINDER</h1>
                    <p className="text-gray-500 dark:text-gray-400 mt-2">Your system for exponential growth.</p>
                </div>

                {authMode === 'intro' && (
                    <div className="space-y-4">
                        <Button fullWidth onClick={() => setAuthMode('signup')}>Get Started</Button>
                        <Button fullWidth variant="outline" onClick={() => setAuthMode('login')}>I have an account</Button>
                        <div className="pt-4 border-t border-gray-100 dark:border-gray-700">
                            <Button fullWidth variant="ghost" onClick={() => handleAuth(true)}>
                                <Ghost size={18} /> Continue as Guest
                            </Button>
                        </div>
                    </div>
                )}

                {(authMode === 'login' || authMode === 'signup') && (
                    <div className="space-y-4">
                        <h2 className="text-xl font-bold text-center dark:text-white">{authMode === 'login' ? 'Welcome Back' : 'Create Account'}</h2>
                        <div>
                            <div className="relative">
                                <Mail className="absolute left-3 top-3.5 text-gray-400" size={18} />
                                <input 
                                    type="email" 
                                    placeholder="Email address"
                                    className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-pathfinder-teal rounded-xl outline-none dark:text-white"
                                    value={email}
                                    onChange={(e) => setEmail(e.target.value)}
                                />
                            </div>
                        </div>
                        <div>
                             <div className="relative">
                                <Lock className="absolute left-3 top-3.5 text-gray-400" size={18} />
                                <input 
                                    type="password" 
                                    placeholder="Password"
                                    className="w-full pl-10 p-3 bg-gray-50 dark:bg-gray-900 border border-transparent focus:border-pathfinder-teal rounded-xl outline-none dark:text-white"
                                    value={password}
                                    onChange={(e) => setPassword(e.target.value)}
                                />
                            </div>
                        </div>
                        <Button fullWidth onClick={() => handleAuth(false)}>
                            {authMode === 'login' ? 'Sign In' : 'Create Account'}
                        </Button>
                        <div className="text-center">
                            <button className="text-sm text-gray-500 hover:text-pathfinder-teal" onClick={() => setAuthMode('intro')}>Back</button>
                        </div>
                    </div>
                )}
            </div>
        </div>
      )
  }

  return (
    <div className="min-h-screen flex items-center justify-center bg-pathfinder-cream dark:bg-pathfinder-darkbg px-4 transition-colors duration-300">
      <div className="max-w-xl w-full">
        {/* Progress Bar */}
        <div className="mb-8 flex gap-2">
            {[1, 2, 3, 4].map(i => (
                <div key={i} className={`h-1 flex-1 rounded-full ${i <= step ? 'bg-pathfinder-teal' : 'bg-gray-200 dark:bg-gray-700'}`} />
            ))}
        </div>

        <div className="bg-white dark:bg-gray-800 p-8 md:p-12 rounded-3xl shadow-xl shadow-pathfinder-teal/5 dark:shadow-none border border-white dark:border-gray-700">
            
          {step === 1 && (
            <div className="space-y-6 animate-fadeIn">
              <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">Profile Setup</h1>
              <p className="text-gray-500 dark:text-gray-400 text-lg">Let's verify your details to personalize the engine.</p>
              
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-600 dark:text-gray-400">What should we call you?</label>
                  <input 
                    type="text" 
                    className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-transparent focus:border-pathfinder-teal focus:bg-white dark:focus:bg-gray-800 focus:outline-none transition-all dark:text-white"
                    placeholder="Your Name"
                    value={formData.name || ''}
                    onChange={(e) => updateField('name', e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2 text-gray-600 dark:text-gray-400">Age</label>
                  <input 
                    type="number" 
                    className="w-full p-4 bg-gray-50 dark:bg-gray-900 rounded-xl border border-transparent focus:border-pathfinder-teal focus:bg-white dark:focus:bg-gray-800 focus:outline-none transition-all dark:text-white"
                    placeholder="e.g. 24"
                    value={formData.age || ''}
                    onChange={(e) => updateField('age', parseInt(e.target.value))}
                  />
                </div>
              </div>
              <Button fullWidth onClick={handleNext} disabled={!formData.name || !formData.age}>
                Continue <ArrowRight size={18} />
              </Button>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">What defines your ambition?</h2>
              <p className="text-gray-500 dark:text-gray-400">Select up to 3 core goals.</p>
              
              <div className="space-y-3">
                {['Start a business', 'Build financial freedom', 'Master a specific skill', 'Climb corporate ladder', 'Improve discipline', 'Develop leadership'].map(goal => (
                  <button
                    key={goal}
                    onClick={() => toggleArrayItem('goals', goal)}
                    className={`w-full p-4 rounded-xl text-left flex items-center justify-between transition-all ${
                      formData.goals?.includes(goal)
                        ? 'bg-pathfinder-teal text-white shadow-md'
                        : 'bg-gray-50 dark:bg-gray-900 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    {goal}
                    {formData.goals?.includes(goal) && <Check size={18} />}
                  </button>
                ))}
              </div>
              
              <div className="flex gap-4 pt-4">
                 <Button variant="ghost" onClick={handleBack}>Back</Button>
                 <Button fullWidth onClick={handleNext} disabled={!formData.goals?.length}>Continue</Button>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">How do you learn best?</h2>
              
              <div className="grid grid-cols-2 gap-4">
                {[
                  { id: 'visual', label: 'Visual', desc: 'Diagrams & Video' },
                  { id: 'auditory', label: 'Auditory', desc: 'Listening & Stories' },
                  { id: 'text', label: 'Text', desc: 'Reading & Writing' },
                  { id: 'kinesthetic', label: 'Action', desc: 'Doing & Experiments' }
                ].map((style) => (
                  <button
                    key={style.id}
                    onClick={() => updateField('learning_style', style.id)}
                    className={`p-6 rounded-2xl border-2 transition-all text-left ${
                      formData.learning_style === style.id
                        ? 'border-pathfinder-teal bg-pathfinder-teal/5 dark:bg-pathfinder-teal/20'
                        : 'border-transparent bg-gray-50 dark:bg-gray-900 hover:bg-gray-100 dark:hover:bg-gray-700'
                    }`}
                  >
                    <div className="font-bold text-pathfinder-charcoal dark:text-white">{style.label}</div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mt-1">{style.desc}</div>
                  </button>
                ))}
              </div>
              
              <div className="flex gap-4 pt-4">
                 <Button variant="ghost" onClick={handleBack}>Back</Button>
                 <Button fullWidth onClick={handleNext} disabled={!formData.learning_style}>Continue</Button>
              </div>
            </div>
          )}

           {step === 4 && (
            <div className="space-y-6 animate-fadeIn">
              <h2 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">Final calibration.</h2>
              
              <div>
                <label className="block text-sm font-medium mb-4 text-gray-600 dark:text-gray-400">Daily available time for self-development</label>
                <input 
                  type="range" 
                  min="15" 
                  max="180" 
                  step="15"
                  className="w-full accent-pathfinder-teal h-2 bg-gray-200 dark:bg-gray-700 rounded-lg appearance-none cursor-pointer"
                  value={formData.available_time_minutes || 60}
                  onChange={(e) => updateField('available_time_minutes', parseInt(e.target.value))}
                />
                <div className="mt-2 text-center font-bold text-pathfinder-teal text-xl">
                    {formData.available_time_minutes || 60} minutes / day
                </div>
              </div>

               <div>
                  <label className="block text-sm font-medium mb-2 text-gray-600 dark:text-gray-400">Current biggest pain point?</label>
                  <div className="flex flex-wrap gap-2">
                     {['Procrastination', 'Lack of focus', 'No clear direction', 'Overwhelmed', 'Bad habits'].map(point => (
                         <button
                            key={point}
                            onClick={() => toggleArrayItem('pain_points', point)}
                            className={`px-3 py-1.5 rounded-full text-sm transition-colors ${
                                formData.pain_points?.includes(point)
                                ? 'bg-pathfinder-gold text-white'
                                : 'bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-300'
                            }`}
                         >
                            {point}
                         </button>
                     ))}
                  </div>
              </div>

              <div className="flex gap-4 pt-4">
                 <Button variant="ghost" onClick={handleBack}>Back</Button>
                 <Button fullWidth onClick={finish}>Launch Pathfinder</Button>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default Onboarding;