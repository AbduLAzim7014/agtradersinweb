import React, { useEffect, useState, useMemo } from "react";
import { useParams, useNavigate, Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaShoppingCart,
  FaBolt,
  FaHeart,
  FaRegHeart,
  FaMinus,
  FaPlus,
  FaChevronLeft,
  FaChevronRight,
  FaShareAlt,
  FaCopy,
} from "react-icons/fa";
import { toast } from "react-toastify";

// Data & Context
import { getProductBySlug, getProducts } from "../services/productService";
import { products as localProducts } from "./BlogData/BlogData";
import { useCart } from "../context/CartContext";
import {
  getWishlistItemId,
  useWishlist,
} from "../context/WishlistContext";
import { isVerifiedCatalogProduct } from "../storeStatus";
import { addRecentlyViewed } from "../services/recentProducts";
import RecentlyViewedProducts from "./RecentlyViewedProducts";

// Assets Import
import yellow from "../assets/Images/yellow.png";
import goolgotani from "../assets/Images/goolgotani.png";
import belan from "../assets/Images/belan.png";
import neems from "../assets/Images/neems.png";
import ProductCard from "../pages/ProductCard";
import premiumBrownBelan from "../assets/Images/file.png";

const imageMap = {
  "yellow.png": yellow,
  "goolgotani.png": goolgotani,
  "belan.png": belan,
  "neems.png": neems,
  "file.png": premiumBrownBelan,
};

// Helper to get correct image path
const getImageUrl = (filename) => imageMap[filename] || filename || yellow;
const getProductImages = (item) => {
  const extraImages = Array.isArray(item?.images)
    ? item.images
        .map((image) =>
          typeof image === "string" ? image : image?.url,
        )
        .filter(Boolean)
    : [];
  return [...new Set([item?.image, ...extraImages].filter(Boolean))];
};

export default function ProductDetails() {
  const { slug } = useParams();
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { addToWishlist, removeFromWishlist, isInWishlist } = useWishlist();

  const [product, setProduct] = useState(null);
  const [allProducts, setAllProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [quantity, setQuantity] = useState(1);
  const [isImageZoomed, setIsImageZoomed] = useState(false);
  const [selectedImage, setSelectedImage] = useState(0);

  useEffect(() => {
    const loadData = async () => {
      setLoading(true);
      try {
        const [single, fetchedProducts] = await Promise.all([
          getProductBySlug(slug),
          getProducts(),
        ]);

        const list =
          fetchedProducts && fetchedProducts.length > 0
            ? fetchedProducts
            : localProducts;
        const fallbackProduct = list.find((p) => p.slug === slug);
        const resolvedProduct = single || fallbackProduct;

        if (resolvedProduct) {
          setProduct(resolvedProduct);
          setAllProducts(list);
          setQuantity(1); // Reset quantity on new product
          setSelectedImage(0);
          addRecentlyViewed(resolvedProduct.id || resolvedProduct._id);
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          toast.error("Product not found!");
          navigate("/product");
        }
      } catch (e) {
        console.error("Fetch Error:", e);
        const fallbackProduct = localProducts.find((p) => p.slug === slug);
        if (fallbackProduct) {
          setProduct(fallbackProduct);
          setAllProducts(localProducts);
          setQuantity(1);
          setSelectedImage(0);
          addRecentlyViewed(fallbackProduct.id || fallbackProduct._id);
          window.scrollTo({ top: 0, behavior: "smooth" });
        } else {
          toast.error("Something went wrong!");
          navigate("/product");
        }
      } finally {
        setLoading(false);
      }
    };

    if (slug) loadData();
  }, [slug, navigate]);

  useEffect(() => {
    if (!product) return undefined;

    const previousTitle = document.title;
    const descriptionMeta = document.querySelector('meta[name="description"]');
    const previousDescription = descriptionMeta?.content;
    const productMeta = descriptionMeta || document.createElement("meta");
    if (!descriptionMeta) {
      productMeta.name = "description";
      document.head.appendChild(productMeta);
    }

    document.title = `${product.name} | AG Traders`;
    productMeta.content =
      product.description ||
      `${product.name} from AG Traders. Explore wooden kitchenware from the AG Traders collection.`;

    let structuredData;
    if (isVerifiedCatalogProduct(product)) {
      structuredData = document.createElement("script");
      structuredData.type = "application/ld+json";
      structuredData.textContent = JSON.stringify({
        "@context": "https://schema.org",
        "@type": "Product",
        name: product.name,
        description: product.description || undefined,
        image: product.image
          ? new URL(product.image, window.location.origin).href
          : undefined,
        category: product.category || undefined,
        offers: {
          "@type": "Offer",
          priceCurrency: "INR",
          price: Number(product.price),
          availability:
            Number(product.stock) > 0
              ? "https://schema.org/InStock"
              : "https://schema.org/OutOfStock",
        },
      });
      document.head.appendChild(structuredData);
    }

    return () => {
      document.title = previousTitle;
      if (previousDescription !== undefined) {
        productMeta.content = previousDescription;
      }
      if (structuredData) structuredData.remove();
      if (!descriptionMeta) productMeta.remove();
    };
  }, [product]);

  const galleryImages = useMemo(() => getProductImages(product), [product]);

  const relatedProducts = useMemo(() => {
    if (!product || !allProducts.length) return [];
    return allProducts
      .filter((item) => {
        const sameProduct =
          String(item.id || item._id) === String(product.id || product._id);
        const sameCategory =
          product.category && item.category === product.category;
        const sameMaterial =
          product.material && item.material === product.material;
        return !sameProduct && (sameCategory || sameMaterial);
      })
      .sort((first, second) => {
        const firstScore =
          Number(first.category === product.category) +
          Number(Boolean(product.material && first.material === product.material));
        const secondScore =
          Number(second.category === product.category) +
          Number(Boolean(product.material && second.material === product.material));
        return secondScore - firstScore;
      })
      .slice(0, 4);
  }, [allProducts, product]);

  if (loading) {
    return (
      <div className="h-screen flex flex-col items-center justify-center bg-white">
        <div className="w-12 h-12 border-4 border-orange-600 border-t-transparent rounded-full animate-spin mb-4"></div>
        <p className="text-gray-500 font-bold animate-pulse">
          Loading Details...
        </p>
      </div>
    );
  }

  if (!product) return null;

  const stockCount = Number(product.stock);
  const canPurchase =
    isVerifiedCatalogProduct(product) &&
    Number.isFinite(stockCount) &&
    stockCount > 0;
  const productUrl = `${window.location.origin}/product/${product.slug || product.id}`;

  const shareProduct = async () => {
    try {
      if (!navigator.share) {
        await navigator.clipboard.writeText(productUrl);
        toast.success("Product link copied.");
        return;
      }
      await navigator.share({
        title: product.name,
        text: `View ${product.name} from AG Traders.`,
        url: productUrl,
      });
    } catch (error) {
      if (error?.name !== "AbortError") {
        console.error("Unable to share product:", error);
        toast.error("Product could not be shared. Please try copying its link.");
      }
    }
  };

  const copyProductLink = async () => {
    try {
      await navigator.clipboard.writeText(productUrl);
      toast.success("Product link copied.");
    } catch (error) {
      console.error("Unable to copy product link:", error);
      toast.error("Unable to copy the product link on this device.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 pb-20">
      {/* 1. Header Navigation */}
      <nav className="bg-white border-b px-6 py-3 text-[10px] md:text-xs text-gray-500 sticky top-0 z-30">
        <div className="max-w-7xl mx-auto flex gap-2 uppercase tracking-widest font-bold items-center">
          <Link to="/" className="hover:text-orange-600">
            Home
          </Link>
          <span className="text-gray-300">/</span>
          <Link to="/product" className="hover:text-orange-600">
            Shop
          </Link>
          <span className="text-gray-300">/</span>
          <span className="text-gray-900 truncate">{product.name}</span>
        </div>
      </nav>

      <div className="max-w-7xl mx-auto mt-6 px-4">
        <div className="bg-white rounded-4xl shadow-2xl overflow-hidden flex flex-col lg:flex-row gap-10 p-6 md:p-12 border border-gray-100">
          {/* LEFT: Image Area */}
          <div className="lg:w-1/2">
            <div className="sticky top-24">
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                className="bg-gray-50 rounded-3xl p-6 relative group border border-gray-50"
              >
                <button
                  type="button"
                  onClick={() => setIsImageZoomed(true)}
                  aria-label={`Zoom image of ${product.name}`}
                  className="block w-full cursor-zoom-in"
                >
                  <img
                    src={getImageUrl(galleryImages[selectedImage] || product.image)}
                    className="mx-auto h-87.5 w-full object-contain transition-transform duration-500 group-hover:scale-[1.03] md:h-125"
                    alt={product.name}
                    decoding="async"
                  />
                </button>
                {galleryImages.length > 1 && (
                  <>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedImage((index) =>
                          (index - 1 + galleryImages.length) % galleryImages.length,
                        )
                      }
                      aria-label="Show previous product image"
                      className="absolute left-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101F36] shadow"
                    >
                      <FaChevronLeft />
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        setSelectedImage((index) =>
                          (index + 1) % galleryImages.length,
                        )
                      }
                      aria-label="Show next product image"
                      className="absolute right-3 top-1/2 flex h-10 w-10 -translate-y-1/2 items-center justify-center rounded-full bg-white/90 text-[#101F36] shadow"
                    >
                      <FaChevronRight />
                    </button>
                  </>
                )}
                <button
                  type="button"
                  onClick={() =>
                    isInWishlist(getWishlistItemId(product))
                      ? removeFromWishlist(getWishlistItemId(product))
                      : addToWishlist(product)
                  }
                  className="absolute top-6 right-6 w-12 h-12 bg-white rounded-full shadow-lg flex items-center justify-center transition-all active:scale-90"
                >
                  {isInWishlist(getWishlistItemId(product)) ? (
                    <FaHeart className="text-red-500 text-xl" />
                  ) : (
                    <FaRegHeart className="text-gray-300 text-xl" />
                  )}
                </button>
              </motion.div>

              {galleryImages.length > 1 && (
                <div className="mt-4 flex gap-3 overflow-x-auto pb-2" aria-label="Product image gallery">
                  {galleryImages.map((image, index) => (
                    <button
                      key={`${image}-${index}`}
                      type="button"
                      onClick={() => setSelectedImage(index)}
                      aria-label={`Show product image ${index + 1}`}
                      aria-pressed={selectedImage === index}
                      className={`h-20 w-20 shrink-0 overflow-hidden rounded-xl border-2 bg-gray-50 p-2 ${selectedImage === index ? "border-[#D6A84B]" : "border-transparent"}`}
                    >
                      <img
                        src={getImageUrl(image)}
                        alt={`${product.name}, view ${index + 1}`}
                        loading="lazy"
                        className="h-full w-full object-contain"
                      />
                    </button>
                  ))}
                </div>
              )}

              <div className="mt-4 flex flex-wrap gap-2">
                <button
                  type="button"
                  onClick={shareProduct}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-xs font-bold text-[#101F36]"
                >
                  <FaShareAlt /> Share
                </button>
                <button
                  type="button"
                  onClick={copyProductLink}
                  className="inline-flex min-h-10 items-center gap-2 rounded-full border border-gray-200 px-4 text-xs font-bold text-[#101F36]"
                >
                  <FaCopy /> Copy link
                </button>
                <a
                  href={`https://wa.me/917728011202?text=${encodeURIComponent(
                    `I'm interested in ${product.name}: ${productUrl}`,
                  )}`}
                  target="_blank"
                  rel="noreferrer"
                  className="inline-flex min-h-10 items-center rounded-full border border-[#1F9D55]/30 px-4 text-xs font-bold text-[#167A40]"
                >
                  Share on WhatsApp
                </a>
              </div>

              <div className="flex gap-4 mt-8">
                <button
                  onClick={() => {
                    if (!canPurchase) return;
                    addToCart(product, quantity);
                    toast.success(`${product.name} added to cart!`);
                  }}
                  disabled={!canPurchase}
                  className="flex-1 bg-gray-900 text-white py-4 rounded-xl font-black uppercase shadow-xl hover:bg-orange-600 transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <FaShoppingCart />{" "}
                  {canPurchase
                    ? "Add to Cart"
                    : isVerifiedCatalogProduct(product)
                      ? "Sold Out"
                      : "Orders Paused"}
                </button>
                <button
                  onClick={() => {
                    if (!canPurchase) return;
                    addToCart(product, quantity);
                    navigate("/checkout");
                  }}
                  disabled={!canPurchase}
                  className="flex-1 bg-orange-600 text-white py-4 rounded-xl font-black uppercase shadow-xl hover:bg-orange-700 transition-all flex items-center justify-center gap-2 disabled:cursor-not-allowed disabled:bg-gray-300"
                >
                  <FaBolt />{" "}
                  {canPurchase
                    ? "Buy Now"
                    : isVerifiedCatalogProduct(product)
                      ? "Sold Out"
                      : "Orders Paused"}
                </button>
              </div>
            </div>
          </div>

          {/* RIGHT: Details Area */}
          <div className="lg:w-1/2 space-y-6">
            <div className="space-y-2">
              <span className="text-orange-600 font-black text-[10px] uppercase tracking-[0.2em]">
                {product.category || "Wooden Product"}
              </span>
              <h1 className="text-3xl md:text-5xl font-black text-gray-900 leading-tight tracking-tighter">
                {product.name}
              </h1>
            </div>

            <div className="bg-orange-50/50 p-6 rounded-2xl border border-orange-100/50">
              <div className="flex items-baseline gap-4">
                <span className="text-4xl font-black text-gray-900 sm:text-5xl">
                  {isVerifiedCatalogProduct(product)
                    ? `₹${product.price * quantity}`
                    : "Price on request"}
                </span>
              </div>
              <p className="mt-2 text-sm font-semibold text-gray-600">
                {isVerifiedCatalogProduct(product)
                  ? canPurchase
                    ? `${stockCount} available`
                    : Number.isFinite(stockCount)
                      ? "Currently unavailable"
                      : "Stock not listed"
                  : "Price and stock are being confirmed"}
              </p>
            </div>

            {/* Quantity Selector */}
            <div className="flex items-center gap-6">
              <span className="font-black text-gray-900 uppercase text-sm tracking-tighter">
                Quantity:
              </span>
              <div className="flex items-center bg-white border border-gray-200 rounded-xl overflow-hidden shadow-sm">
                <button
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="p-3 hover:bg-orange-50 text-orange-600 border-r"
                >
                  <FaMinus size={12} />
                </button>
                <span className="px-8 font-black text-gray-800">
                  {quantity}
                </span>
                <button
                  onClick={() =>
                    setQuantity((q) =>
                      canPurchase ? Math.min(stockCount, q + 1) : q,
                    )
                  }
                  disabled={!canPurchase || quantity >= stockCount}
                  className="p-3 hover:bg-orange-50 text-orange-600 border-l"
                >
                  <FaPlus size={12} />
                </button>
              </div>
            </div>

            {/* Specifications */}
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">
                  Material
                </p>
                <p className="font-bold text-gray-800">
                  {product.material || "Details being confirmed"}
                </p>
              </div>
              <div className="p-4 bg-gray-50 rounded-xl border border-gray-100">
                <p className="text-[10px] font-black text-gray-400 uppercase mb-1">
                  Dimensions
                </p>
                <p className="font-bold text-gray-800">
                  {product.diameter || product.length || "To be confirmed"}
                </p>
              </div>
            </div>

            <div className="pt-6 border-t border-gray-100">
              <h3 className="text-xs font-black text-gray-900 uppercase tracking-widest mb-3">
                Description
              </h3>
              <p className="text-gray-600 leading-relaxed text-sm italic">
                {product.description ||
                  "Product details are being confirmed. Please contact AG Traders for current specifications."}
              </p>
            </div>
            {!isVerifiedCatalogProduct(product) && (
              <a
                href={`https://wa.me/917728011202?text=${encodeURIComponent(
                  `Hello AG Traders, please confirm the current price and availability of ${product.name}.`,
                )}`}
                target="_blank"
                rel="noreferrer"
                className="inline-flex min-h-11 items-center justify-center rounded-full bg-[#101F36] px-5 text-sm font-bold text-white transition hover:bg-[#263A56]"
              >
                Ask about this product
              </a>
            )}
          </div>
        </div>
      </div>

      {/* Related Products Grid */}
      {relatedProducts.length > 0 && <section className="max-w-7xl mx-auto mt-16 px-4">
        <h2 className="text-2xl font-black text-gray-900 uppercase tracking-tighter mb-8">
          Related Items
        </h2>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {relatedProducts.map((p) => (
            <ProductCard key={p.id} product={p} />
          ))}
        </div>
      </section>}
      <RecentlyViewedProducts
        products={allProducts}
        excludeId={product.id || product._id}
      />
      {isImageZoomed && (
        <div
          className="fixed inset-0 z-100 flex items-center justify-center bg-[#101F36]/90 p-4"
          role="dialog"
          aria-modal="true"
          aria-label={`Larger image of ${product.name}`}
          onClick={() => setIsImageZoomed(false)}
        >
          <button
            type="button"
            onClick={() => setIsImageZoomed(false)}
            className="absolute right-5 top-5 rounded-full bg-white px-4 py-2 text-sm font-bold text-[#101F36]"
          >
            Close
          </button>
          <img
            src={getImageUrl(galleryImages[selectedImage] || product.image)}
            alt={product.name}
            className="max-h-[85vh] max-w-full object-contain"
            onClick={(event) => event.stopPropagation()}
          />
        </div>
      )}
    </div>
  );
}
