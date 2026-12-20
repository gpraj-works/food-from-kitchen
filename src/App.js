import React, { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Routes, Route } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { Header, CreateContainer, MainContainer, CheckOut } from "./components";
import { useStateValue } from "./context/StateProvider";
import { getAllFoodItems } from "./utils/firebaseFunctions";
import { actionType } from "./context/reducer";
import { auth } from "./firebase.config";

const App = () => {
  // eslint-disable-next-line
  const [{ foodItems }, dispatch] = useStateValue();

  const fetchData = async () => {
    try {
      const data = await getAllFoodItems();
      dispatch({
        type: actionType.SET_FOOD_ITEMS,
        foodItems: data
      });
    } catch (error) {
      console.error("Failed to fetch food items from Firestore:", error);
    }
  }

  useEffect(() => {
    fetchData();

    const unsubscribe = onAuthStateChanged(auth, (authUser) => {
      if (authUser) {
        const providerProfile = authUser.providerData?.[0] || {};
        const userData = {
          uid: authUser.uid,
          displayName: authUser.displayName || providerProfile.displayName || "",
          email: authUser.email || providerProfile.email || "",
          photoURL: authUser.photoURL || providerProfile.photoURL || "",
        };
        dispatch({
          type: actionType.SET_USER,
          user: userData,
        });
        localStorage.setItem("user", JSON.stringify(userData));
      } else {
        dispatch({
          type: actionType.SET_USER,
          user: null,
        });
        localStorage.removeItem("user");
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line
  }, [])

  return (
    <AnimatePresence exitBeforeEnter>
      <div className="w-full h-auto flex flex-col bg-primary">
        <Header />
        <main className="mt-14 md:mt-20 p-7 w-full">
          <Routes>
            <Route path="/" element={<MainContainer />} />
            <Route path="/createItem" element={<CreateContainer />} />
            <Route path="/checkOut" element={<CheckOut />} />
          </Routes>
        </main>
      </div>
    </AnimatePresence>
  );
};

export default App;
