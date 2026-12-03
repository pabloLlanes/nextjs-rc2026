import "./globals.css";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: "Front Next RC2026",
  description: "Frontend simple en Next.js que consume la API de productos",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="es">
      <body className="bg-gray-100 text-gray-800">
        <Navbar />
        <main className="max-w-5xl mx-auto my-8 px-4">{children}</main>
      </body>
    </html>
  );
}
