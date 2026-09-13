import React from "react";
import Footer from "../common/Footer";
import { Outlet } from "react-router-dom";
import Navigation from "../common/Navigation/Navigation";
import Header from "../common/Header";
import Faq from "../Components/Faq";

export default function RootLayout() {
  return (
    <div className="min-h-screen flex flex-col">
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
