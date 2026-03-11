import { useState, useEffect } from "react";
import axios from "axios";
import Navbar from "../components/Navbar";

const DeliverItemsPage = () => {
    const [pendingOrders, setPendingOrders] = useState([]);
    const [otp, setOtp] = useState("");
    const [selectedOrderId, setSelectedOrderId] = useState(null);
    const [error, setError] = useState("");
    const [successMessage, setSuccessMessage] = useState("");

    const fetchPendingOrders = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.get("/api/orders/getpending", {
                headers: { Authorization: `Bearer ${token}` },
            });
            setPendingOrders(response.data);
        } catch (err) {
            console.error("Error fetching pending orders:", err);
            setError("Failed to fetch pending orders");
        }
    };

    const handleCloseTransaction = async () => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(
                "/api/orders/closetransaction",
                { transactionId: selectedOrderId, otpEntered: otp },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessMessage(response.data.message);
            setOtp("");
            setSelectedOrderId(null);
            fetchPendingOrders();
        } catch (error) {
            setError(error.response?.data.message || "Error closing transaction");
            setSuccessMessage("");
            setSelectedOrderId(null);
            fetchPendingOrders();
        }
    };

    const handleCancelOrder = async (orderId) => {
        try {
            const token = localStorage.getItem("token");
            const response = await axios.post(
                "/api/orders/cancel",
                { transactionId: orderId },
                { headers: { Authorization: `Bearer ${token}` } }
            );
            setSuccessMessage(response.data.message);
            fetchPendingOrders();
        } catch (error) {
            setError(error.response?.data.message || "Error cancelling order");
        }
    };

    const handleOtpChange = (e) => {
        setOtp(e.target.value);
    };

    useEffect(() => {
        fetchPendingOrders();
    }, []);

    return (
        <div className="min-h-screen bg-gray-100 py-8">
            <Navbar />
            <div className="max-w-6xl mx-auto px-4 py-8 mt-12">
                <h1 className="text-3xl font-bold mb-8 text-gray-800">Deliver Items</h1>

                {successMessage && (
                    <div className="bg-green-100 border border-green-400 text-green-700 px-4 py-3 rounded mb-6">
                        {successMessage}
                    </div>
                )}

                {error && (
                    <div className="bg-red-100 border border-red-400 text-red-700 px-4 py-3 rounded mb-6">
                        {error}
                    </div>
                )}

                <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
                    {pendingOrders.length > 0 ? (
                        pendingOrders.map((order) => (
                            <div key={order._id} className="bg-white rounded-lg shadow-md overflow-hidden border border-gray-200">
                                <div className="p-6">
                                    <div className="space-y-4">
                                        <div>
                                            <h3 className="font-semibold text-lg text-gray-800">{order.itemId.name}</h3>
                                            <p className="text-2xl font-bold text-green-600">₹{order.itemId.price}</p>
                                        </div>

                                        <div className="space-y-2">
                                            <p className="text-gray-600">
                                                Buyer: <span className="font-medium text-gray-800">{order.buyerId.firstName} {order.buyerId.lastName}</span>
                                            </p>
                                            <p className="text-gray-600">
                                                Contact Number: <span className="font-medium text-gray-800">{order.buyerId.contactNumber}</span>
                                            </p>
                                            <p className="text-gray-600">
                                                Email: <span className="font-medium text-gray-800">{order.buyerId.email}</span>
                                            </p>
                                        </div>

                                        <div className="flex space-x-2">
                                            <button
                                                onClick={() => setSelectedOrderId(order._id)}
                                                className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                                            >
                                                Close Transaction
                                            </button>
                                            <button
                                                onClick={() => handleCancelOrder(order._id)}
                                                className="flex-1 bg-red-600 text-white py-2 px-4 rounded-lg hover:bg-red-700 transition-colors duration-200"
                                            >
                                                Cancel Order
                                            </button>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))
                    ) : (
                        <div className="col-span-full text-center py-12 bg-gray-50 rounded-lg">
                            <p className="text-gray-600">No pending orders to deliver</p>
                        </div>
                    )}
                </div>

                {selectedOrderId && (
                    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4">
                        <div className="bg-white rounded-lg p-6 max-w-md w-full">
                            <h2 className="text-xl font-bold mb-4">Enter OTP</h2>
                            <input
                                type="text"
                                placeholder="Enter OTP"
                                value={otp}
                                onChange={handleOtpChange}
                                className="w-full px-4 py-2 border rounded-lg mb-4 focus:ring-2 focus:ring-blue-500 focus:border-blue-500 outline-none"
                            />
                            <div className="flex space-x-3">
                                <button
                                    onClick={handleCloseTransaction}
                                    className="flex-1 bg-blue-600 text-white py-2 px-4 rounded-lg hover:bg-blue-700 transition-colors duration-200"
                                >
                                    Close Transaction
                                </button>
                                <button
                                    onClick={() => {
                                        setSelectedOrderId(null);
                                        setOtp("");
                                    }}
                                    className="flex-1 bg-gray-200 text-gray-800 py-2 px-4 rounded-lg hover:bg-gray-300 transition-colors duration-200"
                                >
                                    Cancel
                                </button>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default DeliverItemsPage;
