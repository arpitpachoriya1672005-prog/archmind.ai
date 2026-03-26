import { GoogleGenerativeAI } from "@google/generative-ai";
import { BlueprintSchema } from "../database/provider";

const AI_API_KEY = process.env.GEMINI_API_KEY;
const MOCK_ENABLED = process.env.ENABLE_MOCK_FALLBACK === 'true';

const wait = (time: number) => new Promise((done) => setTimeout(done, time));

const PRESET_MOCK: BlueprintSchema = {
    rationale: "This design provides a robust distributed system optimized for heavy traffic. It uses a cloud-native serverless architecture with managed database services. The flow ensures high availability and disaster recovery with multi-region deployment strategies. Security is integrated at every layer using TLS termination and RBAC.",
    flowDiagram: "graph TD\n  WebClient[Frontend Client] --> Hub[API Gateway]\n  Hub --> CoreService[Business Logic Layer]\n  CoreService --> DataLayer[(Global DB)]\n  CoreService --> Queue[Message Hub]\n  Queue --> Analytics[Reporting Engine]",
    dataSchema: "erDiagram\n  ACCOUNT ||--o{ TRANSACTION : creates\n  TRANSACTION ||--|{ LOG : generates\n  ACCOUNT {\n    string uid\n    string email\n    string status\n  }\n  TRANSACTION {\n    string txnId\n    float amount\n  }",
    endpoints: "- GET /v1/status\n- POST /v1/account/create\n- GET /v1/catalog\n- POST /v1/transaction",
    stack: "- **Frontend**: React, Next.js\n- **Backend**: Go / Node.js\n- **DB**: PostgreSQL (Supabase)\n- **Infra**: AWS Lambda, RDS",
    structure: "app-root/\n├── core/\n├── features/\n├── shared/\n└── infra/"
};

async function executeDesignRequest(
    processor: any,
    query: string,
    limit = 3
): Promise<string> {
    for (let current = 0; current < limit; current++) {
        try {
            const out = await processor.generateContent(query);
            return out.response.text();
        } catch (err: any) {
            if (err.status === 429 || err.message?.includes("429")) {
                const backoff = Math.pow(2, current) * 1000 + Math.random() * 500;
                console.warn(`Throttled: retrying in ${Math.round(backoff)}ms...`);
                await wait(backoff);
                continue;
            }
            throw err;
        }
    }
    throw new Error("Maximum retry limit exceeded for AI request.");
}

export async function constructProjectDesign(
    userIdea: string,
    expertise?: string
): Promise<BlueprintSchema> {
    if (!AI_API_KEY && !MOCK_ENABLED) {
        throw new Error("Gemini API key is required but missing.");
    }

    const contextHeader = expertise
        ? `\n\n### Supplemental Context:\n${expertise}\n`
        : "";

    const directive = `You are a Senior Systems Architect. Respond only with JSON.
Required Schema:
{
  "rationale": "full text explanation",
  "flowDiagram": "mermaid diagram code",
  "dataSchema": "mermaid entity diagram",
  "endpoints": "api listing",
  "stack": "tech specifications",
  "structure": "folder tree"
}
${contextHeader}`;

    const prompt = `${directive}\n\nClient Brief: ${userIdea}`;

    try {
        if (!AI_API_KEY && MOCK_ENABLED) {
            console.log("Mocking operational: Returning fallback blueprint.");
            return PRESET_MOCK;
        }

        const engine = new GoogleGenerativeAI(AI_API_KEY!);
        const config = engine.getGenerativeModel({
            model: "gemini-2.0-flash",
            generationConfig: {
                temperature: 0.6,
                responseMimeType: "application/json",
            },
        });

        const raw = await executeDesignRequest(config, prompt);
        const cleanJson = raw.replace(/```json/g, "").replace(/```/g, "").trim();

        return JSON.parse(cleanJson) as BlueprintSchema;
    } catch (err: any) {
        console.error("Design Engine Error:", err.message);

        if (MOCK_ENABLED) {
            console.warn("Returning preset mock design due to failures.");
            return PRESET_MOCK;
        }

        throw new Error(`Architectural design failed: ${err.message}`);
    }
}
