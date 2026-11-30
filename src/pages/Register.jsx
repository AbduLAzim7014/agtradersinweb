import React, { useState, useRef, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { createUserWithEmailAndPassword, updateProfile } from "firebase/auth";
import { auth } from "../pages/config/firebase";
import { ToastContainer, toast } from "react-toastify";
import { FaEye, FaEyeSlash } from "react-icons/fa";

import woodBg from "../assets/Images/yellow.png";

export default function Register() {
  const navigate = useNavigate();
  const cardRef = useRef(null);

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleRegister = async (e) => {
    e.preventDefault();

    const { name, email, password } = formData;
    const normalizedName = name.trim();
    const normalizedEmail = email.trim().toLowerCase();

    if (!normalizedName || !normalizedEmail || !password) {
      toast.error("All fields are required!");
      return;
    }

    setLoading(true);

    try {
      const userCredential = await createUserWithEmailAndPassword(
        auth,
        normalizedEmail,
        password,
      );

      await updateProfile(userCredential.user, {
        displayName: normalizedName,
      });

      toast.success("Account created successfully!");

      setTimeout(() => {
        navigate("/");
      }, 1500);
    } catch (error) {
      const messages = {
        "auth/email-already-in-use": "This email is already registered.",
        "auth/invalid-email": "Please enter a valid email address.",
        "auth/weak-password": "Password must be at least 6 characters.",
        "auth/operation-not-allowed":
          "Email registration is disabled in Firebase. Enable Email/Password sign-in in Firebase Console.",
        "auth/network-request-failed":
          "Network error. Check your internet connection.",
      };
      toast.error(messages[error.code] || "Unable to create your account.");
    } finally {
      setLoading(false);
    }
  };

  // 3D Hover Effect
  useEffect(() => {
    const card = cardRef.current;

    const handleMouseMove = (e) => {
      const { left, top, width, height } = card.getBoundingClientRect();

      const x = e.clientX - left - width / 2;
      const y = e.clientY - top - height / 2;

      card.style.transform = `rotateY(${x * 0.05}deg) rotateX(${-y * 0.05}deg)`;
    };

    const handleMouseLeave = () => {
      card.style.transform = "rotateY(0deg) rotateX(0deg)";
    };

    card.addEventListener("mousemove", handleMouseMove);
    card.addEventListener("mouseleave", handleMouseLeave);

    return () => {
      card.removeEventListener("mousemove", handleMouseMove);
      card.removeEventListener("mouseleave", handleMouseLeave);
    };
  }, []);

  return (
    <div
      className="min-h-screen flex items-center justify-center p-4 bg-cover bg-center relative"
      style={{ backgroundImage: `url(${woodBg})` }}
    >
      <ToastContainer />

      {/* Overlay */}
      <div className="absolute inset-0 bg-[#101F36]/75 backdrop-blur-sm"></div>

      {/* Register Card */}
      <div
        ref={cardRef}
        className="relative z-10 w-full max-w-md rounded-3xl border border-[#D6A84B]/35 bg-[#F8F5EF] p-8 text-[#101F36] shadow-2xl transition-transform duration-300"
      >
        <Link to="/" className="text-sm font-bold text-[#956C20] hover:text-[#101F36]">Back to home</Link>
        <h2 className="ag-display mb-6 mt-7 text-center text-3xl font-bold text-[#101F36]">
          Create Account
        </h2>

        <form onSubmit={handleRegister} className="space-y-4">
          {/* Name */}
          <div>
            <label className="block mb-1 font-medium text-[#101F36]">Name</label>

            <input
              type="text"
              name="name"
              placeholder="Enter your name"
              value={formData.name}
              onChange={handleChange}
              autoComplete="name"
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-[#101F36] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {/* Email */}
          <div>
            <label className="block mb-1 font-medium text-[#101F36]">Email</label>

            <input
              type="email"
              name="email"
              placeholder="Enter email"
              value={formData.email}
              onChange={handleChange}
              autoComplete="email"
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-[#101F36] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />
          </div>

          {/* Password */}
          <div className="relative">
            <label className="block mb-1 font-medium text-[#101F36]">
              Password
            </label>

            <input
              type={showPassword ? "text" : "password"}
              name="password"
              placeholder="Enter password"
              value={formData.password}
              onChange={handleChange}
              autoComplete="new-password"
              minLength={6}
              required
              className="w-full rounded-xl border border-gray-200 bg-white px-3 py-3 text-[#101F36] placeholder-gray-400 focus:outline-none focus:ring-2 focus:ring-orange-400"
            />

            <button
              type="button"
              className="absolute right-3 top-9 text-[#101F36]"
              onClick={() => setShowPassword(!showPassword)}
            >
              {showPassword ? <FaEyeSlash /> : <FaEye />}
            </button>
          </div>

          {/* Register Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full rounded-xl bg-[#101F36] py-3 font-bold text-white shadow-lg transition-all duration-300 hover:bg-[#263A56]"
          >
            {loading ? "Creating..." : "Register"}
          </button>
        </form>

        {/* Login Link */}
        <p className="mt-4 text-center text-sm text-gray-600">
          Already have an account?
          <Link to="/login" className="ml-1 font-bold text-[#956C20] hover:underline">
            Login
          </Link>
        </p>
      </div>

      {/* Floating Animation */}
      <style>
        {`
        @keyframes float {
          0%,100% { transform: translateY(0); }
          50% { transform: translateY(-10px); }
        }

        .animate-floating{
          animation: float 4s ease-in-out infinite;
        }
        `}
      </style>
    </div>
  );
}
