import { useMemo } from "react";
import ProductCard from "../pages/ProductCard";
import { getRecentlyViewedIds } from "../services/recentProducts";

export default function RecentlyViewedProducts({
  products = [],
  excludeId,
}) {
  const recentProducts = useMemo(() => {
    const productsById = new Map(
      products.map((product) => [String(product.id || product._id), product]),
    );
    return getRecentlyViewedIds()
      .filter((id) => id !== String(excludeId || ""))
      .map((id) => productsById.get(id))
      .filter(Boolean)
      .slice(0, 4);
  }, [excludeId, products]);

  if (!recentProducts.length) return null;

  return (
    <section className="mx-auto mt-16 max-w-7xl px-4" aria-labelledby="recently-viewed-heading">
      <h2
        id="recently-viewed-heading"
        className="mb-7 text-2xl font-black uppercase tracking-tight text-[#101F36]"
      >
        Recently viewed
      </h2>
      <div className="grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
        {recentProducts.map((product) => (
          <ProductCard key={product.id || product._id} product={product} />
        ))}
      </div>
    </section>
  );
}
