import React, { useEffect } from "react";
import { AnimatePresence } from "framer-motion";
import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import { Header, CreateContainer, MainContainer, CheckOut, CartContainer } from "./components";
import { useStateValue } from "./context/StateProvider";
import { getAllFoodItems } from "./utils/firebaseFunctions";
import { isAuthorizedUser } from "./utils/auth";
import { actionType } from "./context/reducer";
import { auth } from "./firebase.config";

const App = () => {
  const [{ user, cartShow }, dispatch] = useStateValue();
  const location = useLocation();

  useEffect(() => {
    if (!location.hash) {
      window.scrollTo({ top: 0 });
    }
  }, [location.pathname, location.hash]);

  const fetchData = async () => {
    try {
      const data = await getAllFoodItems();
      dispatch({
        type: actionType.SET_FOOD_ITEMS,
        foodItems: data
      });
    } catch (error) {
      console.error("Failed to fetch food items from Firestore:", error);
      dispatch({
        type: actionType.SET_FOOD_ITEMS,
        foodItems: [],
      });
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
            <Route
              path="/createItem"
              element={
                isAuthorizedUser(user) ? (
                  <CreateContainer />
                ) : (
                  <Navigate to="/" replace />
                )
              }
            />
            <Route path="/checkOut" element={<CheckOut />} />
            <Route path="*" element={<Navigate to="/" replace />} />
          </Routes>
        </main>
        {cartShow && <CartContainer />}
      </div>
    </AnimatePresence>
  );
};

export default App;
