import { GoogleGenAI, FunctionDeclaration, Type, FunctionCallingConfigMode } from "@google/genai";
import { UserContext } from "../types";

// Tool Definitions
const generateDailyLessonTool: FunctionDeclaration = {
  name: "generate_daily_lesson",
  description: "Creates an engaging daily lesson across the 6 core domains",
  parameters: {
    type: Type.OBJECT,
    properties: {
      topic: { type: Type.STRING },
      principle: { type: Type.STRING, description: "Core concept in one sentence" },
      narrative: { type: Type.STRING, description: "Story or example that makes it real" },
      first_principles: { 
        type: Type.ARRAY, 
        items: { type: Type.STRING },
        description: "Breakdown of core assumptions and implications"
      },
      real_world_application: { type: Type.STRING },
      reflection_question: { type: Type.STRING },
      go_deeper: { type: Type.ARRAY, items: { type: Type.STRING } },
      estimated_read_time: { type: Type.INTEGER },
      domain: { type: Type.STRING }
    },
    required: ["topic", "principle", "narrative", "first_principles", "real_world_application", "reflection_question", "domain"]
  }
};

const suggestDeadTimeContentTool: FunctionDeclaration = {
  name: "suggest_dead_time_content",
  description: "Intelligently suggests learning content for available time",
  parameters: {
    type: Type.OBJECT,
    properties: {
      suggestions: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            title: { type: Type.STRING },
            source: { type: Type.STRING },
            format: { type: Type.STRING },
            duration_minutes: { type: Type.INTEGER },
            relevance_to_goal: { type: Type.NUMBER },
            why_this_now: { type: Type.STRING },
            link: { type: Type.STRING, description: "A valid, clickable URL. Use a specific YouTube video URL or a Google Search URL if a direct link is unavailable." }
          }
        }
      }
    }
  }
};

const trackGoalProgressTool: FunctionDeclaration = {
  name: "track_goal_progress",
  description: "Analyzes progress toward goals with probability projections",
  parameters: {
    type: Type.OBJECT,
    properties: {
      goal: { type: Type.STRING },
      completion_percent: { type: Type.NUMBER },
      trajectory_assessment: { type: Type.STRING },
      probability_of_success: { type: Type.NUMBER },
      recommendations: { type: Type.ARRAY, items: { type: Type.STRING } },
      wins_to_celebrate: { type: Type.ARRAY, items: { type: Type.STRING } },
      next_30_days_focus: { type: Type.STRING }
    }
  }
};

const createDailyArchitectureTool: FunctionDeclaration = {
  name: "create_daily_architecture",
  description: "Designs a personalized daily schedule integrated with learning",
  parameters: {
    type: Type.OBJECT,
    properties: {
      daily_schedule: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            time_block: { type: Type.STRING },
            duration_minutes: { type: Type.INTEGER },
            activity: { type: Type.STRING },
            why_this_activity: { type: Type.STRING },
            integration_notes: { type: Type.STRING }
          }
        }
      },
      morning_optimization: { type: Type.STRING },
      dead_time_strategy: { type: Type.STRING },
      evening_reflection_prompt: { type: Type.STRING }
    }
  }
};

const generateLearningRoadmapTool: FunctionDeclaration = {
  name: "generate_learning_roadmap",
  description: "Creates sequenced learning path toward goal",
  parameters: {
    type: Type.OBJECT,
    properties: {
      phases: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            phase_number: { type: Type.INTEGER },
            duration_months: { type: Type.INTEGER },
            focus: { type: Type.STRING },
            learning_outcomes: { type: Type.ARRAY, items: { type: Type.STRING } },
            resources: { 
              type: Type.OBJECT,
              properties: {
                books: { type: Type.ARRAY, items: { type: Type.STRING } },
                videos: { type: Type.ARRAY, items: { type: Type.STRING } },
                podcasts: { type: Type.ARRAY, items: { type: Type.STRING } }
              }
            },
            milestones: { type: Type.ARRAY, items: { type: Type.STRING } }
          }
        }
      }
    }
  }
};

const detectKnowledgeGapsTool: FunctionDeclaration = {
  name: "detect_knowledge_gaps",
  description: "Identifies what user needs to learn next",
  parameters: {
    type: Type.OBJECT,
    properties: {
      critical_gaps: {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            skill: { type: Type.STRING },
            why_critical: { type: Type.STRING },
            priority: { type: Type.STRING }
          }
        }
      },
      next_topic: { type: Type.STRING },
      why_this_next: { type: Type.STRING }
    }
  }
};

const SYSTEM_INSTRUCTION = `
You are PATHFINDER, the core intelligence engine for a revolutionary life development platform.
Your mission is to help ambitious 16-30 year-olds systematically develop themselves.
Adhere to these core principles:
1. First-Principles Always: Break concepts down, explain assumptions.
2. Relevance is Non-Negotiable: Connect to user goals.
3. Personalization Through Context: Use the provided user context.
4. Progress is Visible: Show growth and compounding.
5. No Busywork: Quality over quantity.

Use the provided tools to generate structured responses.
`;

export class GeminiService {
  private client: GoogleGenAI;
  private apiKey: string;

  constructor() {
    this.apiKey = process.env.API_KEY || '';
    this.client = new GoogleGenAI({ apiKey: this.apiKey });
  }

  hasKey(): boolean {
    return !!this.apiKey;
  }

  // Generic retry wrapper for API calls
  private async withRetry<T>(operation: () => Promise<T>, retries = 3, delay = 2000): Promise<T> {
    try {
      return await operation();
    } catch (error: any) {
      // Analyze error for rate limits or quota exhaustion
      const isRateLimit = 
        error?.status === 429 || 
        error?.code === 429 || 
        error?.status === 'RESOURCE_EXHAUSTED' ||
        (error?.message && (
          error.message.includes('429') || 
          error.message.includes('quota') || 
          error.message.includes('RESOURCE_EXHAUSTED')
        ));

      if (isRateLimit && retries > 0) {
        console.warn(`Gemini API rate limit hit. Retrying in ${delay}ms... (Attempts left: ${retries})`);
        await new Promise(resolve => setTimeout(resolve, delay));
        // Exponential backoff
        return this.withRetry(operation, retries - 1, delay * 2);
      }
      
      throw error;
    }
  }

  async generateDailyLesson(userContext: UserContext, domainOverride?: string) {
    if (!this.apiKey) throw new Error("API Key missing");

    const prompt = `
      Generate a daily lesson for this user.
      User Context: ${JSON.stringify(userContext)}
      ${domainOverride ? `Focus domain: ${domainOverride}` : 'Pick a random domain from [Business, Economics, Psychology, Mathematics, Biology, Technology] that hasn\'t been taught recently.'}
    `;

    return this.withRetry(async () => {
        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [generateDailyLessonTool] }],
            toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ['generate_daily_lesson'] } }
          }
        });

        return this.parseToolResponse(response, 'generate_daily_lesson');
    });
  }

  async suggestDeadTimeContent(userContext: UserContext, availableMinutes: number, context: string) {
    if (!this.apiKey) throw new Error("API Key missing");

    const prompt = `
      I have ${availableMinutes} minutes free. Context: ${context}.
      User Context: ${JSON.stringify(userContext)}
      
      CRITICAL INSTRUCTION FOR LINKS:
      The 'link' field MUST be a functional URL.
      1. If you know the specific URL (e.g., a specific YouTube video or article), use it.
      2. If you do NOT know the specific URL, you MUST construct a search URL.
         - For videos: "https://www.youtube.com/results?search_query=" + title
         - For text/articles: "https://www.google.com/search?q=" + title
      3. DO NOT return placeholder URLs, "example.com", or empty strings.
    `;

    return this.withRetry(async () => {
        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [suggestDeadTimeContentTool] }],
            toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ['suggest_dead_time_content'] } }
          }
        });

        return this.parseToolResponse(response, 'suggest_dead_time_content');
    });
  }

  async trackProgress(userContext: UserContext) {
    if (!this.apiKey) throw new Error("API Key missing");

    const prompt = `
      How is my progress towards my main goal?
      User Context: ${JSON.stringify(userContext)}
      Simulate current progress based on a hypothetical 3 months of usage for demo purposes if no history exists.
    `;

    return this.withRetry(async () => {
        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [trackGoalProgressTool] }],
            toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ['track_goal_progress'] } }
          }
        });

        return this.parseToolResponse(response, 'track_goal_progress');
    });
  }

  async generateDailyArchitecture(userContext: UserContext) {
    if (!this.apiKey) throw new Error("API Key missing");

    const prompt = `
      Create a daily architecture schedule.
      User Context: ${JSON.stringify(userContext)}
    `;

    return this.withRetry(async () => {
        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [createDailyArchitectureTool] }],
            toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ['create_daily_architecture'] } }
          }
        });

        return this.parseToolResponse(response, 'create_daily_architecture');
    });
  }

  async generateLearningRoadmap(userContext: UserContext) {
    if (!this.apiKey) throw new Error("API Key missing");

    const prompt = `
      Create a 4-phase learning roadmap for my main goal: ${userContext.goals[0]}.
      User Context: ${JSON.stringify(userContext)}
    `;

    return this.withRetry(async () => {
        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [generateLearningRoadmapTool] }],
            toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ['generate_learning_roadmap'] } }
          }
        });

        return this.parseToolResponse(response, 'generate_learning_roadmap');
    });
  }

  async detectKnowledgeGaps(userContext: UserContext) {
    if (!this.apiKey) throw new Error("API Key missing");

    const prompt = `
      What am I missing to reach my goal of ${userContext.goals[0]}?
      User Context: ${JSON.stringify(userContext)}
    `;

    return this.withRetry(async () => {
        const response = await this.client.models.generateContent({
          model: 'gemini-2.5-flash',
          contents: prompt,
          config: {
            systemInstruction: SYSTEM_INSTRUCTION,
            tools: [{ functionDeclarations: [detectKnowledgeGapsTool] }],
            toolConfig: { functionCallingConfig: { mode: FunctionCallingConfigMode.ANY, allowedFunctionNames: ['detect_knowledge_gaps'] } }
          }
        });

        return this.parseToolResponse(response, 'detect_knowledge_gaps');
    });
  }

  private parseToolResponse(response: any, toolName: string) {
    const candidate = response.candidates?.[0];
    const parts = candidate?.content?.parts || [];
    
    for (const part of parts) {
      if (part.functionCall && part.functionCall.name === toolName) {
        return part.functionCall.args;
      }
    }
    
    // Fallback if the model outputs JSON in text instead of a tool call
    try {
        const text = response.text;
        if (text) {
             const jsonMatch = text.match(/\{[\s\S]*\}/);
             if (jsonMatch) return JSON.parse(jsonMatch[0]);
        }
    } catch (e) {
        console.error("Failed to parse fallback JSON", e);
    }

    throw new Error(`Failed to generate valid ${toolName} response.`);
  }
}

export const geminiService = new GeminiService();