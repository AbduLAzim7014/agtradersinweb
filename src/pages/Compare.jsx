import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { FaTimes } from "react-icons/fa";
import { useCompare } from "../context/CompareContext";
import { getProducts } from "../services/productService";
import { isVerifiedCatalogProduct } from "../storeStatus";

export default function Compare() {
  const { compareIds, removeCompare } = useCompare();
  const [catalog, setCatalog] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((products) => {
        if (active) setCatalog(products);
      })
      .catch((error) => {
        console.error("Unable to load products for comparison:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const productsById = new Map(
    catalog.map((product) => [String(product.id || product._id), product]),
  );
  const comparedProducts = compareIds
    .map((id) => productsById.get(id))
    .filter(Boolean);

  return (
    <main className="min-h-screen bg-[#F8F5EF] px-4 py-12 text-[#101F36]">
      <div className="mx-auto max-w-7xl">
        <p className="text-xs font-black uppercase tracking-[0.22em] text-[#956C20]">
          Compare real catalog details
        </p>
        <h1 className="ag-display mt-3 text-4xl">Product comparison</h1>
        {loading ? (
          <p className="mt-8 text-gray-600">Loading current products…</p>
        ) : comparedProducts.length === 0 ? (
          <div className="mt-8 rounded-2xl bg-white p-8 text-center shadow-sm">
            <p className="font-semibold text-gray-600">
              Choose products from the catalog to compare their listed details.
            </p>
            <Link
              to="/product"
              className="mt-5 inline-flex min-h-11 items-center rounded-full bg-[#101F36] px-6 text-sm font-bold text-white"
            >
              Browse products
            </Link>
          </div>
        ) : (
          <div className="mt-8 overflow-x-auto rounded-2xl border border-[#E8E1D2] bg-white shadow-sm">
            <table className="min-w-[700px] w-full border-collapse text-left">
              <thead>
                <tr>
                  <th className="w-40 p-4 text-xs uppercase tracking-wider text-gray-500">
                    Details
                  </th>
                  {comparedProducts.map((product) => (
                    <th
                      key={product.id || product._id}
                      className="min-w-52 border-l border-gray-100 p-4 align-top"
                    >
                      <div className="flex items-start justify-between gap-2">
                        <Link
                          to={`/product/${product.slug || product.id}`}
                          className="font-bold hover:text-[#956C20]"
                        >
                          {product.name}
                        </Link>
                        <button
                          type="button"
                          onClick={() =>
                            removeCompare(String(product.id || product._id))
                          }
                          aria-label={`Remove ${product.name} from comparison`}
                          className="rounded-full p-2 text-gray-500 hover:bg-gray-100"
                        >
                          <FaTimes />
                        </button>
                      </div>
                      <Link to={`/product/${product.slug || product.id}`}>
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="mt-3 h-36 w-full rounded-xl bg-[#F3F0E9] object-contain p-3"
                        />
                      </Link>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {[
                  ["Category", (product) => product.category || "Not listed"],
                  ["Material", (product) => product.material || "Not listed"],
                  [
                    "Dimensions",
                    (product) =>
                      [product.length, product.diameter]
                        .filter(Boolean)
                        .join(" · ") || "Not listed",
                  ],
                  [
                    "Price",
                    (product) =>
                      isVerifiedCatalogProduct(product)
                        ? `₹${product.price}`
                        : "Price on request",
                  ],
                  [
                    "Availability",
                    (product) =>
                      isVerifiedCatalogProduct(product)
                        ? Number(product.stock) > 0
                          ? `${product.stock} in stock`
                          : "Out of stock"
                        : "Being confirmed",
                  ],
                ].map(([label, getValue]) => (
                  <tr key={label} className="border-t border-gray-100">
                    <th className="p-4 text-sm font-bold text-gray-600">
                      {label}
                    </th>
                    {comparedProducts.map((product) => (
                      <td
                        key={`${product.id || product._id}-${label}`}
                        className="border-l border-gray-100 p-4 text-sm"
                      >
                        {getValue(product)}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </main>
  );
}
