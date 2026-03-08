import React from 'react';

const Navbar = ({ onFitCheckClick }) => {
  return (
    <nav className="bg-gradient-to-r from-orange-600 to-purple-800 p-4 text-white fixed top-0 left-0 right-0 z-20 shadow-lg">
      <div className="container mx-auto flex justify-between items-center">
        <div className="text-2xl font-bold italic">VirtualTryOn</div>
        <div className="flex-grow max-w-xl mx-4">
          <div className="relative">
            <input 
              type="text" 
              placeholder="Search for products, brands and more" 
              className="w-full bg-white bg-opacity-20 rounded-lg py-2 px-4 text-white placeholder-gray-300 focus:outline-none focus:bg-opacity-30 transition-all"
            />
            <svg className="w-6 h-6 absolute top-1/2 right-3 -translate-y-1/2 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"></path></svg>
          </div>
        </div>
        <div className="flex items-center space-x-4">
          <button 
            onClick={onFitCheckClick}
            className="bg-purple-600 text-white font-semibold py-2 px-6 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30"
          >
            Fit Check
          </button>
          <button className="bg-white text-purple-600 font-semibold py-2 px-6 rounded-lg transition-all duration-300 ease-in-out transform hover:scale-105 hover:shadow-lg hover:shadow-purple-500/30">Login</button>
          <a href="#" className="transition-all duration-300 ease-in-out transform hover:scale-110 hover:text-white">More</a>
          <a href="#" className="flex items-center space-x-1 transition-all duration-300 ease-in-out transform hover:scale-110 hover:text-white">
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z"></path></svg>
            <span>Cart</span>
          </a>
        </div>
      </div>
    </nav>
  );
};

export default Navbar;
