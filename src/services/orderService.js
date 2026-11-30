import {
  collection,
  getDocs,
  doc,
  getDoc,
  addDoc,
  updateDoc,
  deleteDoc,
  query,
  where,
  runTransaction,
} from "firebase/firestore";
import { db } from "../pages/config/firebase";
import { freeShippingMinimum } from "../storeStatus";

export const getOrders = async (userId) => {
  const q = query(collection(db, "orders"), where("userId", "==", userId));
  const querySnapshot = await getDocs(q);
  return querySnapshot.docs
    .map((orderDoc) => ({ id: orderDoc.id, ...orderDoc.data() }))
    .sort(
      (first, second) =>
        new Date(second.createdAt || second.date || 0) -
        new Date(first.createdAt || first.date || 0),
    );
};

export const getAllOrders = async () => {
  const querySnapshot = await getDocs(collection(db, "orders"));
  return querySnapshot.docs
    .map((orderDoc) => ({ id: orderDoc.id, ...orderDoc.data() }))
    .sort(
      (first, second) =>
        new Date(second.createdAt || 0) - new Date(first.createdAt || 0),
    );
};

export const addOrder = async (order) => {
  return await addDoc(collection(db, "orders"), order);
};

export const placeOrderWithInventory = async (order) => {
  if (!Array.isArray(order.items) || order.items.length === 0) {
    throw new Error("Your cart is empty.");
  }

  const requestedByProduct = new Map();
  for (const item of order.items) {
    const productId = String(item._id || item.id || "");
    const quantity = Number(item.qty);
    if (!productId || !Number.isInteger(quantity) || quantity < 1) {
      throw new Error("The cart contains an invalid product quantity.");
    }
    requestedByProduct.set(
      productId,
      (requestedByProduct.get(productId) || 0) + quantity,
    );
  }

  const orderRef = doc(collection(db, "orders"));
  await runTransaction(db, async (transaction) => {
    const productRefs = new Map(
      [...requestedByProduct.keys()].map((id) => [id, doc(db, "products", id)]),
    );
    const snapshots = await Promise.all(
      [...productRefs.entries()].map(([, productRef]) =>
        transaction.get(productRef),
      ),
    );
    const currentProducts = new Map();

    [...productRefs.keys()].forEach((id, index) => {
      const snapshot = snapshots[index];
      if (!snapshot.exists()) {
        throw new Error("A product in your cart is no longer available.");
      }

      const product = snapshot.data();
      const price = Number(product.price);
      const stock = Number(product.stock);
      if (!Number.isFinite(price) || price <= 0 || !Number.isInteger(stock) || stock < 0) {
        throw new Error("Product price or stock is not available for verification.");
      }

      const requestedQuantity = requestedByProduct.get(id);
      if (stock < requestedQuantity) {
        throw new Error(
          `${product.name || "A product"} has only ${stock} item(s) left.`,
        );
      }

      currentProducts.set(id, { ...product, price, stock });
    });

    for (const item of order.items) {
      const id = String(item._id || item.id);
      const currentProduct = currentProducts.get(id);
      if (Number(currentProduct.price) !== Number(item.price)) {
        throw new Error(
          `${item.name || "A product"} price changed. Refresh your cart before ordering.`,
        );
      }
    }

    for (const [id, quantity] of requestedByProduct) {
      const productRef = productRefs.get(id);
      const currentProduct = currentProducts.get(id);
      transaction.update(productRef, {
        stock: currentProduct.stock - quantity,
      });
    }

    const subtotal = order.items.reduce((total, item) => {
      const id = String(item._id || item.id);
      return (
        total +
        currentProducts.get(id).price * Number(item.qty)
      );
    }, 0);
    const shipping = subtotal >= freeShippingMinimum ? 0 : 99;

    transaction.set(orderRef, {
      ...order,
      subtotal,
      shipping,
      total: subtotal + shipping,
      inventoryAdjusted: true,
      items: order.items.map((item) => {
        const id = String(item._id || item.id);
        return {
          ...item,
          stock: currentProducts.get(id).stock,
        };
      }),
    });
  });

  return orderRef.id;
};

export const updateOrderStatusWithInventory = async (id, status) => {
  const orderRef = doc(db, "orders", id);

  return runTransaction(db, async (transaction) => {
    let inventoryRestored = false;
    const updatedStocks = {};
    const orderSnapshot = await transaction.get(orderRef);
    if (!orderSnapshot.exists()) {
      throw new Error("This order no longer exists.");
    }

    const order = orderSnapshot.data();
    const previousStatus = order.status || order.deliveryStatus || "Pending";
    if (previousStatus === "Cancelled" && status !== "Cancelled") {
      throw new Error("A cancelled order cannot be reopened.");
    }

    if (
      status === "Cancelled" &&
      previousStatus !== "Cancelled" &&
      order.inventoryAdjusted === true
    ) {
      const quantities = new Map();
      for (const item of order.items || []) {
        const productId = String(item._id || item.id || "");
        const quantity = Number(item.qty);
        if (!productId || !Number.isInteger(quantity) || quantity < 1) {
          throw new Error("Order items are incomplete; inventory was not changed.");
        }
        quantities.set(
          productId,
          (quantities.get(productId) || 0) + quantity,
        );
      }

      const productRefs = new Map(
        [...quantities.keys()].map((productId) => [
          productId,
          doc(db, "products", productId),
        ]),
      );
      const snapshots = await Promise.all(
        [...productRefs.entries()].map(([, productRef]) =>
          transaction.get(productRef),
        ),
      );
      const stockByProduct = new Map();
      [...productRefs.keys()].forEach((productId, index) => {
        const snapshot = snapshots[index];
        const stock = Number(snapshot.data()?.stock);
        if (!snapshot.exists() || !Number.isInteger(stock) || stock < 0) {
          throw new Error(
            "Inventory could not be restored because a product record is missing or invalid.",
          );
        }
        stockByProduct.set(productId, stock);
      });

      for (const [productId, quantity] of quantities) {
        const updatedStock = stockByProduct.get(productId) + quantity;
        transaction.update(productRefs.get(productId), {
          stock: updatedStock,
        });
        updatedStocks[productId] = updatedStock;
      }
      inventoryRestored = true;
    }

    transaction.update(orderRef, { status, deliveryStatus: status });
    return { inventoryRestored, updatedStocks };
  });
};

export const updateOrder = async (id, order) => {
  const docRef = doc(db, "orders", id);
  return await updateDoc(docRef, order);
};

export const deleteOrder = async (id) => {
  const docRef = doc(db, "orders", id);
  return await deleteDoc(docRef);
};
