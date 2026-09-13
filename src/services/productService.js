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

export const getProducts = async () => {
  try {
    const snapshot = await getDocs(productsCollection);
    return snapshot.docs.map((productDoc) => ({
      id: productDoc.id,
      ...productDoc.data(),
    }));
  } catch {
    return localProducts;
  }
};

export const getProductById = async (id) => {
  const localProduct = localProducts.find(
    (product) => String(product.id) === String(id),
  );
  try {
    const productDoc = await getDoc(doc(db, "products", String(id)));
    return productDoc.exists()
      ? { id: productDoc.id, ...productDoc.data() }
      : localProduct || null;
  } catch {
    return localProduct || null;
  }
};

export const getProductBySlug = async (slug) => {
  try {
    const snapshot = await getDocs(
      query(productsCollection, where("slug", "==", slug)),
    );
    if (!snapshot.empty) {
      const productDoc = snapshot.docs[0];
      return { id: productDoc.id, ...productDoc.data() };
    }
  } catch {
    return localProducts.find((product) => product.slug === slug) || null;
  }
  return localProducts.find((product) => product.slug === slug) || null;
};

export const addProduct = (product) => addDoc(productsCollection, product);

export const updateProduct = async (id, product) => {
  try {
    return await updateDoc(doc(db, "products", String(id)), product);
  } catch (error) {
    return null;
  }
};
export const deleteProduct = (id) => deleteDoc(doc(db, "products", String(id)));
