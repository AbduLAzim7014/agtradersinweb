import { FaTruckMoving, FaPhoneAlt } from "react-icons/fa";
import { FaWhatsapp } from "react-icons/fa6";
import { Link } from "react-router-dom";
import { FaBalanceScale } from "react-icons/fa";
import { useCompare } from "../../context/CompareContext";

export default function Navigation() {
  const { compareIds } = useCompare();

  return (
    <div className="w-full bg-[#101F36] text-[#F8F5EF]">
      <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-2 text-[10px] sm:px-6 sm:text-xs">
        <p className="flex min-w-0 items-center gap-2 font-medium tracking-wide">
          <FaTruckMoving className="shrink-0 text-[#D6A84B]" aria-hidden="true" />
          <span className="truncate">Complimentary delivery on orders above ₹999</span>
        </p>
        <div className="flex shrink-0 items-center gap-3 sm:gap-5">
          {compareIds.length > 0 && (
            <Link
              to="/compare"
              className="flex items-center gap-1.5 transition hover:text-[#E9D39B]"
            >
              <FaBalanceScale aria-hidden="true" />
              <span>Compare ({compareIds.length})</span>
            </Link>
          )}
          <span className="hidden font-semibold tracking-wider text-[#E9D39B] sm:inline">SINCE 1985</span>
          <a href="tel:+919462568415" className="hidden items-center gap-1.5 transition hover:text-[#E9D39B] sm:flex">
            <FaPhoneAlt aria-hidden="true" /> <span>+91 94625 68415</span>
          </a>
          <a href="https://wa.me/917728011202" target="_blank" rel="noreferrer" aria-label="Chat with AG Traders on WhatsApp" className="flex items-center gap-1.5 transition hover:text-[#E9D39B]">
            <FaWhatsapp aria-hidden="true" /> <span className="hidden sm:inline">WhatsApp</span>
          </a>
        </div>
      </div>
    </div>
  );
}
