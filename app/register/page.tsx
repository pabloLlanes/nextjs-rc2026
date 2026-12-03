"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";

export default function RegisterPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault(); // evita que el formulario recargue la página

    // Leemos los inputs por su atributo "name"
    const form = new FormData(e.currentTarget);

    const res = await fetch(`${API_URL}/auth/register`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: form.get("name"),
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || data.message);
      return;
    }

    alert("Usuario creado. Ahora iniciá sesión.");
    router.push("/login");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-sm mx-auto flex flex-col gap-3 bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Registro</h1>
      <input name="name" placeholder="Nombre" required className="p-2 border border-gray-300 rounded" />
      <input name="email" type="email" placeholder="Email" required className="p-2 border border-gray-300 rounded" />
      <input name="password" type="password" placeholder="Password" required className="p-2 border border-gray-300 rounded" />
      <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">Crear cuenta</button>
      {error && <p className="text-red-600">{error}</p>}
    </form>
  );
}
