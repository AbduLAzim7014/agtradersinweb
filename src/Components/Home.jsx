import React, { useEffect, useState, useCallback, useRef } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaSearch,
  FaHeart,
  FaBoxOpen,
  FaClipboardList,
  FaWhatsapp,
} from "react-icons/fa";

// Data & Components
import { products } from "./BlogData/BlogData";
import ProductCard from "../pages/ProductCard";
import RecentlyViewedProducts from "./RecentlyViewedProducts";

// Assets
import belan from "../assets/Images/belan.png";
import babolBelan from "../assets/Images/babolgool.png";
import marbleChakla from "../assets/Images/sarmika.png";
import matani from "../assets/Images/goolgotani.png";
import collectionImage from "../assets/Images/Gemini_Generated_Image_nndekrnndekrnnde.png";

const slides = [
  { title: "Premium Wooden Belan", img: belan },
  { title: "Babul Special Belan", img: babolBelan },
  { title: "Wooden Chakla", img: marbleChakla },
  {
    title: "Complete Wooden Kitchen Collection",
    img: collectionImage,
  },
];

const categories = [
  { name: "Belan", img: belan, count: "Browse collection", category: "Belan" },
  { name: "Chakla", img: marbleChakla, count: "Browse collection", category: "Chakla" },
  { name: "Matani", img: matani, count: "Browse collection", category: "Matani" },
  { name: "All Products", img: belan, count: "See catalogue", category: "All" },
];

const fallbackImage =
  "https://images.unsplash.com/photo-1556228453-efd6c1ff04f6?q=80&w=400&h=300&auto=format&fit=crop";

// Animation Variants
const fadeInUp = {
  hidden: { opacity: 0, y: 40 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: "easeOut" },
  },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.2 },
  },
};

export default function Home() {
  const [current, setCurrent] = useState(0);
  const [showStickyShop, setShowStickyShop] = useState(false);
  const heroShopRef = useRef(null);
  const homeEndRef = useRef(null);
  const touchStartRef = useRef(null);

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = useCallback(() => {
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));
  }, []);

  const handleHeroTouchStart = (event) => {
    const touch = event.changedTouches[0];
    if (!touch) return;
    touchStartRef.current = { x: touch.clientX, y: touch.clientY };
  };

  const handleHeroTouchEnd = (event) => {
    if (!touchStartRef.current) return;

    const touch = event.changedTouches[0];
    if (!touch) {
      touchStartRef.current = null;
      return;
    }
    const deltaX = touch.clientX - touchStartRef.current.x;
    const deltaY = touch.clientY - touchStartRef.current.y;
    touchStartRef.current = null;

    if (Math.abs(deltaX) < 50 || Math.abs(deltaX) <= Math.abs(deltaY)) return;
    if (deltaX < 0) nextSlide();
    else prevSlide();
  };

  useEffect(() => {
    document.title = "AG Traders | Premium Wooden and Marble Kitchenware";

    let metaDescription = document.querySelector('meta[name="description"]');
    if (!metaDescription) {
      metaDescription = document.createElement("meta");
      metaDescription.name = "description";
      document.head.appendChild(metaDescription);
    }
    metaDescription.content =
      "Shop handcrafted wooden belans, marble chaklas and traditional Indian kitchenware from AG Traders.";
  }, []);

  useEffect(() => {
    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduceMotion) return undefined;

    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  useEffect(() => {
    const heroShop = heroShopRef.current;
    const homeEnd = homeEndRef.current;
    if (!heroShop || !homeEnd) return undefined;

    let heroShopVisible = true;
    let homeEndVisible = false;
    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.target === heroShop) heroShopVisible = entry.isIntersecting;
        if (entry.target === homeEnd) homeEndVisible = entry.isIntersecting;
      });
      setShowStickyShop(!heroShopVisible && !homeEndVisible);
    });

    observer.observe(heroShop);
    observer.observe(homeEnd);
    return () => observer.disconnect();
  }, []);

  return (
    <>
    <div className="bg-white min-h-screen font-sans overflow-x-hidden text-gray-900">
      {/* HERO SECTION */}
      <section
        className="home-hero relative min-h-190 overflow-hidden sm:min-h-205 md:min-h-162.5"
        onTouchStart={handleHeroTouchStart}
        onTouchEnd={handleHeroTouchEnd}
      >
        <div className="home-hero-grid absolute inset-0" aria-hidden="true" />
        <div className="home-orbit home-orbit-one" aria-hidden="true" />
        <div className="home-orbit home-orbit-two" aria-hidden="true" />
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-linear-to-br from-white via-orange-50 to-yellow-50"
          >
            <div className="container mx-auto flex h-full min-h-190 flex-col items-center justify-center px-4 pb-16 pt-16 sm:min-h-205 sm:px-6 sm:pb-20 sm:pt-24 md:min-h-162.5 md:flex-row md:justify-between md:py-24">
              {/* LEFT CONTENT */}
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="z-10 w-full text-center md:w-1/2 md:text-left"
              >
                <span className="mb-4 inline-block rounded-full bg-orange-100 px-3 py-2 text-[10px] font-bold uppercase tracking-widest text-orange-700 shadow-sm sm:mb-6 sm:px-4 sm:text-xs">
                  Premium Kitchen Collection
                </span>

                <h1 className="mb-4 text-4xl font-black leading-tight text-gray-900 sm:mb-6 sm:text-5xl md:text-7xl">
                  {slides[current].title}
                </h1>

                <p className="mx-auto mb-6 max-w-lg text-base leading-relaxed text-gray-600 sm:mb-8 sm:text-lg md:mx-0 md:text-xl">
                  Experience handcrafted kitchen tools made with premium wood
                  and marble craftsmanship for modern homes.
                </p>

                <div
                  ref={heroShopRef}
                  className="flex flex-col gap-3 sm:flex-row sm:justify-center sm:gap-4 md:justify-start"
                >
                  <Link
                    to="/product"
                    className="w-full rounded-full bg-orange-500 px-7 py-3.5 font-bold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-orange-600 sm:w-auto sm:px-10 sm:py-4"
                  >
                    Explore Collection
                  </Link>

                  <Link
                    to="/product"
                    className="w-full rounded-full border-2 border-orange-500 px-7 py-3.5 font-bold text-orange-600 transition-all duration-300 hover:bg-orange-500 hover:text-white sm:w-auto sm:px-10 sm:py-4"
                  >
                    Shop Now
                  </Link>

                  <a
                    href="https://wa.me/917728011202"
                    target="_blank"
                    rel="noreferrer"
                    className="flex w-full items-center justify-center gap-2 rounded-full bg-green-600 px-7 py-3.5 font-bold text-white shadow-xl transition-all duration-300 hover:scale-105 hover:bg-green-700 sm:w-auto sm:px-7 sm:py-4"
                  >
                    <FaWhatsapp aria-hidden="true" />
                    WhatsApp
                  </a>
                </div>
              </motion.div>

              {/* RIGHT IMAGE */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="relative mt-7 flex w-full max-w-md justify-center sm:mt-10 md:mt-0 md:w-1/2"
              >
                <div className="home-product-glow absolute inset-6 rounded-full sm:inset-10" aria-hidden="true" />
                <div className="home-hero-product-frame relative z-10 w-full max-w-140 overflow-hidden rounded-3xl border border-white/70 p-2 shadow-2xl sm:rounded-4xl sm:p-3">
                  <div className="flex h-52 items-center justify-center overflow-hidden rounded-2xl bg-[#38251e] p-2 sm:h-80 sm:rounded-3xl sm:p-3 md:h-112">
                    <img
                      src={slides[current].img}
                      alt={slides[current].title}
                      onError={(event) => {
                        event.currentTarget.onerror = null;
                        event.currentTarget.src = fallbackImage;
                      }}
                      className="home-product-float h-full w-full object-contain object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="absolute bottom-4 left-4 rounded-xl border border-white/70 bg-white/85 px-3 py-2 shadow-xl backdrop-blur-md sm:bottom-7 sm:left-7 sm:px-4 sm:py-3">
                    <p className="text-[10px] font-black uppercase tracking-[0.18em] text-orange-600">AG signature</p>
                    <p className="mt-1 text-sm font-bold text-gray-900">Crafted to last</p>
                  </div>
                </div>
              </motion.div>
            </div>
          </motion.div>
        </AnimatePresence>

        {/* SLIDER BUTTONS */}
        <button
          onClick={prevSlide}
          aria-label="Show previous slide"
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center bg-white shadow-xl w-14 h-14 rounded-full text-orange-500 hover:bg-orange-500 hover:text-white transition-all"
        >
          <FaChevronLeft size={20} />
        </button>

        <button
          onClick={nextSlide}
          aria-label="Show next slide"
          className="absolute right-4 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center bg-white shadow-xl w-14 h-14 rounded-full text-orange-500 hover:bg-orange-500 hover:text-white transition-all"
        >
          <FaChevronRight size={20} />
        </button>

        <div className="absolute bottom-8 left-1/2 z-30 flex -translate-x-1/2 gap-2">
          {slides.map((slide, index) => (
            <button
              key={slide.title}
              onClick={() => setCurrent(index)}
              aria-label={`Show ${slide.title}`}
              aria-current={current === index ? "true" : undefined}
              className="flex h-8 w-8 items-center justify-center"
            >
              <span
                className={`h-2 rounded-full transition-all ${current === index ? "w-6 bg-orange-600" : "w-2 bg-orange-300"}`}
              />
            </button>
          ))}
        </div>
      </section>

      {/* MARKETPLACE TRUST STRIP */}
      <section
        aria-label="Shopping benefits"
        className="mx-auto max-w-7xl px-4 pt-8 sm:px-6 sm:pt-10"
      >
        <div className="grid grid-cols-2 gap-3 rounded-3xl border border-orange-100 bg-white p-3 shadow-lg md:grid-cols-4">
          {[
            ["Fast Support", "WhatsApp assistance"],
            ["Secure Orders", "Account & checkout"],
            ["Easy Delivery", "Free above ₹1,000"],
            ["Handcrafted", "Traditional kitchenware"],
          ].map(([title, text]) => (
            <div
              key={title}
              className="rounded-2xl bg-orange-50/70 px-3 py-4 text-center sm:px-4"
            >
              <p className="text-xs font-black text-gray-900 sm:text-sm">{title}</p>
              <p className="mt-1 text-[10px] font-semibold text-gray-500 sm:text-xs">
                {text}
              </p>
            </div>
          ))}
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative z-40 mx-auto -mt-12 max-w-7xl px-4 sm:-mt-16 sm:px-6"
      >
        <div className="grid grid-cols-2 gap-3 sm:gap-6 lg:grid-cols-4">
          {categories.map((cat) => (
            <motion.div
              key={cat.name}
              variants={fadeInUp}
              whileHover={{ y: -10 }}
              className="home-category-card flex min-h-60 flex-col rounded-2xl border border-orange-100 bg-white/90 p-3 shadow-lg backdrop-blur-lg transition-all duration-300 hover:shadow-2xl sm:h-80 sm:rounded-3xl sm:p-6"
            >
              <div className="mb-2 flex flex-col items-start gap-2 sm:mb-3 sm:flex-row sm:items-start sm:justify-between">
                <h3 className="text-sm font-black uppercase text-gray-800 sm:text-xl">
                  {cat.name}
                </h3>

                <span className="rounded-full bg-orange-100 px-2 py-1 text-[9px] font-bold text-orange-600 sm:px-3 sm:text-[10px]">
                  {cat.count}
                </span>
              </div>

              <div className="grow flex items-center justify-center overflow-hidden">
                <img
                  src={cat.img}
                  alt={cat.name}
                  loading="lazy"
                  decoding="async"
                  onError={(event) => {
                    event.currentTarget.onerror = null;
                    event.currentTarget.src = fallbackImage;
                  }}
                  className="h-24 max-w-full object-contain transition-transform duration-500 hover:scale-110 sm:h-36"
                />
              </div>

              <Link
                to={cat.category === "All" ? "/product" : `/product/category/${cat.category}`}
                className="text-orange-600 text-sm font-black mt-4 flex items-center gap-2 group"
              >
                Shop Now
                <span className="group-hover:translate-x-2 transition-transform">
                  →
                </span>
              </Link>
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* BRAND STORY */}
      <section className="overflow-hidden px-4 py-16 sm:px-6 sm:py-20 md:py-28">
        <div className="mx-auto flex max-w-7xl flex-col items-center gap-10 sm:gap-16 md:flex-row">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="relative w-full md:w-1/2"
          >
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-orange-200 rounded-full blur-3xl opacity-50 animate-blob"></div>

            <img
              src={belan}
              alt="Craftsmanship"
              loading="lazy"
              decoding="async"
              className="relative z-10 mx-auto max-h-90 w-full rounded-3xl bg-white object-contain p-4 shadow-2xl transition-transform duration-500 hover:scale-105 sm:p-6"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="w-full md:w-1/2"
          >
            <span className="text-orange-500 font-bold uppercase tracking-widest">
              Our Story
            </span>

            <h2 className="mb-5 mt-3 text-3xl font-black leading-tight text-gray-900 sm:mb-6 sm:mt-4 sm:text-4xl md:text-5xl">
              Legacy of Handcrafted Excellence
            </h2>

            <p className="mb-6 text-base leading-relaxed text-gray-600 sm:text-lg">
              Explore wooden Belan, Chakla and traditional kitchen tools. Check
              each product listing for its material, size and availability.
            </p>

            <div className="mb-8 grid grid-cols-2 gap-3 sm:gap-6">
              <div className="rounded-2xl bg-orange-50 p-3 sm:p-5">
                <h4 className="mb-2 text-sm font-bold text-gray-900 sm:text-base">
                  Browse collections
                </h4>

                <p className="text-xs text-gray-500 sm:text-sm">
                  Find Belan, Chakla and Matani products.
                </p>
              </div>

              <div className="rounded-2xl bg-orange-50 p-3 sm:p-5">
                <h4 className="mb-2 text-sm font-bold text-gray-900 sm:text-base">
                  Product details
                </h4>

                <p className="text-xs text-gray-500 sm:text-sm">
                  Review listed material, dimensions and stock.
                </p>
              </div>
            </div>

            <Link to="/service" className="inline-flex bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all">
              Read Full Story
            </Link>
          </motion.div>
        </div>
      </section>

      {/* CRAFT PROCESS */}
      <section className="relative overflow-hidden bg-[#241712] px-4 py-16 text-white sm:px-6 sm:py-20 md:py-32">
        <div className="absolute -right-24 top-12 h-72 w-72 rounded-full border border-orange-300/20" aria-hidden="true" />
        <div className="absolute -right-12 top-24 h-48 w-48 rounded-full border border-orange-300/20" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="grid gap-8 sm:gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
            >
              <span className="text-xs font-black uppercase tracking-[0.25em] text-orange-300">
                The AG process
              </span>
              <h2 className="mt-4 text-3xl font-black leading-tight sm:text-4xl md:text-6xl">
                Made slowly.
                <br /> Made to stay.
              </h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-orange-100/70">
                Every kitchen tool begins as a carefully selected piece of wood,
                shaped by skilled hands and finished for everyday Indian cooking.
              </p>
              <div className="mt-8 flex items-center gap-3 rounded-3xl border border-orange-100/15 bg-white/5 p-3 backdrop-blur-sm sm:max-w-md sm:gap-4">
                <div className="flex h-20 w-20 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-orange-100/10 sm:h-24 sm:w-24">
                  <img
                    src={belan}
                    alt="Handcrafted wooden belan"
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-contain p-2"
                  />
                </div>
                <div>
                  <p className="text-xs font-black text-orange-200 sm:text-sm">A tool with a story</p>
                  <p className="mt-1 text-[11px] leading-relaxed text-orange-100/60 sm:text-xs">
                    Natural grain, smooth touch and a finish that feels better every day.
                  </p>
                </div>
              </div>
              <Link
                to="/service"
                className="mt-8 inline-flex rounded-full bg-orange-500 px-7 py-3 text-sm font-black text-white transition hover:bg-orange-400"
              >
                Meet the makers
              </Link>
            </motion.div>

            <div className="grid gap-4 sm:grid-cols-3">
              {[
                { number: "01", title: "Select", text: "Strong, seasoned wood chosen for grain and balance." },
                { number: "02", title: "Shape", text: "Traditional turning creates a comfortable daily grip." },
                { number: "03", title: "Finish", text: "Smooth polishing brings out the natural character." },
              ].map((step, index) => (
                <motion.div
                  key={step.number}
                  initial={{ opacity: 0, y: 24 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.12 }}
                  viewport={{ once: true, amount: 0.2 }}
                  className="group rounded-2xl border border-orange-100/15 bg-white/5 p-5 backdrop-blur-sm transition duration-300 hover:-translate-y-2 hover:border-orange-300/40 hover:bg-orange-100/10"
                >
                  <div className="flex items-center justify-between">
                    <span className="text-3xl font-black text-orange-300/60">{step.number}</span>
                    <span className="h-2 w-2 rounded-full bg-orange-300 transition group-hover:scale-150" />
                  </div>
                  <h3 className="mt-8 text-xl font-black">{step.title}</h3>
                  <p className="mt-3 text-sm leading-relaxed text-orange-100/65">{step.text}</p>
                </motion.div>
              ))}
            </div>
          </div>

        </div>
      </section>

      {/* PRODUCTS */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="mx-auto max-w-7xl px-4 py-12 sm:px-6 sm:py-16"
      >
        <div className="mb-8 flex flex-col items-start gap-4 sm:mb-10 md:flex-row md:items-end md:justify-between">
          <div>
            <span className="text-orange-500 font-bold uppercase tracking-widest">
              Explore Products
            </span>

            <h2 className="mt-2 text-3xl font-black text-gray-900 sm:text-4xl">
              Wooden Collection
            </h2>
          </div>

          <Link
            to="/product"
            className="rounded-full bg-orange-500 px-6 py-3 text-center font-bold text-white transition-all hover:bg-orange-600 sm:px-8"
          >
            View All Products
          </Link>
        </div>

        <div className="no-scrollbar flex snap-x snap-mandatory gap-4 overflow-x-auto scroll-smooth pb-6 sm:gap-6 sm:pb-8">
          {products.slice(0, 8).map((product) => (
            <motion.div
              key={product.slug || product.id}
              whileHover={{ scale: 0.98 }}
              className="min-w-[82%] shrink-0 snap-start sm:min-w-70"
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      <RecentlyViewedProducts products={products} />

      {/* SHOPPING FEATURES */}
      <section className="bg-linear-to-r from-orange-50 to-yellow-50 py-16 sm:py-24">
        <div className="mx-auto grid max-w-7xl grid-cols-2 gap-3 px-4 sm:gap-10 sm:px-6 md:grid-cols-4">
          {[
            {
              icon: <FaSearch />,
              title: "Find Products",
              desc: "Search and filter by category, material, price and stock.",
            },
            {
              icon: <FaHeart />,
              title: "Save Favorites",
              desc: "Keep products in your wishlist for later.",
            },
            {
              icon: <FaBoxOpen />,
              title: "Stock-aware Cart",
              desc: "Quantity controls follow the listed stock.",
            },
            {
              icon: <FaClipboardList />,
              title: "Order Updates",
              desc: "View order progress as AG Traders updates its status.",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="rounded-2xl bg-white p-4 text-center shadow-lg transition-all hover:shadow-2xl sm:rounded-3xl sm:p-8"
            >
              <div className="mb-3 inline-flex h-14 w-14 items-center justify-center rounded-full bg-orange-100 text-2xl text-orange-500 shadow-md sm:mb-5 sm:h-20 sm:w-20 sm:text-4xl">
                {item.icon}
              </div>

              <h4 className="mb-2 text-sm font-bold text-gray-900 sm:text-lg">
                {item.title}
              </h4>

              <p className="text-xs text-gray-500 sm:text-sm">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      <div ref={homeEndRef} className="h-px" aria-hidden="true" />

      {/* CUSTOM STYLE */}
      <style
        dangerouslySetInnerHTML={{
          __html: `
          .no-scrollbar::-webkit-scrollbar {
            display: none;
          }

          .no-scrollbar {
            -ms-overflow-style: none;
            scrollbar-width: none;
          }

          @keyframes blob {
            0% {
              transform: translate(0px, 0px) scale(1);
            }
            33% {
              transform: translate(30px, -50px) scale(1.1);
            }
            66% {
              transform: translate(-20px, 20px) scale(0.9);
            }
            100% {
              transform: translate(0px, 0px) scale(1);
            }
          }

          .animate-blob {
            animation: blob 7s infinite;
          }

          body {
            background: #ffffff;
          }
        `,
        }}
      />
    </div>
    <AnimatePresence>
      {showStickyShop && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          className="fixed inset-x-0 bottom-0 z-50 border-t border-orange-100 bg-white/95 px-4 pb-3 pt-3 shadow-xl backdrop-blur-md md:hidden"
        >
          <Link
            to="/product"
            className="mx-auto flex min-h-12 max-w-lg items-center justify-center rounded-full bg-orange-500 px-6 py-3 font-bold text-white shadow-lg transition-colors hover:bg-orange-600"
          >
            Shop Now
          </Link>
        </motion.div>
      )}
    </AnimatePresence>
    </>
  );
}
