"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { clearSession } from "@/lib/api";

export default function Navbar() {
  const router = useRouter();

  function handleLogout() {
    clearSession();
    router.push("/login");
  }

  return (
    <nav className="flex justify-between items-center px-8 py-4 bg-gray-800 text-white">
      <Link href="/" className="font-bold text-xl">🛒 Productos</Link>

      <div className="flex gap-4 items-center">
        <Link href="/products/new">Nuevo producto</Link>
        <Link href="/login">Login</Link>
        <Link href="/register">Registro</Link>
        <button onClick={handleLogout} className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">Salir</button>
      </div>
    </nav>
  );
}
