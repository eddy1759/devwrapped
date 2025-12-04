import { GoogleGenerativeAI } from "@google/generative-ai";
import { NextResponse } from "next/server";

const genAI = new GoogleGenerativeAI(process.env.GEMINI_API_KEY!);

const FALLBACK_ROASTS: Record<string, string> = {
  "AI Engineer": "You're just wrapping the LLM API and calling it 'Engineering', aren't you?",
  "React": "Another useEffect dependency array missing? Typical.",
  "Next.js": "Enjoying your server components or are you still debugging hydration errors?",
  "Backend": "You probably think CSS is a programming language error.",
  "Python": "Still fighting with indentation? Classic.",
  "JavaScript": "node_modules so big it has its own gravitational pull.",
  "TypeScript": "'any' is not a type system. Try again.",
  "default": "You coded so much this year even the AI is tired of analyzing it."
};

interface DevStats {
  topLanguages: Array<{ name: string; percentage: number }>;
  detectedFramework?: { name: string };
  totalCommits: number;
  longestStreak: number;
  starsReceived: number;
  commitMessages: Array<{ message: string }>;
  isNightOwl: boolean;
  peakHour: number;
}

async function generateAISummary(stats: DevStats, timeoutMs: number = 4000): Promise<string> {
  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), timeoutMs);

  try {
    const model = genAI.getGenerativeModel({ 
        model: "gemini-1.5-flash",
        // @ts-ignore - The SDK types might lag behind, but this option exists
        requestOptions: { signal: controller.signal } 
    });
    
    const prompt = `
      You are a sarcastic, witty developer personality (like Silicon Valley HBO). Analyze these developer stats for 2025 and roast this developer in two sentences, witty sentence based on these stats:.
      - Framework: ${stats.detectedFramework?.name}
      - Top Language: ${stats.topLanguages[0]?.name}
      - Longest Streak: ${stats.longestStreak}
      - Commits: ${stats.totalCommits}
      - Vibe: ${stats.isNightOwl ? "Night Owl" : "Early Bird"}
      - Peak Hour: ${stats.peakHour}:00
      - Stars Received: ${stats.starsReceived}
      - Best Commit: "${stats.commitMessages[0]?.message}"
      
      Make it bite-sized (under 25 words). Be sarcastic.
    `;

    const result = await model.generateContent(prompt);
    clearTimeout(timeoutId);
    
    const text = result.response.text().trim();
    if (!text) throw new Error("Empty response");
    return text;
    
  } catch (error) {
    clearTimeout(timeoutId);
    throw error;
  }
}


function getIntelligentFallback(stats: DevStats): string {
  const topLang = stats.topLanguages[0]?.name;
  const framework = stats.detectedFramework?.name;
  
  if (framework && FALLBACK_ROASTS[framework]) return FALLBACK_ROASTS[framework];
  if (topLang && FALLBACK_ROASTS[topLang]) return FALLBACK_ROASTS[topLang];
  if (stats.totalCommits < 50) return "Those commit numbers looking kinda sus. Taking 'work-life balance' a bit too literally?";
  
  return FALLBACK_ROASTS["default"];
}

export async function POST(req: Request) {
  let stats: DevStats | null = null;
  
  try {
    const body = await req.json();
    stats = body.stats;
    
    if (!stats?.topLanguages) throw new Error("Invalid stats");

    const summary = await generateAISummary(stats, 4000); // 4s timeout
    
    return NextResponse.json({ summary, source: "ai" });

  } catch (error) {
    console.error("AI Fallback triggered:", error);
    
    const fallback = stats ? getIntelligentFallback(stats) : FALLBACK_ROASTS["default"];
    return NextResponse.json({ summary: fallback, source: "fallback" });
  }
}