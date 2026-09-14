import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import RootLayout from "./Layout/RootLayout";

import Home from "./Components/Home";
import Contact from "./Components/Contact";
import Service from "./Components/Service";
import Products from "./Components/Products";
// import ProductDetails from "./Components/ProductDetails";
import Cart from "./Components/Cart";
import Wishlist from "./Components/Wishlist";

import CheckOut from "./pages/CheckOut";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Profile from "./pages/Profile";
import Orders from "./pages/Orders";

import { auth } from "./pages/config/firebase";
import { onAuthStateChanged } from "firebase/auth";
import EmailOtpLogin from "./pages/EmailOtpLogin";
import ProductDetails from "./Components/ProductDetails";
import Admin from "./pages/Admin";

export default function Index() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let settled = false;
    const finishLoading = (currentUser) => {
      if (settled) return;
      settled = true;
      setUser(currentUser);
      setLoading(false);
    };

    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(auth, finishLoading, () =>
        finishLoading(null),
      );
    } catch {
      finishLoading(null);
    }

    const fallbackTimer = window.setTimeout(() => finishLoading(null), 3000);

    return () => {
      window.clearTimeout(fallbackTimer);
      unsubscribe();
    };
  }, []);

  // 🔴 IMPORTANT FIX
  if (loading) {
    return (
      <div className="h-screen flex flex-col justify-center items-center gap-4 text-xl">
        <div className="w-12 h-12 rounded-full border-4 border-orange-500 border-t-transparent animate-spin" />
        <span className="text-sm font-semibold text-gray-500">
          Loading AG Traders...
        </span>
      </div>
    );
  }

  return (
    <Routes>
      {/* Login / Register */}
      <Route path="/login" element={!user ? <Login /> : <Navigate to="/" />} />
      <Route
        path="/register"
        element={!user ? <Register /> : <Navigate to="/" />}
      />
      <Route
        path="/admin"
        element={user ? <Admin /> : <Navigate to="/login" />}
      />

      {/* Main Layout */}
      <Route path="/" element={<RootLayout />}>
        <Route index element={<Home />} />
        <Route path="contact" element={<Contact />} />
        <Route path="service" element={<Service />} />
        <Route path="product" element={<Products />} />
        <Route path="product/category/:category" element={<Products />} />
        <Route path="/product/:slug" element={<ProductDetails />} />{" "}
        <Route path="cart" element={<Cart />} />
        <Route path="wishlist" element={<Wishlist />} />
        <Route path="otp" element={<EmailOtpLogin />} />
        {/* Protected Routes */}
        <Route
          path="checkout"
          element={user ? <CheckOut /> : <Navigate to="/login" />}
        />
        <Route
          path="profile"
          element={user ? <Profile /> : <Navigate to="/login" />}
        />
        <Route
          path="orders"
          element={user ? <Orders /> : <Navigate to="/login" />}
        />
      </Route>

      {/* 404 */}
      <Route path="*" element={<Navigate to="/" />} />
    </Routes>
  );
}
