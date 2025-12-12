import React, { useEffect, useState } from 'react';
import { UserContext, DailyLesson, GoalProgress, DeadTimeSuggestion } from '../types';
import { geminiService } from '../services/geminiService';
import { storageService } from '../services/storageService';
import Card from './Card';
import Button from './Button';
import { Play, TrendingUp, Clock, BookOpen, Brain, Zap, ArrowRight, Loader2, Sparkles, CheckCircle2 } from 'lucide-react';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface DashboardProps {
  user: UserContext;
  openDeadTime: boolean;
  setOpenDeadTime: (open: boolean) => void;
  onUpdateUser: (user: UserContext) => void;
}

const Dashboard: React.FC<DashboardProps> = ({ user, openDeadTime, setOpenDeadTime, onUpdateUser }) => {
  const [lesson, setLesson] = useState<DailyLesson | null>(null);
  const [progress, setProgress] = useState<GoalProgress | null>(null);
  const [loadingLesson, setLoadingLesson] = useState(false);
  const [loadingProgress, setLoadingProgress] = useState(false);
  const [deadTimeMinutes, setDeadTimeMinutes] = useState(15);
  const [deadTimeSuggestion, setDeadTimeSuggestion] = useState<DeadTimeSuggestion[] | null>(null);
  const [loadingDeadTime, setLoadingDeadTime] = useState(false);
  const [lessonCompleted, setLessonCompleted] = useState(false);

  useEffect(() => {
    const loadData = async () => {
      if (geminiService.hasKey()) {
        setLoadingLesson(true);
        try {
          const l = await geminiService.generateDailyLesson(user);
          setLesson(l);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingLesson(false);
        }

        setLoadingProgress(true);
        try {
          const p = await geminiService.trackProgress(user);
          setProgress(p);
        } catch (e) {
          console.error(e);
        } finally {
          setLoadingProgress(false);
        }
      }
    };
    loadData();
  }, [user.goals, user.learning_history]); // Re-fetch if user core context changes

  const handleDeadTimeSearch = async () => {
    setDeadTimeSuggestion(null);
    setLoadingDeadTime(true);
    try {
        const results = await geminiService.suggestDeadTimeContent(user, deadTimeMinutes, "Waiting / Free time");
        setDeadTimeSuggestion(results.suggestions);
    } catch(e) { console.error(e); }
    finally { setLoadingDeadTime(false); }
  };

  const handleCompleteLesson = () => {
    setLessonCompleted(true);
    // Update local stats
    const hoursToAdd = lesson ? Number((lesson.estimated_read_time / 60).toFixed(2)) : 0.1;
    const updatedUser = storageService.updateStats(user, hoursToAdd);
    
    // Add lesson topic to history (local simulation)
    if (lesson && !updatedUser.learning_history.includes(lesson.topic)) {
        updatedUser.learning_history.push(lesson.topic);
        storageService.saveUser(updatedUser);
    }
    
    onUpdateUser(updatedUser);

    setTimeout(() => {
        // Reset handled by UI state mostly, but we could fetch new lesson here if desired
    }, 2000);
  };

  if (!geminiService.hasKey()) {
      return (
          <div className="flex items-center justify-center h-full p-10 text-center">
              <div className="max-w-md">
                  <h2 className="text-2xl font-serif font-bold text-red-500 mb-2">API Key Required</h2>
                  <p className="text-gray-600 dark:text-gray-400 mb-4">Please configure your Google Gemini API Key in the environment variables or `geminiService.ts` to fully activate Pathfinder.</p>
              </div>
          </div>
      )
  }

  return (
    <div className="p-6 max-w-7xl mx-auto space-y-6 animate-fadeIn">
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white">
            Good morning, {user.name}.
          </h1>
          <p className="text-gray-500 dark:text-gray-400">Your system is optimized for growth today.</p>
        </div>
        <div className="flex gap-3">
           <Button variant="secondary" onClick={() => setOpenDeadTime(!openDeadTime)}>
               <Clock size={18} /> Dead Time Optimizer
           </Button>
        </div>
      </div>

      {/* Dead Time Optimizer Panel */}
      {openDeadTime && (
          <Card className="border-pathfinder-gold/30 bg-orange-50/50 dark:bg-orange-900/10 transition-all animate-slideIn">
              <div className="flex flex-col md:flex-row gap-6 items-center">
                  <div className="flex-1">
                      <h3 className="font-serif text-xl font-bold text-pathfinder-gold flex items-center gap-2">
                          <Zap size={20} /> Found a pocket of time?
                      </h3>
                      <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">Don't scroll. Invest it.</p>
                  </div>
                  <div className="flex items-center gap-4">
                      <span className="text-sm font-medium dark:text-gray-300">I have</span>
                      <select 
                        className="bg-white dark:bg-gray-800 border dark:border-gray-700 rounded-lg px-3 py-2 text-sm focus:outline-none focus:border-pathfinder-teal cursor-pointer"
                        value={deadTimeMinutes}
                        onChange={(e) => setDeadTimeMinutes(Number(e.target.value))}
                      >
                          <option value={5}>5 min</option>
                          <option value={10}>10 min</option>
                          <option value={15}>15 min</option>
                          <option value={30}>30 min</option>
                          <option value={45}>45 min</option>
                          <option value={60}>1 hr</option>
                      </select>
                      <Button onClick={handleDeadTimeSearch} disabled={loadingDeadTime}>
                          {loadingDeadTime ? <Loader2 className="animate-spin" size={18} /> : 'Suggest'}
                      </Button>
                  </div>
              </div>
              
              {deadTimeSuggestion && (
                  <div className="mt-6 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4 animate-fadeIn">
                      {deadTimeSuggestion.map((s, idx) => {
                          // Client-side fallback to ensure a valid URL is always present
                          const safeLink = s.link && (s.link.startsWith('http://') || s.link.startsWith('https://'))
                            ? s.link 
                            : s.format.toLowerCase().includes('video') 
                                ? `https://www.youtube.com/results?search_query=${encodeURIComponent(s.title)}`
                                : `https://www.google.com/search?q=${encodeURIComponent(s.title + ' ' + s.source)}`;

                          return (
                          <div key={idx} className="bg-white dark:bg-pathfinder-darksurface p-4 rounded-xl border border-gray-100 dark:border-gray-700 shadow-sm hover:shadow-md transition-shadow cursor-pointer group">
                              <div className="flex justify-between items-start mb-2">
                                  <span className="text-xs font-bold text-pathfinder-teal uppercase tracking-wider">{s.format}</span>
                                  <span className="text-xs text-gray-400">{s.duration_minutes} min</span>
                              </div>
                              <h4 className="font-bold text-gray-800 dark:text-gray-200 mb-2 group-hover:text-pathfinder-teal transition-colors">{s.title}</h4>
                              <p className="text-xs text-gray-500 dark:text-gray-400 line-clamp-2 mb-3">{s.why_this_now}</p>
                              <a href={safeLink} target="_blank" rel="noreferrer" className="text-xs font-medium text-pathfinder-gold flex items-center gap-1 hover:underline">
                                  Start Now <ArrowRight size={12} />
                              </a>
                          </div>
                      )})}
                  </div>
              )}
          </Card>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Main Lesson Card */}
        <div className="lg:col-span-2 space-y-6">
           <Card className="relative overflow-hidden group min-h-[400px]">
             {loadingLesson ? (
               <div className="absolute inset-0 flex items-center justify-center bg-white/80 dark:bg-gray-900/80 z-10">
                 <Loader2 className="animate-spin text-pathfinder-teal" size={40} />
               </div>
             ) : lesson ? (
               <div className="h-full flex flex-col">
                  {lessonCompleted ? (
                    <div className="h-full flex flex-col items-center justify-center text-center animate-fadeIn py-10">
                        <div className="w-16 h-16 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full flex items-center justify-center mb-4">
                            <CheckCircle2 size={32} />
                        </div>
                        <h2 className="font-serif text-3xl font-bold text-pathfinder-charcoal dark:text-white mb-2">Knowledge Acquired</h2>
                        <p className="text-gray-500 dark:text-gray-400 max-w-md mx-auto">You've successfully completed "{lesson.topic}". This has been added to your compounding knowledge graph.</p>
                        <Button variant="outline" className="mt-6" onClick={() => setLessonCompleted(false)}>Review Lesson</Button>
                    </div>
                  ) : (
                    <>
                      <div className="flex items-center gap-3 mb-6">
                          <span className="px-3 py-1 bg-pathfinder-teal/10 dark:bg-pathfinder-teal/20 text-pathfinder-teal rounded-full text-xs font-bold tracking-wider uppercase">
                              {lesson.domain}
                          </span>
                          <span className="text-gray-400 text-sm flex items-center gap-1">
                              <BookOpen size={14} /> {lesson.estimated_read_time} min read
                          </span>
                      </div>
                      
                      <h2 className="font-serif text-3xl md:text-4xl font-bold text-pathfinder-charcoal dark:text-white mb-4 leading-tight">
                        {lesson.topic}
                      </h2>
                      
                      <div className="prose prose-lg text-gray-600 dark:text-gray-300 mb-6 flex-1">
                        <p className="font-medium text-pathfinder-charcoal/80 dark:text-gray-200 italic border-l-4 border-pathfinder-gold pl-4 py-1 mb-6">
                            "{lesson.principle}"
                        </p>
                        <p>{lesson.narrative}</p>
                      </div>

                      <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-5 border border-gray-100 dark:border-gray-700 mb-6">
                          <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-3">First Principles Breakdown</h4>
                          <ul className="space-y-2">
                              {lesson.first_principles?.map((fp, i) => (
                                  <li key={i} className="flex gap-3 text-sm text-gray-700 dark:text-gray-300">
                                      <div className="w-1.5 h-1.5 rounded-full bg-pathfinder-teal mt-1.5 shrink-0" />
                                      {fp}
                                  </li>
                              ))}
                          </ul>
                      </div>

                      <div className="mt-auto pt-6 border-t border-gray-100 dark:border-gray-700 flex flex-col sm:flex-row gap-4 items-start sm:items-center justify-between">
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            <span className="font-bold text-pathfinder-charcoal dark:text-gray-200">Reflection:</span> {lesson.reflection_question}
                        </div>
                        <Button className="shrink-0" onClick={handleCompleteLesson}>Complete Lesson</Button>
                      </div>
                    </>
                  )}
               </div>
             ) : (
                <div className="h-full flex items-center justify-center text-gray-400">Unable to load lesson.</div>
             )}
           </Card>
        </div>

        {/* Sidebar Widgets */}
        <div className="space-y-6">
           
           {/* Progress Widget */}
           <Card title="Goal Trajectory" icon={<TrendingUp size={20} />}>
               {loadingProgress ? (
                   <div className="h-48 flex items-center justify-center">
                       <Loader2 className="animate-spin text-gray-300" />
                   </div>
               ) : progress ? (
                   <div>
                       <div className="mb-4">
                           <div className="flex justify-between text-sm mb-1">
                               <span className="font-medium text-gray-700 dark:text-gray-300">Goal: {progress.goal}</span>
                               <span className="font-bold text-pathfinder-teal">{Math.round(progress.probability_of_success * 100)}% Probability</span>
                           </div>
                           <div className="h-2 bg-gray-100 dark:bg-gray-700 rounded-full overflow-hidden">
                               <div 
                                 className="h-full bg-pathfinder-teal rounded-full transition-all duration-1000" 
                                 style={{ width: `${progress.completion_percent}%` }}
                               />
                           </div>
                       </div>
                       
                       <div className="h-40 w-full mb-4">
                           <ResponsiveContainer width="100%" height="100%">
                               <BarChart data={[
                                   { name: 'M1', val: 20 }, 
                                   { name: 'M2', val: 35 }, 
                                   { name: 'Now', val: progress.completion_percent },
                                   { name: 'Proj', val: progress.completion_percent + 15 } // Mock projection
                               ]}>
                                   <XAxis dataKey="name" fontSize={12} tickLine={false} axisLine={false} tick={{fill: '#9CA3AF'}} />
                                   <Tooltip cursor={{fill: 'transparent'}} contentStyle={{ borderRadius: '8px', border: 'none', boxShadow: '0 4px 6px -1px rgba(0, 0, 0, 0.1)' }} />
                                   <Bar dataKey="val" radius={[4, 4, 0, 0]}>
                                     {
                                        [0,1,2,3].map((entry, index) => (
                                          <Cell key={`cell-${index}`} fill={index === 3 ? '#E8A74F' : '#2BA8AE'} opacity={index === 3 ? 0.5 : 1} />
                                        ))
                                     }
                                   </Bar>
                               </BarChart>
                           </ResponsiveContainer>
                       </div>

                       <div className="space-y-3">
                           <p className="text-xs text-gray-500 dark:text-gray-400 leading-relaxed bg-gray-50 dark:bg-gray-800 p-3 rounded-lg border border-gray-100 dark:border-gray-700">
                               <Sparkles size={12} className="inline mr-1 text-pathfinder-gold" />
                               {progress.trajectory_assessment}
                           </p>
                           <h4 className="text-xs font-bold text-gray-400 uppercase mt-4">Next Focus</h4>
                           <p className="text-sm font-medium text-gray-800 dark:text-gray-200">{progress.next_30_days_focus}</p>
                       </div>
                   </div>
               ) : (
                   <div className="text-center text-gray-400 py-10">No progress data</div>
               )}
           </Card>

           {/* Stats / Quick Links - Now Dynamic */}
           <div className="grid grid-cols-2 gap-4">
               <div className="bg-pathfinder-charcoal dark:bg-gray-800 text-white p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                   <span className="text-3xl font-bold font-serif">{user.streak}</span>
                   <span className="text-xs text-gray-400 uppercase tracking-wide mt-1">Day Streak</span>
               </div>
               <div className="bg-white dark:bg-pathfinder-darksurface border border-gray-100 dark:border-gray-700 p-4 rounded-2xl flex flex-col items-center justify-center text-center">
                   <span className="text-3xl font-bold font-serif text-pathfinder-gold">{user.total_hours_learned}</span>
                   <span className="text-xs text-gray-400 uppercase tracking-wide mt-1">Hours Learned</span>
               </div>
           </div>
        </div>

      </div>
    </div>
  );
};

export default Dashboard;