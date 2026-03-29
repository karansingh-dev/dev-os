import "dotenv/config";

export const envVar = {
  PORT: process.env.PORT,
  JWT_SECRET: process.env.JWT_SECRET,

  // LLM Configuration
  LLM_PROVIDER: process.env.LLM_PROVIDER as "ollama" | "openai" | "google" | undefined,
  OPENAI_API_KEY: process.env.OPENAI_API_KEY,
  OPENAI_MODEL: process.env.OPENAI_MODEL,
  GOOGLE_API_KEY: process.env.GOOGLE_API_KEY,
  GOOGLE_MODEL: process.env.GOOGLE_MODEL,
  OLLAMA_MODEL: process.env.OLLAMA_MODEL,
};
