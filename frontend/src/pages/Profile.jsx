import { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { FaStar, FaEdit, FaArrowLeft } from "react-icons/fa";
import Navbar from "../components/Navbar";

const Profile = () => {
  const navigate = useNavigate();
  const [user, setUser] = useState({
    firstName: "",
    lastName: "",
    email: "",
    age: "",
    contactNumber: "",
    cartItems: [],
    sellerReviews: []
  });

  const [isEditing, setIsEditing] = useState(false);
  const [password, setPassword] = useState({
    current: "",
    new: "",
    confirm: ""
  });
  const [showPasswordModal, setShowPasswordModal] = useState(false);

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const token = localStorage.getItem("token");
        console.log(token);
        const response = await axios.get("/api/auth/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setUser(response.data);
        console.log(response.data);
      } catch (error) {
        if (error.response && error.response.status === 401) {
          alert("Session expired. Please login again.");
          localStorage.removeItem("token");
          navigate("/");
        } else {
          console.error("Error fetching profile:", error);
        }
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    setUser({ ...user, [e.target.name]: e.target.value });
  };

  const handleUpdate = async () => {
    try {
      const token = localStorage.getItem("token");
      console.log(token);
      await axios.put("/api/auth/profile", user, {
        headers: { Authorization: `Bearer ${token}` },
      });

      alert("Profile updated successfully!");
      setIsEditing(false);
    } catch (error) {
      console.log(error);
      alert("Error updating profile.");
    }
  };

  const handlePasswordChange = async () => {
    try {
      if (password.new !== password.confirm) {
        alert("New passwords don't match!");
        return;
      }

      const token = localStorage.getItem("token");
      console.log(token);
      await axios.put(
        "/api/auth/change-password",
        {
          currentPassword: password.current,
          newPassword: password.new
        },{
          headers: { Authorization: `Bearer ${token}` },
        }
      );

      alert("Password updated successfully!");
      setShowPasswordModal(false);
      setPassword({ current: "", new: "", confirm: "" });
    } catch (error) {
      console.log(error);
      alert("Error updating password.");
    }
  };

  return (
    <div className="min-h-screen bg-gray-100 py-8">
      <Navbar />
      <div className="max-w-4xl mx-auto mt-12">
        <button
          className="mb-4 flex items-center text-gray-600 hover:text-gray-800"
          onClick={() => navigate("/dashboard")}
        >
          <FaArrowLeft className="mr-2" /> Back to Dashboard
        </button>
        
        <div className="bg-white shadow-md rounded-lg overflow-hidden">
          <div className="p-6">
            <div className="flex justify-between items-center mb-6">
              <h2 className="text-2xl font-bold text-gray-800">User Profile</h2>
              <div className="space-x-4">
                {!isEditing ? (
                  <button
                    className="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600 flex items-center"
                    onClick={() => setIsEditing(true)}
                  >
                    <FaEdit className="mr-2" /> Edit Profile
                  </button>
                ) : (
                  <button
                    className="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600"
                    onClick={handleUpdate}
                  >
                    Save Changes
                  </button>
                )}
                <button
                  className="bg-purple-500 text-white px-4 py-2 rounded hover:bg-purple-600"
                  onClick={() => setShowPasswordModal(true)}
                >
                  Change Password
                </button>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div>
                <label className="block text-gray-600">First Name</label>
                <input
                  type="text"
                  name="firstName"
                  value={user.firstName}
                  disabled={!isEditing}
                  onChange={handleChange}
                  className="w-full p-2 border rounded mt-1"
                />
              </div>

              <div>
                <label className="block text-gray-600">Last Name</label>
                <input
                  type="text"
                  name="lastName"
                  value={user.lastName}
                  disabled={!isEditing}
                  onChange={handleChange}
                  className="w-full p-2 border rounded mt-1"
                />
              </div>

              <div>
                <label className="block text-gray-600">Email</label>
                <input
                  type="email"
                  name="email"
                  value={user.email}
                  disabled
                  className="w-full p-2 border rounded mt-1 bg-gray-100"
                />
              </div>

              <div>
                <label className="block text-gray-600">Age</label>
                <input
                  type="number"
                  name="age"
                  value={user.age}
                  disabled={!isEditing}
                  onChange={handleChange}
                  className="w-full p-2 border rounded mt-1"
                />
              </div>

              <div>
                <label className="block text-gray-600">Contact Number</label>
                <input
                  type="text"
                  name="contactNumber"
                  value={user.contactNumber}
                  disabled={!isEditing}
                  onChange={handleChange}
                  className="w-full p-2 border rounded mt-1"
                />
              </div>
            </div>
          </div>

          {/* Seller Ratings */}
          <div className="border-t p-6">
            <h3 className="text-xl font-bold mb-4">Seller Ratings</h3>
            {user.totalRatings > 0 ? (
              <div className="flex items-center">
                {/* Display average rating as stars */}
                <div className="flex text-yellow-400">
                  {[...Array(5)].map((_, i) => (
                    <FaStar
                      key={i}
                      className={i < user.averageRating ? "text-yellow-400" : "text-gray-300"}
                    />
                  ))}
                </div>
                {/* Display total number of ratings in brackets */}
                <span className="ml-2 text-gray-600">
                  {user.averageRating.toFixed(1)} ({user.totalRatings} ratings)
                </span>
              </div>
            ) : (
              <p className="text-gray-500">No ratings yet</p>
            )}
          </div>

        </div>
      </div>

      {showPasswordModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h2 className="text-xl font-bold mb-4">Change Password</h2>
            <input
              type="password"
              placeholder="Current Password"
              value={password.current}
              onChange={(e) => setPassword({ ...password, current: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <input
              type="password"
              placeholder="New Password"
              value={password.new}
              onChange={(e) => setPassword({ ...password, new: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <input
              type="password"
              placeholder="Confirm New Password"
              value={password.confirm}
              onChange={(e) => setPassword({ ...password, confirm: e.target.value })}
              className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
            />
            <div className="flex space-x-3">
              <button
                onClick={handlePasswordChange}
                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200"
              >
                Change Password
              </button>
              <button
                onClick={() => setShowPasswordModal(false)}
                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-200"
              >
                Cancel
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default Profile;