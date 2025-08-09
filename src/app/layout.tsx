import "./globals.css";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "AI Image Generator - Create Stunning Images with AI",
  description: "Transform your ideas into stunning images using advanced AI technology. Generate high-quality images from text prompts with our powerful AI image generator.",
  keywords: "AI image generator, text to image, stable diffusion, AI art, image generation",
  authors: [{ name: "AI Image Generator" }],
  viewport: "width=device-width, initial-scale=1",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body className="antialiased">
        {children}
      </body>
    </html>
  );
}
