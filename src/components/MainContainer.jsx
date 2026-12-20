import React, { useEffect, useState } from "react";
import { useLocation } from "react-router-dom";
import HomeContainer from "./HomeContainer";
import { motion } from "framer-motion";
import { MdChevronLeft, MdChevronRight, MdDeliveryDining, MdRestaurantMenu, MdVerified } from "react-icons/md";
import RowContainer from "./RowContainer";
import { useStateValue } from "../context/StateProvider";
import MenuContainer from "./MenuContainer";

const MainContainer = () => {
  const [{ foodItems }] = useStateValue();
  const [scrollTrigger, setScrollTrigger] = useState({ direction: 0, count: 0 });
  const location = useLocation();

  const handleScroll = (direction) => {
    setScrollTrigger((prev) => ({ direction, count: prev.count + 1 }));
  };

  useEffect(() => {
    if (location.hash) {
      const targetId = location.hash.replace("#", "");
      const timer = setTimeout(() => {
        const target = document.getElementById(targetId);
        if (target) {
          target.scrollIntoView({ behavior: "smooth", block: "start" });
        }
      }, 100);
      return () => clearTimeout(timer);
    }
  }, [location.hash]);

  return (
    <div className="w-full h-auto flex flex-col items-center justify-center ">
      <HomeContainer />

      <section className="w-full my-6">
        <div className="w-full flex items-center justify-between">
          <p className="text-2xl font-semibold capitalize text-headingColor relative before:absolute before:rounded-lg before:content before:w-32 before:h-1 before:-bottom-2 before:left-0 before:bg-gradient-to-tr from-orange-400 to-orange-600 transition-all ease-in-out duration-100">
            Our fresh & healthy fruits
          </p>

          <div className="flex gap-2 md:gap-3 items-center shrink-0">
            <motion.button
              type="button"
              aria-label="Scroll carousel left"
              whileTap={{ scale: 0.75 }}
              className="w-8 h-8 rounded-lg bg-orange-300 hover:bg-orange-500 cursor-pointer hover:shadow-lg flex items-center justify-center border-none outline-none transition-all duration-100 ease-in-out"
              onClick={() => handleScroll(-1)}
            >
              <MdChevronLeft className="text-lg text-white" />
            </motion.button>
            <motion.button
              type="button"
              aria-label="Scroll carousel right"
              whileTap={{ scale: 0.75 }}
              className="w-8 h-8 rounded-lg bg-orange-300 hover:bg-orange-500 cursor-pointer transition-all duration-100 ease-in-out hover:shadow-lg flex items-center justify-center border-none outline-none"
              onClick={() => handleScroll(1)}
            >
              <MdChevronRight className="text-lg text-white" />
            </motion.button>
          </div>
        </div>
        <RowContainer
          scrollTrigger={scrollTrigger}
          flag={true}
          loading={foodItems === null}
          data={foodItems?.filter((n) => n.category === "fruits")}
        />
      </section>

      <MenuContainer />

      <section className="w-full my-10 scroll-mt-24" id="about">
        <p className="text-2xl font-semibold capitalize text-headingColor relative before:absolute before:rounded-lg before:content before:w-16 before:h-1 before:-bottom-2 before:left-0 before:bg-gradient-to-tr from-orange-400 to-orange-600 transition-all ease-in-out duration-100">
          About Us
        </p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6 items-center bg-cardOverlay backdrop-blur-md rounded-xl p-6 md:p-10 shadow-md">
          <div className="flex flex-col gap-3">
            <h3 className="text-xl font-semibold text-headingColor">
              Freshly Prepared From Our Kitchen To Your Doorstep
            </h3>
            <p className="text-base text-textColor leading-relaxed">
              Food from Kitchen brings home-style meals, seasonal fruits, and
              refreshing drinks prepared with fresh ingredients every day. We
              focus on honest flavors, hygienic cooking, and reliable local
              delivery.
            </p>
          </div>
          <div className="grid grid-cols-2 gap-4">
            <div className="p-4 rounded-lg bg-white shadow-sm">
              <p className="text-2xl font-bold text-orange-600">100%</p>
              <p className="text-sm text-textColor">Fresh Ingredients</p>
            </div>
            <div className="p-4 rounded-lg bg-white shadow-sm">
              <p className="text-2xl font-bold text-orange-600">30 min</p>
              <p className="text-sm text-textColor">Avg. Local Delivery</p>
            </div>
            <div className="p-4 rounded-lg bg-white shadow-sm">
              <p className="text-2xl font-bold text-orange-600">7+</p>
              <p className="text-sm text-textColor">Food Categories</p>
            </div>
            <div className="p-4 rounded-lg bg-white shadow-sm">
              <p className="text-2xl font-bold text-orange-600">Daily</p>
              <p className="text-sm text-textColor">Handpicked Produce</p>
            </div>
          </div>
        </div>
      </section>

      <section className="w-full my-10 scroll-mt-24" id="services">
        <p className="text-2xl font-semibold capitalize text-headingColor relative before:absolute before:rounded-lg before:content before:w-16 before:h-1 before:-bottom-2 before:left-0 before:bg-gradient-to-tr from-orange-400 to-orange-600 transition-all ease-in-out duration-100">
          Our Services
        </p>
        <div className="mt-8 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="p-6 rounded-xl bg-cardOverlay backdrop-blur-md shadow-md flex flex-col gap-3">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-2xl">
              <MdDeliveryDining />
            </div>
            <h3 className="text-lg font-semibold text-headingColor">Fast Door Delivery</h3>
            <p className="text-sm text-textColor">
              Hot, freshly packed meals delivered quickly right across your city.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-cardOverlay backdrop-blur-md shadow-md flex flex-col gap-3">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-2xl">
              <MdRestaurantMenu />
            </div>
            <h3 className="text-lg font-semibold text-headingColor">Curated Daily Menu</h3>
            <p className="text-sm text-textColor">
              Choose from chicken, curries, rice bowls, seafood, fresh fruits, desserts, and drinks.
            </p>
          </div>
          <div className="p-6 rounded-xl bg-cardOverlay backdrop-blur-md shadow-md flex flex-col gap-3">
            <div className="w-12 h-12 rounded-full bg-orange-100 flex items-center justify-center text-orange-600 text-2xl">
              <MdVerified />
            </div>
            <h3 className="text-lg font-semibold text-headingColor">Quality Guaranteed</h3>
            <p className="text-sm text-textColor">
              Prepared hygienically with quality checks before every order leaves our kitchen.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
};

export default MainContainer;