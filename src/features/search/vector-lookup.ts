import { persistence } from "../../core/database/provider";
import { VectorUtility } from "../../core/ai/vector-utility";

export interface SearchMatch {
    id: string;
    name: string;
    details: string;
    relevance: number;
}

export class VectorLookup {
    static async findMatch(query: string, limit = 5): Promise<SearchMatch[]> {
        if (!persistence) {
            console.warn("Database connection is inactive. Vector lookup skipped.");
            return [];
        }

        const queryVector = await VectorUtility.generate(query);

        try {
            const { data, error } = await persistence.rpc("match_architecture_patterns", {
                query_embedding: queryVector,
                match_threshold: 0.3,
                match_count: limit,
            });

            if (error) {
                console.error("Vector RPC failed (ensure migrations were applied):", error.message);
                return [];
            }

            return (data || []).map((row: { id: string; title: string; description: string; similarity: number }) => ({
                id: row.id,
                name: row.title,
                details: row.description,
                relevance: row.similarity,
            }));
        } catch (err: any) {
            console.error("Vector search encounter error:", err.message);
            return [];
        }
    }

    static buildDesignContext(results: SearchMatch[]): string {
        if (!results.length) return "";

        const snippets = results.map(
            (item, index) =>
                `### Blueprint Reference ${index + 1}: ${item.name} (${(item.relevance * 100).toFixed(1)}%)\n${item.details}`
        );

        return `## Suggested System Architectures for Enrichment\nFollow these recommendations where relevant to improve the project's reliability and scalability.\n\n${snippets.join("\n\n")}`;
    }
}
