import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { signInWithEmailAndPassword } from "firebase/auth";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { auth } from "./config/firebase";
import woodBg from "../assets/Images/yellow.png";

export default function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    if (!email.trim() || !password) {
      toast.error("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, email.trim(), password);
      toast.success("Welcome back to AG Traders!");
      navigate("/");
    } catch (error) {
      toast.error(
        error.code === "auth/invalid-credential"
          ? "Invalid email or password."
          : error.message,
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center relative"
      style={{ backgroundImage: `url(${woodBg})` }}
    >
      <ToastContainer position="top-right" autoClose={2500} />
      <div className="absolute inset-0 bg-black/45 backdrop-blur-sm" />

      <section className="relative z-10 w-full max-w-md rounded-3xl bg-white/20 p-8 shadow-2xl backdrop-blur-lg border border-white/30">
        <Link to="/" className="text-sm font-bold text-white hover:text-orange-200">
          Back to home
        </Link>
        <h1 className="mt-8 text-4xl font-black text-center text-white">
          AG Traders
        </h1>
        <p className="mt-2 mb-8 text-center text-white/75">
          Sign in to manage your wooden kitchenware orders.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block text-sm font-semibold text-white">
            Email
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              className="mt-2 w-full rounded-xl border border-white/30 bg-white/20 px-4 py-3 text-white placeholder-white/60 outline-none focus:ring-2 focus:ring-orange-300"
            />
          </label>

          <label className="block text-sm font-semibold text-white">
            Password
            <span className="relative mt-2 block">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
                className="w-full rounded-xl border border-white/30 bg-white/20 px-4 py-3 pr-12 text-white placeholder-white/60 outline-none focus:ring-2 focus:ring-orange-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-white"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </span>
          </label>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-orange-500 py-3 font-bold text-white transition hover:bg-orange-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-white/80">
          New to AG Traders?
          <Link to="/register" className="ml-1 font-bold text-orange-200 hover:underline">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
