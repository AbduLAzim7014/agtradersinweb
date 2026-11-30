import React, { useEffect, useState, useCallback } from "react";
import { Link, useNavigate } from "react-router-dom";
import { motion, AnimatePresence } from "framer-motion";
import { toast } from "react-toastify";
import {
  FaBoxOpen,
  FaTruck,
  FaRegClock,
  FaUndo,
  FaTimesCircle,
} from "react-icons/fa";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import {
  getOrders,
  updateOrderStatusWithInventory,
} from "../services/orderService";

export default function Orders() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openOrder, setOpenOrder] = useState(null);
  const [trackingOrder, setTrackingOrder] = useState(null);
  const navigate = useNavigate();
  const { addToCart } = useCart();
  const { user } = useAuth();

  const fetchOrders = useCallback(async () => {
    if (user?.uid) {
      try {
        const fetchedOrders = await getOrders(user.uid);
        // Sort by date descending (Newest first)
        setOrders(fetchedOrders);
      } catch (error) {
        toast.error("Failed to load orders");
      }
    }
    setLoading(false);
  }, [user]);

  useEffect(() => {
    fetchOrders();
  }, [fetchOrders]);

  const handleBuyAgain = (item) => {
    addToCart({ ...item, qty: 1 });
    toast.success(`${item.name} added to cart!`);
  };

  const handleReorderAll = (items) => {
    items.forEach((item) => addToCart({ ...item, qty: 1 }));
    toast.success("All items added to cart 🛒");
    navigate("/cart");
  };

  const cancelOrder = async (id) => {
    const order = orders.find((item) => item.id === id);
    if (!order || !["Pending", "Processing"].includes(order.status)) {
      toast.info("This order can no longer be cancelled.");
      return;
    }
    if (!window.confirm("Are you sure you want to cancel this order?")) return;
    try {
      const result = await updateOrderStatusWithInventory(id, "Cancelled");
      setOrders((prev) =>
        prev.map((o) =>
          o.id === id
            ? { ...o, status: "Cancelled", deliveryStatus: "Cancelled" }
            : o,
        ),
      );
      toast.success(
        result.inventoryRestored
          ? "Order cancelled and stock restored."
          : "Order cancelled successfully.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error
          ? error.message
          : "Unable to cancel this order.",
      );
    }
  };

  if (loading) return <OrdersSkeleton />;

  return (
    <div className="bg-gray-50 min-h-screen py-10">
      <div className="max-w-5xl mx-auto px-4">
        <header className="flex justify-between items-center mb-8">
          <h1 className="text-3xl font-black text-gray-900 tracking-tight flex items-center gap-3">
            <FaBoxOpen className="text-orange-600" /> My Orders
          </h1>
          <Link
            to="/product"
            className="text-sm font-bold text-orange-600 hover:underline"
          >
            Continue Shopping
          </Link>
        </header>

        {orders.length === 0 ? (
          <EmptyOrdersState />
        ) : (
          <div className="space-y-6">
            {orders.map((order) => (
              <motion.div
                layout
                key={order.id}
                className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden"
              >
                {/* ORDER HEADER */}
                <div className="bg-gray-50/50 px-6 py-4 grid grid-cols-2 md:grid-cols-4 gap-4 text-xs font-bold border-b border-gray-100">
                  <div>
                    <p className="text-gray-400 uppercase tracking-widest mb-1">
                      Date
                    </p>
                    <p className="text-gray-800">
                      {new Date(
                        order.createdAt || order.date || Date.now(),
                      ).toLocaleDateString()}
                    </p>
                  </div>
                  <div>
                    <p className="text-gray-400 uppercase tracking-widest mb-1">
                      Total Amount
                    </p>
                    <p className="text-gray-800">₹{order.total}</p>
                  </div>
                  <div className="hidden md:block">
                    <p className="text-gray-400 uppercase tracking-widest mb-1">
                      Order ID
                    </p>
                    <p className="text-gray-800 font-mono">
                      #{order.id.slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <div className="text-right md:text-left">
                    <p className="text-gray-400 uppercase tracking-widest mb-1">
                      Current Status
                    </p>
                    <span
                      className={`px-2 py-1 rounded-md ${order.status?.includes("Cancelled") ? "bg-red-50 text-red-600" : "bg-green-50 text-green-600"}`}
                    >
                      {order.status || "Processing"}
                    </span>
                  </div>
                </div>

                {/* ITEMS LIST */}
                <div className="p-6">
                  {order.items?.map((item, idx) => (
                    <div
                      key={idx}
                      className="flex gap-6 items-center py-4 first:pt-0 border-b last:border-0 border-gray-50"
                    >
                      <img
                        src={item.image || "https://via.placeholder.com/80"}
                        alt={item.name}
                        className="w-20 h-20 object-contain bg-gray-50 rounded-lg"
                      />
                      <div className="flex-1">
                        <h4 className="font-bold text-gray-900">{item.name}</h4>
                        <p className="text-sm text-gray-500">
                          Qty: {item.qty} • Price: ₹{item.price}
                        </p>
                        <button
                          onClick={() => handleBuyAgain(item)}
                          className="mt-2 text-xs font-black text-orange-600 flex items-center gap-1 hover:text-orange-700"
                        >
                          <FaUndo size={10} /> Buy it again
                        </button>
                      </div>
                    </div>
                  ))}

                  {/* ACTION BAR */}
                  <div className="mt-6 pt-6 border-t border-gray-100 flex flex-wrap gap-3">
                    <button
                      onClick={() =>
                        setOpenOrder(openOrder === order.id ? null : order.id)
                      }
                      className="btn-secondary"
                    >
                      {openOrder === order.id
                        ? "Hide Details"
                        : "Order Details"}
                    </button>
                    <button
                      onClick={() =>
                        setTrackingOrder(
                          trackingOrder === order.id ? null : order.id,
                        )
                      }
                      className="btn-secondary"
                      aria-expanded={trackingOrder === order.id}
                    >
                      <FaTruck className="inline mr-2" />
                      {trackingOrder === order.id ? "Hide tracking" : "Track order"}
                    </button>
                    <button
                      onClick={() => handleReorderAll(order.items)}
                      className="bg-gray-900 text-white px-5 py-2 rounded-lg text-sm font-bold hover:bg-orange-600 transition-colors"
                    >
                      Reorder Everything
                    </button>
                    {["Pending", "Processing"].includes(order.status) && (
                      <button
                        onClick={() => cancelOrder(order.id)}
                        className="ml-auto text-red-500 text-sm font-bold hover:underline flex items-center gap-1"
                      >
                        <FaTimesCircle /> Cancel
                      </button>
                    )}
                  </div>
                  {trackingOrder === order.id && (
                    <OrderTracking order={order} />
                  )}
                </div>

                {/* DETAILS ACCORDION */}
                <AnimatePresence>
                  {openOrder === order.id && (
                    <motion.div
                      initial={{ height: 0, opacity: 0 }}
                      animate={{ height: "auto", opacity: 1 }}
                      exit={{ height: 0, opacity: 0 }}
                      className="bg-gray-50 p-6 border-t border-gray-100 text-sm"
                    >
                      <div className="grid md:grid-cols-2 gap-8">
                        <div>
                          <p className="font-black mb-2 text-gray-400 uppercase text-[10px]">
                            Shipping Address
                          </p>
                          <p className="text-gray-700 leading-relaxed">
                            {order.shippingAddress?.name || "Delivery address"}
                            <br />
                            {order.shippingAddress?.address ||
                              "Address not available"}
                            <br />
                            {order.shippingAddress?.phone || ""}
                          </p>
                        </div>
                        <div>
                          <p className="font-black mb-2 text-gray-400 uppercase text-[10px]">
                            Payment Summary
                          </p>
                          <div className="flex justify-between mb-1">
                            <span>Subtotal:</span> <span>₹{order.total}</span>
                          </div>
                          <div className="flex justify-between font-bold text-gray-900">
                            <span>Grand Total:</span>{" "}
                            <span>₹{order.total}</span>
                          </div>
                        </div>
                      </div>
                    </motion.div>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

function OrderTracking({ order }) {
  const status = order.status || order.deliveryStatus || "Pending";
  const steps = ["Pending", "Processing", "Shipped", "Delivered"];

  if (status === "Cancelled") {
    return (
      <div className="mt-4 rounded-xl border border-red-100 bg-red-50 p-4 text-sm text-red-700">
        This order was cancelled.
      </div>
    );
  }

  const currentStep = steps.indexOf(status);

  return (
    <div className="mt-4 rounded-xl border border-gray-100 bg-gray-50 p-4">
      <ol className="grid gap-3 sm:grid-cols-4">
        {steps.map((step, index) => {
          const isComplete = currentStep >= index;
          return (
            <li
              key={step}
              aria-current={status === step ? "step" : undefined}
              className="flex items-center gap-2 text-sm"
            >
              <span
                className={`flex h-6 w-6 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                  isComplete
                    ? "bg-green-600 text-white"
                    : "bg-gray-200 text-gray-500"
                }`}
              >
                {index + 1}
              </span>
              <span className={isComplete ? "font-bold text-gray-900" : "text-gray-500"}>
                {step}
              </span>
            </li>
          );
        })}
      </ol>
      <p className="mt-3 text-xs text-gray-500">
        Status is updated by AG Traders. Live courier location is not connected.
      </p>
    </div>
  );
}

// --- SUB-COMPONENTS ---

const OrdersSkeleton = () => (
  <div className="max-w-5xl mx-auto px-4 py-10 animate-pulse">
    <div className="h-8 w-48 bg-gray-200 rounded mb-8"></div>
    {[1, 2].map((i) => (
      <div key={i} className="h-64 bg-gray-100 rounded-2xl mb-6"></div>
    ))}
  </div>
);

const EmptyOrdersState = () => (
  <div className="bg-white rounded-3xl p-16 text-center shadow-sm border border-gray-100">
    <FaRegClock className="mx-auto text-5xl text-gray-200 mb-4" />
    <h2 className="text-2xl font-black text-gray-900 mb-2">No orders found</h2>
    <p className="text-gray-500 mb-8 max-w-sm mx-auto">
      Looks like you haven't placed any orders yet. Start exploring our premium
      handcrafted tools.
    </p>
    <Link
      to="/product"
      className="bg-orange-600 text-white px-10 py-4 rounded-full font-black uppercase tracking-widest hover:bg-orange-700 transition-all"
    >
      Shop Collections
    </Link>
  </div>
);
