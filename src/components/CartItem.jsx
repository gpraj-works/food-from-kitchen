import React, { useEffect, useState } from "react";
import { AiOutlinePlusCircle, AiOutlineMinusCircle } from "react-icons/ai";
import { motion } from "framer-motion";
import { useStateValue } from "../context/StateProvider";
import { actionType } from "../context/reducer";
import { getProductImage } from "../utils/productImage";
let items = [];

const CartItem = ({ item, setFlag, flag }) => {
  const [{ cartItems }, dispatch] = useStateValue();
  const [qty, setQty] = useState(item.qty);

  const cartDispatch = () => {
    localStorage.setItem("cartItems", JSON.stringify(items));
    dispatch({
      type: actionType.SET_CARTITEMS,
      cartItems: items,
    });
  };

  const updateQty = (action, id) => {
    if (action === "add") {
      setQty(qty + 1);
      // eslint-disable-next-line
      cartItems.map((item) => {
        if (item.id === id) {
          item.qty += 1;
          setFlag(flag + 1);
        }
      });
      cartDispatch();
    } else {
      // initial state value is one so you need to check if 1 then remove it
      if (qty === 1) {
        items = cartItems.filter((item) => item.id !== id);
        setFlag(flag + 1);
        cartDispatch();
      } else {
        setQty(qty - 1);
        // eslint-disable-next-line
        cartItems.map((item) => {
          if (item.id === id) {
            item.qty -= 1;
            setFlag(flag + 1);
          }
        });
        cartDispatch();
      }
    }
  };

  useEffect(() => {
    items = cartItems;
    // eslint-disable-next-line
  }, [qty, items]);

  return (
    <div className="w-full p-2 px-3 rounded-lg bg-gray-100 flex items-center gap-3">
      <img
        src={getProductImage(item)}
        className="w-16 h-16 max-w-[60px] rounded-full object-contain shrink-0"
        alt={item?.title || "cart item"}
      />

      {/* name section */}
      <div className="flex flex-col gap-1 min-w-0 flex-1">
        <p className="text-sm md:text-base text-headingColor font-semibold leading-snug break-words">
          {item?.title}
        </p>
        <p className="text-sm block text-textColor font-semibold">
          ₹{parseFloat(item?.price) * qty}
        </p>
      </div>

      {/* button section */}
      <div className="group flex items-center gap-2 ml-auto shrink-0 cursor-pointer">
        <motion.div
          whileTap={{ scale: 0.75 }}
          onClick={() => updateQty("remove", item?.id)}
        >
          <AiOutlineMinusCircle className="text-headingColor text-lg" />
        </motion.div>

        <p className="w-6 h-6 rounded-sm bg-white border border-gray-200 text-headingColor text-sm font-semibold flex items-center justify-center">
          {qty}
        </p>

        <motion.div
          whileTap={{ scale: 0.75 }}
          onClick={() => updateQty("add", item?.id)}
        >
          <AiOutlinePlusCircle className="text-headingColor text-lg" />
        </motion.div>
      </div>
    </div>
  );
};

export default CartItem;