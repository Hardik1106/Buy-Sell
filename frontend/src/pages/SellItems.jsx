import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const SellItems = () => {
  const [item, setItem] = useState({
    name: "",
    price: "",
    description: "",
    category: "",
  });

  const [itemsList, setItemsList] = useState([]);
  const [loading, setLoading] = useState(true);

  // Fetch user's items
  useEffect(() => {
    const fetchItems = async () => {
      try {
        const token = localStorage.getItem("token");
        const response = await axios.get("/api/useritems/getuseritems", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setItemsList(response.data);
      } catch (error) {
        console.error("Error fetching items:", error);
      } finally {
        setLoading(false);
      }
    };

    fetchItems();
  }, []);

  // Handle input change
  const handleChange = (e) => {
    setItem({ ...item, [e.target.name]: e.target.value });
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!item.name || !item.price || !item.description || !item.category) {
      alert("Please fill all fields.");
      return;
    }

    try {
      const token = localStorage.getItem("token");
      console.log(token);
      await axios.post("/api/useritems/adduseritem", item, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Item added successfully!");
      setItem({ name: "", price: "", description: "", category: "" });
      setItemsList([...itemsList, item]);  // Optimistic UI update
    } catch (error) {
      console.error("Error adding item:", error);
      alert("Failed to add item.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8 flex flex-col items-center">
      <Navbar />
      <h1 className="text-3xl font-bold mb-6 mt-12 align-middle">Sell Your Items</h1>
      <form className="bg-white shadow-md rounded p-6 max-w-4xl w-full" onSubmit={handleSubmit}>
        <div className="mb-4">
          <label className="block text-gray-600">Item Name</label>
          <input
            type="text"
            name="name"
            value={item.name}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-600">Price</label>
          <input
            type="number"
            name="price"
            value={item.price}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          />
        </div>

        <div className="mb-4">
          <label className="block text-gray-600">Description</label>
          <textarea
            name="description"
            value={item.description}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          ></textarea>
        </div>

        <div className="mb-4">
          <label className="block text-gray-600">Category</label>
          <select
            name="category"
            value={item.category}
            onChange={handleChange}
            className="w-full p-2 border rounded"
            required
          >
            <option value="">Select Category</option>
            <option value="Clothing">Clothing</option>
            <option value="Electronics">Electronics</option>
            <option value="Books">Books</option>
            <option value="Grocery">Grocery</option>
          </select>
        </div>

        <button type="submit" className="bg-blue-500 text-white px-6 py-2 rounded hover:bg-blue-600">
          Add Item
        </button>
      </form>

      <h2 className="text-2xl font-bold mt-8 text-center">Your Listed Items</h2>
      {loading ? (
        <p>Loading items...</p>
      ) : (
        <ul className="mt-4 w-full max-w-4xl">
          {itemsList.length > 0 ? (
            itemsList.map((item, index) => (
              <li key={index} className="border p-4 rounded shadow-md mt-2">
                <h3 className="text-lg font-bold">{item.name}</h3>
                <p className="text-gray-700">{item.description}</p>
                <p className="text-gray-800 font-semibold">₹{item.price}</p>
                <span className="text-sm text-gray-500">{item.category}</span>
              </li>
            ))
          ) : (
            <p>No items listed yet.</p>
          )}
        </ul>
      )}
    </div>
  );
};

export default SellItems;
