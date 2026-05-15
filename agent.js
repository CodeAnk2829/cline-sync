import { Agent } from "@cline/sdk";
import dotenv from "dotenv";
import path from "node:path";
import { fileURLToPath } from "node:url";

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, ".env") });


export const main = async (query) => {
    const apiKey = process.env.GOOGLE_GENERATIVE_AI_API_KEY;

    if (!apiKey) {
      throw new Error("GOOGLE_GENERATIVE_AI_API_KEY is missing. Add it to .env in the extension project root.");
    }

    const agent = new Agent({
      providerId: "gemini",
      modelId: "gemini-3.1-pro-preview",
      apiKey,
      maxIterations: 1,
    });
    
    agent.subscribe((event) => {
      if (event.type === "assistant-text-delta") {
        process.stdout.write(event.text ?? "")
      }
    });

    const result = await agent.run(query)
    console.log(result.outputText);
    return result.outputText;
}
