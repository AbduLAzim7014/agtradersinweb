import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import {
  FaBoxOpen,
  FaChartLine,
  FaClipboardList,
  FaEdit,
  FaPlus,
  FaSearch,
  FaSyncAlt,
  FaTrash,
  FaWhatsapp,
} from "react-icons/fa";
import { getDownloadURL, ref, uploadBytes } from "firebase/storage";
import {
  getFirestoreProducts,
  createProduct,
  updateProduct,
  deleteProduct,
} from "../services/productService";
import {
  getAllOrders,
  updateOrderStatusWithInventory,
} from "../services/orderService";
import { auth, storage } from "./config/firebase";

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
  images: [],
  material: "",
  length: "",
  diameter: "",
  features: "",
  description: "",
};

const notifyCustomer = (order) => {
  const rawPhone =
    order.shippingAddress?.phone || order.phone || order.customerPhone || "";
  const digits = String(rawPhone).replace(/\D/g, "");
  const phone =
    digits.length === 10
      ? `91${digits}`
      : digits.length === 11 && digits.startsWith("0")
        ? `91${digits.slice(1)}`
        : digits;
  if (phone.length < 10) {
    toast.error("This order does not have a valid customer phone number.");
    return;
  }

  const status = order.status || order.deliveryStatus || "Pending";
  const orderNumber = order.orderId || order.id;
  const message = `Hello ${order.shippingAddress?.name || "there"}, your AG Traders order ${orderNumber} is now ${status}.`;
  window.open(
    `https://wa.me/${phone}?text=${encodeURIComponent(message)}`,
    "_blank",
    "noopener,noreferrer",
  );
};

const orderStatuses = ["Pending", "Processing", "Shipped", "Delivered", "Cancelled"];

export default function Admin() {
  const email = auth.currentUser?.email?.toLowerCase();
  const isAdmin = email && adminEmails.includes(email);
  const [products, setProducts] = useState([]);
  const [orders, setOrders] = useState([]);
  const [form, setForm] = useState(emptyProduct);
  const [editingId, setEditingId] = useState(null);
  const [imageFiles, setImageFiles] = useState([]);
  const imageInputRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [productSearch, setProductSearch] = useState("");
  const [orderStatusFilter, setOrderStatusFilter] = useState("All");

  const stats = useMemo(
    () => ({
      products: products.length,
      lowStock: products.filter((product) => Number(product.stock) <= 10).length,
      orders: orders.length,
      revenue: orders
        .filter((order) => order.paymentStatus === "Paid")
        .reduce((total, order) => total + Number(order.total || 0), 0),
      openOrders: orders.filter(
        (order) => !["Delivered", "Cancelled"].includes(order.status),
      ).length,
      orderValue: orders
        .filter((order) => order.status !== "Cancelled")
        .reduce((total, order) => total + Number(order.total || 0), 0),
      inventoryUnits: products.every(
        (product) => product.catalogSource === "firestore",
      )
        ? products.reduce(
            (total, product) => total + Math.max(0, Number(product.stock) || 0),
            0,
          )
        : null,
    }),
    [products, orders],
  );

  const weeklyOrderActivity = useMemo(() => {
    const today = new Date();
    return Array.from({ length: 7 }, (_, index) => {
      const date = new Date(today);
      date.setDate(today.getDate() - (6 - index));
      const count = orders.filter((order) => {
        const orderDate = new Date(order.createdAt || order.date || 0);
        return (
          !Number.isNaN(orderDate.getTime()) &&
          orderDate.toDateString() === date.toDateString()
        );
      }).length;
      return {
        label: date.toLocaleDateString(undefined, { weekday: "short" }),
        count,
      };
    });
  }, [orders]);

  const visibleProducts = useMemo(() => {
    const query = productSearch.trim().toLowerCase();
    if (!query) return products;
    return products.filter((product) =>
      [product.name, product.category, product.material, product.slug]
        .filter(Boolean)
        .some((value) => String(value).toLowerCase().includes(query)),
    );
  }, [products, productSearch]);

  const visibleOrders = useMemo(
    () =>
      orderStatusFilter === "All"
        ? orders
        : orders.filter(
            (order) => (order.status || "Pending") === orderStatusFilter,
          ),
    [orders, orderStatusFilter],
  );

  const categories = useMemo(
    () => [...new Set(products.map((product) => product.category).filter(Boolean))],
    [products],
  );

  const loadData = useCallback(async () => {
    setLoading(true);
    try {
      const [productData, orderData] = await Promise.all([
        getFirestoreProducts(),
        getAllOrders(),
      ]);
      setProducts(productData);
      setOrders(orderData);
    } catch {
      toast.error("Unable to load admin data. Check Firestore permissions.");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (isAdmin) loadData();
  }, [isAdmin, loadData]);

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
      images: Array.isArray(product.images)
        ? product.images
            .map((image) =>
              typeof image === "string" ? image : image?.url,
            )
            .filter(Boolean)
        : product.image
          ? [product.image]
          : [],
      price: String(product.price ?? ""),
      oldPrice: String(product.oldPrice ?? ""),
      stock: String(product.stock ?? ""),
      features: Array.isArray(product.features)
        ? product.features.join(", ")
        : String(product.features || ""),
    });
    setImageFiles([]);
    window.scrollTo({ top: 0, behavior: "smooth" });
  };

  const resetForm = () => {
    setEditingId(null);
    setForm(emptyProduct);
    setImageFiles([]);
    if (imageInputRef.current) imageInputRef.current.value = "";
  };

  const saveProduct = async (event) => {
    event.preventDefault();
    const price = Number(form.price);
    const oldPrice = Number(form.oldPrice || price);
    const stock = Number(form.stock);
    if (
      !form.name.trim() ||
      form.price.trim() === "" ||
      !Number.isFinite(price) ||
      price <= 0 ||
      !Number.isFinite(oldPrice) ||
      oldPrice < price ||
      form.stock.trim() === "" ||
      !Number.isInteger(stock) ||
      stock < 0 ||
      (!(typeof form.image === "string" && form.image.trim()) &&
        !form.images.length &&
        !imageFiles.length)
    ) {
      toast.error("Enter a name, valid price/MRP, stock quantity and product image.");
      return;
    }
    if (
      imageFiles.some(
        (file) =>
          !file.type.startsWith("image/") || file.size > 5 * 1024 * 1024,
      )
    ) {
      toast.error("Choose image files smaller than 5 MB each.");
      return;
    }

    setSaving(true);
    try {
      const uploadedImages = await Promise.all(
        imageFiles.map(async (file, index) => {
          const safeFileName = file.name.replace(/[^a-zA-Z0-9._-]/g, "_");
          const imageRef = ref(
            storage,
            `products/${Date.now()}-${index}-${safeFileName}`,
          );
          const uploaded = await uploadBytes(imageRef, file, {
            contentType: file.type,
          });
          return getDownloadURL(uploaded.ref);
        }),
      );
      const images = [
        ...new Set(
          [
            typeof form.image === "string" ? form.image.trim() : "",
            ...(Array.isArray(form.images) ? form.images : []),
            ...uploadedImages,
          ].filter(Boolean),
        ),
      ];
      const imageUrl = images[0] || "";

      const product = {
        name: form.name.trim(),
        slug:
          form.slug.trim() ||
          form.name
            .toLowerCase()
            .trim()
            .replace(/[^a-z0-9]+/g, "-")
            .replace(/(^-|-$)/g, ""),
        category: form.category,
        price,
        oldPrice,
        stock,
        image: imageUrl,
        images,
        material: form.material.trim(),
        length: form.length.trim(),
        diameter: form.diameter.trim(),
        features: form.features
          .split(",")
          .map((feature) => feature.trim())
          .filter(Boolean),
        description: form.description.trim(),
        createdAt: editingId
          ? products.find((item) => item.id === editingId)?.createdAt ||
            new Date().toISOString()
          : new Date().toISOString(),
      };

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
    } catch (error) {
      console.error("Product save failed:", error);
      toast.error("Unable to save product. Check Firebase Storage and Firestore permissions.");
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
      const result = await updateOrderStatusWithInventory(orderId, status);
      setOrders((current) => current.map((order) => order.id === orderId ? { ...order, status, deliveryStatus: status } : order));
      if (result.inventoryRestored) {
        setProducts((current) =>
          current.map((product) =>
            Object.prototype.hasOwnProperty.call(
              result.updatedStocks,
              product.id,
            )
              ? { ...product, stock: result.updatedStocks[product.id] }
              : product,
          ),
        );
      }
      toast.success(
        result.inventoryRestored
          ? "Order cancelled and stock restored."
          : "Order status updated.",
      );
    } catch (error) {
      toast.error(
        error instanceof Error ? error.message : "Unable to update order status.",
      );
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
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={loadData}
              disabled={loading}
              className="flex items-center gap-2 rounded-xl border border-gray-200 bg-white px-4 py-2 text-sm font-bold text-gray-700 disabled:opacity-50"
            >
              <FaSyncAlt className={loading ? "animate-spin" : ""} />
              Refresh
            </button>
            <Link to="/" className="rounded-xl bg-gray-900 px-4 py-2 text-sm font-bold text-white">View store</Link>
          </div>
        </header>

        <section className="mb-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[
            ["Products", stats.products, FaBoxOpen],
            ["Low stock", stats.lowStock, FaBoxOpen],
            ["Orders", stats.orders, FaClipboardList],
            ["Open orders", stats.openOrders, FaClipboardList],
            ["Order value (excl. cancelled)", `₹${stats.orderValue}`, FaChartLine],
            ["Paid revenue", `₹${stats.revenue}`, FaChartLine],
            ["Inventory units", stats.inventoryUnits ?? "Unavailable", FaBoxOpen],
          ].map(([label, value, Icon]) => (
            <div key={label} className="rounded-2xl border border-gray-100 bg-white p-5 shadow-sm">
              <Icon className="text-orange-500" />
              <p className="mt-4 text-sm font-bold text-gray-500">{label}</p>
              <p className="mt-1 text-2xl font-black text-gray-900">{value}</p>
            </div>
          ))}
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white p-5 shadow-sm sm:p-6">
          <div className="mb-5">
            <h2 className="text-xl font-black text-gray-900">Order activity</h2>
            <p className="mt-1 text-sm text-gray-500">Orders created in the last seven days</p>
          </div>
          <div className="grid grid-cols-7 gap-3" aria-label="Daily order counts">
            {weeklyOrderActivity.map(({ label, count }) => {
              const maxCount = Math.max(
                1,
                ...weeklyOrderActivity.map((day) => day.count),
              );
              return (
                <div key={label} className="flex flex-col items-center gap-2">
                  <span className="text-xs font-bold text-gray-700">{count}</span>
                  <div className="flex h-24 w-full items-end rounded-lg bg-gray-50 p-1">
                    <div
                      className="w-full rounded-md bg-orange-500 transition-all"
                      style={{ height: `${Math.max(8, (count / maxCount) * 100)}%` }}
                    />
                  </div>
                  <span className="text-[10px] font-semibold text-gray-500">{label}</span>
                </div>
              );
            })}
          </div>
          <p className="mt-4 text-xs text-gray-500">
            Order value includes non-cancelled orders; paid revenue counts only orders marked Paid.
          </p>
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
              ["image", "Image URL (optional if uploading)", "url"],
              ["material", "Material", "text"],
              ["length", "Length / size", "text"],
              ["diameter", "Diameter", "text"],
            ].map(([name, placeholder, type]) => (
              <input key={name} name={name} type={type} value={form[name]} onChange={updateField} placeholder={placeholder} className="rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500" />
            ))}
            <label className="rounded-xl border border-gray-200 px-4 py-3 text-sm text-gray-600">
              Product images / angles (up to 5 MB each)
              <input
                ref={imageInputRef}
                type="file"
                accept="image/*"
                multiple
                onChange={(event) =>
                  setImageFiles(Array.from(event.target.files || []))
                }
                className="mt-2 block w-full text-xs"
              />
              {imageFiles.length > 0 && (
                <span className="mt-1 block truncate text-xs text-gray-500">
                  {imageFiles.map((file) => file.name).join(", ")}
                </span>
              )}
            </label>
            {form.images.length > 0 && (
              <div className="flex flex-wrap gap-2 md:col-span-2 lg:col-span-4">
                {form.images.map((image, index) => (
                  <div
                    key={`${image}-${index}`}
                    className="relative h-16 w-16 overflow-hidden rounded-lg border border-gray-200 bg-gray-50"
                  >
                    <img
                      src={image}
                      alt={`Product angle ${index + 1}`}
                      className="h-full w-full object-contain p-1"
                    />
                    <button
                      type="button"
                      onClick={() =>
                        setForm((current) => {
                          const images = current.images.filter(
                            (item) => item !== image,
                          );
                          return { ...current, images, image: images[0] || "" };
                        })
                      }
                      aria-label={`Remove product image ${index + 1}`}
                      className="absolute right-0 top-0 rounded-bl bg-white px-1 text-xs font-bold text-red-600"
                    >
                      ×
                    </button>
                  </div>
                ))}
              </div>
            )}
            <div>
              <input
                name="category"
                list="admin-product-categories"
                value={form.category}
                onChange={updateField}
                placeholder="Category"
                className="w-full rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500"
              />
              <datalist id="admin-product-categories">
                {[...new Set(["Belan", "Chakla", "Matani", "Kitchen Tools", ...categories])].map((category) => (
                  <option key={category} value={category} />
                ))}
              </datalist>
            </div>
            <button disabled={saving} className="flex items-center justify-center gap-2 rounded-xl bg-orange-600 px-4 py-3 font-bold text-white disabled:bg-gray-400">
              {editingId ? <FaEdit /> : <FaPlus />} {saving ? "Saving..." : editingId ? "Update product" : "Add product"}
            </button>
            <textarea name="features" value={form.features} onChange={updateField} placeholder="Features (comma separated)" className="min-h-12 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500 md:col-span-2 lg:col-span-4" />
            <textarea name="description" value={form.description} onChange={updateField} placeholder="Description" className="min-h-12 rounded-xl border border-gray-200 px-4 py-3 outline-none focus:border-orange-500 md:col-span-2 lg:col-span-4" />
          </form>
        </section>

        <section className="mb-8 rounded-2xl border border-gray-100 bg-white shadow-sm">
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
            <div>
              <h2 className="text-xl font-black text-gray-900">Products</h2>
              <p className="mt-1 text-sm text-gray-500">{visibleProducts.length} of {products.length} products</p>
            </div>
            <label className="relative min-w-55 flex-1 sm:max-w-xs">
              <FaSearch className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400" />
              <input
                type="search"
                value={productSearch}
                onChange={(event) => setProductSearch(event.target.value)}
                placeholder="Search products..."
                className="w-full rounded-xl border border-gray-200 py-2.5 pl-9 pr-3 text-sm outline-none focus:border-orange-500"
              />
            </label>
          </div>
          {loading ? <p className="p-5 text-gray-500">Loading products...</p> : (
            <div className="divide-y divide-gray-100">
              {visibleProducts.length === 0 ? (
                <p className="p-6 text-center text-sm text-gray-500">
                  {products.length ? "No products match your search." : "No products yet. Add your first product above."}
                </p>
              ) : visibleProducts.map((product) => (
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
          <div className="flex flex-wrap items-center justify-between gap-3 border-b border-gray-100 p-5">
            <div>
              <h2 className="text-xl font-black text-gray-900">Order management</h2>
              <p className="mt-1 text-sm text-gray-500">{visibleOrders.length} orders</p>
            </div>
            <select
              value={orderStatusFilter}
              onChange={(event) => setOrderStatusFilter(event.target.value)}
              aria-label="Filter orders by status"
              className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-semibold"
            >
              <option>All</option>
              {orderStatuses.map((status) => <option key={status}>{status}</option>)}
            </select>
          </div>
          <div className="divide-y divide-gray-100">
            {visibleOrders.length === 0 ? <p className="p-5 text-gray-500">{orders.length ? "No orders with this status." : "No orders yet."}</p> : visibleOrders.map((order) => (
              <div key={order.id} className="flex flex-wrap items-center gap-4 p-4">
                <div className="min-w-0 flex-1">
                  <p className="font-black text-gray-900">#{(order.orderId || order.id).slice(-8).toUpperCase()}</p>
                  <p className="text-sm text-gray-500">
                    ₹{Number(order.total || 0)} | {order.paymentStatus || "COD"}
                    {order.shippingAddress?.phone && ` | ${order.shippingAddress.phone}`}
                  </p>
                </div>
                <select
                  value={order.status || "Pending"}
                  onChange={(event) => changeOrderStatus(order.id, event.target.value)}
                  disabled={order.status === "Cancelled"}
                  aria-label={`Update status for order ${(order.orderId || order.id).slice(-8)}`}
                  className="rounded-xl border border-gray-200 px-3 py-2 text-sm font-bold"
                >
                  {orderStatuses.map((status) => <option key={status}>{status}</option>)}
                </select>
                <button
                  type="button"
                  onClick={() => notifyCustomer(order)}
                  className="inline-flex min-h-10 items-center gap-2 rounded-xl bg-green-50 px-3 text-xs font-bold text-green-800 hover:bg-green-100"
                  title="Opens a WhatsApp message draft; confirm sending in WhatsApp"
                >
                  <FaWhatsapp aria-hidden="true" />
                  Notify
                </button>
              </div>
            ))}
          </div>
        </section>
      </div>
      </main>
    </>
  );
}
