import { NextResponse } from "next/server";
import { persistence } from "@/core/database/provider";

export const dynamic = "force-dynamic";

export async function GET() {
    try {
        if (!persistence) {
            return NextResponse.json({ logs: [] });
        }

        const { data, error } = await persistence
            .from("prompts")
            .select("id, created_at, prompt")
            .order("created_at", { ascending: false })
            .limit(25);

        if (error) {
            console.warn("Database audit retrieval error:", error.message);
            return NextResponse.json({ logs: [] });
        }

        return NextResponse.json({ 
            logs: (data || []).map(row => ({
                traceId: row.id,
                timestamp: row.created_at,
                brief: row.prompt
            }))
        });
    } catch (err) {
        console.error("Audit API Error:", err);
        return NextResponse.json({ logs: [] });
    }
}
