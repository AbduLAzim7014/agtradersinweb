import React, { useState, useMemo, useEffect } from "react";
import { useParams, useLocation, Link } from "react-router-dom";
import ProductCard from "../pages/ProductCard";
import { getProducts } from "../services/productService";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBalanceScale,
  FaFilter,
  FaSearch,
  FaTimes,
  FaBoxOpen,
} from "react-icons/fa";
import { products as localProducts } from "./BlogData/BlogData";
import { isCatalogVerified, isVerifiedCatalogProduct } from "../storeStatus";
import { useCompare } from "../context/CompareContext";

export default function Products() {
  const { category: categoryParam } = useParams();
  const location = useLocation();
  const urlParams = new URLSearchParams(location.search);
  const urlSearchQuery = urlParams.get("search") || "";
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("All");
  const [sortBy, setSortBy] = useState("newest");
  const [searchQuery, setSearchQuery] = useState(urlSearchQuery);
  const [priceRange, setPriceRange] = useState([0, 5000]); // Optimized range
  const [inStockOnly, setInStockOnly] = useState(true);
  const { compareIds } = useCompare();
  const catalogVerified =
    isCatalogVerified &&
    products.length > 0 &&
    products.every(isVerifiedCatalogProduct);

  // Initial Data Fetch
  useEffect(() => {
    const fetchProducts = async () => {
      setLoading(true);
      try {
        const fetched = await getProducts();
        const catalog = fetched && fetched.length > 0 ? fetched : localProducts;
        setProducts(catalog);
        const maxPrice = catalog.reduce(
          (highest, product) => Math.max(highest, Number(product.price) || 0),
          0,
        );
        if (maxPrice > 0) setPriceRange([0, Math.ceil(maxPrice)]);
      } catch (error) {
        console.error("Fetch error, using local data:", error);
        setProducts(localProducts);
      } finally {
        setLoading(false);
      }
    };
    fetchProducts();
  }, []);

  // Extract unique categories
  const categories = useMemo(() => {
    const unique = Array.from(
      new Set(products.map((p) => p.category).filter(Boolean)),
    );
    return ["All", ...unique];
  }, [products]);

  // Sync category from URL params
  useEffect(() => {
    if (categoryParam) {
      const decoded = categoryParam.replace(/-/g, " ");
      const matched = categories.find(
        (c) => c.toLowerCase() === decoded.toLowerCase(),
      );
      setSelectedCategory(matched || "All");
    } else {
      setSelectedCategory("All");
    }
  }, [categoryParam, categories]);

  useEffect(() => {
    setSearchQuery(urlSearchQuery);
  }, [urlSearchQuery]);

  // Main Filtering and Sorting Logic
  const filteredProducts = useMemo(() => {
    let filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === "All" || product.category === selectedCategory;
      const searchableText = [
        product.name,
        product.category,
        product.material,
        product.description,
        ...(Array.isArray(product.features) ? product.features : []),
      ]
        .filter(Boolean)
        .join(" ")
        .toLowerCase();
      const matchesSearch = searchableText.includes(searchQuery.trim().toLowerCase());
      const matchesPrice =
        !catalogVerified ||
        (Number(product.price) >= priceRange[0] &&
          Number(product.price) <= priceRange[1]);
      const matchesStock =
        inStockOnly && catalogVerified ? product.stock > 0 : true;

      return (
        matchesCategory &&
        matchesSearch &&
        matchesPrice &&
        matchesStock
      );
    });

    const sortMethods = {
      "price-low": (a, b) => a.price - b.price,
      "price-high": (a, b) => b.price - a.price,
      newest: (a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0),
    };

    const sorted = [...filtered];
    const activeSort = catalogVerified ? sortBy : "newest";
    return sortMethods[activeSort]
      ? sorted.sort(sortMethods[activeSort])
      : sorted;
  }, [
    products,
    selectedCategory,
    sortBy,
    searchQuery,
    priceRange,
    inStockOnly,
    catalogVerified,
  ]);

  const handleResetFilters = () => {
    setSelectedCategory("All");
    setSearchQuery("");
    const maxPrice = products.reduce(
      (highest, product) => Math.max(highest, Number(product.price) || 0),
      0,
    );
    setPriceRange([0, Math.max(5000, Math.ceil(maxPrice))]);
    setInStockOnly(true);
    setSortBy("newest");
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-4">
          <div className="w-12 h-12 border-4 border-orange-500 border-t-transparent rounded-full animate-spin"></div>
          <p className="text-gray-500 font-medium animate-pulse">
            Loading amazing products...
          </p>
        </div>
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      className="min-h-screen bg-gray-50 pb-20"
    >
      {/* Hero Section */}
      <div className="relative overflow-hidden bg-[#101F36] py-14 text-white shadow-lg sm:py-18">
        <div className="absolute inset-0 ag-grain opacity-70" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 text-center">
          <p className="mb-3 text-[10px] font-black uppercase tracking-[0.24em] text-[#D6A84B]">AG Traders · Since 1985</p>
          <motion.h1
            initial={{ y: -20 }}
            animate={{ y: 0 }}
            className="ag-display mb-3 text-4xl sm:text-5xl"
          >
            Wooden kitchenware, thoughtfully chosen.
          </motion.h1>
          <p className="mx-auto max-w-2xl text-sm leading-6 text-white/65 sm:text-base">
            Browse the current AG Traders collection of belans, chaklas and traditional kitchen tools.
          </p>
          {!catalogVerified && (
            <p className="mx-auto mt-5 max-w-xl rounded-xl border border-[#D6A84B]/30 bg-white/5 px-4 py-3 text-xs leading-5 text-[#E9D39B]">
              Catalog prices and stock are being confirmed. Contact us for current availability.
            </p>
          )}
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 py-8">
        {/* Search Bar */}
        <div className="relative mb-8 max-w-2xl mx-auto">
          <FaSearch className="absolute left-4 top-1/2 -translate-y-1/2 text-gray-400" />
          <input
            type="text"
            placeholder="Search by name, material or use..."
            aria-label="Search products by name, material or use"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-12 py-4 border-none rounded-2xl focus:ring-2 focus:ring-orange-500 outline-none shadow-md text-gray-700 transition-all"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-gray-400 hover:text-orange-600"
            >
              <FaTimes />
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
          {/* Sidebar Filters */}
          <aside className="lg:col-span-1 space-y-6">
            <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
              <div className="flex items-center justify-between mb-6">
                <h2 className="text-xl font-bold text-gray-800 flex items-center gap-2">
                  <FaFilter className="text-orange-600 text-sm" /> Filters
                </h2>
                <button
                  onClick={handleResetFilters}
                  className="text-xs font-bold text-orange-600 hover:underline"
                >
                  Reset All
                </button>
              </div>

              {/* Categories */}
              <div className="mb-8">
                <h3 className="text-sm font-bold text-gray-400 uppercase tracking-widest mb-4">
                  Categories
                </h3>
                <div className="flex flex-col gap-1">
                  {categories.map((cat) => (
                    <button
                      key={cat}
                      onClick={() => setSelectedCategory(cat)}
                      className={`text-left px-4 py-2.5 rounded-xl transition-all text-sm font-medium ${
                        selectedCategory === cat
                          ? "bg-orange-600 text-white shadow-md shadow-orange-200"
                          : "text-gray-600 hover:bg-orange-50"
                      }`}
                    >
                      {cat}
                    </button>
                  ))}
                </div>
              </div>

              <div className="mb-8 border-t border-gray-100 pt-6">
                <h3 className="mb-4 text-sm font-bold uppercase tracking-widest text-gray-400">
                  Price range
                </h3>
                <div className="grid grid-cols-2 gap-3">
                  <label className="text-xs font-semibold text-gray-500">
                    Min (₹)
                    <input
                      type="number"
                      min="0"
                      max={priceRange[1]}
                      value={priceRange[0]}
                      disabled={!catalogVerified}
                      onChange={(event) =>
                        setPriceRange(([_, max]) => [
                          Math.max(0, Number(event.target.value) || 0),
                          max,
                        ])
                      }
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800"
                    />
                  </label>
                  <label className="text-xs font-semibold text-gray-500">
                    Max (₹)
                    <input
                      type="number"
                      min="0"
                      max={Math.max(priceRange[1], 5000)}
                      value={priceRange[1]}
                      disabled={!catalogVerified}
                      onChange={(event) =>
                        setPriceRange(([min]) => [
                          min,
                          Math.max(0, Number(event.target.value) || 0),
                        ])
                      }
                      className="mt-1 w-full rounded-lg border border-gray-200 px-3 py-2 text-sm text-gray-800"
                    />
                  </label>
                </div>
              </div>

              {/* Stock Toggle */}
              <div className="pt-6 border-t border-gray-100">
                <label className="flex items-center justify-between cursor-pointer group">
                  <span className="text-sm font-bold text-gray-700 group-hover:text-orange-600 transition-colors">
                    {catalogVerified ? "In Stock Only" : "Availability pending"}
                  </span>
                  <div className="relative">
                    <input
                      type="checkbox"
                      checked={inStockOnly}
                      disabled={!catalogVerified}
                      onChange={(e) => setInStockOnly(e.target.checked)}
                      className="sr-only disabled:cursor-not-allowed"
                    />
                    <div
                      className={`w-10 h-5 rounded-full transition-colors ${inStockOnly ? "bg-orange-500" : "bg-gray-300"}`}
                    ></div>
                    <div
                      className={`absolute top-1 left-1 bg-white w-3 h-3 rounded-full transition-transform ${inStockOnly ? "translate-x-5" : "translate-x-0"}`}
                    ></div>
                  </div>
                </label>
              </div>
            </div>
          </aside>

          {/* Product Listing Grid */}
          <main className="lg:col-span-3">
            <div className="flex flex-col md:flex-row justify-between items-center mb-8 gap-4 bg-white p-4 rounded-2xl shadow-sm">
              <p className="text-gray-500 font-medium">
                Showing{" "}
                <span className="text-gray-900 font-bold">
                  {filteredProducts.length}
                </span>{" "}
                high-quality items
              </p>
              <div className="flex flex-wrap items-center gap-3">
                {compareIds.length > 0 && (
                  <Link
                    to="/compare"
                    className="inline-flex min-h-10 items-center gap-2 rounded-full bg-[#101F36] px-4 text-xs font-bold text-white"
                  >
                    <FaBalanceScale aria-hidden="true" />
                    Compare ({compareIds.length})
                  </Link>
                )}
                <span className="text-sm text-gray-400 font-bold uppercase">
                  Sort:
                </span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="bg-gray-50 border-none text-sm font-bold text-gray-700 py-2 pl-4 pr-8 rounded-xl focus:ring-2 focus:ring-orange-500 cursor-pointer"
                >
                  <option value="newest">Newest</option>
                  <option value="price-low" disabled={!catalogVerified}>Price: Low to High</option>
                  <option value="price-high" disabled={!catalogVerified}>Price: High to Low</option>
                </select>
              </div>
            </div>

            <AnimatePresence mode="popLayout">
              {filteredProducts.length > 0 ? (
                <motion.div
                  layout
                  className="grid grid-cols-1 gap-5 sm:grid-cols-2 xl:grid-cols-3"
                >
                  {filteredProducts.map((product) => (
                    <ProductCard key={product.id} product={product} />
                  ))}
                </motion.div>
              ) : (
                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  className="text-center py-24 bg-white rounded-3xl shadow-sm"
                >
                  <FaBoxOpen className="mx-auto text-6xl text-gray-200 mb-4" />
                  <h3 className="text-xl font-bold text-gray-800">
                    No matches found
                  </h3>
                  <p className="text-gray-500 mt-2">
                    Try adjusting your filters or search terms.
                  </p>
                  <button
                    onClick={handleResetFilters}
                    className="mt-6 text-orange-600 font-bold hover:underline"
                  >
                    Clear all filters
                  </button>
                </motion.div>
              )}
            </AnimatePresence>
          </main>
        </div>
      </div>
    </motion.div>
  );
}
