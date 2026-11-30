import React from "react";
import Footer from "../common/FooterLuxury";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../common/Navigation/Navigation";
import Header from "../common/Header";
import Faq from "../Components/Faq";
import { useEffect } from "react";
import AiShoppingAssistant from "../Components/AiShoppingAssistant";
import { isCatalogVerified } from "../storeStatus";

function ScrollToTop() {
  const { pathname, search, hash } = useLocation();

  useEffect(() => {
    if (hash) {
      requestAnimationFrame(() => {
        document.getElementById(hash.slice(1))?.scrollIntoView({
          behavior: window.matchMedia("(prefers-reduced-motion: reduce)").matches
            ? "auto"
            : "smooth",
        });
      });
      return;
    }
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, search, hash]);

  return null;
}

export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col overflow-x-clip">
      <ScrollToTop />
      <Navigation />
      <Header />
      {!isCatalogVerified && (
        <div
          role="status"
          className="bg-amber-50 px-4 py-3 text-center text-sm text-amber-900"
        >
          Product prices and stock are being confirmed. Online orders are
          temporarily paused.
        </div>
      )}
      <main className="flex-1">
        <Outlet />
      </main>

      <Faq />
      <Footer />
      <AiShoppingAssistant />
    </div>
  );
}
