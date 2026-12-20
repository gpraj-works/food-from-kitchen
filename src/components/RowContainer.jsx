import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { MdShoppingBasket } from "react-icons/md";
import { motion } from "framer-motion";
import NotFound from "../assets/img/NotFound.svg";
import { useStateValue } from "../context/StateProvider";
import { actionType } from "../context/reducer";
import { getProductImage } from "../utils/productImage";

const RowContainer = ({ flag, data, scrollTrigger, loading = false }) => {
  const skeletonCount = 4;
  const rowContainer = useRef(null);
  const isAdjustingScroll = useRef(false);
  const scrollEndTimer = useRef(null);

  const [items, setItems] = useState([]);
  const [enableInfinite, setEnableInfinite] = useState(false);

  const [{ cartItems }, dispatch] = useStateValue();

  const itemCount = data?.length || 0;

  const addtocart = () => {
    dispatch({
      type: actionType.SET_CARTITEMS,
      cartItems: items,
    });
    localStorage.setItem("cartItems", JSON.stringify(items));
  };

  // Decide whether to clone items for seamless infinite looping
  const updateInfiniteMode = useCallback(() => {
    const el = rowContainer.current;
    if (!flag || !el || itemCount < 2) {
      setEnableInfinite(false);
      return;
    }
    const cardWidth = window.innerWidth >= 768 ? 300 : 275;
    const gap = 12; // Tailwind gap-3
    const singleSetWidth = itemCount * (cardWidth + gap) - gap;
    setEnableInfinite(singleSetWidth > el.clientWidth - 20);
  }, [flag, itemCount]);

  useEffect(() => {
    updateInfiniteMode();
    window.addEventListener("resize", updateInfiniteMode);
    return () => window.removeEventListener("resize", updateInfiniteMode);
  }, [updateInfiniteMode]);

  const renderedItems = useMemo(() => {
    if (!data || data.length === 0) return [];
    if (!flag || !enableInfinite) {
      return data.map((item, idx) => ({ item, renderKey: item?.id ?? idx }));
    }
    // 3 copies allow seamless looping in both directions
    return [0, 1, 2].flatMap((copyIdx) =>
      data.map((item, idx) => ({
        item,
        renderKey: `${copyIdx}-${item?.id ?? idx}`,
      }))
    );
  }, [data, flag, enableInfinite]);

  const getSetWidth = useCallback(() => {
    const el = rowContainer.current;
    if (!el || !enableInfinite || itemCount === 0) return 0;
    const first = el.children[0];
    const middleFirst = el.children[itemCount];
    if (!first || !middleFirst) return 0;
    return middleFirst.offsetLeft - first.offsetLeft;
  }, [enableInfinite, itemCount]);

  const jumpInstantly = useCallback((targetLeft) => {
    const el = rowContainer.current;
    if (!el) return;
    isAdjustingScroll.current = true;
    const prevBehavior = el.style.scrollBehavior;
    el.style.scrollBehavior = "auto";
    el.scrollLeft = targetLeft;
    el.style.scrollBehavior = prevBehavior;
    requestAnimationFrame(() => {
      isAdjustingScroll.current = false;
    });
  }, []);

  // Center on the middle copy when infinite mode activates or items load
  useEffect(() => {
    if (!flag || !enableInfinite || loading) return;
    const raf = requestAnimationFrame(() => {
      const setWidth = getSetWidth();
      if (setWidth > 0) {
        jumpInstantly(setWidth);
      }
    });
    return () => cancelAnimationFrame(raf);
  }, [flag, enableInfinite, loading, itemCount, getSetWidth, jumpInstantly]);

  const normalizeScrollPosition = useCallback(() => {
    const el = rowContainer.current;
    if (!el || !flag || !enableInfinite || isAdjustingScroll.current) return;
    const setWidth = getSetWidth();
    if (setWidth <= 0) return;

    if (el.scrollLeft < setWidth * 0.5) {
      jumpInstantly(el.scrollLeft + setWidth);
    } else if (el.scrollLeft >= setWidth * 1.5) {
      jumpInstantly(el.scrollLeft - setWidth);
    }
  }, [flag, enableInfinite, getSetWidth, jumpInstantly]);

  const handleScroll = useCallback(() => {
    if (!flag || !enableInfinite || isAdjustingScroll.current) return;
    if (scrollEndTimer.current) {
      clearTimeout(scrollEndTimer.current);
    }
    scrollEndTimer.current = setTimeout(normalizeScrollPosition, 120);
  }, [flag, enableInfinite, normalizeScrollPosition]);

  useEffect(() => {
    return () => {
      if (scrollEndTimer.current) {
        clearTimeout(scrollEndTimer.current);
      }
    };
  }, []);

  // Triggered on every arrow click (uses count so repeated clicks always fire)
  useEffect(() => {
    if (!flag || !scrollTrigger?.count || !rowContainer.current) return;
    const el = rowContainer.current;
    const step = (window.innerWidth >= 768 ? 300 : 275) + 12;

    if (enableInfinite) {
      const setWidth = getSetWidth();
      if (setWidth > 0) {
        // Pre-wrap if near boundary so the smooth scroll always has room
        if (scrollTrigger.direction < 0 && el.scrollLeft < setWidth * 0.5) {
          jumpInstantly(el.scrollLeft + setWidth);
        } else if (
          scrollTrigger.direction > 0 &&
          el.scrollLeft >= setWidth * 1.5
        ) {
          jumpInstantly(el.scrollLeft - setWidth);
        }
      }
      el.scrollBy({
        left: scrollTrigger.direction * step,
        behavior: "smooth",
      });
    } else {
      const maxScroll = el.scrollWidth - el.clientWidth;
      if (maxScroll <= 0) return;
      if (scrollTrigger.direction > 0 && el.scrollLeft >= maxScroll - 4) {
        el.scrollTo({ left: 0, behavior: "smooth" });
      } else if (scrollTrigger.direction < 0 && el.scrollLeft <= 4) {
        el.scrollTo({ left: maxScroll, behavior: "smooth" });
      } else {
        el.scrollBy({
          left: scrollTrigger.direction * step,
          behavior: "smooth",
        });
      }
    }
  }, [flag, scrollTrigger, enableInfinite, getSetWidth, jumpInstantly]);

  useEffect(() => {
    addtocart();
    // eslint-disable-next-line
  }, [items]);

  return (
    <div
      ref={rowContainer}
      onScroll={handleScroll}
      className={`w-full flex items-stretch gap-3 my-12 scroll-smooth ${
        flag
          ? "overflow-x-scroll scrollbar-none"
          : "overflow-x-hidden flex-wrap justify-center"
      }`}
    >
      {loading ? (
        Array.from({ length: skeletonCount }).map((_, idx) => (
          <div
            key={`skeleton-${idx}`}
            aria-hidden="true"
            className="w-275 min-h-[190px] min-w-[275px] md:w-300 md:min-w-[300px] bg-cardOverlay rounded-lg py-3 px-4 my-12 backdrop-blur-lg flex flex-col justify-between relative shrink-0 animate-pulse"
          >
            <div className="w-full flex items-start justify-between gap-2">
              <div className="w-28 h-28 md:w-32 md:h-32 -mt-10 rounded-full bg-gray-300/70 shrink-0" />
              <div className="w-8 h-8 rounded-full bg-gray-300/70 mt-1 shrink-0" />
            </div>
            <div className="w-full flex flex-col items-end justify-end gap-2 mt-2">
              <div className="h-4 w-36 rounded bg-gray-300/70" />
              <div className="h-3 w-20 rounded bg-gray-300/60" />
              <div className="h-5 w-16 rounded bg-gray-300/70" />
            </div>
          </div>
        ))
      ) : renderedItems.length > 0 ? (
        renderedItems.map(({ item, renderKey }) => (
          <div
            key={renderKey}
            className="w-275 min-h-[190px] min-w-[275px] md:w-300 md:min-w-[300px] bg-cardOverlay rounded-lg py-3 px-4 my-12 backdrop-blur-lg hover:drop-shadow-lg flex flex-col justify-between relative shrink-0"
          >
            <div className="w-full flex items-start justify-between gap-2">
              <motion.div
                className="w-28 h-28 md:w-32 md:h-32 -mt-10 drop-shadow-2xl shrink-0"
                whileHover={{ scale: 1.15 }}
              >
                <img
                  src={getProductImage(item)}
                  alt={item?.title || "food item"}
                  className="w-full h-full object-contain"
                />
              </motion.div>
              <motion.div
                whileTap={{ scale: 0.75 }}
                className="w-8 h-8 rounded-full bg-red-600 flex items-center justify-center cursor-pointer hover:shadow-md mt-1 shrink-0"
                onClick={() => setItems([...cartItems, item])}
              >
                <MdShoppingBasket className="text-white" />
              </motion.div>
            </div>

            <div className="w-full flex flex-col items-end justify-end text-right mt-2 min-w-0">
              <p className="w-full text-textColor font-semibold text-base md:text-lg leading-snug break-words">
                {item?.title}
              </p>
              <p className="mt-1 text-sm text-gray-500">
                {item?.calories} Calories
              </p>
              <div className="flex items-center gap-8">
                <p className="text-lg text-headingColor font-semibold">
                  <span className="text-sm text-red-500">₹</span> {item?.price}
                </p>
              </div>
            </div>
          </div>
        ))
      ) : (
        <div className="w-full flex flex-col items-center justify-center">
          <img src={NotFound} className="h-340" alt="not found" />
          <p className="text-xl text-headingColor font-semibold my-2">
            Items Not Available
          </p>
        </div>
      )}
    </div>
  );
};

export default RowContainer;
