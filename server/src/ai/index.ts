import { ChatOllama } from "@langchain/ollama";
import { ChatOpenAI } from "@langchain/openai";
import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { envVar } from "../constants/env-var.js";
import type { BaseChatModel } from "@langchain/core/language_models/chat_models";

function createLLM(): BaseChatModel {
  const provider = envVar.LLM_PROVIDER ?? "ollama";

  switch (provider) {
    case "openai":
      return new ChatOpenAI({
        model: envVar.OPENAI_MODEL ?? "gpt-4o-mini",
        apiKey: envVar.OPENAI_API_KEY,
        maxRetries: 2,
      });
    case "google":
      return new ChatGoogleGenerativeAI({
        model: envVar.GOOGLE_MODEL ?? "gemini-1.5-flash",
        apiKey: envVar.GOOGLE_API_KEY ?? "",
        maxRetries: 2,
      });
    case "ollama":
    default:
      return new ChatOllama({
        model: envVar.OLLAMA_MODEL ?? "minimax-m2.5:cloud",
        maxRetries: 2,
      });
  }
}

export const llm = createLLM();

function sanitizeJsonString(raw: string): string {
  let cleaned = raw.trim();
  const fenceMatch = cleaned.match(/```(?:json)?\s*([\s\S]*?)```/);
  if (fenceMatch?.[1]) {
    cleaned = fenceMatch[1].trim();
  }
  cleaned = cleaned.replace(/^[^{[]*/, "").replace(/[^}\]]*$/, "");
  return cleaned;
}

function safeParse<T>(raw: string, fallback: T): T {
  try {
    const cleaned = sanitizeJsonString(raw);
    return JSON.parse(cleaned) as T;
  } catch {
    console.error("Failed to parse LLM response:", raw.slice(0, 500));
    return fallback;
  }
}

export interface UserContext {
  interests: string[];
  skills: string[];
}

export const getGeneralGoal = async (
  userMessage: string,
  userContext?: UserContext,
): Promise<{ daysToComplete: number; goal: string }> => {
  const fallback = { daysToComplete: 30, goal: "Learn Something New" };

  const profileSection = userContext && (userContext.interests.length > 0 || userContext.skills.length > 0)
    ? `
## Learner Profile:
- Interests: ${userContext.interests.length > 0 ? userContext.interests.join(", ") : "Not specified"}
- Existing Skills: ${userContext.skills.length > 0 ? userContext.skills.join(", ") : "Not specified"}
`
    : "";

  try {
    const prompt = `
You are an AI Learning Goal Generator. Your task is to analyze the user's message and extract a clear, concise learning goal.

## Input:
User Message: "${userMessage}"
${profileSection}
## Your Task:
1. Carefully analyze what the user wants to learn or achieve
2. Generate a general goal in simple, clear terms (2-5 words)
3. The goal should be specific enough to be understood but broad enough to cover the user's intent
${profileSection ? "4. Consider the learner's existing skills — if they already know related technologies, adjust the timeline (fewer days) and lean the goal toward advancing rather than starting from scratch\n5. Consider their interests to make the goal more relevant and engaging" : ""}

## Good Goal Examples:
- "Learn Python Programming"
- "Master Frontend Development"
- "Understand Data Structures"
- "Build Web Applications"
- "Learn Machine Learning Basics"

## Output Format:
Return a JSON object with the following structure:
{
  "daysToComplete": 30,
  "goal": "Your generated goal here"
}

## Rules:
- Keep the goal concise (2-5 words maximum)
- Make it clear and understandable
- Focus on the main skill/topic, not the details
- daysToComplete should be a realistic number (7-90)${profileSection ? "\n- If the user already has relevant skills, use a shorter timeline" : ""}
- Return ONLY the JSON, nothing else

Respond with the JSON only.
`;

    const response = await llm.invoke(prompt);
    const content = typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

    const parsed = safeParse<{ daysToComplete: number; goal: string }>(content, fallback);

    if (!parsed.goal || typeof parsed.goal !== "string") {
      return fallback;
    }
    if (!parsed.daysToComplete || typeof parsed.daysToComplete !== "number" || parsed.daysToComplete < 1) {
      parsed.daysToComplete = 30;
    }

    return parsed;
  } catch (error) {
    console.error("getGeneralGoal failed:", error);
    return fallback;
  }
};

export const generateSyllabus = async ({
  daysToComplete,
  goal,
  userContext,
}: {
  daysToComplete: number;
  goal: string;
  userContext?: UserContext;
}): Promise<Record<string, string[]>> => {
  const fallback: Record<string, string[]> = {};
  for (let i = 1; i <= Math.min(daysToComplete, 30); i++) {
    fallback[String(i)] = [`Study ${goal} - Part ${i}`];
  }

  const profileSection = userContext && (userContext.interests.length > 0 || userContext.skills.length > 0)
    ? `
## Learner Profile:
- Interests: ${userContext.interests.length > 0 ? userContext.interests.join(", ") : "Not specified"}
- Existing Skills: ${userContext.skills.length > 0 ? userContext.skills.join(", ") : "Not specified"}
`
    : "";

  try {
    const prompt = `
You are an AI Learning Syllabus Generator. Your task is to create a structured learning plan for the given goal.

## Input:
- Goal: "${goal}"
- Days to Complete: ${daysToComplete}
${profileSection}
## Your Task:
1. Analyze the goal and identify the key topics/concepts needed to achieve it
2. Distribute these topics across the given number of days
3. Each day should have 2-4 topics that are related and can be learned together
4. Progress should be logical - from basics to advanced
5. Topics should be practical and essential for achieving the goal
${profileSection ? `6. IMPORTANT: Adapt the syllabus to the learner's background:
   - Skip basics the learner already knows based on their existing skills
   - Leverage their known technologies (e.g., if they know JavaScript and are learning React, skip JS fundamentals)
   - Connect topics to their interests where possible to keep them engaged
   - Focus more time on genuinely new concepts rather than reviewing familiar ground` : ""}

## Output Format:
Return a JSON object where:
- Keys = day numbers (1, 2, 3, ... ${daysToComplete})
- Values = array of topics (strings) to learn that day

Example format:
{
  "1": ["Topic A", "Topic B"],
  "2": ["Topic C", "Topic D"],
  "3": ["Topic E"],
  ...
}

## Rules:
- Each day must have at least 2 topics
- Maximum 4 topics per day
- Topics should be action-oriented (e.g., "Learn X", "Build Y", "Understand Z")
- Keep topics concise (2-4 words each)
- Return ONLY valid JSON, no additional text

Respond with the JSON only.
`;

    const response = await llm.invoke(prompt);
    const content = typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

    const parsed = safeParse<Record<string, string[]>>(content, fallback);

    if (!parsed || typeof parsed !== "object" || Object.keys(parsed).length === 0) {
      return fallback;
    }

    for (const [key, value] of Object.entries(parsed)) {
      if (!Array.isArray(value) || value.length === 0) {
        parsed[key] = [`Study ${goal} - Day ${key}`];
      }
    }

    return parsed;
  } catch (error) {
    console.error("generateSyllabus failed:", error);
    return fallback;
  }
};

export const getResourceForTopics = async (
  topics: string | string[],
): Promise<Record<string, { article: string; video: string; website: string }>> => {
  const topicList = Array.isArray(topics) ? topics : [topics];
  const topicStr = topicList.join(", ");

  const fallback: Record<string, { article: string; video: string; website: string }> = {};
  for (const topic of topicList) {
    fallback[topic] = {
      article: `https://developer.mozilla.org/en-US/search?q=${encodeURIComponent(topic)}`,
      video: `https://www.youtube.com/results?search_query=${encodeURIComponent(topic + " tutorial")}`,
      website: `https://www.google.com/search?q=${encodeURIComponent(topic + " learn free")}`,
    };
  }

  try {
    const prompt = `
You are an AI Learning Resource Finder. Your task is to find the best free learning resources for the given topics.

## Input:
Topics: "${topicStr}"

## Your Task:
1. For each topic provided, find high-quality free learning resources
2. For each topic, return:
   - One article/tutorial URL
   - One video URL (YouTube preferred)
   - One interactive website URL (like documentation, practice platform, or interactive tutorial)

## Output Format:
Return a JSON object with topics as keys and resource objects as values:

{
  "Topic Name": {
    "article": "https://...",
    "video": "https://...",
    "website": "https://..."
  }
}

## Rules:
- Only use free, accessible resources
- Prefer well-known, reliable sources (MDN, W3Schools, freeCodeCamp, YouTube, etc.)
- Article: Blog posts, tutorials, or documentation
- Video: Educational video tutorial (YouTube)
- Website: Interactive tutorials, official docs, or practice platforms
- Return ONLY valid JSON, no additional text

Respond with the JSON only.
`;

    const response = await llm.invoke(prompt);
    const content = typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

    const parsed = safeParse(content, fallback);

    if (!parsed || typeof parsed !== "object" || Object.keys(parsed).length === 0) {
      return fallback;
    }

    return parsed;
  } catch (error) {
    console.error("getResourceForTopics failed:", error);
    return fallback;
  }
};

export const generateBuildInPublicContent = async ({
  goal,
  day,
  topics,
  notes,
}: {
  goal: string;
  day: number;
  topics: string[];
  notes: string[];
}): Promise<{ linkedin: string; twitter: string }> => {
  const topicStr = topics.join(", ");
  const fallback: { linkedin: string; twitter: string } = {
    linkedin: `Day ${day} of my ${goal} journey!\n\nToday I covered: ${topicStr}.\n\nKeep learning, keep growing.\n\n#BuildInPublic #DevOS #LearningInPublic`,
    twitter: `Day ${day} of #${goal.replace(/\s+/g, "")}: Learned ${topicStr}. Keep pushing! #BuildInPublic #DevOS`,
  };

  try {
    const notesContext =
      notes.length > 0
        ? `\n\nLearner's Notes:\n${notes.map((n, i) => `${i + 1}. ${n}`).join("\n")}`
        : "";

    const prompt = `
You are an AI Content Writer for developers who are building in public. Your task is to generate engaging social media posts about what a developer learned today.

## Context:
- Learning Journey Goal: "${goal}"
- Day: ${day}
- Topics Covered: ${topicStr}${notesContext}

## Your Task:
Generate TWO versions of a "build in public" post:

1. **LinkedIn post**: Professional, informative, 3-5 short paragraphs. Share what was learned, key takeaways, and a reflection. Use a conversational but professional tone. Include relevant hashtags at the end. Do NOT use emojis excessively — max 2-3 total.

2. **Twitter/X post**: Concise, punchy, max 280 characters. Capture the essence of what was learned. Include 2-3 hashtags. Should feel authentic and developer-friendly.

## Output Format:
Return a JSON object:
{
  "linkedin": "Your LinkedIn post here...",
  "twitter": "Your Twitter post here..."
}

## Rules:
- Write from the first-person perspective ("I", "my")
- Make it sound authentic, not robotic
- If notes are provided, incorporate specific learnings from them
- Focus on the value and insights, not just listing topics
- LinkedIn post should have line breaks between paragraphs (use \\n\\n)
- Twitter post must be under 280 characters including hashtags
- Return ONLY valid JSON, no additional text

Respond with the JSON only.
`;

    const response = await llm.invoke(prompt);
    const content = typeof response.content === "string"
      ? response.content
      : JSON.stringify(response.content);

    const parsed = safeParse<{ linkedin: string; twitter: string }>(content, fallback);

    if (!parsed.linkedin || typeof parsed.linkedin !== "string") {
      parsed.linkedin = fallback.linkedin;
    }
    if (!parsed.twitter || typeof parsed.twitter !== "string") {
      parsed.twitter = fallback.twitter;
    }

    return parsed;
  } catch (error) {
    console.error("generateBuildInPublicContent failed:", error);
    return fallback;
  }
};
