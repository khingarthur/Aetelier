import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Atelier Grooming | A good cut, well considered",
  description:
    "A neighbourhood barbershop and grooming studio in Osu, Accra. Fresh cuts, clean shapes and good conversation.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
