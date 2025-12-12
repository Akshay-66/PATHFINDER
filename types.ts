export interface UserContext {
  id: string; // Unique ID for persistence
  name: string;
  email?: string; // Optional for guests
  isGuest: boolean;
  age: number;
  goals: string[];
  learning_style: 'visual' | 'auditory' | 'text' | 'kinesthetic';
  available_time_minutes: number;
  learning_history: string[];
  pain_points: string[];
  current_focus?: string;
  
  // Stats
  streak: number;
  total_hours_learned: number;
  last_login_date: string;
  
  // Preferences
  theme: 'light' | 'dark';
}

export interface DailyLesson {
  topic: string;
  principle: string;
  narrative: string;
  first_principles: string[];
  real_world_application: string;
  reflection_question: string;
  go_deeper: string[];
  estimated_read_time: number;
  domain: string;
}

export interface DeadTimeSuggestion {
  title: string;
  source: string;
  format: string;
  duration_minutes: number;
  relevance_to_goal: number;
  why_this_now: string;
  link: string;
}

export interface GoalProgress {
  goal: string;
  completion_percent: number;
  trajectory_assessment: string;
  probability_of_success: number;
  recommendations: string[];
  wins_to_celebrate: string[];
  next_30_days_focus: string;
}

export interface ScheduleBlock {
  time_block: string;
  duration_minutes: number;
  activity: string;
  why_this_activity: string;
  integration_notes: string;
}

export interface DailyArchitecture {
  daily_schedule: ScheduleBlock[];
  morning_optimization: string;
  dead_time_strategy: string;
  evening_reflection_prompt: string;
}

export interface RoadmapPhase {
  phase_number: number;
  duration_months: number;
  focus: string;
  learning_outcomes: string[];
  resources: {
    books?: string[];
    videos?: string[];
    podcasts?: string[];
  };
  milestones: string[];
}

export interface LearningRoadmap {
  phases: RoadmapPhase[];
}

export interface KnowledgeGap {
  skill: string;
  why_critical: string;
  priority: 'immediate' | 'soon' | 'later';
}

export interface GapAnalysis {
  critical_gaps: KnowledgeGap[];
  next_topic: string;
  why_this_next: string;
}