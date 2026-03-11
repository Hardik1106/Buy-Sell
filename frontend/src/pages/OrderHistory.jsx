import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const OrdersHistory = () => {
  const [activeTab, setActiveTab] = useState("pending"); // Default to "Pending Orders"
  const [pendingOrders, setPendingOrders] = useState([]);
  const [boughtItems, setBoughtItems] = useState([]);
  const [soldItems, setSoldItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [ratings, setRatings] = useState({}); // Stores user ratings
  
  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          alert("User is not authenticated.");
          return;
        }

        const response = await axios.get("/api/orders/gethistory", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setPendingOrders(response.data.pendingOrders);
        setBoughtItems(response.data.boughtItems);
        setSoldItems(response.data.soldItems);
        setLoading(false);
      } catch (err) {
        console.log(err);
        setError("Error fetching orders. Please try again later.");
        setLoading(false);
      }
    };

    fetchOrders();
  }, []);

  // Handle Rating Submission
  const submitRating = async (transactionId) => {
    const rating = ratings[transactionId];

    if (!rating) {
      alert("Please select a rating before submitting.");
      return;
    }

    if (!transactionId || !rating) {
      alert("Invalid rating data. Please try again.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      await axios.post(
        "/api/orders/rateSeller",
        { transactionId, rating },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      // Lock rating after submission
      setRatings((prev) => ({ ...prev, [transactionId]: "submitted" }));
      alert("Rating submitted successfully!");
    } catch (error) {
      console.log(error);
      alert("Error submitting rating. Please try again later.");
    }
  };
  
  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <Navbar />
      <h1 className="text-3xl font-bold mb-6 text-center mt-12">Orders History</h1>

      {/* Tabs */}
      <div className="flex space-x-4 mb-6 border-b justify-center">
        {["pending", "bought", "sold"].map((tab) => (
          <button
            key={tab}
            onClick={() => setActiveTab(tab)}
            className={`py-2 px-4 ${
              activeTab === tab ? "border-b-2 border-blue-500 text-blue-500 font-bold" : "text-gray-600"
            }`}
          >
            {tab === "pending" ? "Pending Orders" : tab === "bought" ? "Bought Items" : "Sold Items"}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {loading ? (
        <p>Loading orders...</p>
      ) : error ? (
        <p className="text-red-500">{error}</p>
      ) : (
        <>
          {activeTab === "pending" && (
            <div className="flex flex-col items-center">
              <h2 className="text-xl font-bold mb-4">Pending Orders</h2>
              {pendingOrders.length > 0 ? (
                <ul>
                  {pendingOrders.map((order) => (
                    <li key={order.transactionId} className="border p-4 rounded mb-2">
                      <p className="font-semibold">{order.itemId.name} - ₹{order.amount}</p>
                      <p className="text-gray-600">Order Date: {new Date(order.createdAt).toLocaleString()}</p>
                      <p className="text-gray-800 font-bold">OTP: {order.hashedOtp}</p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No pending orders.</p>
              )}
            </div>
          )}
          ,
          {activeTab === "bought" && (
            <div className="flex flex-col items-center">
              <h2 className="text-xl font-bold mb-4">Bought Items</h2>
              {boughtItems.length > 0 ? (
                <ul className="flex flex-col items-center space-y-px"> 
                  {boughtItems.map((item) => (
                    <li key={item.transactionId} className="border p-4 rounded mb-4 bg-white w-96 w-full">
                      <p className="font-semibold">{item.item.name} - ₹{item.amount}</p>
                      <p className="text-gray-600">Date/Time: {new Date(item.purchasedAt).toLocaleString()}</p>
                      <p className="text-gray-800">
                        Seller: {item.seller.firstName} {item.seller.lastName}
                      </p>
                      
                      {/* Rating Section */}
                      {item.isRated ? (
                        <p className="text-green-600 mt-2">✔ Rating Submitted</p>
                      ) : (
                        <div className="mt-4">
                          <p className="text-gray-700 font-medium">Rate the Seller:</p>
                          <div className="flex space-x-2 mt-2">
                            {[1, 2, 3, 4, 5].map((star) => (
                              <label key={star} className="cursor-pointer">
                                <input
                                  type="radio"
                                  name={`rating-${item.transactionId}`}
                                  value={star}
                                  checked={ratings[item.transactionId] === star}
                                  onChange={() =>
                                    setRatings((prev) => ({ ...prev, [item.transactionId]: star }))
                                  }
                                  className="hidden"
                                />
                                <span
                                  className={`text-xl ${
                                    ratings[item.transactionId] >= star ? "text-yellow-500" : "text-gray-300"
                                  }`}
                                >
                                  ★
                                </span>
                              </label>
                            ))}
                          </div>
                          <button
                            onClick={() => submitRating(item.transactionId)}
                            className="mt-2 px-4 py-2 bg-blue-500 text-white rounded hover:bg-blue-600 cursor-pointer"
                          >
                            Submit Rating
                          </button>
                        </div>
                      )}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No purchased items.</p>
              )}
            </div>
          )}
          ,
          {activeTab === "sold" && (
            <div className="flex flex-col items-center">
              <h2 className="text-xl font-bold mb-4">Sold Items</h2>
              {soldItems.length > 0 ? (
                <ul>
                  {soldItems.map((item) => (
                    <li key={item.transactionId} className="border p-4 rounded mb-2">
                      <p className="font-semibold">{item.item.name} - ₹{item.amount}</p>
                      <p className="text-gray-600">Date/Time: {new Date(item.soldAt).toLocaleString()}</p>
                      <p className="text-gray-600">
                        Buyer: {item.buyer.firstName} {item.buyer.lastName}
                      </p>
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No sold items.</p>
              )}
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default OrdersHistory;
