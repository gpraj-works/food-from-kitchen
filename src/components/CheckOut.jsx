import React, { useEffect, useState } from 'react'
import { useStateValue } from "../context/StateProvider";
import StripeCheckout from 'react-stripe-checkout';
import { Link, useNavigate } from 'react-router-dom'
import { BsBagCheckFill } from 'react-icons/bs';
import { auth } from '../firebase.config';
import { actionType } from '../context/reducer';
import { createOrder } from '../utils/firebaseFunctions';
import { getProductImage } from '../utils/productImage';

const CheckOut = (props) => {
  const [{ cartItems, user }, dispatch] = useStateValue();
  const [paid, setPaid] = useState(false);
  const navigate = useNavigate();

  const subTotal = (cartItems || []).reduce(
    (sum, item) => sum + item.qty * parseFloat(item.price),
    0
  );
  const deliveryFee = 10;
  const totalPrice = subTotal + deliveryFee;

  useEffect(() => {
    if (!paid && (!cartItems || cartItems.length === 0)) {
      navigate('/', { replace: true });
    }
  }, [paid, cartItems, navigate]);

  const onToken = async (token) => {
    if (token.id !== '') {
      try {
        await createOrder({
          userId: auth.currentUser?.uid || user?.uid || null,
          userEmail: auth.currentUser?.email || user?.email || null,
          items: cartItems,
          subTotal,
          deliveryFee,
          totalPrice,
          paymentToken: token.id,
        });
      } catch (error) {
        console.error("Failed to save order to Firestore:", error);
      }
      setPaid(true);
      dispatch({
        type: actionType.SET_CARTITEMS,
        cartItems: [],
      });
      localStorage.setItem("cartItems", JSON.stringify([]));
    } else {
      setPaid(false);
    }
  };

  if (!paid && (!cartItems || cartItems.length === 0)) {
    return null;
  }

  return (
    <React.Fragment>
      {
        paid ?
          <div className='py-40 text-center'>
            <div className='flex justify-center'>
              <BsBagCheckFill className='text-8xl text-green-600' />
            </div>
            <p className='text-xl py-6'>Order Placed Successfully.</p>
            <Link to='/' className="bg-gradient-to-br from-orange-400 to-orange-500 w-50 md:w-auto px-4 py-2 rounded-lg hover:shadow-lg transition-all ease-in-out">Go to home</Link>
          </div>
          :
          <div className='xl:flex xl:flex-wrap xl:justify-center xl:ml-auto xl:mr-auto xl:w-[40%] pb-40'>
            {
              cartItems.map(items => (
                <div className="md:w-full rounded-lg bg-cartItem flex items-center gap-2" key={items.id}>
                  <img src={getProductImage(items)} className="w-20 h-20 max-w-[60px] rounded-full object-contain" alt={items.title || "order item"} />
                  <div className="flex flex-col gap-2">
                    <p className="text-base text-black">{items.title}</p>
                    <p className="text-sm block text-gray-600 font-semibold">
                      ₹{parseFloat(items.price) * items.qty}
                    </p>
                  </div>

                  <div className="group flex items-center gap-2 ml-auto cursor-pointer">
                    <p className="w-5 h-5 rounded-sm bg-cartBg text-gray flex items-center justify-center">
                      {items.qty}
                    </p>
                  </div>
                </div>
              ))
            }

            <div className='mt-12'>
              <StripeCheckout
                label="Ready to pay"
                token={onToken}
                stripeKey="pk_test_51LpVt8SHizyxRZZc3FtJnRx30iCJROUZKgDjvf7tEHrAcaf2FV4EgUZd1SbE0QmmC5Q2IGDtM5FYrboPz7M2WAZg00SC8GGhwe"
                amount={totalPrice * 100}
                currency="inr"
                description="Don't refresh your page."
                billingAddress={true}
              />
            </div>
          </div>
      }
    </React.Fragment>
  )
}

export default CheckOut