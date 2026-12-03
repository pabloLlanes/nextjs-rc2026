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
