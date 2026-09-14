import {
  addDoc,
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  query,
  updateDoc,
  where,
} from "firebase/firestore";
import { db } from "../pages/config/firebase";
import { products as localProducts } from "../Components/BlogData/BlogData";

const productsCollection = collection(db, "products");

const normalizeProduct = (product) => {
  const price = Number(product.price) || 0;
  const oldPrice = Number(product.oldPrice) || price;
  return {
    ...product,
    price,
    oldPrice,
    discount:
      oldPrice > price ? Math.round(((oldPrice - price) / oldPrice) * 100) : 0,
  };
};

export const getProducts = async () => {
  try {
    const snapshot = await getDocs(productsCollection);
    return snapshot.docs.map((productDoc) =>
      normalizeProduct({ id: productDoc.id, ...productDoc.data() }),
    );
  } catch {
    return localProducts.map(normalizeProduct);
  }
};

export const getProductById = async (id) => {
  const localProduct = localProducts.find(
    (product) => String(product.id) === String(id),
  );
  try {
    const productDoc = await getDoc(doc(db, "products", String(id)));
    return productDoc.exists()
      ? normalizeProduct({ id: productDoc.id, ...productDoc.data() })
      : localProduct || null;
  } catch {
    return localProduct ? normalizeProduct(localProduct) : null;
  }
};

export const getProductBySlug = async (slug) => {
  try {
    const snapshot = await getDocs(
      query(productsCollection, where("slug", "==", slug)),
    );
    if (!snapshot.empty) {
      const productDoc = snapshot.docs[0];
      return normalizeProduct({ id: productDoc.id, ...productDoc.data() });
    }
  } catch {
    const localProduct = localProducts.find((product) => product.slug === slug);
    return localProduct ? normalizeProduct(localProduct) : null;
  }
  const localProduct = localProducts.find((product) => product.slug === slug);
  return localProduct ? normalizeProduct(localProduct) : null;
};

export const addProduct = (product) => addDoc(productsCollection, product);

export const createProduct = async (product) => {
  const productRef = await addProduct(normalizeProduct(product));
  return { id: productRef.id, ...product };
};

export const updateProduct = async (id, product) => {
  try {
    return await updateDoc(doc(db, "products", String(id)), product);
  } catch (error) {
    return null;
  }
};
export const deleteProduct = (id) => deleteDoc(doc(db, "products", String(id)));
