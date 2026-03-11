import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import ReCAPTCHA from 'react-google-recaptcha';

const recaptchaSiteKey = import.meta.env.VITE_RECAPTCHA_SITE_KEY || "";
const ssoLoginUrl = import.meta.env.VITE_SSO_LOGIN_URL || "";
const ssoServiceUrl = import.meta.env.VITE_SSO_SERVICE_URL || "";

const Login = () => {
  const navigate = useNavigate();
  const [recaptchaValue, setRecaptchaValue] = useState(null);
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [setChildWindow] = useState(null);

  useEffect(() => {
    // Listen for token from the SSO login window
    const receiveMessage = (event) => {
      console.log("Received event:", event);
      if (event.origin !== "http://localhost:5000") return; // Adjust for production
      if (event.data.token) {
        console.log("Token received:", event.data.token);
        localStorage.setItem("token", event.data.token);
        navigate("/dashboard");
      }
    };

    window.addEventListener("message", receiveMessage, false);
    return () => window.removeEventListener("message", receiveMessage);
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!recaptchaValue) {
      alert("Please complete the reCAPTCHA!");
      return;
    }

    try {
      const response = await axios.post("/api/auth/login", {
        ...formData,
        recaptchaResponse: recaptchaValue,
      });
      localStorage.setItem("token", response.data.token);
      alert("Login successful!");
      navigate("/dashboard");
    } catch (error) {
      if (error.response) {
        if (error.response.status === 400) {
          alert("reCAPTCHA verification failed. Please try again.");
        } else if (error.response.status === 401) {
          alert("Invalid credentials. Please try again.");
        } else {
          alert(`Unexpected error: ${error.response.data.message || "Please try again later."}`);
        }
      } else {
        alert("Network error. Please check your connection.");
      }
    }
  };

  const handleSSOLogin = async () => {
    if (!ssoLoginUrl || !ssoServiceUrl) {
      alert("SSO login is not configured for this deployment.");
      return;
    }

    const newwindow = window.open(
      `${ssoLoginUrl}?service=${encodeURIComponent(ssoServiceUrl)}`,
      "SSO Login",
      "height=570,width=570"
    );
    setChildWindow(newwindow);
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-green-400">
      <div className="p-8 rounded-lg shadow-lg w-1/3 bg-white">
        <h1 className="text-2xl font-bold mb-6 text-center">
          Login
        </h1>
        <form onSubmit={handleSubmit} className="space-y-4 flex flex-col">
          <input
            type="email"
            name="email"
            placeholder="Email"
            onChange={handleChange}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <input
            type="password"
            name="password"
            placeholder="Password"
            onChange={handleChange}
            required
            className="w-full p-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          {/* Google reCAPTCHA Widget */}
          <ReCAPTCHA
            className="w-full p-3 rounded-lg focus:outline-none"
            sitekey={recaptchaSiteKey}
            onChange={(value) => setRecaptchaValue(value)}
          />
          <button
            type="submit"
            className="w-full bg-blue-500 text-white py-3 rounded-lg hover:bg-blue-600 transition duration-300"
          >
            Login
          </button>
          {ssoLoginUrl && ssoServiceUrl && (
            <button 
              className="w-full bg-yellow-500 text-white py-3 rounded-lg hover:bg-yellow-600 transition duration-300"
              onClick={handleSSOLogin}>
              Login with SSO
            </button>
          )}
        </form>
        <p className="text-center mt-4">
          Dont have an account?{" "}
          <a href="/register" className="text-blue-500 font-semibold hover:underline">
            Register here
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;
