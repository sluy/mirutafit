import type { Metadata } from "next";
import { Fraunces, Lora, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const jakarta = Plus_Jakarta_Sans({
  variable: "--font-jakarta",
  subsets: ["latin"],
  display: "swap",
});

const fraunces = Fraunces({
  variable: "--font-fraunces",
  subsets: ["latin"],
  display: "swap",
});

const lora = Lora({
  variable: "--font-lora",
  subsets: ["latin"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "MiRutaFit · +40 kg menos a mi propio ritmo | Libro DEJAR DE ESPERAR",
  description:
    "Mentalidad real, perspectivas honestas y herramientas gratuitas detrás de un cambio físico de más de 40 kg sin carreras ni dietas mágicas. Conoce el libro DEJAR DE ESPERAR.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="es"
      data-scroll-behavior="smooth"
      className={`${jakarta.variable} ${fraunces.variable} ${lora.variable} h-full antialiased`}
    >
      <body className="min-h-dvh flex flex-col selection:bg-terracotta/20 selection:text-ink">
        {children}
      </body>
    </html>
  );
}
