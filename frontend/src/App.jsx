import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { Navigate, Outlet } from "react-router-dom";
import { Helmet } from "react-helmet";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Dashboard from "./pages/Dashboard";
import Profile from "./pages/Profile";
import SellItems from "./pages/SellItems";
import SearchItems from "./pages/SearchItems";
import CartPage from "./pages/CartPage";
import ItemsPage from "./pages/ItemsPage";
import OrdersHistory from "./pages/OrderHistory";
import DeliverItemsPage from "./pages/DeliverItems";
import ChatBot from "./pages/ChatBot";

const PrivateRoute = () => {
  const token = localStorage.getItem("token");
  return token ? <Outlet /> : <Navigate to="/" />;
};

function App() {
  return (
  <>
    <Helmet>
      <title>Buy-Sell Portal</title>
      <meta name="description" content="A marketplace app for buying and selling items" />
    </Helmet>
    <Router>
      <Routes>
        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route element={<PrivateRoute />}>
          <Route path="/dashboard" element={<Dashboard />} />
          <Route path="/profile" element={<Profile />} />
          <Route path="/sell-items" element={<SellItems />} />
          <Route path="/search" element={<SearchItems />} />
          <Route path="/items/:itemId" element={<ItemsPage />} />
          <Route path="/cart" element={<CartPage />} />
          <Route path="/orders" element={<OrdersHistory />} />
          <Route path="/deliver" element={<DeliverItemsPage />} />
          <Route path="/chat" element={<ChatBot />} />
        </Route>
      </Routes>
    </Router>
  </>
  )
}

export { PrivateRoute };
export default App;
