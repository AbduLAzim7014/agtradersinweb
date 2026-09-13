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
      <section className="relative min-h-[650px] overflow-hidden">
        <AnimatePresence mode="wait">
          <motion.div
            key={current}
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.8 }}
            className="absolute inset-0 bg-gradient-to-br from-white via-orange-50 to-yellow-50"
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
                className="md:w-1/2 flex justify-center mt-10 md:mt-0"
              >
                <img
                  src={slides[current].img}
                  alt={slides[current].title}
                  className="w-full max-w-[280px] md:max-w-[520px] object-contain drop-shadow-[0_20px_40px_rgba(255,140,0,0.35)] hover:scale-105 transition-transform duration-500"
                />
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
              className="bg-white/90 backdrop-blur-lg p-6 shadow-lg hover:shadow-2xl rounded-3xl flex flex-col h-80 border border-orange-100 transition-all duration-300"
            >
              <div className="flex justify-between items-start mb-3">
                <h3 className="text-xl font-black text-gray-800 uppercase">
                  {cat.name}
                </h3>

                <span className="text-[10px] bg-orange-100 text-orange-600 px-3 py-1 rounded-full font-bold">
                  {cat.count}
                </span>
              </div>

              <div className="flex-grow flex items-center justify-center overflow-hidden">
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

            <button className="bg-orange-500 hover:bg-orange-600 text-white px-8 py-4 rounded-full font-bold shadow-lg transition-all">
              Read Full Story
            </button>
          </motion.div>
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
              className="min-w-[280px] flex-shrink-0"
            >
              <ProductCard product={product} />
            </motion.div>
          ))}
        </div>
      </motion.section>

      {/* TRUST SECTION */}
      <section className="py-24 bg-gradient-to-r from-orange-50 to-yellow-50">
        <div className="max-w-7xl mx-auto grid grid-cols-2 md:grid-cols-4 gap-10 px-6">
          {[
            {
              icon: <FaTruck />,
              title: "Fast Delivery",
              desc: "Pan India Shipping",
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
