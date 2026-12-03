# Guía: Frontend en Next.js + TypeScript que consume la API

App en **Next.js (App Router)** con **TypeScript** que usa el backend `api-node-rc2026`.

| Pantalla | Ruta | Endpoint del backend |
|---|---|---|
| Listado de productos | `/` | `GET /api/products` |
| Registro | `/register` | `POST /api/auth/register` |
| Login | `/login` | `POST /api/auth/login` |
| Crear producto | `/products/new` | `POST /api/product` (con token) |

**Requisitos:** Node.js 20 o superior y el backend corriendo en `http://localhost:5000` (con `cors()`).

**Conceptos rápidos**

- Cada carpeta dentro de `app/` es una ruta y su `page.tsx` es lo que se muestra: `app/login/page.tsx` → `/login`.
- `layout.tsx` envuelve a todas las páginas. Ahí va la barra de navegación.
- `"use client"` va en la primera línea si el componente usa `useState`, `useEffect`, eventos o `localStorage`.
- Un `type` de TypeScript describe la forma de un objeto. El `?` en `image?: string` indica que el campo es opcional.

---

## Paso 1 – Crear el proyecto

Parados en la carpeta **que contiene** al backend:

```bash
npx create-next-app@latest front-next-rc2026 --ts --app --eslint --tailwind --no-src-dir --import-alias "@/*" --use-npm --yes
cd front-next-rc2026
rm app/page.module.css public/*.svg
mkdir -p types lib components app/login app/register app/products/new
echo "NEXT_PUBLIC_API_URL=http://localhost:5000/api" > .env.local
```

Con `--tailwind`, `create-next-app` ya instala **Tailwind CSS** y lo deja configurado (ver Paso 9).

La última línea crea **`.env.local`** con la URL del backend. El prefijo `NEXT_PUBLIC_` hace que la variable llegue al navegador.

Estructura final:

```
front-next-rc2026/
├── .env.local
├── types/index.ts            ← todos los tipos
├── lib/api.ts                ← URL de la API + sesión
├── components/Navbar.tsx
├── components/ProductCard.tsx
└── app/
    ├── layout.tsx
    ├── globals.css
    ├── page.tsx              ← /
    ├── register/page.tsx     ← /register
    ├── login/page.tsx        ← /login
    └── products/new/page.tsx ← /products/new
```

---

## Paso 2 – `types/index.ts`

```ts
// Todos los tipos del proyecto: la forma de los datos que usa el backend

export type User = {
  id: string;
  name: string;
  email: string;
};

export type Product = {
  _id: string;
  name: string;
  description: string;
  price: number;
  stock: number;
  image?: string;
  owner?: { name: string };
};
```

---

## Paso 3 – `lib/api.ts`

```ts
import type { User } from "@/types";

// URL base del backend. Se toma de .env.local (NEXT_PUBLIC_ hace que llegue al navegador)
export const API_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000/api";

// Sesión: el token y el usuario se guardan en localStorage al hacer login
export function getToken() {
  return localStorage.getItem("token");
}

export function getUser(): User | null {
  const user = localStorage.getItem("user");
  return user ? JSON.parse(user) : null;
}

export function clearSession() {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
}
```

`localStorage` solo guarda texto: por eso el usuario se guarda con `JSON.stringify` y se lee con `JSON.parse`.

---

## Paso 4 – `app/layout.tsx` y `components/Navbar.tsx`

En `app/layout.tsx`, reemplazar todo el contenido:

```tsx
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
```

Crear `components/Navbar.tsx`:

```tsx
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
```

---

## Paso 5 – Listado: `app/page.tsx`

Reemplazar todo el contenido:

```tsx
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
```

- `useEffect` con `[]` se ejecuta **una sola vez**. No acepta una función `async`, por eso declaramos `loadProducts` adentro y la llamamos.

Crear `components/ProductCard.tsx` (la tarjeta de un producto):

```tsx
import Image from "next/image";
import type { Product } from "@/types";

type Props = {
  product: Product;
};

export default function ProductCard({ product }: Props) {
  return (
    <article className="bg-white p-4 rounded-lg shadow flex flex-col gap-2">
      {product.image && (
        <Image
          src={product.image}
          alt={product.name}
          width={300}
          height={150}
          unoptimized
          className="w-full h-[150px] object-cover rounded"
        />
      )}
      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <p><strong>${product.price}</strong> · Stock: {product.stock}</p>
      {product.owner && <small>Creado por: {product.owner.name}</small>}
    </article>
  );
}
```

- Cada producto se dibuja con el componente `ProductCard`, que recibe el producto por **props**. La `key` va en el componente que devuelve el `map`, no adentro de la tarjeta.
- `<Image>` es el componente de imágenes de Next. Con `unoptimized` usa la URL tal cual, así funciona con imágenes de cualquier sitio sin configurar nada.

---

## Paso 6 – Registro: `app/register/page.tsx`

```tsx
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
```

- `new FormData(e.currentTarget)` lee el formulario: `form.get("email")` devuelve el valor del input con `name="email"`.
- `fetch` **no** da error con un 400 o 401: por eso se revisa `res.ok`.

---

## Paso 7 – Login: `app/login/page.tsx`

```tsx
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
```

El token y el usuario quedan en `localStorage` (se ven en **DevTools → Application → Local Storage**).

---

## Paso 8 – Crear producto: `app/products/new/page.tsx`

```tsx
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
```

- El `useEffect` **protege la página**: si no hay token, redirige a `/login`.
- El token viaja en el header `Authorization: Bearer <token>`.
- Los inputs devuelven texto: precio y stock se convierten con `Number()`.

---

## Paso 9 – Estilos con Tailwind CSS

No escribimos CSS propio: cada elemento lleva sus estilos en `className` con las **clases utilitarias** de Tailwind (ya están puestas en el código de los pasos anteriores).

`app/globals.css` queda con una sola línea:

```css
@import "tailwindcss";
```

Y `next.config.ts` tiene el loader de Tailwind para Turbopack (`create-next-app --tailwind` lo agrega solo):

```ts
const nextConfig: NextConfig = {
  turbopack: {
    rules: {
      "*.css": {
        loaders: ["@tailwindcss/turbopack"],
      },
    },
  },
};
```

> Si el proyecto se creó **sin** Tailwind: `npm install -D tailwindcss @tailwindcss/turbopack`, agregar el bloque de arriba en `next.config.ts` y dejar `globals.css` solo con el `@import`.

Clases que más usamos:

| Clase | Qué hace |
|---|---|
| `flex`, `flex-col`, `gap-4`, `items-center`, `justify-between` | Flexbox |
| `grid grid-cols-[repeat(auto-fill,minmax(220px,1fr))]` | Grilla que acomoda las tarjetas solas |
| `p-4`, `px-8`, `py-2`, `mx-auto`, `mb-4` | Padding y margin |
| `max-w-sm`, `max-w-5xl`, `w-full`, `h-[150px]` | Anchos y altos (`[...]` = valor a medida) |
| `bg-white`, `bg-blue-600`, `text-white`, `text-red-600` | Colores |
| `rounded`, `rounded-lg`, `shadow`, `border` | Bordes y sombras |
| `hover:bg-blue-700` | Estilo al pasar el mouse |

---

## Paso 10 – Probar

Levantar el backend (`npm run dev` en `api-node-rc2026`) y el front (`npm run dev` en `front-next-rc2026`), y abrir `http://localhost:3000`:

1. Se ve el listado.
2. **Registro** → crear un usuario → redirige a Login.
3. **Login** → redirige al inicio.
4. **Nuevo producto** → completar y enviar → aparece en el listado.
5. **Salir** → si se entra a `/products/new`, redirige a Login.

---

## Errores comunes

| Síntoma | Solución |
|---|---|
| "No se pudieron cargar los productos" | Levantar el backend y revisar la URL en `.env.local` |
| Error de **CORS** en la consola | Agregar `app.use(cors())` en el `app.js` del backend |
| Cambié `.env.local` y no toma el valor | Cortar con `Ctrl + C` y volver a correr `npm run dev` |
| VS Code dice `Cannot find module '@/...'` | `Cmd/Ctrl + Shift + P` → **TypeScript: Restart TS Server** |
| `401` al crear producto | Salir y volver a hacer login |
