/* eslint-disable no-console */
const { initializeApp, getApps, getApp } = require("firebase/app");
const {
  getFirestore,
  connectFirestoreEmulator,
  doc,
  getDoc,
  serverTimestamp,
  writeBatch,
} = require("firebase/firestore");

const firebaseConfig = {
  apiKey:
    process.env.REACT_APP_FIREBASE_API_KEY ||
    "AIzaSyBd6j8zonpKUBbR-y7Rp56xNaXZeQvEt3A",
  authDomain:
    process.env.REACT_APP_FIREBASE_AUTH_DOMAIN ||
    "food-from-kitchen.firebaseapp.com",
  projectId:
    process.env.REACT_APP_FIREBASE_PROJECT_ID || "food-from-kitchen",
  storageBucket:
    process.env.REACT_APP_FIREBASE_STORAGE_BUCKET ||
    "food-from-kitchen.firebasestorage.app",
  messagingSenderId:
    process.env.REACT_APP_FIREBASE_MESSAGING_SENDER_ID || "101216153241",
  appId:
    process.env.REACT_APP_FIREBASE_APP_ID ||
    "1:101216153241:web:ffb5b4cf7cf3fe5c7f5208",
  measurementId:
    process.env.REACT_APP_FIREBASE_MEASUREMENT_ID || "G-HYNJST7TKC",
};

const CATEGORIES = [
  { id: 1, name: "Chicken", urlParamName: "chicken" },
  { id: 2, name: "Curry", urlParamName: "curry" },
  { id: 3, name: "Rice", urlParamName: "rice" },
  { id: 4, name: "Fish", urlParamName: "fish" },
  { id: 5, name: "Fruits", urlParamName: "fruits" },
  { id: 6, name: "Icecreams", urlParamName: "icecreams" },
  { id: 7, name: "Soft Drinks", urlParamName: "drinks" },
];

const SAMPLE_FOOD_ITEMS = [
  {
    id: "seed-chicken-kebab",
    title: "Chicken Kebab",
    category: "chicken",
    calories: "250",
    price: "499",
    qty: 1,
    imageURL: "/images/c3.png",
  },
  {
    id: "seed-chicken-curry",
    title: "Chicken Curry",
    category: "curry",
    calories: "310",
    price: "349",
    qty: 1,
    imageURL: "/images/cu1.png",
  },
  {
    id: "seed-fried-rice",
    title: "Veg Fried Rice",
    category: "rice",
    calories: "280",
    price: "229",
    qty: 1,
    imageURL: "/images/r1.png",
  },
  {
    id: "seed-fish-kebab",
    title: "Fish Kebab",
    category: "fish",
    calories: "220",
    price: "399",
    qty: 1,
    imageURL: "/images/fi1.png",
  },
  {
    id: "seed-fresh-strawberries",
    title: "Fresh Strawberries",
    category: "fruits",
    calories: "60",
    price: "247",
    qty: 1,
    imageURL: "/images/f1.png",
  },
  {
    id: "seed-choco-vanilla-icecream",
    title: "Chocolate & Vanilla Ice Cream",
    category: "icecreams",
    calories: "190",
    price: "379",
    qty: 1,
    imageURL: "/images/i1.png",
  },
  {
    id: "seed-mango-cooler",
    title: "Mango Cooler",
    category: "drinks",
    calories: "120",
    price: "119",
    qty: 1,
    imageURL: "/images/d7.png",
  },
];

async function seed() {
  const app = getApps().length > 0 ? getApp() : initializeApp(firebaseConfig);
  const db = getFirestore(app);

  if (process.env.FIRESTORE_EMULATOR_HOST) {
    const [host, portStr] = process.env.FIRESTORE_EMULATOR_HOST.split(":");
    connectFirestoreEmulator(db, host, Number(portStr) || 8080);
    console.log(`Connected to Firestore emulator at ${host}:${portStr || 8080}`);
  }

  const includeItems = process.argv.includes("--with-sample-items");
  const batch = writeBatch(db);

  try {
    for (const category of CATEGORIES) {
      const ref = doc(db, "categories", category.urlParamName);
      const existing = await getDoc(ref);
      batch.set(
        ref,
        {
          id: category.id,
          name: category.name,
          urlParamName: category.urlParamName,
          updatedAt: serverTimestamp(),
          ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
        },
        { merge: true }
      );
    }

    if (includeItems) {
      for (const item of SAMPLE_FOOD_ITEMS) {
        const ref = doc(db, "foodItems", item.id);
        const existing = await getDoc(ref);
        batch.set(
          ref,
          {
            ...item,
            updatedAt: serverTimestamp(),
            ...(existing.exists() ? {} : { createdAt: serverTimestamp() }),
          },
          { merge: true }
        );
      }
    }

    await batch.commit();
    console.log(`Seeded ${CATEGORIES.length} categories into Firestore.`);
    if (includeItems) {
      console.log(
        `Seeded ${SAMPLE_FOOD_ITEMS.length} sample foodItems into Firestore with images from /images/*.png.`
      );
    } else {
      console.log(
        "Tip: pass --with-sample-items to also seed starter foodItems documents."
      );
    }
    process.exit(0);
  } catch (error) {
    console.error("Failed to seed Firestore:", error.code || error.message);
    if (error.code === "permission-denied") {
      console.error(
        "Firestore rules blocked unauthenticated writes. Temporarily allow writes in test mode or run against the Firestore emulator with FIRESTORE_EMULATOR_HOST=127.0.0.1:8080."
      );
    } else if (error.code === "not-found") {
      console.error(
        "Firestore database has not been created yet. Create it in Firebase Console -> Build -> Firestore Database."
      );
    }
    process.exit(1);
  }
}

seed();
