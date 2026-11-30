import React, { useRef, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  sendPasswordResetEmail,
  signInWithEmailAndPassword,
} from "firebase/auth";
import { FaEye, FaEyeSlash } from "react-icons/fa";
import { ToastContainer, toast } from "react-toastify";
import { auth } from "./config/firebase";
import woodBg from "../assets/Images/yellow.png";

export default function Login() {
  const navigate = useNavigate();
  const emailInputRef = useRef(null);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [resetLoading, setResetLoading] = useState(false);

  const handleLogin = async (event) => {
    event.preventDefault();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedEmail || !password) {
      toast.error("Email and password are required.");
      return;
    }

    setLoading(true);
    try {
      await signInWithEmailAndPassword(auth, normalizedEmail, password);
      toast.success("Welcome back to AG Traders!");
      navigate("/");
    } catch (error) {
      const messages = {
        "auth/invalid-credential": "Invalid email or password.",
        "auth/invalid-login-credentials": "Invalid email or password.",
        "auth/user-not-found": "No account exists for this email.",
        "auth/wrong-password": "Invalid email or password.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/user-disabled": "This account has been disabled.",
        "auth/too-many-requests":
          "Too many attempts. Please wait and try again.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
        "auth/operation-not-allowed":
          "Email login is disabled in Firebase. Enable Email/Password sign-in in Firebase Console.",
      };
      toast.error(messages[error.code] || "Unable to sign in. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!emailInputRef.current?.reportValidity()) return;

    setResetLoading(true);
    try {
      await sendPasswordResetEmail(auth, email.trim().toLowerCase());
      toast.success(
        "If an account exists for this email, a password reset link has been sent.",
      );
    } catch (error) {
      const messages = {
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/too-many-requests":
          "Too many attempts. Please wait and try again.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
        "auth/operation-not-allowed":
          "Password reset is disabled in Firebase. Check the Email/Password sign-in settings.",
      };
      toast.error(messages[error.code] || "Unable to send a reset email.");
    } finally {
      setResetLoading(false);
    }
  };

  return (
    <main
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center relative"
      style={{ backgroundImage: `url(${woodBg})` }}
    >
      <ToastContainer position="top-right" autoClose={2500} />
      <div className="absolute inset-0 bg-[#101F36]/75 backdrop-blur-sm" />

      <section className="relative z-10 w-full max-w-md rounded-3xl border border-[#D6A84B]/35 bg-[#F8F5EF] p-8 text-[#101F36] shadow-2xl">
        <Link to="/" className="text-sm font-bold text-[#956C20] hover:text-[#101F36]">
          Back to home
        </Link>
        <h1 className="ag-display mt-8 text-center text-4xl font-bold text-[#101F36]">
          AG Traders
        </h1>
        <p className="mt-2 mb-8 text-center text-gray-600">
          Sign in to manage your orders and saved details.
        </p>

        <form onSubmit={handleLogin} className="space-y-4">
          <label className="block text-sm font-semibold text-[#101F36]">
            Email
            <input
              ref={emailInputRef}
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              placeholder="you@example.com"
              autoComplete="email"
              required
              className="mt-2 w-full rounded-xl border border-gray-200 bg-white px-4 py-3 text-[#101F36] placeholder-gray-400 outline-none focus:ring-2 focus:ring-orange-300"
            />
          </label>

          <label className="block text-sm font-semibold text-[#101F36]">
            Password
            <span className="relative mt-2 block">
              <input
                type={showPassword ? "text" : "password"}
                value={password}
                onChange={(event) => setPassword(event.target.value)}
                placeholder="Your password"
                autoComplete="current-password"
                required
                className="w-full rounded-xl border border-gray-200 bg-white px-4 py-3 pr-12 text-[#101F36] placeholder-gray-400 outline-none focus:ring-2 focus:ring-orange-300"
              />
              <button
                type="button"
                onClick={() => setShowPassword((visible) => !visible)}
                className="absolute right-4 top-1/2 -translate-y-1/2 text-[#101F36]"
                aria-label={showPassword ? "Hide password" : "Show password"}
              >
                {showPassword ? <FaEyeSlash /> : <FaEye />}
              </button>
            </span>
          </label>

          <div className="-mt-2 text-right">
            <button
              type="button"
              onClick={handlePasswordReset}
              disabled={loading || resetLoading}
              className="text-sm font-semibold text-[#956C20] hover:text-[#101F36] hover:underline disabled:opacity-60"
            >
              {resetLoading ? "Sending reset link..." : "Forgot password?"}
            </button>
          </div>

          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#101F36] py-3 font-bold text-white transition hover:bg-[#263A56] disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-gray-600">
          New to AG Traders?
          <Link to="/register" className="ml-1 font-bold text-[#956C20] hover:underline">
            Create an account
          </Link>
        </p>
      </section>
    </main>
  );
}
