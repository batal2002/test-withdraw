import type { Metadata } from "next";
import { Geist, Geist_Mono } from "next/font/google";
import "./globals.css";
import { SessionProvider } from "next-auth/react";
import { auth } from "@/auth/auth";
import { Header } from "@/components/Header";
import { siteConfig } from "@/config/siteConfig";

const geistSans = Geist({
    variable: "--font-geist-sans",
    subsets: ["latin"],
});

const geistMono = Geist_Mono({
    variable: "--font-geist-mono",
    subsets: ["latin"],
});

export const metadata: Metadata = {
    title: siteConfig.title,
    description: siteConfig.description,
};

export default async function RootLayout({
    children,
}: Readonly<{
    children: React.ReactNode;
}>) {
    const session = await auth();

    return (
        <html lang="en">
            <body
                className={`${geistSans.variable} ${geistMono.variable} antialiased min-h-screen`}
            >
                <SessionProvider session={session}>
                    <div className="flex min-h-screen flex-col justify-between">
                        <Header />
                        <main className={`flex-grow-1 flex-col max-w-[1024px] mx-auto px-[24px] `}>
                            {children}
                        </main>

                        <footer className={`w-full flex items-center justify-center py-3 `}>
                            <p>{siteConfig.description}</p>
                        </footer>
                    </div>
                </SessionProvider>
            </body>
        </html>
    );
}
