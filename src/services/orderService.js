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
} from "firebase/firestore";
import { db } from "../pages/config/firebase";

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

export const updateOrder = async (id, order) => {
  const docRef = doc(db, "orders", id);
  return await updateDoc(docRef, order);
};

export const deleteOrder = async (id) => {
  const docRef = doc(db, "orders", id);
  return await deleteDoc(docRef);
};
