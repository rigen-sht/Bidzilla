import React from "react";
import { Link } from "react-router";

export const Hero = () => {
  return (
   <section className="bg-[#FFFDF3] pt-12">
      <div className="max-w-6xl mx-auto px-4">
        <div className="text-center">
          <h1 className="text-4xl md:text-6xl font-bold text-gray-900 mb-6">
            Revolutionizing the Future of
            <span className="text-yellow-600 block">Online Auction</span>
          </h1>
          <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-3xl mx-auto leading-relaxed">
           Explore exclusive items, place bids to win, and turn your belongings into cash. Join a global community of buyers and sellers in our trusted marketplace.
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center">
            <Link to="/signup">
               <button className="bg-yellow-600 text-white px-8 py-3 rounded-md hover:bg-yellow-700 transition-colors font-medium text-lg">
                Signup
              </button>
            </Link>
            <Link to="/login">
              <button className="bg-white text-yellow-700 border-2 border-yellow-600 px-8 py-3 rounded-md hover:bg-yellow-50 transition-colors font-medium text-lg">
                Login
              </button>
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
};
