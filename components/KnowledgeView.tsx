import React, { useEffect, useState } from 'react';
import { UserContext, LearningRoadmap, GapAnalysis } from '../types';
import { geminiService } from '../services/geminiService';
import Card from './Card';
import { BookOpen, Map, Target, AlertCircle, Loader2, CheckCircle } from 'lucide-react';

interface KnowledgeViewProps {
  user: UserContext;
}

const KnowledgeView: React.FC<KnowledgeViewProps> = ({ user }) => {
  const [roadmap, setRoadmap] = useState<LearningRoadmap | null>(null);
  const [gaps, setGaps] = useState<GapAnalysis | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      if (geminiService.hasKey()) {
        try {
          const [rm, gp] = await Promise.all([
            geminiService.generateLearningRoadmap(user),
            geminiService.detectKnowledgeGaps(user)
          ]);
          setRoadmap(rm);
          setGaps(gp);
        } catch (e) {
          console.error(e);
        } finally {
          setLoading(false);
        }
      }
    };
    fetchData();
  }, [user]);

  if (!geminiService.hasKey()) return <div className="p-10 text-center">API Key Required</div>;

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center h-full min-h-[50vh]">
        <Loader2 className="animate-spin text-pathfinder-teal mb-4" size={40} />
        <p className="text-gray-500 font-medium">Architecting your knowledge path...</p>
      </div>
    );
  }

  return (
    <div className="p-6 max-w-6xl mx-auto space-y-8 animate-fadeIn">
      <div className="mb-8">
        <h1 className="font-serif text-3xl font-bold text-pathfinder-charcoal">Knowledge Architecture</h1>
        <p className="text-gray-500 mt-2">Your systematic path to mastering your goals.</p>
      </div>

      {gaps && (
        <Card className="bg-gradient-to-r from-red-50 to-white border-red-100">
          <div className="flex items-start gap-4">
             <div className="bg-red-100 p-2 rounded-full text-red-500 mt-1"><AlertCircle size={24} /></div>
             <div>
                <h3 className="text-lg font-bold text-gray-800 mb-2">Critical Knowledge Gaps Detected</h3>
                <p className="text-gray-600 mb-4">To achieve "{user.goals[0]}", you need to bridge these gaps immediately:</p>
                <div className="grid gap-3 md:grid-cols-2">
                  {gaps.critical_gaps?.map((gap, i) => (
                    <div key={i} className="bg-white p-3 rounded-lg border border-red-100 shadow-sm">
                      <div className="flex justify-between items-center mb-1">
                        <span className="font-bold text-gray-800">{gap.skill}</span>
                        <span className="text-xs font-bold uppercase text-red-500 px-2 py-0.5 bg-red-50 rounded-full">{gap.priority}</span>
                      </div>
                      <p className="text-sm text-gray-500">{gap.why_critical}</p>
                    </div>
                  ))}
                </div>
                <div className="mt-4 pt-4 border-t border-red-100 flex items-center gap-2">
                   <span className="text-sm font-bold text-gray-500">Recommended Next Step:</span>
                   <span className="text-sm font-bold text-pathfinder-teal">{gaps.next_topic}</span>
                </div>
             </div>
          </div>
        </Card>
      )}

      <div>
        <h2 className="text-xl font-bold text-pathfinder-charcoal mb-4 flex items-center gap-2">
           <Map size={24} className="text-pathfinder-gold" /> Learning Roadmap
        </h2>
        <div className="space-y-6">
          {roadmap?.phases?.map((phase, i) => (
            <div key={i} className="relative pl-8 border-l-2 border-dashed border-gray-200 last:border-0 pb-8 last:pb-0">
               <div className="absolute -left-3.5 top-0 w-7 h-7 rounded-full bg-pathfinder-teal text-white flex items-center justify-center font-bold text-sm shadow-md z-10">
                 {phase.phase_number}
               </div>
               <Card className="hover:shadow-md transition-shadow">
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-4">
                     <div>
                        <h3 className="font-bold text-xl text-gray-800">{phase.focus}</h3>
                        <p className="text-sm text-pathfinder-teal font-medium uppercase tracking-wide">Months {i * 3 + 1}-{i * 3 + phase.duration_months}</p>
                     </div>
                  </div>
                  
                  <div className="grid md:grid-cols-2 gap-6">
                     <div>
                        <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">Outcomes</h4>
                        <ul className="space-y-2">
                           {phase.learning_outcomes?.map((outcome, idx) => (
                              <li key={idx} className="flex gap-2 text-sm text-gray-600">
                                 <CheckCircle size={16} className="text-pathfinder-gold shrink-0 mt-0.5" />
                                 {outcome}
                              </li>
                           ))}
                        </ul>
                     </div>
                     <div>
                        <h4 className="text-sm font-bold text-gray-400 uppercase mb-2">Resources</h4>
                        <div className="flex flex-wrap gap-2">
                           {phase.resources?.books?.map((book, b) => (
                              <span key={b} className="px-3 py-1 bg-gray-50 border border-gray-200 rounded-full text-xs text-gray-600">{book}</span>
                           ))}
                           {phase.resources?.videos?.map((vid, v) => (
                              <span key={v} className="px-3 py-1 bg-blue-50 border border-blue-100 rounded-full text-xs text-blue-600">{vid}</span>
                           ))}
                        </div>
                     </div>
                  </div>
               </Card>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default KnowledgeView;