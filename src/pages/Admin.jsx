import React, { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import { FaBoxOpen, FaClipboardList, FaEdit, FaPlus, FaTrash } from "react-icons/fa";
import { getProducts, createProduct, updateProduct, deleteProduct } from "../services/productService";
import { getAllOrders, updateOrder } from "../services/orderService";
import { auth } from "./config/firebase";

const adminEmails = (import.meta.env.VITE_ADMIN_EMAILS || "")
  .split(",")
  .map((email) => email.trim().toLowerCase())
  .filter(Boolean);

const emptyProduct = {
  name: "",
  slug: "",
  category: "Belan",
  price: "",
  oldPrice: "",
  stock: "",
  image: "",
  description: "",
};

const orderStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function Admin() {
  const email = auth.currentUser?.email?.toLowerCase();
  const isAdmin = email && adminEmails.includes(email);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);

  const stats = useMemo(
    () => ({
      products: products.length,
      lowStock: products.filter((product) => Number(product.stock) <= 10).length,
      orders: orders.length,
      revenue: orders
        .filter((order) => order.paymentStatus === "Paid")
        .reduce((total, order) => total + Number(order.total || 0), 0),
    }),
    [products, orders],
  );

  const loadData = async () => {
    setLoading(true);
    try {
      const [productData, orderData] = await Promise.all([
        getProducts(),
        getAllOrders(),
      ]);
      setProducts(productData);
      setOrders(orderData);
    } catch {
      toast.error("Unable to load admin data. Check Firestore permissions.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isAdmin) loadData();
  }, [isAdmin]);

  if (!isAdmin) {
    return (
      <main className="min-h-screen bg-gray-50 px-4 py-20 text-center">
        <h1 className="text-3xl font-black text-gray-900">Admin access required</h1>
        <p className="mx-auto mt-3 max-w-md text-gray-500">
          Add your Firebase email to VITE_ADMIN_EMAILS in the production environment.
        </p>
        <Link to="/" className="mt-6 inline-block font-bold text-orange-600">Back to store</Link>
      </main>
    );
  }

  const updateField = (event) => {
    setForm((current) => ({ ...current, [event.target.name]: event.target.value }));
  };

  const editProduct = (product) => {
    setEditingId(product.id);
    setForm({
      ...emptyProduct,
      ...product,
      price: String(product.price ?? ""),
      oldPrice: String(product.oldPrice ?? ""),
      stock: String(product.stock ?? ""),
    });
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyProduct);
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    if (!form.name.trim() || !form.price || !form.stock || !form.image.trim()) {
      toast.error("Name, price, stock and image URL are required.");
      return;
    }
    const product = {
      ...form,
      name: form.name.trim(),
      slug: form.slug.trim() || form.name.toLowerCase().trim().replace(/[^a-z0-9]+/g, "-").replace(/(^-|-$)/g, ""),
      price: Number(form.price),
      oldPrice: Number(form.oldPrice || form.price),
      stock: Number(form.stock),
      rating: Number(form.rating || 5),
      reviews: Number(form.reviews || 0),
    };

    setSaving(true);
    try {
      if (editingId) {
        await updateProduct(editingId, product);
        setProducts((current) => current.map((item) => item.id === editingId ? { ...item, ...product } : item));
        toast.success("Product updated.");
      } else {
        const created = await createProduct(product);
        setProducts((current) => [...current, created]);
        toast.success("Product created.");
      }
      resetForm();
    } catch {
      toast.error("Unable to save product.");
    } finally {
      setSaving(false);
    }
  };

  const removeProduct = async (product) => {
    if (!window.confirm(`Delete ${product.name}?`)) return;
    try {
      await deleteProduct(product.id);
      setProducts((current) => current.filter((item) => item.id !== product.id));
      toast.success("Product deleted.");
    } catch {
      toast.error("Unable to delete product.");
    }
  };

  const changeOrderStatus = async (orderId, status) => {
    try {
      await updateOrder(orderId, { status, deliveryStatus: status });
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status, deliveryStatus: status } : order));
      toast.success("Order status updated.");
    } catch {
      toast.error("Unable to update order status.");
    }
  };

  return (
    <>
      <ToastContainer position="top-right" autoClose={2500} />
      <main className="min-h-screen bg-gray-50 px-4 py-8 sm:px-6">
      <div className="mx-auto max-w-7xl">
        <header className="mb-8 flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="text-xs font-black uppercase tracking-[0.2em] text-orange-600">AG Traders control center</p>
            <h1 className="mt-2 text-3xl font-black text-gray-900">Admin dashboard</h1>
          </div>
          <Link to="/" className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-bold text-white">View store</Link>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Products", stats.products, FaBoxOpen],
            ["Low stock", stats.lowStock, FaBoxOpen],
            ["Orders", stats.orders, FaClipboardList],
            ["Paid revenue", `Rs ${stats.revenue}`, FaClipboardList],
          ].map(([label, value, Icon]) => (
            <div key={label} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <Icon className="text-orange-500" />
              <p className="mt-4 text-sm font-bold text-gray-500">{label}</p>
              <p className="mt-1 text-2xl font-black text-gray-900">{value}</p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5 flex items-center justify-between gap-3">
            <h2 className="text-xl font-black text-gray-900">{editingId ? "Edit product" : "Add product"}</h2>
            {editingId && <button onClick={resetForm} className="text-sm font-bold text-gray-500">Cancel edit</button>}
          </div>
          <form onSubmit={saveProduct} className="grid gap-3 md:grid-cols-2 lg:grid-cols-4">
            {[
              ["name", "Product name", "text"],
              ["slug", "Slug (optional)", "text"],
              ["price", "Price", "number"],
              ["oldPrice", "MRP", "number"],
              ["stock", "Stock", "number"],
              ["image", "Image URL or asset path", "text"],
            ].map(([name, placeholder, type]) => (
              <input key={name} name={name} type={type} value={form[name]} onChange={updateField} placeholder={placeholder} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500" />
            ))}
            <select name="category" value={form.category} onChange={updateField} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500">
              <option>Belan</option><option>Chakla</option><option>Matani</option><option>Kitchen Tools</option>
            </select>
            <button disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 font-bold text-white disabled:bg-gray-400">
              {editingId ? <FaEdit /> : <FaPlus />} {saving ? "Saving..." : editingId ? "Update product" : "Add product"}
            </button>
            <textarea name="description" value={form.description} onChange={updateField} placeholder="Description" className="min-h-12 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500 md:col-span-2 lg:col-span-4" />
          </form>
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5"><h2 className="text-xl font-black text-gray-900">Products</h2></div>
          {loading ? <p className="p-5 text-gray-500">Loading products...</p> : (
            <div className="divide-y divide-gray-100">
              {products.map((product) => (
                <div key={product.id} className="flex flex-wrap items-center gap-4 p-4">
                  <img src={product.image} alt="" className="h-14 w-14 rounded-xl bg-gray-50 object-contain" />
                  <div className="min-w-0 flex-1"><p className="truncate font-black text-gray-900">{product.name}</p><p className="text-sm text-gray-500">{product.category} | Rs {product.price} | Stock {product.stock}</p></div>
                  <button onClick={() => editProduct(product)} className="rounded-lg bg-orange-50 p-3 text-orange-600" aria-label="Edit product"><FaEdit /></button>
                  <button onClick={() => removeProduct(product)} className="rounded-lg bg-red-50 p-3 text-red-600" aria-label="Delete product"><FaTrash /></button>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="border-b border-gray-100 p-5"><h2 className="text-xl font-black text-gray-900">Order management</h2></div>
          <div className="divide-y divide-gray-100">
            {orders.length === 0 ? <p className="p-5 text-gray-500">No orders yet.</p> : orders.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-0 flex-1"><p className="font-black text-gray-900">#{order.id.slice(-8).toUpperCase()}</p><p className="text-sm text-gray-500">Rs {order.total} | {order.paymentStatus || "COD"}</p></div>
                <select value={order.status || "Pending"} onChange={(event) => changeOrderStatus(order.id, event.target.value)} className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-bold">
                  {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
              </div>
            ))}
          </div>
        </section>
      </div>
      </main>
    </>
  );
}
