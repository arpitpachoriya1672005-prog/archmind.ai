"use client";

import { useState, FormEvent } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, ArrowRight, Sparkles, Code2, Database, Layout } from "lucide-react";
import { toast } from "sonner";

const STARTER_IDEAS = [
    "Build a scalable ride-hailing platform like Uber",
    "Design real-time messaging infrastructure",
    "Create an e-commerce marketplace with microservices",
];

const FEATURE_HIGHLIGHTS = [
    {
        icon: Layout,
        label: "Visual Diagrams",
        detail: "Auto-generated Mermaid.js flow charts and architecture blueprints.",
        accent: "bg-blue-500/10 text-blue-500",
    },
    {
        icon: Database,
        label: "Data Models",
        detail: "Relational schemas and entity relationships mapped for your stack.",
        accent: "bg-cyan-500/10 text-cyan-500",
    },
    {
        icon: Code2,
        label: "API Definitions",
        detail: "Full REST endpoint layouts with methods, routes, and payloads.",
        accent: "bg-indigo-500/10 text-indigo-500",
    },
];

export default function LandingPage() {
    const [brief, setBrief] = useState("");
    const [processing, setProcessing] = useState(false);
    const nav = useRouter();

    const submitBrief = async (ev: FormEvent) => {
        ev.preventDefault();

        if (!brief.trim()) {
            toast.error("Provide a project description first.");
            return;
        }

        setProcessing(true);

        try {
            const response = await fetch("/api/generate", {
                method: "POST",
                headers: { "Content-Type": "application/json" },
                body: JSON.stringify({ brief }),
            });

            if (!response.ok) {
                const payload = await response.json();
                throw new Error(payload.error || "Blueprint generation failed.");
            }

            const payload = await response.json();

            if (typeof window !== "undefined") {
                localStorage.setItem(
                    `blueprint_${payload.id}`,
                    JSON.stringify(payload.blueprint)
                );
            }

            nav.push(`/result/${payload.id}`);
        } catch (err: unknown) {
            const msg = err instanceof Error ? err.message : "An unexpected error occurred.";
            toast.error(msg);
            setProcessing(false);
        }
    };

    return (
        <div className="flex-1 flex flex-col pt-12 pb-24 px-4 sm:px-6 lg:px-8 max-w-5xl mx-auto w-full">
            <div className="text-center mb-12 animate-in fade-in slide-in-from-bottom-4 duration-1000">
                <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-primary/10 text-primary mb-6 text-sm font-medium">
                    <Sparkles className="w-4 h-4" />
                    Powered by Gemini 2.0 Flash
                </div>
                <h1 className="text-4xl md:text-6xl font-extrabold tracking-tight mb-6 text-balance">
                    Architect Your System <br className="hidden md:block" />
                    <span className="text-transparent bg-clip-text bg-gradient-to-r from-blue-500 to-cyan-500">
                        Instantly
                    </span>
                </h1>
                <p className="text-xl text-muted-foreground max-w-2xl mx-auto text-balance">
                    Describe your product vision and receive a production-grade system blueprint complete with
                    architecture diagrams, data models, and API specifications.
                </p>
            </div>

            <div className="w-full max-w-3xl mx-auto mb-16 animate-in fade-in slide-in-from-bottom-8 duration-1000 delay-150 relative z-10">
                <Card className="border-2 shadow-xl shadow-primary/5 bg-background/60 backdrop-blur-xl">
                    <CardContent className="p-6 sm:p-8">
                        <form onSubmit={submitBrief} className="flex flex-col gap-4">
                            <div className="relative">
                                <Textarea
                                    placeholder="e.g., Build a scalable ride-hailing platform..."
                                    className="min-h-[160px] text-lg resize-none p-4 pb-12 focus-visible:ring-primary/50"
                                    value={brief}
                                    onChange={(ev) => setBrief(ev.target.value)}
                                    disabled={processing}
                                />
                                <div className="absolute bottom-4 right-4 text-xs text-muted-foreground">
                                    {brief.length} characters
                                </div>
                            </div>
                            <div className="flex flex-col sm:flex-row justify-between items-center gap-4">
                                <div className="flex flex-wrap gap-2">
                                    <span className="text-sm text-muted-foreground self-center mr-2">
                                        Quick start:
                                    </span>
                                    {STARTER_IDEAS.map((idea, idx) => (
                                        <button
                                            key={idx}
                                            type="button"
                                            onClick={() => setBrief(idea)}
                                            className="text-xs bg-muted hover:bg-muted/80 text-muted-foreground px-2 py-1 rounded transition-colors"
                                            disabled={processing}
                                        >
                                            {idea.substring(0, 20)}...
                                        </button>
                                    ))}
                                </div>
                                <Button
                                    size="lg"
                                    type="submit"
                                    disabled={processing || !brief.trim()}
                                    className="w-full sm:w-auto font-semibold gap-2 transition-all hover:scale-105"
                                >
                                    {processing ? (
                                        <>
                                            <Loader2 className="w-5 h-5 animate-spin" />
                                            Constructing Blueprint...
                                        </>
                                    ) : (
                                        <>
                                            Build Blueprint
                                            <ArrowRight className="w-5 h-5" />
                                        </>
                                    )}
                                </Button>
                            </div>
                        </form>
                    </CardContent>
                </Card>
            </div>

            <div className="grid md:grid-cols-3 gap-8 text-center animate-in fade-in slide-in-from-bottom-12 duration-1000 delay-300">
                {FEATURE_HIGHLIGHTS.map((feature) => (
                    <div key={feature.label} className="flex flex-col items-center gap-3">
                        <div className={`w-12 h-12 rounded-2xl ${feature.accent} flex items-center justify-center mb-2`}>
                            <feature.icon className="w-6 h-6" />
                        </div>
                        <h3 className="font-semibold text-lg">{feature.label}</h3>
                        <p className="text-sm text-muted-foreground">{feature.detail}</p>
                    </div>
                ))}
            </div>
        </div>
    );
}
