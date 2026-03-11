// import React from 'react';
import { useNavigate } from "react-router-dom";
import { FaShoppingCart, FaUserCircle, FaBoxOpen, FaSearch, FaShoppingBag, FaTruck } from "react-icons/fa";
import Navbar from "../components/Navbar";

const Dashboard = () => {
  const navigate = useNavigate();

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />
      {/* Dashboard Content */}
        <div className="flex flex-grow items-center justify-center p-6 mt-12">
          <div className="max-w-6xl w-full space-y-6">
            <h2 className="text-3xl font-bold text-gray-800 mb-6 text-center">
          Welcome to Your Dashboard
            </h2>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
          {/* Search & Browse Section */}
            <div className="bg-purple-100 p-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300">
              <FaSearch className="text-purple-600 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold mb-2 text-center">Search Items</h3>
              <p className="text-gray-700 text-center">Browse and search for items from all sellers.</p>
              <button 
                className="mt-4 bg-purple-500 text-white px-4 py-2 rounded-lg hover:bg-purple-600 w-full transition duration-300"
                onClick={() => navigate('/search')}
              >
                Search Items
              </button>
            </div>

            {/* My Cart Section */}
            <div className="bg-pink-100 p-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300">
              <FaShoppingCart className="text-pink-600 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold mb-2 text-center">My Cart</h3>
              <p className="text-gray-700 text-center">View your cart and complete your purchases.</p>
              <button 
                className="mt-4 bg-pink-500 text-white px-4 py-2 rounded-lg hover:bg-pink-600 w-full transition duration-300"
                onClick={() => navigate('/cart')}
              >
                View Cart
              </button>
            </div>

            {/* Orders History Section */}
            <div className="bg-blue-100 p-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300">
              <FaBoxOpen className="text-blue-600 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold mb-2 text-center">Orders History</h3>
              <p className="text-gray-700 text-center">Track your buying and selling history.</p>
              <button 
                className="mt-4 bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 w-full transition duration-300"
                onClick={() => navigate('/orders')}
              >
                View History
              </button>
            </div>

            {/* Profile Section */}
            <div className="bg-green-100 p-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300">
              <FaUserCircle className="text-green-600 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold mb-2 text-center">Profile</h3>
              <p className="text-gray-700 text-center">Update your profile details and preferences.</p>
              <button 
                className="mt-4 bg-green-500 text-white px-4 py-2 rounded-lg hover:bg-green-600 w-full transition duration-300"
                onClick={() => navigate('/profile')}
              >
                Edit Profile
              </button>
            </div>

            {/* Sell Items Section */}
            <div className="bg-yellow-100 p-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300">
              <FaShoppingBag className="text-yellow-600 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold mb-2 text-center">Sell Items</h3>
              <p className="text-gray-700 text-center">List your items for sale on the portal.</p>
              <button 
                className="mt-4 bg-yellow-500 text-white px-4 py-2 rounded-lg hover:bg-yellow-600 w-full transition duration-300"
                onClick={() => navigate('/sell-items')}
              >
                List Items
              </button>
            </div>

            {/* Deliver Items Section */}
            <div className="bg-red-100 p-6 rounded-lg shadow-lg transform hover:scale-105 transition duration-300">
              <FaTruck className="text-red-600 text-4xl mb-4 mx-auto" />
              <h3 className="text-xl font-semibold mb-2 text-center">Deliver Items</h3>
              <p className="text-gray-700 text-center">Manage and process your pending deliveries.</p>
              <button 
                className="mt-4 bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 w-full transition duration-300"
                onClick={() => navigate('/deliver')}
              >
                Manage Deliveries
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;