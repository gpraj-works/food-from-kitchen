import React from 'react'
import Delivery from '../assets/img/delivery.png';
import Hero from '../assets/img/heroBg.png';
import { HeroProducts } from '../utils/data';
import { motion } from 'framer-motion';

const HomeContainer = () => {
    return (
        <section className="grid grid-cols-1 md:grid-cols-2 gap-2 w-full scroll-mt-24" id="home">
            <div className="py-2 md:px-10 flex flex-1 flex-col md:items-start items-center justify-center gap-4 w-full">
                <div className="flex items-center gap-2 justify-center bg-orange-200 pl-4 pr-1 py-1 rounded-full">
                    <p className='text-base text-orange-500 font-semibold'>Door delivery</p>
                    <div className="w-10 h-10 rounded-full overflow-hidden bg-white">
                        <img src={Delivery} className="w-full h-full object-contain" alt="door-delivery"/>
                    </div>
                </div>
                <p className='xxl:text-[4.5rem]  lg:text[4rem] md:text-[2rem] font-bold tracking-wide text-headingColor md:text-left text-center'>
                    We Deliver In <br /> <span className='text-orange-600 xxl:text-[4.5rem] lg:text[4.5rem] md:text-[2.5rem]'>Your City</span> Instantly
                </p>
                <p className='text-base text-textColor md:text-left text-center md:w-[80%] '>Lorem ipsum, dolor sit amet consectetur adipisicing elit. Commodi rerum nulla molestiae temporibus vero asperiores nisi, ab consequuntur molestias pariatur ut, dolorum mollitia harum! Nesciunt repudiandae facilis atque ducimus modi.</p>
                <button
                    type="button"
                    onClick={() => document.getElementById('menu')?.scrollIntoView({ behavior: 'smooth', block: 'start' })}
                    className="bg-gradient-to-br from-orange-400 to-orange-500 w-full md:w-auto px-4 py-2 rounded-lg hover:shadow-lg transition-all ease-in-out cursor-pointer"
                >
                    Order now
                </button>
            </div>
            <div className="py-2 flex flex-1 items-center justify-center w-full relative mt-8 md:mt-0">
                <img
                    src={Hero}
                    className="ml-auto h-[420px] sm:h-510 lg:h-650 w-full lg:w-auto object-cover rounded-2xl"
                    alt="hero-bg"
                />
                <div className="w-full h-full absolute inset-0 flex items-center justify-center px-3 sm:px-6 md:px-4 lg:px-8 pt-10 sm:pt-12">
                    <div className="grid grid-cols-2 gap-x-3 gap-y-12 sm:gap-x-6 sm:gap-y-16 md:gap-x-4 md:gap-y-14 lg:gap-x-8 lg:gap-y-20 w-full max-w-[360px] sm:max-w-[440px] md:max-w-[380px] lg:max-w-[430px] xl:max-w-[460px]">
                        {
                            HeroProducts && HeroProducts.map((Product) => (
                                <motion.div
                                    initial={{ opacity: 0, scale: 0.6 }}
                                    animate={{ opacity: 1, scale: 1 }}
                                    exit={{ opacity: 0, scale: 0.6 }}
                                    key={Product.id}
                                    className="w-full p-3 sm:p-4 bg-cardOverlay backdrop-blur-md rounded-xl flex flex-col items-center justify-center shadow-lg text-center"
                                >
                                    <img
                                        src={Product.imageSrc}
                                        className="w-20 sm:w-28 md:w-24 lg:w-32 xl:w-36 -mt-12 sm:-mt-16 md:-mt-14 lg:-mt-20 object-contain drop-shadow-md"
                                        alt={Product.name}
                                    />
                                    <p className="mt-1 text-sm sm:text-base lg:text-lg font-semibold text-textColor leading-tight">
                                        {Product.name}
                                    </p>
                                    <p className="text-[11px] sm:text-xs lg:text-sm text-lightTextGray font-semibold my-0.5 lg:my-1">
                                        {Product.decp}
                                    </p>
                                    <p className="text-xs sm:text-sm font-semibold text-headingColor">
                                        <span className="text-red-600">₹</span> {Product.price}
                                    </p>
                                </motion.div>
                            ))
                        }
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HomeContainer