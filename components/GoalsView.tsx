import React, { useEffect, useState } from 'react';
import { UserContext, GoalProgress } from '../types';
import { geminiService } from '../services/geminiService';
import Card from './Card';
import { Target, TrendingUp, Trophy, ArrowRight, Loader2, BarChart2 } from 'lucide-react';
import { BarChart, Bar, XAxis, Tooltip, ResponsiveContainer, Cell } from 'recharts';

interface GoalsViewProps {
  user: UserContext;
}

const GoalsView: React.FC<GoalsViewProps> = ({ user }) => {
  const [progress, setProgress] = useState<GoalProgress | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchProgress = async () => {
      if (geminiService.hasKey()) {
        try {
          const p = await geminiService.trackProgress(user);
          setProgress(p);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchProgress();
  }, [user]);

  if (!geminiService.hasKey()) return <div className="p-10 text-center">API Key Required</div>;
  if (loading) return <div className="flex h-full items-center justify-center"><Loader2 className="animate-spin text-pathfinder-teal" size={40} /></div>;

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-8 animate-fadeIn">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
           <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal">Goal Trajectory</h1>
           <p className="text-gray-500 mt-1">Real-time probability assessment of your ambitions.</p>
        </div>
        <div className="bg-white px-4 py-2 rounded-xl shadow-sm border border-gray-100 flex items-center gap-2">
            <Trophy size={20} className="text-pathfinder-gold" />
            <span className="font-bold text-gray-800">Probability: {progress ? Math.round(progress.probability_of_success * 100) : 0}%</span>
        </div>
      </div>

      {progress && (
        <div className="grid md:grid-cols-3 gap-6">
           <Card className="md:col-span-2">
              <h2 className="text-xl font-bold text-gray-800 mb-6">{progress.goal}</h2>
              
              <div className="mb-8">
                  <div className="flex justify-between text-sm mb-2">
                      <span className="font-medium text-gray-500">Completion Status</span>
                      <span className="font-bold text-pathfinder-teal">{progress.completion_percent}%</span>
                  </div>
                  <div className="h-4 bg-gray-100 rounded-full overflow-hidden">
                      <div 
                        className="h-full bg-gradient-to-r from-pathfinder-teal to-cyan-400 rounded-full transition-all duration-1000"
                        style={{ width: `${progress.completion_percent}%` }}
                      />
                  </div>
              </div>

              <div className="bg-gray-50 p-6 rounded-xl border border-gray-100 mb-6">
                 <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider mb-2">AI Assessment</h4>
                 <p className="text-gray-700 leading-relaxed font-medium">"{progress.trajectory_assessment}"</p>
              </div>

              <div className="space-y-4">
                 <h4 className="font-bold text-sm text-gray-400 uppercase tracking-wider">Strategic Recommendations</h4>
                 {progress.recommendations?.map((rec, i) => (
                    <div key={i} className="flex items-start gap-3 p-3 bg-white border border-gray-100 rounded-lg hover:border-pathfinder-teal/50 transition-colors">
                       <div className="mt-1 text-pathfinder-teal"><ArrowRight size={16} /></div>
                       <p className="text-gray-700 text-sm">{rec}</p>
                    </div>
                 ))}
              </div>
           </Card>

           <div className="space-y-6">
              <Card title="Wins to Celebrate" icon={<TrendingUp size={20} />}>
                  <ul className="space-y-3">
                     {progress.wins_to_celebrate?.map((win, i) => (
                        <li key={i} className="flex gap-3 text-sm text-gray-600">
                           <div className="w-6 h-6 rounded-full bg-green-100 text-green-600 flex items-center justify-center shrink-0">
                             <Target size={14} />
                           </div>
                           {win}
                        </li>
                     ))}
                  </ul>
              </Card>

              <Card className="bg-pathfinder-charcoal text-white">
                  <h3 className="font-serif text-lg font-bold text-white mb-2">Next 30 Days Focus</h3>
                  <div className="w-10 h-1 bg-pathfinder-gold mb-4 rounded-full" />
                  <p className="text-gray-300 text-sm leading-relaxed">
                     {progress.next_30_days_focus}
                  </p>
              </Card>
           </div>
        </div>
      )}
    </div>
  );
};

export default GoalsView;