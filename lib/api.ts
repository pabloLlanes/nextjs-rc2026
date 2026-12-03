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
