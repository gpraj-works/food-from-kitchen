import React, { useEffect, useRef, useState } from 'react';
import Logo from '../assets/img/logo.png';
import Avatar from '../assets/img/avatar.png';
import { motion } from 'framer-motion';
import { RiShoppingBasketFill, RiLogoutCircleRLine, RiAddFill, RiMenu3Line, RiCloseLine } from 'react-icons/ri';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { signInWithPopup, signOut, GoogleAuthProvider } from 'firebase/auth';
import { auth } from '../firebase.config';
import { saveUser } from '../utils/firebaseFunctions';
import { isAuthorizedUser } from '../utils/auth';
import { useStateValue } from '../context/StateProvider';
import { actionType } from '../context/reducer';

const NAV_ITEMS = [
    { label: 'Home', id: 'home' },
    { label: 'Menu', id: 'menu' },
    { label: 'About', id: 'about' },
    { label: 'Services', id: 'services' },
];

const Header = () => {
    const provider = new GoogleAuthProvider();
    const [{ user, cartShow, cartItems }, dispatch] = useStateValue();
    const [isMenu, setIsMenu] = useState(false);
    const desktopMenuRef = useRef(null);
    const mobileMenuRef = useRef(null);
    const location = useLocation();
    const navigate = useNavigate();

    const activeSection =
        location.pathname === '/'
            ? location.hash.replace('#', '') || 'home'
            : '';

    useEffect(() => {
        const handleClickOutside = (event) => {
            const insideDesktop = desktopMenuRef.current?.contains(event.target);
            const insideMobile = mobileMenuRef.current?.contains(event.target);
            if (!insideDesktop && !insideMobile) {
                setIsMenu(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        setIsMenu(false);
    }, [location.pathname, location.hash]);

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
        } else {
            setIsMenu(!isMenu);
        }
    };

    const Logout = async () => {
        setIsMenu(false);
        try {
            await signOut(auth);
        } catch (error) {
            console.error("Sign-out failed:", error);
        }
        localStorage.removeItem('user');
        dispatch({
            type: actionType.SET_USER,
            user: null
        });
    };

    const showCart = () => {
        setIsMenu(false);
        dispatch({
            type: actionType.SET_CART_SHOW,
            cartShow: !cartShow,
        });
    };

    const closeCart = () => {
        if (cartShow) {
            dispatch({
                type: actionType.SET_CART_SHOW,
                cartShow: false,
            });
        }
    };

    const handleLogoClick = () => {
        setIsMenu(false);
        closeCart();
        if (location.pathname === '/') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    const handleNavClick = (sectionId) => {
        setIsMenu(false);
        closeCart();

        if (location.pathname !== '/') {
            navigate(`/#${sectionId}`);
            return;
        }

        navigate(`/#${sectionId}`, { replace: true });
        const target = document.getElementById(sectionId);
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        } else if (sectionId === 'home') {
            window.scrollTo({ top: 0, behavior: 'smooth' });
        }
    };

    return (
        <header className="fixed z-50 w-full md:p-5 md:px-16 p-2 bg-primary">
            {/* desktop & tablet */}
            <div className="hidden md:flex relative w-full items-center">
                <Link to={"/"} onClick={handleLogoClick}>
                    <img src={Logo} className="w-[105px] top-[-15px] absolute" alt="logo" />
                </Link>
                <ul className="flex items-center gap-8 ml-auto">
                    {NAV_ITEMS.map((item) => (
                        <li
                            key={item.id}
                            className={`text-base hover:text-headingColor duration-100 transition-all ease-in-out cursor-pointer ${
                                activeSection === item.id
                                    ? 'text-headingColor font-semibold'
                                    : 'text-textColor'
                            }`}
                        >
                            <button
                                type="button"
                                onClick={() => handleNavClick(item.id)}
                                className="bg-transparent border-none outline-none cursor-pointer"
                            >
                                {item.label}
                            </button>
                        </li>
                    ))}
                </ul>
                <button
                    type="button"
                    aria-label="Open cart"
                    className="relative flex items-center justify-center bg-transparent border-none outline-none cursor-pointer"
                    onClick={showCart}
                >
                    <RiShoppingBasketFill className='text-textColor text-2xl ml-7 cursor-pointer' />
                    {cartItems && cartItems.length > 0 && (
                        <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-cartNumBg flex justify-center items-center">
                            <p className="text-xs text-white font-semibold">{cartItems.length}</p>
                        </div>
                    )}
                </button>
                <div className="relative" ref={desktopMenuRef}>
                    <motion.img
                        whileTap={{ scale: 0.6 }}
                        src={user?.photoURL || Avatar}
                        className="w-8 min-w-[20px] h-8 min-h-[20px] ml-4 drop-shadow-lg rounded-full cursor-pointer object-cover"
                        alt="user-profile"
                        onClick={Login}
                    />

                    {isMenu && user && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            className="w-40 bg-gray-50 shadow-xl rounded-lg flex flex-col absolute top-12 right-0 overflow-hidden"
                        >
                            {isAuthorizedUser(user) && (
                                <Link to={"/createItem"} onClick={() => { setIsMenu(false); closeCart(); }}>
                                    <p className="px-4 py-2 flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-all duration-100 ease-in-out text-textColor text-base">
                                        <RiAddFill /> Create Item
                                    </p>
                                </Link>
                            )}
                            <p className="px-4 py-2 flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-all duration-100 ease-in-out text-textColor text-base" onClick={Logout}>
                                <RiLogoutCircleRLine /> Logout
                            </p>
                        </motion.div>
                    )}
                </div>
            </div>
            {/* mobile */}
            <div className='flex md:hidden w-full h-full items-center justify-between'>
                <button
                    type="button"
                    aria-label="Open cart"
                    className="relative flex items-center justify-center bg-transparent border-none outline-none cursor-pointer ml-2"
                    onClick={showCart}
                >
                    <RiShoppingBasketFill className='text-textColor text-2xl cursor-pointer' />
                    {cartItems && cartItems.length > 0 && (
                        <div className="absolute -top-2 -right-2 w-5 h-5 rounded-full bg-cartNumBg flex justify-center items-center">
                            <p className="text-xs text-white font-semibold">{cartItems.length}</p>
                        </div>
                    )}
                </button>
                <Link to={"/"} onClick={handleLogoClick} className="flex items-center gap-2">
                    <img src={Logo} className="w-[100px] object-cover" alt="logo" />
                </Link>
                <div className="relative flex items-center gap-3 mr-2" ref={mobileMenuRef}>
                    <motion.img
                        whileTap={{ scale: 0.6 }}
                        src={user?.photoURL || Avatar}
                        className="w-8 min-w-[20px] h-8 min-h-[20px] drop-shadow-lg rounded-full cursor-pointer object-cover"
                        alt="user-profile"
                        onClick={Login}
                    />
                    <button
                        type="button"
                        aria-label="Toggle navigation menu"
                        onClick={() => setIsMenu(!isMenu)}
                        className="text-textColor text-2xl bg-transparent border-none outline-none cursor-pointer"
                    >
                        {isMenu ? <RiCloseLine /> : <RiMenu3Line />}
                    </button>

                    {isMenu && (
                        <motion.div
                            initial={{ opacity: 0, scale: 0.6 }}
                            animate={{ opacity: 1, scale: 1 }}
                            exit={{ opacity: 0, scale: 0.6 }}
                            className="w-40 bg-gray-50 shadow-xl rounded-lg flex flex-col absolute top-12 right-0 overflow-hidden"
                        >
                            <ul className="flex flex-col">
                                {NAV_ITEMS.map((item) => (
                                    <li key={item.id}>
                                        <button
                                            type="button"
                                            onClick={() => handleNavClick(item.id)}
                                            className={`w-full text-left text-base hover:text-headingColor hover:bg-slate-100 duration-100 transition-all ease-in-out cursor-pointer px-4 py-2 ${
                                                activeSection === item.id
                                                    ? 'text-headingColor font-semibold'
                                                    : 'text-textColor'
                                            }`}
                                        >
                                            {item.label}
                                        </button>
                                    </li>
                                ))}
                            </ul>
                            {isAuthorizedUser(user) && (
                                <Link to={"/createItem"} onClick={() => { setIsMenu(false); closeCart(); }}>
                                    <p className="px-4 py-2 flex items-center gap-3 cursor-pointer hover:bg-slate-100 transition-all duration-100 ease-in-out text-textColor text-base">
                                        <RiAddFill /> Create Item
                                    </p>
                                </Link>
                            )}
                            {user && (
                                <p className="px-4 py-2 flex items-center gap-3 cursor-pointer hover:bg-slate-50 transition-all duration-100 ease-in-out text-textColor text-base bg-slate-200" onClick={Logout}>
                                    <RiLogoutCircleRLine /> Logout
                                </p>
                            )}
                        </motion.div>
                    )}
                </div>
            </div>
        </header>
    );
};

export default Header;
