import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const CartPage = () => {
  const [cartItems, setCartItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Fetch cart items from the backend
  useEffect(() => {
    const fetchCartItems = async () => {
      try {
        const token = localStorage.getItem("token");
        if (!token) {
          alert("User is not authenticated.");
          return;
        }

        const response = await axios.get("/api/items/getcart", {
          headers: { Authorization: `Bearer ${token}` },
        });

        setCartItems(response.data.cartItems);
        console.log(response);
        setLoading(false);
      } catch (err) {
        console.log("Error fetching cart items:", err);
        setError("Failed to fetch cart items. Please try again later.");
        setLoading(false);
      }
    };

    fetchCartItems();
  }, []);

  // Remove an item from the cart
  const handleRemoveItem = async (id) => {
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("User is not authenticated.");
        return;
      }

      await axios.delete(`/api/items/remove/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });

      setCartItems((prevItems) => prevItems.filter((item) => item._id !== id));
      alert("Item removed from cart.");
    } catch (err) {
      console.log("Error removing item from cart:", err);
      alert("Failed to remove item from cart.");
    }
  };

  // Calculate total price
  const calculateTotal = () => {
    return cartItems.reduce((total, item) => total + item.price, 0);
  };

// Handle order
const handleOrder = async () => {
  try {
    const token = localStorage.getItem("token");
    if (!token) {
      alert("User is not authenticated.");
      return;
    }

    // Loop through each item in the cart and create an order for each
    for (const item of cartItems) {
      console.log("Placing order for item:", item);
      const response = await axios.post(
        "/api/orders/addorder",
        { 
          amount: item.price, // Amount is per item
          sellerId: item.sellerId, // Assuming item has sellerId field
          itemId: item._id // Send the item's _id for backend to process
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      console.log(response);
      handleRemoveItem(item._id);
      alert("Order placed successfully for item: " + item.name);
    }
  } catch (err) {
    console.log("Error placing order:", err);
    alert("Failed to place order.");
  }
};


  return (
    <div className="flex flex-grow justify-center p-6 mt-12">
      <Navbar />
      <div className="my-4">
        <h1 className="text-3xl font-bold mb-6 text-center">My Cart</h1>

        {loading ? (
          <p>Loading cart items...</p>
        ) : error ? (
          <p className="text-red-500">{error}</p>
        ) : cartItems.length > 0 ? (
          <div>
            {/* Cart Items */}
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {cartItems.map((item) => (
                <div key={item._id} className="bg-white shadow-md rounded-lg p-4">
                  <h3 className="text-lg font-bold">{item.name}</h3>
                  <p className="text-gray-700">{item.description}</p>
                  <p className="text-gray-800 font-semibold">₹{item.price}</p>
                  <span className="text-sm text-gray-500">Category: {item.category}</span>
                  <div className="mt-4">
                    <button
                      onClick={() => handleRemoveItem(item._id)}
                      className="bg-red-500 text-white px-4 py-2 rounded hover:bg-red-600"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>

            {/* Total Price */}
            <div className="mt-6 p-4 bg-gray-50 rounded shadow-md">
              <h2 className="text-xl font-bold">Total Price: ₹{calculateTotal()}</h2>
              <button
                className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600 mt-4"
                onClick={() => handleOrder()}
              >
                Order
              </button>
            </div>
          </div>
        ) : (
          <p className="text-gray-500">Your cart is empty.</p>
        )}
      </div>
    </div>
  );
};

export default CartPage;
