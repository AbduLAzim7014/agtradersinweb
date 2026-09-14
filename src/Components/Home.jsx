import React, { useEffect, useState, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Link } from "react-router-dom";
import {
  FaChevronLeft,
  FaChevronRight,
  FaTruck,
  FaLock,
  FaHeadset,
  FaCheckCircle,
} from "react-icons/fa";

// Data & Components
import { products } from "./BlogData/BlogData";
import ProductCard from "../pages/ProductCard";
import Testimonials from "./Testimonials";

// Assets
import belan from "../assets/Images/belan.png";
import babolBelan from "../assets/Images/babolgool.png";
import marbleChakla from "../assets/Images/sarmika.png";
import collectionImage from "../assets/Images/Gemini_Generated_Image_nndekrnndekrnnde.png";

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

  const slides = [
    {
      title: "Premium Wooden Belan",
      img: belan,
    },
    {
      title: "Babul Special Belan",
      img: babolBelan,
    },
    {
      title: "Marble Chakla Set",
      img: marbleChakla,
    },
    {
      title: "Complete Wooden Kitchen Collection",
      img: collectionImage,
    },
  ];

  const categories = [
    { name: "Wooden Tools", img: belan, count: "120+ Products" },
    { name: "Marble Craft", img: marbleChakla, count: "45+ Products" },
    { name: "New Arrivals", img: babolBelan, count: "New" },
    { name: "Best Sellers", img: belan, count: "Popular" },
  ];

  const nextSlide = useCallback(() => {
    setCurrent((prev) => (prev + 1) % slides.length);
  }, [slides.length]);

  const prevSlide = () =>
    setCurrent((prev) => (prev === 0 ? slides.length - 1 : prev - 1));

  useEffect(() => {
    const timer = setInterval(nextSlide, 5000);
    return () => clearInterval(timer);
  }, [nextSlide]);

  return (
    <div className="bg-white min-h-screen font-sans overflow-x-hidden text-gray-900">
      {/* HERO SECTION */}
      <section className="home-hero relative min-h-162.5 overflow-hidden">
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
            <div className="container mx-auto px-6 h-full flex flex-col md:flex-row items-center justify-between pt-24 pb-20">
              {/* LEFT CONTENT */}
              <motion.div
                initial={{ x: -100, opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                transition={{ delay: 0.2 }}
                className="z-10 md:w-1/2 text-center md:text-left"
              >
                <span className="inline-block px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-xs font-bold uppercase tracking-widest mb-6 shadow-sm">
                  Premium Kitchen Collection
                </span>

                <h1 className="text-5xl md:text-7xl font-black leading-tight mb-6 text-gray-900">
                  {slides[current].title}
                </h1>

                <p className="text-gray-600 text-lg md:text-xl mb-8 max-w-lg leading-relaxed mx-auto md:mx-0">
                  Experience handcrafted kitchen tools made with premium wood
                  and marble craftsmanship for modern homes.
                </p>

                <div className="flex flex-col sm:flex-row gap-4 justify-center md:justify-start">
                  <Link
                    to="/product"
                    className="bg-orange-500 hover:bg-orange-600 text-white px-10 py-4 rounded-full font-bold shadow-xl hover:scale-105 transition-all duration-300"
                  >
                    Explore Collection
                  </Link>

                  <Link
                    to="/product"
                    className="border-2 border-orange-500 text-orange-600 hover:bg-orange-500 hover:text-white px-10 py-4 rounded-full font-bold transition-all duration-300"
                  >
                    Shop Now
                  </Link>
                </div>
              </motion.div>

              {/* RIGHT IMAGE */}
              <motion.div
                initial={{ scale: 0.8, opacity: 0, rotate: -10 }}
                animate={{ scale: 1, opacity: 1, rotate: 0 }}
                transition={{ delay: 0.4, type: "spring" }}
                className="md:w-1/2 flex justify-center mt-10 md:mt-0 relative"
              >
                <div className="home-product-glow absolute inset-10 rounded-full" aria-hidden="true" />
                <div className="home-hero-product-frame relative z-10 w-full max-w-140 overflow-hidden rounded-4xl border border-white/70 p-3 shadow-2xl">
                  <div className="flex h-64 items-center justify-center overflow-hidden rounded-3xl bg-[#38251e] p-3 sm:h-80 md:h-112">
                    <img
                      src={slides[current].img}
                      alt={slides[current].title}
                      className="home-product-float h-full w-full object-contain object-center transition-transform duration-500 hover:scale-105"
                    />
                  </div>
                  <div className="absolute bottom-7 left-7 rounded-xl border border-white/70 bg-white/85 px-4 py-3 shadow-xl backdrop-blur-md">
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
          className="absolute left-4 top-1/2 -translate-y-1/2 z-30 hidden md:flex items-center justify-center bg-white shadow-xl w-14 h-14 rounded-full text-orange-500 hover:bg-orange-500 hover:text-white transition-all"
        >
          <FaChevronLeft size={20} />
        </button>

        <button
          onClick={nextSlide}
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
              className={`h-2 rounded-full transition-all ${current === index ? "w-8 bg-orange-600" : "w-2 bg-orange-300"}`}
            />
          ))}
        </div>
      </section>

      {/* CATEGORY SECTION */}
      <motion.section
        variants={staggerContainer}
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, amount: 0.2 }}
        className="relative -mt-16 z-40 px-6 max-w-7xl mx-auto"
      >
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {categories.map((cat, i) => (
            <motion.div
              key={i}
              variants={fadeInUp}
              whileHover={{ y: -10 }}
              className="home-category-card bg-white/90 backdrop-blur-lg p-6 shadow-lg hover:shadow-2xl rounded-3xl flex flex-col h-80 border border-orange-100 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-black text-gray-800 uppercase">
                  {cat.name}
                </h3>

                <span className="text-[10px] bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-bold">
                  {cat.count}
                </span>
              </div>

              <div className="grow flex items-center justify-center overflow-hidden">
                <img
                  src={cat.img}
                  alt={cat.name}
                  className="h-36 object-contain hover:scale-110 transition-transform duration-500"
                />
              </div>

              <Link
                to="/product"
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
      <section className="py-28 px-6 overflow-hidden">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-center gap-16">
          <motion.div
            initial={{ opacity: 0, x: -50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="md:w-1/2 relative"
          >
            <div className="absolute -top-10 -left-10 w-40 h-40 bg-orange-200 rounded-full blur-3xl opacity-50 animate-blob"></div>

            <img
              src={belan}
              alt="Craftsmanship"
              className="relative z-10 rounded-3xl shadow-2xl hover:scale-105 transition-transform duration-500 bg-white p-6"
            />
          </motion.div>

          <motion.div
            initial={{ opacity: 0, x: 50 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            className="md:w-1/2"
          >
            <span className="text-orange-500 font-bold uppercase tracking-widest">
              Our Story
            </span>

            <h2 className="text-4xl md:text-5xl font-black text-gray-900 mt-4 mb-6 leading-tight">
              Legacy of Handcrafted Excellence
            </h2>

            <p className="text-gray-600 text-lg mb-6 leading-relaxed">
              For generations, we have crafted premium wooden Belan and marble
              Chakla with precision and traditional techniques that bring beauty
              and durability to every kitchen.
            </p>

            <div className="grid grid-cols-2 gap-6 mb-8">
              <div className="bg-orange-50 p-5 rounded-2xl">
                <h4 className="font-bold text-gray-900 mb-2">100% Organic</h4>

                <p className="text-sm text-gray-500">
                  Natural wood with zero chemicals.
                </p>
              </div>

              <div className="bg-orange-50 p-5 rounded-2xl">
                <h4 className="font-bold text-gray-900 mb-2">
                  Artisan Crafted
                </h4>

                <p className="text-sm text-gray-500">
                  Supporting skilled local craftsmen.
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
      <section className="relative overflow-hidden bg-[#241712] px-6 py-24 text-white md:py-32">
        <div className="absolute -right-24 top-12 h-72 w-72 rounded-full border border-orange-300/20" aria-hidden="true" />
        <div className="absolute -right-12 top-24 h-48 w-48 rounded-full border border-orange-300/20" aria-hidden="true" />
        <div className="relative z-10 mx-auto max-w-7xl">
          <div className="grid gap-12 lg:grid-cols-[0.85fr_1.15fr] lg:items-end">
            <motion.div
              initial={{ opacity: 0, x: -30 }}
              whileInView={{ opacity: 1, x: 0 }}
              viewport={{ once: true, amount: 0.2 }}
            >
              <span className="text-xs font-black uppercase tracking-[0.25em] text-orange-300">
                The AG process
              </span>
              <h2 className="mt-4 text-4xl font-black leading-tight md:text-6xl">
                Made slowly.
                <br /> Made to stay.
              </h2>
              <p className="mt-6 max-w-md text-base leading-relaxed text-orange-100/70">
                Every kitchen tool begins as a carefully selected piece of wood,
                shaped by skilled hands and finished for everyday Indian cooking.
              </p>
              <div className="mt-8 flex items-center gap-4 rounded-3xl border border-orange-100/15 bg-white/5 p-3 backdrop-blur-sm sm:max-w-md">
                <div className="flex h-24 w-24 shrink-0 items-center justify-center overflow-hidden rounded-2xl bg-orange-100/10">
                  <img
                    src={belan}
                    alt="Handcrafted wooden belan"
                    className="h-full w-full object-contain p-2"
                  />
                </div>
                <div>
                  <p className="text-sm font-black text-orange-200">A tool with a story</p>
                  <p className="mt-1 text-xs leading-relaxed text-orange-100/60">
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

          <div className="mt-20 grid grid-cols-2 gap-6 border-t border-orange-100/15 pt-8 md:grid-cols-4">
            {[
              ["25+", "Years of craft"],
              ["50k+", "Happy kitchens"],
              ["100%", "Natural finish"],
              ["All India", "Delivery"],
            ].map(([value, label]) => (
              <div key={label}>
                <p className="text-3xl font-black text-orange-300 md:text-4xl">{value}</p>
                <p className="mt-2 text-xs font-bold uppercase tracking-widest text-orange-100/55">{label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* PRODUCTS */}
      <motion.section
        initial={{ opacity: 0 }}
        whileInView={{ opacity: 1 }}
        viewport={{ once: true }}
        className="py-16 px-6 max-w-7xl mx-auto"
      >
        <div className="flex flex-col md:flex-row justify-between items-end mb-10 gap-4">
          <div>
            <span className="text-orange-500 font-bold uppercase tracking-widest">
              Best Products
            </span>

            <h2 className="text-4xl font-black text-gray-900 mt-2">
              Top Rated Collection
            </h2>
          </div>

          <Link
            to="/product"
            className="bg-orange-500 text-white px-8 py-3 rounded-full font-bold hover:bg-orange-600 transition-all"
          >
            View All Products
          </Link>
        </div>

        <div className="flex overflow-x-auto gap-6 pb-8 no-scrollbar">
          {products.slice(0, 8).map((product, index) => (
            <motion.div
              key={index}
              whileHover={{ scale: 0.98 }}
              className="min-w-70 shrink-0"
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* TRUST SECTION */}
      <section className="py-24 bg-linear-to-r from-orange-50 to-yellow-50">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 px-6">
          {[
            {
              icon: <FaTruck />,
              title: "Fast Delivery",
              desc: "All India Shipping",
            },
            {
              icon: <FaCheckCircle />,
              title: "Pure Materials",
              desc: "Authentic Wood",
            },
            {
              icon: <FaLock />,
              title: "Secure Payment",
              desc: "100% Safe Checkout",
            },
            {
              icon: <FaHeadset />,
              title: "24/7 Support",
              desc: "Always Ready to Help",
            },
          ].map((item, i) => (
            <motion.div
              key={i}
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              transition={{ delay: i * 0.1 }}
              viewport={{ once: true }}
              className="bg-white p-8 rounded-3xl shadow-lg text-center hover:shadow-2xl transition-all"
            >
              <div className="inline-flex items-center justify-center text-4xl mb-5 text-orange-500 bg-orange-100 w-20 h-20 rounded-full shadow-md">
                {item.icon}
              </div>

              <h4 className="font-bold text-lg text-gray-900 mb-2">
                {item.title}
              </h4>

              <p className="text-sm text-gray-500">{item.desc}</p>
            </motion.div>
          ))}
        </div>
      </section>

      {/* TESTIMONIALS */}
      <Testimonials />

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
  );
}
