"use client";

import { useEffect, useState } from "react";
import { API_URL } from "@/lib/api";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/types";

export default function HomePage() {
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Pedimos los productos una sola vez, cuando se muestra la página
  useEffect(() => {
    async function loadProducts() {
      try {
        const res = await fetch(`${API_URL}/products`);
        const data = await res.json();
        setProducts(data.products);
      } catch {
        setError("No se pudieron cargar los productos");
      }
      setLoading(false);
    }

    loadProducts();
  }, []);

  // Lo mismo, pero con .then en lugar de async/await:
  //
  // useEffect(() => {
  //   fetch(`${API_URL}/products`)
  //     .then((res) => res.json())
  //     .then((data) => setProducts(data.products))
  //     .catch(() => setError("No se pudieron cargar los productos"))
  //     .then(() => setLoading(false));
  // }, []);

  if (loading) return <p>Cargando productos...</p>;
  if (error) return <p className="text-red-600">{error}</p>;

  return (
    <>
      <h1 className="text-2xl font-bold mb-4">Productos</h1>

      {products.length === 0 && <p>Todavía no hay productos.</p>}

      <div className="grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))] gap-4">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </>
  );
}
