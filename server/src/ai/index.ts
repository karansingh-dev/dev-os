import { ChatGoogleGenerativeAI } from "@langchain/google-genai";
import { envVar } from "../constants/env-var.js";
import { Tool } from "@langchain/core/tools";

const llm = new ChatGoogleGenerativeAI({
  model: "gemini-2.5-flash",
  temperature: 0,
  maxRetries: 2,
  apiKey: envVar.GOOGLE_API_KEY!,
});

const aiMsg = await llm.invoke([
  [
    "system",
    "You are a helpful assistant that sugggests topics for a given progrramming language.",
  ],
  ["human", "I want to learn backend programming."],
]);
aiMsg;
console.log(aiMsg.content);

