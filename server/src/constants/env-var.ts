import "dotenv/config";

export const envVar = {
  PORT: process.env.PORT,
 OPENAI_API_KEY: process.env.OPENAI_API_KEY,
 JWT_SECRET:process.env.JWT_SECRET
};
