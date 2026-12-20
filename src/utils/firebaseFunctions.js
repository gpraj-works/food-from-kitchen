import {
  collection,
  deleteDoc,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  setDoc,
  where,
  writeBatch,
} from "firebase/firestore";
import { firestore } from "../firebase.config";

export const COLLECTIONS = {
  FOOD_ITEMS: "foodItems",
  CATEGORIES: "categories",
  USERS: "users",
  ORDERS: "orders",
};

// -------------------- Food Items --------------------

export const saveItem = async (data) => {
  const itemId = data?.id || `${Date.now()}`;
  const itemRef = doc(firestore, COLLECTIONS.FOOD_ITEMS, itemId);
  const existing = await getDoc(itemRef);

  const payload = {
    ...data,
    id: itemId,
    updatedAt: serverTimestamp(),
    ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
  };

  await setDoc(itemRef, payload, { merge: true });
  return itemId;
};

export const getAllFoodItems = async () => {
  const items = await getDocs(
    query(collection(firestore, COLLECTIONS.FOOD_ITEMS), orderBy("id", "desc"))
  );
  return items.docs.map((itemDoc) => ({
    id: itemDoc.id,
    ...itemDoc.data(),
  }));
};

export const getFoodItemsByCategory = async (category) => {
  const items = await getDocs(
    query(
      collection(firestore, COLLECTIONS.FOOD_ITEMS),
      where("category", "==", category),
      orderBy("id", "desc")
    )
  );
  return items.docs.map((itemDoc) => ({
    id: itemDoc.id,
    ...itemDoc.data(),
  }));
};

export const deleteFoodItem = async (itemId) => {
  await deleteDoc(doc(firestore, COLLECTIONS.FOOD_ITEMS, itemId));
};

// -------------------- Categories --------------------

export const getAllCategories = async () => {
  const snapshot = await getDocs(
    query(collection(firestore, COLLECTIONS.CATEGORIES), orderBy("id", "asc"))
  );
  return snapshot.docs.map((categoryDoc) => ({
    ...categoryDoc.data(),
  }));
};

export const seedCategories = async (categories) => {
  const batch = writeBatch(firestore);

  categories.forEach((category) => {
    const categoryRef = doc(
      firestore,
      COLLECTIONS.CATEGORIES,
      category.urlParamName
    );
    batch.set(
      categoryRef,
      {
        id: category.id,
        name: category.name,
        urlParamName: category.urlParamName,
        updatedAt: serverTimestamp(),
      },
      { merge: true }
    );
  });

  await batch.commit();
};

// -------------------- Users --------------------

export const saveUser = async (user) => {
  if (!user?.uid) return null;

  const userRef = doc(firestore, COLLECTIONS.USERS, user.uid);
  const existing = await getDoc(userRef);

  const payload = {
    uid: user.uid,
    displayName: user.displayName || "",
    email: user.email || "",
    photoURL: user.photoURL || "",
    updatedAt: serverTimestamp(),
    ...(existing.exists()
      ? {}
      : {
          role: "user",
          createdAt: serverTimestamp(),
        }),
  };

  await setDoc(userRef, payload, { merge: true });
  return user.uid;
};

export const getUserById = async (uid) => {
  if (!uid) return null;
  const userSnap = await getDoc(doc(firestore, COLLECTIONS.USERS, uid));
  return userSnap.exists() ? { id: userSnap.id, ...userSnap.data() } : null;
};

// -------------------- Orders --------------------

export const createOrder = async ({
  userId,
  userEmail,
  items,
  subTotal,
  deliveryFee = 10,
  totalPrice,
  paymentToken,
}) => {
  const orderId = `${Date.now()}`;
  const orderRef = doc(firestore, COLLECTIONS.ORDERS, orderId);

  const orderData = {
    id: orderId,
    userId: userId || null,
    userEmail: userEmail || null,
    items: (items || []).map((item) => ({
      id: item.id,
      title: item.title,
      imageURL:
        typeof item.imageURL === "string" && item.imageURL.startsWith("data:")
          ? ""
          : item.imageURL || "",
      category: item.category || "",
      price: item.price,
      qty: item.qty,
    })),
    subTotal: Number(subTotal ?? Math.max(0, totalPrice - deliveryFee)),
    deliveryFee: Number(deliveryFee),
    totalPrice: Number(totalPrice),
    paymentToken: paymentToken || "",
    status: "placed",
    createdAt: serverTimestamp(),
    updatedAt: serverTimestamp(),
  };

  await setDoc(orderRef, orderData);
  return orderId;
};

export const getUserOrders = async (userId) => {
  if (!userId) return [];
  const snapshot = await getDocs(
    query(
      collection(firestore, COLLECTIONS.ORDERS),
      where("userId", "==", userId),
      orderBy("createdAt", "desc")
    )
  );
  return snapshot.docs.map((orderDoc) => ({
    id: orderDoc.id,
    ...orderDoc.data(),
  }));
};
