import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { motion } from "framer-motion";
import {
  FaArrowRight,
  FaBoxOpen,
  FaCheckCircle,
  FaHeadset,
  FaShieldAlt,
  FaTruck,
} from "react-icons/fa";
import ProductCard from "../pages/ProductCard";
import { products as localProducts } from "./BlogData/BlogData";
import { getProducts } from "../services/productService";
import { isCatalogVerified, isVerifiedCatalogProduct } from "../storeStatus";
import RecentlyViewedProducts from "./RecentlyViewedProducts";
import mascot from "../assets/Images/ag-mascot.svg";
import productStillLife from "../assets/Images/nono.png";
import belanPhoto from "../assets/Images/belan.png";

const servicePoints = [
  { icon: FaCheckCircle, title: "Since 1985", detail: "A legacy built over decades" },
  { icon: FaBoxOpen, title: "Wooden essentials", detail: "Belan, chakla and matani" },
  { icon: FaShieldAlt, title: "COD checkout", detail: "Pay on delivery" },
  { icon: FaTruck, title: "Free delivery", detail: "On orders above ₹999" },
  { icon: FaHeadset, title: "Personal support", detail: "Chat with us on WhatsApp" },
];

const fadeUp = {
  hidden: { opacity: 0, y: 24 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.55 } },
};

export default function HomeRedesign() {
  const [catalog, setCatalog] = useState(localProducts);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let active = true;
    getProducts()
      .then((products) => {
        if (active && products.length) setCatalog(products);
      })
      .catch((error) => {
        console.error("Unable to load the storefront catalog:", error);
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const categories = useMemo(() => {
    const categoryNames = [...new Set(catalog.map((product) => product.category).filter(Boolean))];
    return categoryNames.map((name) => {
      const categoryProducts = catalog.filter((product) => product.category === name);
      return {
        name,
        count: categoryProducts.length,
        image: categoryProducts[0]?.image || belanPhoto,
      };
    });
  }, [catalog]);

  const featuredProducts = useMemo(() => catalog.slice(0, 8), [catalog]);
  const catalogVerified =
    isCatalogVerified &&
    catalog.length > 0 &&
    catalog.every(isVerifiedCatalogProduct);

  return (
    <main className="overflow-hidden bg-[#F8F5EF] text-[#101F36]">
      <section className="relative isolate overflow-hidden bg-[#101F36] text-white">
        <div className="absolute inset-0 ag-grain opacity-70" aria-hidden="true" />
        <div className="absolute -right-36 -top-40 h-120 w-120 rounded-full border border-[#D6A84B]/20" aria-hidden="true" />
        <div className="absolute -right-10 top-4 h-96 w-96 rounded-full border border-[#D6A84B]/15" aria-hidden="true" />
        <div className="relative mx-auto grid min-h-[640px] max-w-7xl items-center gap-8 px-5 py-14 sm:px-8 md:min-h-[690px] md:grid-cols-[0.9fr_1.1fr] md:py-20">
          <motion.div
            initial="hidden"
            animate="visible"
            variants={{ visible: { transition: { staggerChildren: 0.12 } } }}
            className="relative z-10 text-center md:text-left"
          >
            <motion.p variants={fadeUp} className="mb-5 inline-flex items-center gap-3 text-xs font-bold uppercase tracking-[0.28em] text-[#E9D39B]">
              <span className="h-px w-8 bg-[#D6A84B]" />
              AG Traders · Since 1985
            </motion.p>
            <motion.h1 variants={fadeUp} className="ag-display max-w-2xl text-5xl leading-[1.03] sm:text-6xl lg:text-7xl">
              Wooden home.
              <span className="block text-[#D6A84B]">Happy home.</span>
            </motion.h1>
            <motion.p variants={fadeUp} className="mx-auto mt-6 max-w-xl text-base leading-7 text-white/70 sm:text-lg md:mx-0">
              Where tradition meets modern living. Discover wooden kitchenware for the everyday rituals that make a home.
            </motion.p>
            <motion.div variants={fadeUp} className="mt-9 flex flex-col justify-center gap-3 sm:flex-row md:justify-start">
              <Link to="/product" className="inline-flex min-h-13 items-center justify-center gap-3 rounded-full bg-[#D6A84B] px-7 text-sm font-black uppercase tracking-wider text-[#101F36] transition hover:bg-[#E9D39B]">
                Shop collection <FaArrowRight />
              </Link>
              <a href="#heritage" className="inline-flex min-h-13 items-center justify-center rounded-full border border-white/30 px-7 text-sm font-bold text-white transition hover:border-[#D6A84B] hover:text-[#E9D39B]">
                Our heritage
              </a>
            </motion.div>
            <motion.p variants={fadeUp} className="mt-8 text-xs font-semibold tracking-wide text-white/50">
              Belan · Chakla · Matani
            </motion.p>
          </motion.div>

          <div className="relative mx-auto flex min-h-95 w-full max-w-2xl items-center justify-center sm:min-h-120">
            <motion.div
              initial={{ opacity: 0, scale: 0.94 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.75 }}
              className="absolute inset-x-4 inset-y-8 rounded-[2.5rem] border border-white/10 bg-white/[0.04] shadow-[0_35px_90px_rgba(0,0,0,0.28)] backdrop-blur-sm sm:inset-x-10 sm:inset-y-5"
              aria-hidden="true"
            />
            <motion.svg
              viewBox="0 0 1024 1024"
              role="img"
              aria-labelledby="hero-product-image-title"
              initial={{ opacity: 0, y: 18 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.75, delay: 0.1 }}
              className="relative z-10 h-auto max-h-105 w-[82%] drop-shadow-[0_24px_36px_rgba(0,0,0,0.3)] sm:max-h-130 sm:w-[78%]"
            >
              <title id="hero-product-image-title">
                Wooden kitchenware collection including rolling pins, a chakla,
                utensils and serving board
              </title>
              <defs>
                <filter
                  id="remove-product-image-background"
                  colorInterpolationFilters="sRGB"
                >
                  <feColorMatrix
                    type="matrix"
                    values="1 0 0 0 0
                            0 1 0 0 0
                            0 0 1 0 0
                            20 -20 0 0 -1.35"
                  />
                </filter>
              </defs>
              <image
                href={productStillLife}
                width="1024"
                height="1024"
                preserveAspectRatio="xMidYMid meet"
                filter="url(#remove-product-image-background)"
              />
            </motion.svg>
            <motion.img
              src={mascot}
              alt="AG Traders illustrated brand mascot wearing a navy apron"
              initial={{ opacity: 0, x: 16 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.6, delay: 0.35 }}
              className="absolute bottom-1 right-0 z-20 h-48 w-auto drop-shadow-[0_18px_22px_rgba(0,0,0,0.25)] sm:bottom-0 sm:right-3 sm:h-64 md:h-72"
            />
            <div className="absolute bottom-8 left-4 z-20 rounded-2xl border border-[#D6A84B]/30 bg-[#101F36]/90 px-4 py-3 backdrop-blur sm:bottom-14 sm:left-8">
              <p className="text-[9px] font-bold uppercase tracking-[0.2em] text-[#D6A84B]">Wooden Home</p>
              <p className="mt-1 text-sm font-semibold text-white">Made for everyday living</p>
            </div>
          </div>
        </div>
      </section>

      <section aria-label="AG Traders service highlights" className="relative z-20 mx-auto -mt-7 max-w-7xl px-4 sm:px-6">
        <div className="grid grid-cols-2 overflow-hidden rounded-3xl border border-[#E8E1D2] bg-white shadow-xl md:grid-cols-3 lg:grid-cols-5">
          {servicePoints.map(({ icon: Icon, title, detail }, index) => (
            <div key={title} className={`flex items-center gap-3 p-4 sm:p-5 ${index ? "border-l border-[#F0EDE6]" : ""}`}>
              <Icon className="shrink-0 text-lg text-[#BD8F32]" aria-hidden="true" />
              <div>
                <p className="text-xs font-black text-[#101F36] sm:text-sm">{title}</p>
                <p className="mt-1 text-[10px] leading-4 text-gray-500 sm:text-xs">{detail}</p>
              </div>
            </div>
          ))}
        </div>
      </section>

      <section id="collections" className="mx-auto max-w-7xl scroll-mt-24 px-4 py-20 sm:px-6 md:py-28">
        <SectionHeading eyebrow="Explore our range" title="Shop by category" description="Browse the wooden kitchen essentials currently in our catalog." />
        {categories.length ? (
          <div className="mt-10 grid grid-cols-2 gap-4 md:grid-cols-3 lg:grid-cols-4">
            {categories.map((category, index) => (
              <motion.div key={category.name} initial={{ opacity: 0, y: 22 }} whileInView={{ opacity: 1, y: 0 }} viewport={{ once: true }} transition={{ delay: index * 0.06 }}>
                <Link to={`/product/category/${encodeURIComponent(category.name.toLowerCase().replace(/\s+/g, "-"))}`} className="group relative block aspect-[4/5] overflow-hidden rounded-3xl bg-[#EAE5DA]">
                  <img src={category.image} alt={`${category.name} products from AG Traders`} loading="lazy" decoding="async" className="h-full w-full object-cover transition duration-700 group-hover:scale-105" />
                  <div className="absolute inset-0 bg-gradient-to-t from-[#101F36]/85 via-[#101F36]/10 to-transparent" />
                  <div className="absolute inset-x-0 bottom-0 p-4 text-white sm:p-6">
                    <p className="text-[10px] font-bold uppercase tracking-[0.2em] text-[#E9D39B]">{category.count} items</p>
                    <h3 className="ag-display mt-2 text-2xl sm:text-3xl">{category.name}</h3>
                    <span className="mt-3 inline-flex items-center gap-2 text-xs font-bold uppercase tracking-wider">Discover <FaArrowRight className="transition group-hover:translate-x-1" /></span>
                  </div>
                </Link>
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-600">Product categories will appear here when the catalog is available.</p>
        )}
      </section>

      <section id="heritage" className="scroll-mt-24 bg-[#101F36] text-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-16 sm:px-6 md:grid-cols-2 md:py-24">
          <div className="relative overflow-hidden rounded-[2rem] bg-[#192B45] p-5 sm:p-8">
            <div className="absolute -right-12 -top-12 h-56 w-56 rounded-full border border-[#D6A84B]/30" aria-hidden="true" />
            <img src={belanPhoto} alt="Wooden belan from the AG Traders product collection" loading="lazy" decoding="async" className="relative z-10 mx-auto max-h-105 w-full rounded-2xl object-contain" />
            <span className="absolute bottom-8 left-8 z-20 rounded-full border border-[#D6A84B]/50 bg-[#101F36]/90 px-4 py-2 text-xs font-bold uppercase tracking-[0.2em] text-[#E9D39B]">AG Traders · 1985</span>
          </div>
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.25em] text-[#D6A84B]">Our heritage</p>
            <h2 className="ag-display mt-4 text-4xl leading-tight sm:text-5xl">Tradition, shaped for home.</h2>
            <p className="mt-6 max-w-xl leading-7 text-white/70">
              AG Traders brings wooden kitchenware into the heart of everyday cooking. The collection includes belans, chaklas and traditional matanis, with product details and availability shown on each listing.
            </p>
            <div className="mt-8 flex items-center gap-5 border-t border-white/15 pt-6">
              <span className="ag-display text-5xl text-[#D6A84B]">1985</span>
              <span className="max-w-40 text-xs leading-5 text-white/60">The founding year provided for the AG Traders story.</span>
            </div>
            <Link to="/service" className="mt-8 inline-flex items-center gap-3 text-sm font-bold text-[#E9D39B] transition hover:text-white">Discover AG Traders <FaArrowRight /></Link>
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-7xl px-4 py-20 sm:px-6 md:py-28">
        <div className="flex flex-col gap-5 sm:flex-row sm:items-end sm:justify-between">
          <SectionHeading eyebrow="From the catalog" title="The wooden collection" description="Explore current products and their listed availability." />
          <Link to="/product" className="mb-1 inline-flex shrink-0 items-center gap-2 text-sm font-black uppercase tracking-wider text-[#956C20] hover:text-[#101F36]">View all products <FaArrowRight /></Link>
        </div>
        {!catalogVerified && (
          <p role="status" className="mt-6 rounded-xl border border-[#E9D39B] bg-[#FBF7EC] px-4 py-3 text-sm text-[#61451C]">
            Prices and stock are being confirmed. Contact us for current product availability.
          </p>
        )}
        {loading && !catalog.length ? (
          <p className="mt-10 text-center text-gray-500">Loading the collection…</p>
        ) : featuredProducts.length ? (
          <div className="mt-9 grid grid-cols-1 gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {featuredProducts.map((product) => <ProductCard key={product.id || product.slug} product={product} />)}
          </div>
        ) : (
          <p className="mt-8 rounded-2xl bg-white p-8 text-center text-gray-600">There are no products in the catalog yet.</p>
        )}
      </section>

      <RecentlyViewedProducts products={catalog} />

      <section className="bg-[#F0EDE6]">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-16 sm:px-6 md:grid-cols-[1fr_auto] md:items-center md:py-20">
          <div>
            <p className="text-xs font-bold uppercase tracking-[0.22em] text-[#956C20]">Thoughtful tools, everyday use</p>
            <h2 className="ag-display mt-3 max-w-2xl text-3xl leading-tight sm:text-4xl">A little more warmth in the everyday kitchen.</h2>
            <p className="mt-4 max-w-xl text-sm leading-6 text-gray-600">Need help choosing a belan, chakla or matani? Talk to AG Traders directly.</p>
          </div>
          <a href="https://wa.me/917728011202" target="_blank" rel="noreferrer" className="inline-flex min-h-12 items-center justify-center rounded-full bg-[#101F36] px-7 text-sm font-bold text-white transition hover:bg-[#192B45]">Chat on WhatsApp</a>
        </div>
      </section>
    </main>
  );
}

function SectionHeading({ eyebrow, title, description }) {
  return (
    <div>
      <p className="text-xs font-black uppercase tracking-[0.22em] text-[#956C20]">{eyebrow}</p>
      <h2 className="ag-display mt-3 text-3xl leading-tight text-[#101F36] sm:text-4xl">{title}</h2>
      <p className="mt-3 max-w-xl text-sm leading-6 text-gray-600">{description}</p>
    </div>
  );
}
