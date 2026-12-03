"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL } from "@/lib/api";

export default function LoginPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const res = await fetch(`${API_URL}/auth/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        email: form.get("email"),
        password: form.get("password"),
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.message);
      return;
    }

    // Guardamos el token y el usuario para las próximas peticiones
    localStorage.setItem("token", data.token);
    localStorage.setItem("user", JSON.stringify(data.user));
    router.push("/");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-sm mx-auto flex flex-col gap-3 bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Login</h1>
      <input name="email" type="email" placeholder="Email" required className="p-2 border border-gray-300 rounded" />
      <input name="password" type="password" placeholder="Password" required className="p-2 border border-gray-300 rounded" />
      <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">Ingresar</button>
      {error && <p className="text-red-600">{error}</p>}
    </form>
  );
}
