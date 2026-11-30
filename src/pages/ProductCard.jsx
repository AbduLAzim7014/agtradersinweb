import { Link } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import {
  FaBalanceScale,
  FaBoxOpen,
  FaEye,
  FaHeart,
  FaRegHeart,
  FaTimes,
} from "react-icons/fa";
import { useState } from "react";
import { useCart } from "../context/CartContext";
import { useCompare } from "../context/CompareContext";
import { getWishlistItemId, useWishlist } from "../context/WishlistContext";
import { isVerifiedCatalogProduct } from "../storeStatus";
import { toast } from "react-toastify";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { compareIds, toggleCompare } = useCompare();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();
  const [showNotification, setShowNotification] = useState(false);
  const [quickViewOpen, setQuickViewOpen] = useState(false);
  const stockCount = Number(product.stock);
  const catalogVerified = isVerifiedCatalogProduct(product);
  const canAddToCart =
    catalogVerified && Number.isFinite(stockCount) && stockCount > 0;
  const productUrl = `/product/${product.slug || product.id}`;
  const compareIdValue = product.id || product._id || product.slug;
  const compareId = compareIdValue ? String(compareIdValue) : "";
  const inCompare = compareIds.includes(compareId);
  const inWishlist = isInWishlist(getWishlistItemId(product));

  const handleWishlist = (e) => {
    e.preventDefault();
    e.stopPropagation();
    const productId = getWishlistItemId(product);
    inWishlist
      ? removeFromWishlist(productId)
      : addToWishlist(product);
  };

  const handleQuickAdd = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (!canAddToCart) return;

    addToCart(product, 1);
    setShowNotification(true);
    setTimeout(() => setShowNotification(false), 2000);
  };

  const handleCompare = () => {
    const result = toggleCompare(compareId);
    if (result === "limit") {
      toast.info("Compare up to four products at a time.");
    }
  };

  return (
    <>
      <motion.article
        whileHover={{ y: -5 }}
        className="group relative flex h-full flex-col overflow-hidden rounded-[1.65rem] border border-[#E8E1D2] bg-white shadow-sm transition-shadow duration-500 hover:shadow-[0_24px_70px_rgba(16,31,54,0.12)]"
      >
        <AnimatePresence>
          {showNotification && (
            <motion.div
              initial={{ opacity: 0, y: -12 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0 }}
              role="status"
              className="absolute inset-x-0 top-0 z-30 bg-[#101F36] px-3 py-2 text-center text-xs font-bold text-[#E9D39B]"
            >
              Added to your cart
            </motion.div>
          )}
        </AnimatePresence>

        <div className="relative aspect-4/3 overflow-hidden bg-[#F3F0E9]">
          <Link to={productUrl} className="absolute inset-0 flex items-center justify-center p-5" aria-label={`View ${product.name}`}>
            {product.image ? (
              <img
                src={product.image}
                alt={product.name}
                className="h-full w-full object-contain transition-transform duration-700 group-hover:scale-[1.04]"
                loading="lazy"
                decoding="async"
              />
            ) : (
              <FaBoxOpen className="text-5xl text-[#D6A84B]" aria-hidden="true" />
            )}
          </Link>
          <span className="absolute left-4 top-4 rounded-full border border-white/70 bg-white/85 px-3 py-1 text-[9px] font-black uppercase tracking-[0.16em] text-[#956C20] backdrop-blur">
            {product.category || "Wooden"}
          </span>
          <div className="absolute right-3 top-3 flex flex-col gap-2">
            <button
              type="button"
              onClick={handleWishlist}
              aria-label={inWishlist ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
              aria-pressed={inWishlist}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#101F36] shadow-sm transition hover:bg-white"
            >
              {inWishlist ? <FaHeart className="text-rose-600" /> : <FaRegHeart />}
            </button>
            <button
              type="button"
              onClick={() => setQuickViewOpen(true)}
              aria-label={`Quick view ${product.name}`}
              className="flex h-10 w-10 items-center justify-center rounded-full bg-white/90 text-[#101F36] shadow-sm transition hover:bg-white"
            >
              <FaEye />
            </button>
          </div>
          {catalogVerified && (
            <span className={`absolute bottom-3 left-4 rounded-full px-3 py-1 text-[9px] font-bold uppercase tracking-wider ${stockCount > 5 ? "bg-[#EAF1E8] text-[#416A42]" : stockCount > 0 ? "bg-[#FBF0D8] text-[#8A6423]" : "bg-gray-200 text-gray-600"}`}>
              {stockCount > 5 ? "In stock" : stockCount > 0 ? "Low stock" : "Sold out"}
            </span>
          )}
        </div>

        <div className="flex flex-1 flex-col p-4 sm:p-5">
          <p className="text-[10px] font-bold uppercase tracking-[0.18em] text-gray-500">{product.material || "Wooden kitchenware"}</p>
          <Link to={productUrl} className="mt-2">
            <h3 className="line-clamp-2 text-base font-bold leading-snug text-[#101F36] transition hover:text-[#956C20] sm:text-lg">{product.name}</h3>
          </Link>

          <div className="mt-auto pt-5">
            <div className="mb-4 flex min-h-7 items-center gap-2">
              {catalogVerified ? (
                <>
                  <span className="text-lg font-black text-[#101F36]">₹{product.price}</span>
                  {Number(product.oldPrice) > Number(product.price) && (
                    <span className="text-xs text-gray-400 line-through">₹{product.oldPrice}</span>
                  )}
                </>
              ) : (
                <span className="text-sm font-bold text-[#956C20]">Price on request</span>
              )}
            </div>
            <div className="grid grid-cols-[1fr_auto_auto] gap-2">
              <Link to={productUrl} className="inline-flex min-h-10 items-center justify-center rounded-full border border-[#D9D4CA] px-3 text-xs font-bold text-[#101F36] transition hover:border-[#101F36]">
                Product details
              </Link>
              <button
                type="button"
                onClick={handleCompare}
                aria-label={inCompare ? `Remove ${product.name} from comparison` : `Compare ${product.name}`}
                aria-pressed={inCompare}
                title={inCompare ? "Remove from comparison" : "Compare product"}
                className={`flex min-h-10 w-10 items-center justify-center rounded-full border text-sm transition ${inCompare ? "border-[#D6A84B] bg-[#FBF7EC] text-[#956C20]" : "border-[#D9D4CA] text-[#101F36] hover:border-[#101F36]"}`}
              >
                <FaBalanceScale aria-hidden="true" />
              </button>
              <button
                type="button"
                onClick={handleQuickAdd}
                disabled={!canAddToCart}
                className="min-h-10 rounded-full bg-[#101F36] px-4 text-xs font-bold text-white transition hover:bg-[#263A56] disabled:cursor-not-allowed disabled:bg-gray-200 disabled:text-gray-500"
              >
                {catalogVerified ? (canAddToCart ? "Add to cart" : "Unavailable") : "Paused"}
              </button>
            </div>
            {!catalogVerified && (
              <p className="mt-2 text-[10px] leading-4 text-gray-500">Orders paused while price and stock are confirmed.</p>
            )}
          </div>
        </div>
      </motion.article>

      <AnimatePresence>
        {quickViewOpen && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 z-100 flex items-center justify-center bg-[#101F36]/70 p-4 backdrop-blur-sm"
            onMouseDown={(event) => {
              if (event.target === event.currentTarget) setQuickViewOpen(false);
            }}
          >
            <motion.section
              role="dialog"
              aria-modal="true"
              aria-labelledby={`quick-view-${product.id || product.slug}`}
              initial={{ opacity: 0, y: 18, scale: 0.98 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 12 }}
              className="relative grid w-full max-w-3xl overflow-hidden rounded-3xl bg-[#F8F5EF] shadow-2xl sm:grid-cols-2"
            >
              <button type="button" onClick={() => setQuickViewOpen(false)} aria-label="Close quick view" className="absolute right-3 top-3 z-10 flex h-10 w-10 items-center justify-center rounded-full bg-white text-[#101F36] shadow">
                <FaTimes />
              </button>
              <div className="flex min-h-64 items-center justify-center bg-[#F0EDE6] p-6">
                {product.image && <img src={product.image} alt={product.name} className="max-h-80 w-full object-contain" />}
              </div>
              <div className="flex flex-col justify-center p-6 sm:p-8">
                <p className="text-xs font-bold uppercase tracking-[0.18em] text-[#956C20]">{product.category}</p>
                <h2 id={`quick-view-${product.id || product.slug}`} className="ag-display mt-3 text-3xl text-[#101F36]">{product.name}</h2>
                <p className="mt-3 text-sm leading-6 text-gray-600">{product.description || "Contact AG Traders for current specifications and availability."}</p>
                <p className="mt-5 text-lg font-black text-[#101F36]">{catalogVerified ? `₹${product.price}` : "Price on request"}</p>
                <div className="mt-6 flex flex-wrap gap-3">
                  <Link to={productUrl} onClick={() => setQuickViewOpen(false)} className="inline-flex min-h-11 items-center justify-center rounded-full border border-[#101F36] px-5 text-sm font-bold text-[#101F36]">Full details</Link>
                  <button type="button" onClick={handleQuickAdd} disabled={!canAddToCart} className="min-h-11 rounded-full bg-[#101F36] px-5 text-sm font-bold text-white disabled:bg-gray-300">
                    {catalogVerified && canAddToCart ? "Add to cart" : "Ordering paused"}
                  </button>
                </div>
              </div>
            </motion.section>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
