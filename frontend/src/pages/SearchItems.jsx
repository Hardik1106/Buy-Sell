import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const SearchItems = () => {
  const [items, setItems] = useState([]); // All items from backend
  const [filteredItems, setFilteredItems] = useState([]); // Filtered list
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedCategories, setSelectedCategories] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch items from the backend
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const response = await axios.get("/api/items/getitems", {
          headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
        }
        );
        setItems(response.data);
        setFilteredItems(response.data);
        setLoading(false);
      } catch (error) {
        console.error("Error fetching items:", error);
      }
    };

    fetchItems();
  }, []);

  // Handle search query
  const handleSearch = (e) => {
    const query = e.target.value.toLowerCase();
    setSearchQuery(query);
    filterItems(query, selectedCategories);
  };

  // Handle category selection
  const handleCategoryChange = (category) => {
    const updatedCategories = selectedCategories.includes(category)
      ? selectedCategories.filter((cat) => cat !== category)
      : [...selectedCategories, category];

    setSelectedCategories(updatedCategories);
    filterItems(searchQuery, updatedCategories);
  };

  // Filter items based on search query and selected categories
  const filterItems = (query, categories) => {
    let filtered = items;

    if (query) {
      filtered = filtered.filter((item) =>
        item.name.toLowerCase().includes(query)
      );
    }

    if (categories.length > 0) {
      filtered = filtered.filter((item) =>
        categories.includes(item.category)
      );
    }

    setFilteredItems(filtered);
  };

  // Add item to cart
  const handleAddToCart = async (id) => {
    try {
      const token = localStorage.getItem("token");
      const response = await axios.post(
        `/api/items/add-to-cart/${id}`,
        {}, // Empty body
        {
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      // Show success message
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


  return (
    <div>
    <Navbar />
    <div className="container mx-auto p-8 mt-12">
      <h1 className="text-3xl font-bold mb-6 text-center">Search Items</h1>

      {/* Search Bar */}
      <input
        type="text"
        placeholder="Search for items..."
        value={searchQuery}
        onChange={handleSearch}
        className="w-full p-3 border rounded mb-4"
      />

      {/* Category Filters */}
      <div className="mb-6">
        <h2 className="text-xl font-bold mb-2">Filter by Category:</h2>
        <div className="flex gap-4">
          {["Clothing", "Electronics", "Books", "Grocery"].map((category) => (
            <label key={category} className="flex items-center space-x-2">
              <input
                type="checkbox"
                checked={selectedCategories.includes(category)}
                onChange={() => handleCategoryChange(category)}
              />
              <span>{category}</span>
            </label>
          ))}
        </div>
      </div>

      {/* Item List */}
      {loading ? (
        <p>Loading items...</p>
      ) : filteredItems.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredItems.map((item) => (
            <div key={item._id} className="bg-white shadow-md rounded-lg p-4">
              <h3 className="text-lg font-bold">{item.name}</h3>
              <p className="text-gray-700">{item.description}</p>
              <p className="text-gray-800 font-semibold">₹{item.price}</p>
              <span className="text-sm text-gray-500">Category: {item.category}</span>
              <span className="text-sm text-gray-500 block">Seller: {item.sellerId.firstName} {item.sellerId.lastName}</span>
              <div className="mt-4">
                <button
                  onClick={() => handleAddToCart(item._id)}
                  className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600"
                >
                  Add to Cart
                </button>
                <button
                  onClick={() => window.location.href = `/items/${item._id}`}
                  className="bg-gray-500 text-white px-4 py-2 rounded hover:bg-gray-600 ml-2"
                >
                  View Item
                </button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <p className="text-gray-500">No items found.</p>
      )}
    </div>
    </div>
  );
};

export default SearchItems;
