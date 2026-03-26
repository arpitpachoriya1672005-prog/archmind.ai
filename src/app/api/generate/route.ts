import { NextRequest, NextResponse } from "next/server";
import { constructProjectDesign } from "@/core/ai/design-engine";
import { persistence } from "@/core/database/provider";
import { VectorLookup } from "@/features/search/vector-lookup";

export const dynamic = "force-dynamic";

export async function POST(req: NextRequest) {
    try {
        const { brief } = await req.json();

        if (!brief) {
            return NextResponse.json(
                { error: "A brief description is missing." },
                { status: 400 }
            );
        }

        let designContext = "";
        try {
            const matches = await VectorLookup.findMatch(brief, 5);
            if (matches.length > 0) {
                designContext = VectorLookup.buildDesignContext(matches);
                console.log(
                    `Augmentation: Found ${matches.length} matches:`,
                    matches.map((m) => `${m.name} (${(m.relevance * 100).toFixed(1)}%)`).join(", ")
                );
            }
        } catch (searchErr) {
            console.warn("Context lookup bypassed due to error:", searchErr);
        }

        const draftedDesign = await constructProjectDesign(brief, designContext || undefined);

        let traceId = Date.now().toString();
        try {
            if (persistence) {
                const { data, error } = await persistence
                    .from("prompts")
                    .insert([{ prompt: brief, result: draftedDesign }])
                    .select()
                    .single();

                if (error) {
                    console.warn("Audit log save error:", error.message);
                } else if (data) {
                    traceId = data.id.toString();
                }
            }
        } catch (dbErr) {
            console.warn("Persistence fallback to memory state:", dbErr);
        }

        return NextResponse.json({ 
            id: traceId, 
            blueprint: draftedDesign 
        });
    } catch (err: any) {
        console.error("Critical Generation Failure:", err);
        return NextResponse.json(
            { error: err.message || "An internal error occurred during blueprint construction." },
            { status: 500 }
        );
    }
}
