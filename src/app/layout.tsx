import type { Metadata, Viewport } from "next";
import { Inter } from "next/font/google";
import "./globals.css";

const inter = Inter({
  variable: "--font-inter",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cadastro de Membros · IEAD GO",
  description: "Cadastro de membros da Igreja Evangélica Assembleia de Deus em Goiás.",
  icons: { icon: "/logo.png" },
};

export const viewport: Viewport = {
  themeColor: "#eaf3fc",
  width: "device-width",
  initialScale: 1,
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="pt-BR" className={`${inter.variable} h-full antialiased`}>
      <body className="min-h-full flex flex-col bg-fundo text-texto">{children}</body>
    </html>
  );
}
