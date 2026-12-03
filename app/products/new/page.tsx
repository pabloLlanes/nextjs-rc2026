"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { API_URL, getToken, getUser } from "@/lib/api";

export default function NewProductPage() {
  const [error, setError] = useState("");
  const router = useRouter();

  // Si no hay sesión, mandamos al usuario al login
  useEffect(() => {
    if (!getToken()) router.push("/login");
  }, [router]);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();

    const form = new FormData(e.currentTarget);

    const res = await fetch(`${API_URL}/product`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        Authorization: `Bearer ${getToken()}`, // el backend lo lee con verifyToken
      },
      body: JSON.stringify({
        name: form.get("name"),
        description: form.get("description"),
        price: Number(form.get("price")),
        stock: Number(form.get("stock")),
        image: form.get("image"),
        owner: getUser()?.id,
      }),
    });
    const data = await res.json();

    if (!res.ok) {
      setError(data.error || data.message);
      return;
    }

    router.push("/");
  }

  return (
    <form onSubmit={handleSubmit} className="max-w-sm mx-auto flex flex-col gap-3 bg-white p-8 rounded-lg shadow">
      <h1 className="text-2xl font-bold mb-4">Nuevo producto</h1>
      <input name="name" placeholder="Nombre" required className="p-2 border border-gray-300 rounded" />
      <textarea name="description" placeholder="Descripción" className="p-2 border border-gray-300 rounded" />
      <input name="price" type="number" min="0" placeholder="Precio" required className="p-2 border border-gray-300 rounded" />
      <input name="stock" type="number" min="0" placeholder="Stock" className="p-2 border border-gray-300 rounded" />
      <input name="image" placeholder="URL de la imagen (opcional)" className="p-2 border border-gray-300 rounded" />
      <button type="submit" className="px-4 py-2 rounded bg-blue-600 text-white hover:bg-blue-700 cursor-pointer">Crear producto</button>
      {error && <p className="text-red-600">{error}</p>}
    </form>
  );
}
