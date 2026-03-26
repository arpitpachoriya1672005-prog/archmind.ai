import { GoogleGenerativeAI } from "@google/generative-ai";

const AI_KEY = process.env.GEMINI_API_KEY;

export class VectorUtility {
    static async generate(content: string): Promise<number[]> {
        if (!AI_KEY) {
            throw new Error("Missing GEMINI_API_KEY for embedding generation.");
        }

        const engine = new GoogleGenerativeAI(AI_KEY);
        try {
            const processor = engine.getGenerativeModel({ model: "models/gemini-embedding-001" });
            const result = await processor.embedContent(content);
            return result.embedding.values;
        } catch (error: any) {
            console.error("Vector generation failed:", error.message);
            throw error;
        }
    }

    static async generateBulk(items: string[]): Promise<number[][]> {
        const results: number[][] = [];
        for (const item of items) {
            results.push(await this.generate(item));
        }
        return results;
    }
}
