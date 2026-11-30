import React, { useReducer, useEffect, useState } from "react";
import { useCart } from "../context/CartContext";
import { Link, useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import { placeOrderWithInventory } from "../services/orderService";
import { auth } from "./config/firebase";
import { signInAnonymously } from "firebase/auth";
import {
  freeShippingMinimum,
  isCatalogVerified,
  isVerifiedCatalogProduct,
} from "../storeStatus";

const initialState = {
  step: 1,
  loading: false,
  formData: { name: "", email: "", phone: "", address: "" },
  savedAddresses: [],
  selectedAddress: null,
};

function reducer(state, action) {
  switch (action.type) {
    case "SET_FIELD":
      return {
        ...state,
        formData: { ...state.formData, [action.name]: action.value },
      };
    case "SET_ADDRESSES":
      return { ...state, savedAddresses: action.value };
    case "SELECT_ADDRESS":
      return { ...state, selectedAddress: action.value, step: 2 };
    case "SET_STEP":
      return { ...state, step: action.step };
    case "SET_LOADING":
      return { ...state, loading: action.value };
    default:
      return state;
  }
}

export default function CheckOut() {
  const { cart = [], totalPrice = 0, removeFromCart } = useCart();
  const navigate = useNavigate();
  const [state, dispatch] = useReducer(reducer, initialState);

  const cartPricesVerified =
    cart.length > 0 && cart.every(isVerifiedCatalogProduct);
  const savedCartNeedsRefresh =
    isCatalogVerified &&
    cart.some((item) => item.catalogSource !== "firestore");
  const shippingCharge = cartPricesVerified
    ? totalPrice >= freeShippingMinimum
      ? 0
      : 99
    : 0;
  const grandTotal = totalPrice + shippingCharge;
  const itemCount = cart.reduce((sum, item) => sum + item.qty, 0);

  useEffect(() => {
    try {
      const saved = JSON.parse(localStorage.getItem("addresses") || "[]");
      dispatch({
        type: "SET_ADDRESSES",
        value: Array.isArray(saved) ? saved : [],
      });
    } catch {
      dispatch({ type: "SET_ADDRESSES", value: [] });
      toast.error("Saved addresses could not be loaded. Please add your address again.");
    }
  }, []);

  const saveAddress = () => {
    const { name, phone, address } = state.formData;
    if (!name.trim() || !phone.trim() || !address.trim()) {
      return toast.error("Please fill in all address details");
    }
    const updated = [state.formData, ...state.savedAddresses];
    localStorage.setItem("addresses", JSON.stringify(updated));
    dispatch({ type: "SET_ADDRESSES", value: updated });
    dispatch({ type: "SELECT_ADDRESS", value: state.formData });
    toast.success("Address added successfully");
  };

  const processOrder = async () => {
    if (
      !isCatalogVerified ||
      cart.some((item) => item.catalogSource !== "firestore")
    ) {
      return toast.info(
        "Orders are paused until product prices and stock are confirmed.",
      );
    }
    if (!state.selectedAddress) return toast.error("Select an address first");
    if (cart.length === 0) return toast.error("Your cart is empty");

    dispatch({ type: "SET_LOADING", value: true });

    try {
      const orderUser =
        auth.currentUser || (await signInAnonymously(auth)).user;
      const order = {
        orderId: "ORD-" + Math.random().toString(36).substr(2, 9).toUpperCase(),
        items: cart,
        total: grandTotal,
        shippingAddress: state.selectedAddress,
        paymentMethod: "cod",
        paymentStatus: "Pending",
        paymentDetails: null,
        deliveryStatus: "Pending",
        userId: orderUser.uid,
        isGuestOrder: orderUser.isAnonymous,
        createdAt: new Date().toISOString(),
        status: "Pending",
      };

      await placeOrderWithInventory(order);
      cart.forEach((item) => removeFromCart(item._id));
      toast.success("Order placed successfully.");
      navigate("/orders");
    } catch (error) {
      const message =
        error?.code === "auth/operation-not-allowed"
          ? "Guest checkout is disabled in Firebase. Enable Anonymous sign-in or sign in with an account."
          : error instanceof Error
            ? error.message
            : "Failed to place order. Please try again.";
      toast.error(message);
    } finally {
      dispatch({ type: "SET_LOADING", value: false });
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 py-10 px-4 font-sans">
      <div className="max-w-6xl mx-auto grid lg:grid-cols-3 gap-8">
        {/* Step-by-Step Selection */}
        <div className="lg:col-span-2 space-y-6">
          <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
            <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
              <span className="bg-orange-600 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm">
                1
              </span>
              Delivery Address
            </h2>

            <div className="grid sm:grid-cols-2 gap-4">
              {state.savedAddresses.map((addr, i) => (
                <div
                  key={i}
                  onClick={() =>
                    dispatch({ type: "SELECT_ADDRESS", value: addr })
                  }
                  className={`p-4 border-2 rounded-xl cursor-pointer transition-all ${state.selectedAddress === addr ? "border-orange-500 bg-orange-50" : "border-gray-100 hover:border-orange-200"}`}
                >
                  <p className="font-bold text-gray-800">{addr.name}</p>
                  <p className="text-sm text-gray-500 mt-1">{addr.address}</p>
                  <p className="text-sm font-medium text-gray-700 mt-2">
                    {addr.phone}
                  </p>
                </div>
              ))}
            </div>

            <div className="mt-8 pt-6 border-t border-gray-100 grid gap-3">
              <p className="text-sm font-bold text-gray-400 uppercase tracking-wider">
                Add New Address
              </p>
              <input
                placeholder="Full Name"
                className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                onChange={(e) =>
                  dispatch({
                    type: "SET_FIELD",
                    name: "name",
                    value: e.target.value,
                  })
                }
              />
              <input
                placeholder="Email"
                className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                onChange={(e) =>
                  dispatch({
                    type: "SET_FIELD",
                    name: "email",
                    value: e.target.value,
                  })
                }
              />
              <input
                placeholder="Mobile Number"
                className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                onChange={(e) =>
                  dispatch({
                    type: "SET_FIELD",
                    name: "phone",
                    value: e.target.value,
                  })
                }
              />
              <textarea
                placeholder="Complete Address"
                className="w-full border p-3 rounded-xl focus:ring-2 focus:ring-orange-500 outline-none"
                onChange={(e) =>
                  dispatch({
                    type: "SET_FIELD",
                    name: "address",
                    value: e.target.value,
                  })
                }
              />
              <button
                onClick={saveAddress}
                className="bg-gray-800 text-white py-3 rounded-xl font-bold hover:bg-black transition-all"
              >
                Save & Use This Address
              </button>
            </div>
          </section>

          {state.step >= 2 && (
            <section className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100">
              <h2 className="text-xl font-black text-gray-800 mb-6 flex items-center gap-2">
                <span className="bg-orange-600 text-white w-7 h-7 rounded-full flex items-center justify-center text-sm">
                  2
                </span>
                Payment Method
              </h2>

              <div className="rounded-xl border border-orange-100 bg-orange-50 p-4">
                <p className="font-bold text-gray-800">Cash on Delivery</p>
                <p className="mt-1 text-sm text-gray-600">
                  Pay when your order arrives. Online payment will be added
                  after its secure production setup is ready.
                </p>
              </div>
              {!auth.currentUser && (
                <p className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-4 text-sm text-gray-600">
                  Guest checkout creates a private anonymous session for order
                  history. Orders stay with that session and do not transfer to a
                  separate account later.
                  {" "}Prefer an account?{" "}
                  <Link to="/login" className="font-bold text-orange-700 underline">
                    Sign in
                  </Link>
                  .
                </p>
              )}
              {!isCatalogVerified && (
                <p
                  role="status"
                  className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
                >
                  Checkout is temporarily paused while product prices and stock
                  are confirmed.
                </p>
              )}
              {savedCartNeedsRefresh && (
                <p
                  role="status"
                  className="mt-4 rounded-xl bg-amber-50 p-4 text-sm text-amber-900"
                >
                  Your saved cart contains older product data. Remove those items and add current catalog products before checkout.
                </p>
              )}
              <button
                disabled={state.loading || !isCatalogVerified || !cartPricesVerified}
                onClick={processOrder}
                className="w-full mt-6 bg-orange-600 text-white py-4 rounded-xl font-bold shadow-lg shadow-orange-100 hover:bg-orange-700 active:scale-[0.98] transition-all disabled:bg-gray-400 disabled:cursor-not-allowed"
              >
                {!isCatalogVerified || !cartPricesVerified
                  ? "Orders temporarily paused"
                  : state.loading
                    ? "Placing order..."
                    : "Place Order (COD)"}
              </button>
            </section>
          )}
        </div>

        {/* Right Side Summary */}
        <aside>
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-gray-100 sticky top-24">
            <h3 className="text-lg font-bold text-gray-800 mb-4">
              Order Summary
            </h3>
            <div className="max-h-60 overflow-y-auto mb-4 border-b pb-4 space-y-3">
              {cart.map((item) => (
                <div key={item._id} className="flex justify-between text-sm">
                  <span className="text-gray-500">
                    {item.name} <b className="text-gray-800">×{item.qty}</b>
                  </span>
                  <span className="font-bold">
                    {isVerifiedCatalogProduct(item)
                      ? `₹${item.price * item.qty}`
                      : "Price on request"}
                  </span>
                </div>
              ))}
            </div>

            {cartPricesVerified ? (
              <div className="space-y-3 border-t pt-4">
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Subtotal ({itemCount} items)</span>
                  <span>₹{totalPrice}</span>
                </div>
                <div className="flex justify-between text-sm text-gray-500">
                  <span>Shipping</span>
                  <span
                    className={
                      shippingCharge === 0 ? "text-green-600 font-bold" : ""
                    }
                  >
                    {shippingCharge === 0 ? "FREE" : `₹${shippingCharge}`}
                  </span>
                </div>
                <div className="flex justify-between border-t pt-2 text-xl font-black text-gray-800">
                  <span>Total</span>
                  <span>₹{grandTotal}</span>
                </div>
              </div>
            ) : (
              <p className="border-t pt-4 text-sm leading-6 text-gray-500">
                {savedCartNeedsRefresh
                  ? "Prices and totals are hidden for older saved-cart items. Add current catalog products to continue."
                  : "Prices, delivery and total are hidden until the catalog is verified."}
              </p>
            )}
          </div>
        </aside>
      </div>
    </div>
  );
}
