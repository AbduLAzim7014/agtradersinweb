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

export const getFirestoreProducts = async () => {
  const snapshot = await getDocs(productsCollection);
  return snapshot.docs.map((productDoc) =>
    normalizeProduct({
      ...productDoc.data(),
      id: productDoc.id,
      catalogSource: "firestore",
    }),
  );
};

export const getProducts = async () => {
  try {
    return await getFirestoreProducts();
  } catch {
    return localProducts.map((product) =>
      normalizeProduct({ ...product, catalogSource: "local" }),
    );
  }
};

export const getProductById = async (id) => {
  const localProduct = localProducts.find(
    (product) => String(product.id) === String(id),
  );
  try {
    const productDoc = await getDoc(doc(db, "products", String(id)));
    return productDoc.exists()
      ? normalizeProduct({
          ...productDoc.data(),
          id: productDoc.id,
          catalogSource: "firestore",
        })
      : localProduct
        ? normalizeProduct({ ...localProduct, catalogSource: "local" })
        : null;
  } catch {
    return localProduct
      ? normalizeProduct({ ...localProduct, catalogSource: "local" })
      : null;
  }
};

export const getProductBySlug = async (slug) => {
  try {
    const snapshot = await getDocs(
      query(productsCollection, where("slug", "==", slug)),
    );
    if (!snapshot.empty) {
      const productDoc = snapshot.docs[0];
      return normalizeProduct({
        ...productDoc.data(),
        id: productDoc.id,
        catalogSource: "firestore",
      });
    }
  } catch {
    const localProduct = localProducts.find((product) => product.slug === slug);
    return localProduct
      ? normalizeProduct({ ...localProduct, catalogSource: "local" })
      : null;
  }
  const localProduct = localProducts.find((product) => product.slug === slug);
  return localProduct
    ? normalizeProduct({ ...localProduct, catalogSource: "local" })
    : null;
};

export const addProduct = (product) => addDoc(productsCollection, product);

export const createProduct = async (product) => {
  const productRef = await addProduct(normalizeProduct(product));
  return { id: productRef.id, ...product };
};

export const updateProduct = (id, product) =>
  updateDoc(doc(db, "products", String(id)), product);
export const deleteProduct = (id) => deleteDoc(doc(db, "products", String(id)));
