import { ChatOllama } from "@langchain/ollama";

export const llm = new ChatOllama({
  model: "minimax-m2.5:cloud",
  maxRetries: 2,
});

export const getGeneralGoal = async (
  userMessage: string,
): Promise<{ daysToComplete: number; goal: string }> => {
  const prompt = `
You are an AI Learning Goal Generator. Your task is to analyze the user's message and extract a clear, concise learning goal.

## Input:
User Message: "${userMessage}"

## Your Task:
1. Carefully analyze what the user wants to learn or achieve
2. Generate a general goal in simple, clear terms (2-5 words)
3. The goal should be specific enough to be understood but broad enough to cover the user's intent
4. Examples of good goals:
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
- Return ONLY the JSON, nothing else

Respond with the JSON only.
`;

  const response = await llm.invoke(prompt);

  return JSON.parse(response.content as string);
};

export const generateSyllabus = async ({
  daysToComplete,
  goal,
}: {
  daysToComplete: number;
  goal: string;
}) => {
  const prompt = `
You are an AI Learning Syllabus Generator. Your task is to create a structured learning plan for the given goal.

## Input:
- Goal: "${goal}"
- Days to Complete: ${daysToComplete}

## Your Task:
1. Analyze the goal and identify the key topics/concepts needed to achieve it
2. Distribute these topics across the given number of days
3. Each day should have 2-4 topics that are related and can be learned together
4. Progress should be logical - from basics to advanced
5. Topics should be practical and essential for achieving the goal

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

  return JSON.parse(response.content as string);
};

export const getResourceForTopics = async (topics: string | string[]) => {
  const topicList = Array.isArray(topics) ? topics.join(", ") : topics;

  const prompt = `
You are an AI Learning Resource Finder. Your task is to find the best free learning resources for the given topics.

## Input:
Topics: "${topicList}"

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
  },
  "Another Topic": {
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
  return JSON.parse(response.content as string);
};
