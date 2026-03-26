"use client";

import { useEffect, useState, useCallback } from "react";
import Link from "next/link";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { History, ArrowRight } from "lucide-react";

interface AuditEntry {
    traceId: string;
    brief: string;
    timestamp: string;
}

export default function AuditLogPage() {
    const [entries, setEntries] = useState<AuditEntry[]>([]);
    const [loading, setLoading] = useState(true);

    const loadEntries = useCallback(async () => {
        setLoading(true);
        try {
            const resp = await fetch("/api/history");
            if (resp.ok) {
                const body = await resp.json();
                setEntries(body.logs || []);
            }
        } catch (err) {
            console.error("Audit log retrieval failed:", err);
        } finally {
            setLoading(false);
        }
    }, []);

    useEffect(() => {
        loadEntries();
    }, [loadEntries]);

    const formatDate = (iso: string) => {
        const d = new Date(iso);
        return `${d.toLocaleDateString()} at ${d.toLocaleTimeString()}`;
    };

    return (
        <div className="flex-1 w-full max-w-4xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-4 duration-700">
            <div className="flex items-center gap-3 border-b pb-6">
                <History className="w-8 h-8 text-primary" />
                <div>
                    <h1 className="text-3xl font-bold">Design History</h1>
                    <p className="text-muted-foreground">Browse previously generated system blueprints.</p>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center p-12">
                    <div className="w-8 h-8 border-4 border-primary border-t-transparent rounded-full animate-spin" />
                </div>
            ) : entries.length === 0 ? (
                <Card className="bg-muted/30 border-dashed">
                    <CardContent className="flex flex-col items-center justify-center p-12 text-center space-y-4">
                        <History className="w-12 h-12 text-muted-foreground/50" />
                        <h3 className="text-xl font-medium">No blueprints found</h3>
                        <p className="text-muted-foreground">
                            You haven&apos;t created any designs yet, or the database connection is inactive.
                        </p>
                        <Button asChild className="mt-4">
                            <Link href="/">Create Blueprint <ArrowRight className="w-4 h-4 ml-2" /></Link>
                        </Button>
                    </CardContent>
                </Card>
            ) : (
                <div className="grid gap-4">
                    {entries.map((entry) => (
                        <Card key={entry.traceId} className="hover:border-primary/50 transition-colors group">
                            <Link href={`/result/${entry.traceId}`} className="block">
                                <CardContent className="p-6 flex justify-between items-center gap-4">
                                    <div className="space-y-1 overflow-hidden">
                                        <p className="font-medium truncate text-lg group-hover:text-primary transition-colors">
                                            &quot;{entry.brief}&quot;
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {formatDate(entry.timestamp)}
                                        </p>
                                    </div>
                                    <ArrowRight className="w-5 h-5 text-muted-foreground group-hover:text-primary group-hover:translate-x-1 transition-all flex-shrink-0" />
                                </CardContent>
                            </Link>
                        </Card>
                    ))}
                </div>
            )}
        </div>
    );
}
