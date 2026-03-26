import { createClient, SupabaseClient } from "@supabase/supabase-js";

const DB_ENDPOINT = process.env.NEXT_PUBLIC_SUPABASE_URL;
const DB_API_KEY = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;

export interface BlueprintSchema {
    rationale: string;
    flowDiagram: string;
    dataSchema: string;
    endpoints: string;
    stack: string;
    structure: string;
}

export interface ProjectBlueprint {
    id: string;
    timestamp: string;
    requestQuery: string;
    output: BlueprintSchema;
}

const initializeClient = (): SupabaseClient | null => {
    if (!DB_ENDPOINT || !DB_API_KEY) {
        console.warn("Database credentials missing. Vector features will be limited.");
        return null;
    }
    return createClient(DB_ENDPOINT, DB_API_KEY);
};

export const persistence = initializeClient();
