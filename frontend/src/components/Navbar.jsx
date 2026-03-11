import { Link } from "react-router-dom";

const Navbar = () => {
return (
    <nav className="bg-blue-500 text-white p-4 fixed top-0 w-full shadow-md z-50">
        <div className="container mx-auto flex justify-between items-center">
            <Link to="/dashboard" className="text-xl font-bold">Buy-Sell Portal</Link>
            <div className="space-x-2">
                <Link to="/profile" className="hover:bg-blue-700 p-2 rounded">Profile</Link>
                <Link to="/search" className="hover:bg-blue-700 p-2 rounded">Search Items</Link>
                <Link to="/cart" className="hover:bg-blue-700 p-2 rounded">Cart</Link>
                <Link to="/sell-items" className="hover:bg-blue-700 p-2 rounded">Sell Items</Link>
                <Link to="/orders" className="hover:bg-blue-700 p-2 rounded">Orders History</Link>
                <Link to="/deliver" className="hover:bg-blue-700 p-2 rounded">Deliver Items</Link>
                <Link to="/chat" className="hover:bg-blue-700 p-2 rounded">Chat Support</Link>
                <button
                    onClick={() => {
                        localStorage.clear();
                        window.location.href = "/";
                    }}
                    className="bg-red-500 hover:bg-red-700 px-4 p-2 rounded"
                >
                    Logout
                </button>
            </div>
        </div>
    </nav>
);
};

export default Navbar;
