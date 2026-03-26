"use client";

import { useEffect, useState, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import { MermaidRenderer } from "@/shared/components/MermaidRenderer";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Copy, FileCode2, Network, TableProperties, Download, LayoutTemplate, Layers, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { BlueprintSchema } from "@/core/database/provider";

export default function BlueprintViewer() {
    const params = useParams();
    const nav = useRouter();
    const designId = params.id as string;
    const [blueprint, setBlueprint] = useState<BlueprintSchema | null>(null);
    const [loading, setLoading] = useState(true);

    const hydrate = useCallback(() => {
        setLoading(true);
        try {
            const stored = localStorage.getItem(`blueprint_${designId}`);
            if (stored) {
                setBlueprint(JSON.parse(stored));
            }
        } catch (err) {
            console.error(err);
            toast.error("Could not load the blueprint from cache.");
        } finally {
            setLoading(false);
        }
    }, [designId]);

    useEffect(() => {
        hydrate();
    }, [hydrate]);

    const copyContent = async (content: string, label: string) => {
        try {
            await navigator.clipboard.writeText(content);
            toast.success(`${label} copied!`);
        } catch {
            toast.error("Clipboard access denied.");
        }
    };

    if (loading) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4 animate-in fade-in duration-1000">
                <div className="relative">
                    <div className="w-16 h-16 border-4 border-primary/30 rounded-full" />
                    <div className="w-16 h-16 border-4 border-primary border-t-transparent rounded-full animate-spin absolute top-0 left-0" />
                </div>
                <h2 className="text-2xl font-bold">Loading blueprint...</h2>
                <p className="text-muted-foreground max-w-md">
                    Retrieving your system design from local storage.
                </p>
            </div>
        );
    }

    if (!blueprint) {
        return (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center space-y-4">
                <h2 className="text-2xl font-bold text-destructive">Blueprint unavailable</h2>
                <p className="text-muted-foreground">
                    This design may have expired or was never persisted locally.
                </p>
                <Button onClick={() => nav.push("/")} variant="outline" className="gap-2">
                    <ArrowLeft className="w-4 h-4" /> Return to Studio
                </Button>
            </div>
        );
    }

    return (
        <div className="flex-1 w-full max-w-6xl mx-auto p-4 sm:p-6 lg:p-8 space-y-8 animate-in fade-in slide-in-from-bottom-8 duration-700">
            <div className="flex flex-col sm:flex-row justify-between items-start sm:items-end border-b pb-6 gap-4">
                <div>
                    <Button onClick={() => nav.push("/")} variant="ghost" size="sm" className="gap-1 mb-2 -ml-2 text-muted-foreground hover:text-foreground">
                        <ArrowLeft className="w-4 h-4" /> Back
                    </Button>
                    <h1 className="text-3xl font-bold flex items-center gap-3 mb-2">
                        <LayoutTemplate className="w-8 h-8 text-primary" />
                        System Blueprint
                    </h1>
                    <p className="text-muted-foreground">
                        Generated architecture tailored to your requirements.
                    </p>
                </div>
                <Button variant="outline" className="gap-2" onClick={() => copyContent(JSON.stringify(blueprint, null, 2), "Full JSON export")}>
                    <Download className="w-4 h-4" />
                    Export JSON
                </Button>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">

                <div className="lg:col-span-1 space-y-8">

                    <Card className="shadow-lg border-primary/20 bg-primary/5">
                        <CardHeader className="pb-3">
                            <CardTitle className="text-xl flex items-center gap-2">
                                <FileCode2 className="w-5 h-5 text-primary" />
                                Design Rationale
                            </CardTitle>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-invert max-w-none text-sm leading-relaxed whitespace-pre-wrap">
                                {blueprint.rationale}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-lg">
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Layers className="w-5 h-5 text-indigo-400" />
                                    Technology Stack
                                </CardTitle>
                                <Button variant="ghost" size="icon" onClick={() => copyContent(blueprint.stack, "Stack details")}>
                                    <Copy className="w-4 h-4 text-muted-foreground" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <div className="prose prose-invert max-w-none text-sm whitespace-pre-wrap">
                                {blueprint.stack}
                            </div>
                        </CardContent>
                    </Card>

                    <Card className="shadow-lg">
                        <CardHeader className="pb-3">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <FileCode2 className="w-5 h-5 text-orange-400" />
                                    Project Structure
                                </CardTitle>
                                <Button variant="ghost" size="icon" onClick={() => copyContent(blueprint.structure, "Project layout")}>
                                    <Copy className="w-4 h-4 text-muted-foreground" />
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent>
                            <pre className="text-xs text-muted-foreground overflow-x-auto bg-muted/50 p-4 rounded-md whitespace-pre-wrap">
                                {blueprint.structure}
                            </pre>
                        </CardContent>
                    </Card>

                </div>

                <div className="lg:col-span-2 space-y-8">

                    <Card className="shadow-xl overflow-hidden border-blue-500/20">
                        <CardHeader className="bg-muted/30 border-b pb-4">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Network className="w-5 h-5 text-blue-500" />
                                    Architecture Flow
                                </CardTitle>
                                <Button variant="outline" size="sm" className="gap-2" onClick={() => copyContent(blueprint.flowDiagram, "Mermaid source")}>
                                    <Copy className="w-4 h-4" /> Copy Mermaid
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <MermaidRenderer markup={blueprint.flowDiagram} />
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl overflow-hidden border-cyan-500/20">
                        <CardHeader className="bg-muted/30 border-b pb-4">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <TableProperties className="w-5 h-5 text-cyan-500" />
                                    Data Model
                                </CardTitle>
                                <Button variant="outline" size="sm" className="gap-2" onClick={() => copyContent(blueprint.dataSchema, "Schema source")}>
                                    <Copy className="w-4 h-4" /> Copy Mermaid
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="p-0">
                            <MermaidRenderer markup={blueprint.dataSchema} />
                        </CardContent>
                    </Card>

                    <Card className="shadow-xl border-indigo-500/20">
                        <CardHeader className="bg-muted/30 border-b pb-4">
                            <div className="flex justify-between items-center">
                                <CardTitle className="text-xl flex items-center gap-2">
                                    <Network className="w-5 h-5 text-indigo-500" />
                                    API Endpoints
                                </CardTitle>
                                <Button variant="outline" size="sm" className="gap-2" onClick={() => copyContent(blueprint.endpoints, "API routes")}>
                                    <Copy className="w-4 h-4" /> Copy Markdown
                                </Button>
                            </div>
                        </CardHeader>
                        <CardContent className="pt-6">
                            <div className="prose prose-invert max-w-none text-sm whitespace-pre-wrap">
                                {blueprint.endpoints}
                            </div>
                        </CardContent>
                    </Card>

                </div>
            </div>
        </div>
    );
}
