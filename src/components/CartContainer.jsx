import React, { useEffect, useState } from "react";
import { MdOutlineKeyboardBackspace } from "react-icons/md";
import { RiRefreshFill } from "react-icons/ri";
import { motion } from "framer-motion";
import { useStateValue } from "../context/StateProvider";
import { actionType } from "../context/reducer";
import EmptyCart from "../assets/img/emptyCart.svg";
import CartItem from "./CartItem";
import { Link } from "react-router-dom";
import { signInWithPopup, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase.config';
import { saveUser } from '../utils/firebaseFunctions';

const CartContainer = () => {
    const [{ cartShow, cartItems, user }, dispatch] = useStateValue();
    const [flag, setFlag] = useState(1);
    const [tot, setTot] = useState(0);
    const provider = new GoogleAuthProvider();

    const showCart = () => {
        dispatch({
            type: actionType.SET_CART_SHOW,
            cartShow: !cartShow,
        });
    };

    useEffect(() => {
        let totalPrice = cartItems.reduce(function (accumulator, item) {
            return accumulator + item.qty * parseFloat(item.price);
        }, 0);
        setTot(totalPrice);
    }, [cartItems, flag]);

    const clearCart = () => {
        dispatch({
            type: actionType.SET_CARTITEMS,
            cartItems: [],
        });

        localStorage.setItem("cartItems", JSON.stringify([]));
    };

    const Login = async () => {
        if (!user) {
            try {
                const { user: authUser } = await signInWithPopup(auth, provider);
                const providerProfile = authUser.providerData?.[0] || {};
                const userData = {
                    uid: authUser.uid,
                    displayName: authUser.displayName || providerProfile.displayName || "",
                    email: authUser.email || providerProfile.email || "",
                    photoURL: authUser.photoURL || providerProfile.photoURL || "",
                };
                try {
                    await saveUser(userData);
                } catch (firestoreError) {
                    console.error("Failed to save user profile to Firestore:", firestoreError);
                }
                dispatch({
                    type: actionType.SET_USER,
                    user: userData
                });
                localStorage.setItem('user', JSON.stringify(userData));
            } catch (error) {
                console.error("Google sign-in failed:", error);
                alert(`Sign-in failed (${error.code || "unknown"}): ${error.message}`);
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, x: 200 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 200 }}
            className="fixed top-0 right-0 w-full md:w-375 h-screen bg-white drop-shadow-md flex flex-col z-[101]"
        >
            <div className="w-full flex items-center justify-between p-4 cursor-pointer">
                <motion.div whileTap={{ scale: 0.75 }} onClick={showCart}>
                    <MdOutlineKeyboardBackspace className="text-textColor text-3xl" />
                </motion.div>
                <p className="text-textColor text-lg font-semibold">Cart</p>

                <motion.p
                    whileTap={{ scale: 0.75 }}
                    className="flex items-center gap-2 p-1 px-2 my-2 bg-gray-100 rounded-md hover:shadow-md  cursor-pointer text-textColor text-base"
                    onClick={clearCart}
                >
                    Clear <RiRefreshFill />
                </motion.p>
            </div>

            {/* bottom section */}
            {cartItems && cartItems.length > 0 ? (
                <div className="w-full flex-1 min-h-0 bg-white rounded-t-[2rem] flex flex-col">
                    {/* cart Items section */}
                    <div className="w-full flex-1 min-h-0 px-6 py-6 flex flex-col gap-3 overflow-y-scroll scrollbar-none">
                        {/* cart Item */}
                        {cartItems &&
                            cartItems.length > 0 &&
                            cartItems.map((item) => (
                                <CartItem
                                    key={item.id}
                                    item={item}
                                    setFlag={setFlag}
                                    flag={flag}
                                />
                            ))}
                    </div>

                    {/* cart total section */}
                    <div className="w-full bg-gray-50 border-t border-gray-200 rounded-t-[2rem] flex flex-col items-center justify-evenly gap-2 px-8 py-5">
                        <div className="w-full flex items-center justify-between">
                            <p className="text-textColor text-lg font-medium">Sub Total</p>
                            <p className="text-textColor text-lg font-medium">₹ {tot}</p>
                        </div>
                        <div className="w-full flex items-center justify-between">
                            <p className="text-textColor text-lg font-medium">Delivery</p>
                            <p className="text-textColor text-lg font-medium">₹ 10</p>
                        </div>

                        <div className="w-full border-b border-gray-300 my-2"></div>

                        <div className="w-full flex items-center justify-between">
                            <p className="text-gray-900 text-xl font-bold">Total</p>
                            <p className="text-gray-900 text-xl font-bold">
                                ₹ {tot + 10}
                            </p>
                        </div>

                        {user ? (
                            <Link
                                to='/checkOut'
                                state={{ subTotal: tot, deliveryFee: 10, totalPrice: tot + 10 }}
                                onClick={showCart}
                                className="w-full p-2 rounded-full bg-gradient-to-tr from-orange-400 text-center to-orange-600 text-gray-50 text-lg my-2 hover:shadow-lg"
                            >
                                Check out
                            </Link>

                        ) : (
                            <motion.button
                                whileTap={{ scale: 0.8 }}
                                type="button"
                                className="w-full p-2 rounded-full bg-gradient-to-tr from-orange-400 to-orange-600 text-gray-50 text-lg my-2 hover:shadow-lg"
                                onClick={Login}
                            >
                                Login to check out
                            </motion.button>
                        )}
                    </div>
                </div>
            ) : (
                <div className="w-full h-full flex flex-col items-center justify-center gap-6">
                    <img src={EmptyCart} className="w-300" alt="" />
                    <p className="text-xl text-textColor font-semibold">
                        Add some items to your cart
                    </p>
                </div>
            )
            }
        </motion.div >
    );
};

export default CartContainer;