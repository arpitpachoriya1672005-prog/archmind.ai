import type { Metadata } from "next";
import { Inter } from "next/font/google";
import "./globals.css";
import { Toaster } from "@/components/ui/sonner";

const primaryFont = Inter({ subsets: ["latin"] });

export const metadata: Metadata = {
    title: "Structura - AI System Designer",
    description: "Transform natural language descriptions into production-ready system blueprints.",
};

export default function AppShell({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    return (
        <html lang="en" className="dark">
            <body className={`${primaryFont.className} min-h-screen bg-background text-foreground`}>
                <div className="flex flex-col min-h-screen">
                    <header className="sticky top-0 z-50 w-full border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
                        <div className="container flex h-16 items-center mx-auto px-4">
                            <div className="flex items-center gap-2 font-bold text-xl">
                                <svg
                                    xmlns="http://www.w3.org/2000/svg"
                                    viewBox="0 0 24 24"
                                    fill="none"
                                    stroke="currentColor"
                                    strokeWidth="2"
                                    strokeLinecap="round"
                                    strokeLinejoin="round"
                                    className="w-6 h-6 text-primary"
                                >
                                    <path d="M12 2L2 7l10 5 10-5-10-5z" />
                                    <path d="M2 17l10 5 10-5" />
                                    <path d="M2 12l10 5 10-5" />
                                </svg>
                                Structura
                            </div>
                        </div>
                    </header>
                    <main className="flex-1 flex flex-col">{children}</main>
                </div>
                <Toaster />
            </body>
        </html>
    );
}
