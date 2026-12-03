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
