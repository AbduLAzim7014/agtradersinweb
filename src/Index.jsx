import React, { useEffect, useState } from "react";
import { Navigate, Route, Routes } from "react-router-dom";

import RootLayout from "./Layout/RootLayout";

import Home from "./Components/HomeRedesign";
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
import Compare from "./pages/Compare";

export default function Index() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let initialStateResolved = false;
    const finishLoading = (currentUser) => {
      setUser(currentUser);
      if (!initialStateResolved) {
        initialStateResolved = true;
        setLoading(false);
      }
    };

    let unsubscribe = () => {};
    try {
      unsubscribe = onAuthStateChanged(auth, finishLoading, () =>
        finishLoading(null),
      );
    } catch {
      finishLoading(null);
    }

    const fallbackTimer = window.setTimeout(() => {
      if (!initialStateResolved) finishLoading(null);
    }, 3000);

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

  const accountUser = user && !user.isAnonymous;

  return (
    <Routes>
      {/* Login / Register */}
      <Route
        path="/login"
        element={!accountUser ? <Login /> : <Navigate to="/" />}
      />
      <Route
        path="/register"
        element={!accountUser ? <Register /> : <Navigate to="/" />}
      />
      <Route
        path="/admin"
        element={accountUser ? <Admin /> : <Navigate to="/login" />}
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
        <Route path="compare" element={<Compare />} />
        <Route path="otp" element={<EmailOtpLogin />} />
        {/* Protected Routes */}
        <Route
          path="checkout"
          element={<CheckOut />}
        />
        <Route
          path="profile"
          element={accountUser ? <Profile /> : <Navigate to="/login" />}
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
