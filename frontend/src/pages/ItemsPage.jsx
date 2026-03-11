import { useState, useEffect } from "react";
import axios from "axios";
import { useParams } from "react-router-dom";
import Navbar from "../components/Navbar";
import { FaStar } from "react-icons/fa";

const ItemDetailPage = () => {
  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [cartUpdated, setCartUpdated] = useState(false);

  const { itemId } = useParams(); // Get item ID from URL params

  // Fetch the item details from the backend
  useEffect(() => {
    const fetchItemDetails = async () => {
      try {
        const response = await axios.get(`/api/items/${itemId}`, {
            headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        });
        setItem(response.data);
        setLoading(false);
      } catch (err) {
        console.log("Error fetching item details:", err);
        setError("Failed to fetch item details.");
        setLoading(false);
      }
    };

    fetchItemDetails();
  }, [itemId]);

  // Add item to cart
  const handleAddToCart = async () => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("User is not authenticated.");
        return;
      }
      const response = await axios.post(
        `/api/items/add-to-cart/${itemId}`,
        {}, // Empty body
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Show success message
      setCartUpdated(true);
      alert(response.data.message || "Item added to cart!");
    } catch (error) {
      console.error("Error adding to cart:", error.response?.data || error.message);

      // Handle specific status codes
      const status = error.response?.status;
      const message = error.response?.data?.message;

      switch (status) {
        case 401:
          alert("Item not found. Please try again.");
          break;
        case 402:
          alert("User not found. Please log in again.");
          break;
        case 403:
          alert("You cannot add your own item to the cart.");
          break;
        case 404:
          alert("Item is already in the cart.");
          break;
        case 500:
          alert("An error occurred on the server. Please try again later.");
          break;
        default:
          alert(message || "Failed to add item to cart.");
      }
    }
  };


  if (loading) return <p>Loading...</p>;
  if (error) return <p className="text-red-500">{error}</p>;

  return (
    <div className="min-h-screen flex flex-col bg-gray-100">
      <Navbar />
      <div className="p-6 mt-12">
        <div className="max-w-4xl mx-auto bg-white shadow-md rounded-lg p-6">
          <h1 className="text-3xl font-bold">{item.name}</h1>
          <p className="text-gray-600">Category: {item.category}</p>
          <p className="text-xl font-semibold text-gray-800 mt-2">₹{item.price}</p>
          <p className="text-gray-700 mt-4">{item.description}</p>
          <p className="text-gray-600 mt-2">Seller: {item.sellerId.firstName} {item.sellerId.lastName}</p>
          <p className="text-gray-600">Seller Email: {item.sellerId.email}</p>
          <p className="text-gray-600">Seller Contact: {item.sellerId.contactNumber}</p>
          <p className="text-gray-600">Listed on: {new Date(item.createdAt).toDateString()}</p>
          {/* User Ratings */}
          <div className="mt-6">
            Seller Rating:
            {item.sellerId.totalRatings > 0 ? (
              <div className="flex items-center">
                {/* Display average rating as stars */}
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={i < item.sellerId.averageRating ? "text-yellow-400" : "text-gray-300"}
                    />
                  ))}
                </div>
                {/* Display total number of ratings in brackets */}
                <span className="ml-2 text-gray-600">
                  {item.sellerId.averageRating.toFixed(1)} ({item.sellerId.totalRatings} ratings)
                </span>
              </div>
            ) : (
              <p className="text-gray-500">No ratings yet</p>
            )}
          </div>


          <div className="mt-6">
            <button
              onClick={handleAddToCart}
              className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
            >
              Add to Cart
            </button>
          </div>

          {cartUpdated && (
            <p className="text-green-500 mt-4">Item added to cart! Go to the Cart page to review.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default ItemDetailPage;
