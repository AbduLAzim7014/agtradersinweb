import React from "react";
import Footer from "../common/Footer";
import { Outlet, useLocation } from "react-router-dom";
import Navigation from "../common/Navigation/Navigation";
import Header from "../common/Header";
import Faq from "../Components/Faq";
import { useEffect } from "react";

function ScrollToTop() {
  const { pathname, search } = useLocation();

  useEffect(() => {
    window.scrollTo({ top: 0, left: 0, behavior: "auto" });
  }, [pathname, search]);

  return null;
}

export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col">
      <ScrollToTop />
      <Navigation />
      <Header />
      <main className="flex-1">
        <Outlet />
      </main>

      <Faq />
      <Footer />
    </div>
  );
}
