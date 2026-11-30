import { Link } from "react-router-dom";
import {
  FaArrowRight,
  FaEnvelope,
  FaMapMarkerAlt,
  FaPhoneAlt,
} from "react-icons/fa";
import { FaWhatsapp } from "react-icons/fa6";

const columns = [
  {
    title: "Explore",
    links: [
      { label: "All products", to: "/product" },
      { label: "Wooden belan", to: "/product/category/belan" },
      { label: "Wooden chakla", to: "/product/category/chakla" },
      { label: "Matani", to: "/product/category/matani" },
    ],
  },
  {
    title: "AG Traders",
    links: [
      { label: "Our heritage", to: "/#heritage" },
      { label: "Services", to: "/service" },
      { label: "Contact us", to: "/contact" },
    ],
  },
  {
    title: "Your account",
    links: [
      { label: "My orders", to: "/orders" },
      { label: "Wishlist", to: "/wishlist" },
      { label: "Shopping cart", to: "/cart" },
    ],
  },
];

export default function FooterLuxury() {
  return (
    <footer className="bg-[#101F36] text-white">
      <div className="mx-auto max-w-7xl px-5 pb-8 pt-14 sm:px-8 sm:pt-18">
        <div className="grid gap-10 border-b border-white/15 pb-12 md:grid-cols-[1.4fr_2fr]">
          <div>
            <Link to="/" className="inline-flex items-center gap-3" aria-label="AG Traders home">
              <span className="flex h-12 w-12 items-center justify-center rounded-full border border-[#D6A84B] font-serif text-xl font-bold text-[#E9D39B]">AG</span>
              <span>
                <span className="block text-sm font-black uppercase tracking-[0.18em]">AG Traders</span>
                <span className="mt-1 block text-[9px] font-semibold tracking-[0.14em] text-white/50">WOODEN HOME. HAPPY HOME.</span>
              </span>
            </Link>
            <p className="mt-5 max-w-sm text-sm leading-6 text-white/60">
              Premium wooden kitchenware for thoughtful everyday living. AG Traders · Since 1985.
            </p>
            <a href="https://wa.me/917728011202" target="_blank" rel="noreferrer" className="mt-6 inline-flex min-h-11 items-center gap-2 rounded-full border border-[#D6A84B]/50 px-5 text-xs font-bold text-[#E9D39B] transition hover:bg-[#D6A84B] hover:text-[#101F36]">
              <FaWhatsapp aria-hidden="true" /> Chat with us <FaArrowRight aria-hidden="true" />
            </a>
          </div>

          <div className="grid grid-cols-2 gap-8 sm:grid-cols-3">
            {columns.map((column) => (
              <div key={column.title}>
                <h2 className="text-xs font-black uppercase tracking-[0.18em] text-[#D6A84B]">{column.title}</h2>
                <ul className="mt-5 space-y-3">
                  {column.links.map((link) => (
                    <li key={link.label}>
                      <Link to={link.to} className="text-sm text-white/65 transition hover:text-white">{link.label}</Link>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        <div className="grid gap-6 border-b border-white/15 py-8 text-sm sm:grid-cols-3">
          <a href="tel:+919462568415" className="flex items-center gap-3 text-white/70 transition hover:text-[#E9D39B]">
            <FaPhoneAlt className="text-[#D6A84B]" aria-hidden="true" /> +91 94625 68415
          </a>
          <a href="mailto:abdulkhalik4548@gmail.com" className="flex items-center gap-3 text-white/70 transition hover:text-[#E9D39B]">
            <FaEnvelope className="text-[#D6A84B]" aria-hidden="true" /> abdulkhalik4548@gmail.com
          </a>
          <a href="https://www.google.com/maps/search/?api=1&query=Ghasmandi%20Rd%2C%20Jodhpur" target="_blank" rel="noreferrer" className="flex items-center gap-3 text-white/70 transition hover:text-[#E9D39B]">
            <FaMapMarkerAlt className="text-[#D6A84B]" aria-hidden="true" /> Ghasmandi Rd, Jodhpur
          </a>
        </div>

        <div className="flex flex-col gap-3 pt-6 text-xs text-white/45 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AG Traders. All rights reserved.</p>
          <p>Free delivery on orders above ₹999 · Cash on delivery available</p>
        </div>
      </div>
    </footer>
  );
}
