import axios from 'axios';
import User from '../models/User.js';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import xml2js from 'xml2js';
import dotenv from "dotenv";

dotenv.config();

const secretKey = process.env.ReCaptcha_Key;
const recaptchaUrl = `https://www.google.com/recaptcha/api/siteverify`;

const registerUser = async (req, res) => {
  try {
    const { firstName, lastName, email, age, contactNumber, password , recaptchaResponse} = req.body;
    
    const recaptchaVerification = await axios.post(recaptchaUrl, null, {
      params: {
        secret: secretKey,
        response: recaptchaResponse,
      },
    });
      const { success } = recaptchaVerification.data;
      console.log("reCAPTCHA verification success:", success);
    
      if (!success) {
        return res.status(400).json({ success: false, message: "reCAPTCHA verification failed" });
      }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists" });
    }
    const hashedPassword = await bcrypt.hash(password, 10);
    const newUser = new User({
      firstName, lastName, email, age, contactNumber, password: hashedPassword, cartItems: []
    });

    await newUser.save();
    res.status(201).json({ message: "User registered successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error in registration", error });
  }
};

const loginUser = async (req, res) => {
  const { email, password, recaptchaResponse } = req.body;
  
  try { 
  const recaptchaVerification = await axios.post(recaptchaUrl, null, {
    params: {
      secret: secretKey,
      response: recaptchaResponse,
    },
  });
    const { success } = recaptchaVerification.data;
    console.log("reCAPTCHA verification success:", success);
  
    if (!success) {
      return res.status(400).json({ success: false, message: "reCAPTCHA verification failed" });
    }

    const user = await User.findOne({ email });
    if (!user) return res.status(401).json({ message: "Invalid email or password" });

    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) return res.status(401).json({ message: "Invalid email or password" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    res.status(200).json({ token, user: { id: user._id, email: user.email } });
  } catch (error) {
    console.log("Error in login:", error);
    res.status(500).json({ message: "Error in login", error });
  }
};

const getUserProfile = async (req, res) => {
  try {
    console.log("User ID extracted from token:", req.user.id);
    const user = await User.findById(req.user.id).select('-password');
    if (!user) return res.status(404).json({ message: "User not found" });
    res.status(200).json(user);
  } catch (error) {
    console.log("Error in getting user profile:", error);
    res.status(500).json({ message: "Error in getting user profile", error });
  }
};

const updateProfile = async (req, res) => {
  try {
    const { firstName, lastName, age, contactNumber } = req.body;
    const user = await User.findById(req.user.id);

    if (!user) {
      return res.status(404).json({ message: "User not found" });
    }

    user.firstName = firstName;
    user.lastName = lastName;
    user.age = age;
    user.contactNumber = contactNumber;
    
    await user.save();
    res.json({ message: "Profile updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

const changePassword = async (req, res) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id);

    const isMatch = await bcrypt.compare(currentPassword, user.password);
    if (!isMatch) {
      return res.status(400).json({ message: "Current password is incorrect" });
    }

    user.password = await bcrypt.hash(newPassword, 10);
    await user.save();
    res.json({ message: "Password updated successfully" });
  } catch (error) {
    res.status(500).json({ message: "Server Error" });
  }
};

const casLogin = async (req, res) => {
  try {
    const ticket = req.query.ticket;
    const serviceUrl = process.env.SERVICE_URL; // Your callback URL
    const cas_url = process.env.CAS_VALIDATE_URL; // CAS server URL
    const frontend = process.env.FRONTEND_URL;

    if (!ticket) {
      return res.status(400).json({ message: "No CAS ticket provided" });
    }

    const validationUrl = `${cas_url}/serviceValidate?ticket=${ticket}&service=${encodeURIComponent(serviceUrl)}`;
    
    // Add format=json to get JSON response instead of XML
    const validationUrlWithJson = `${validationUrl}&format=json`;
    
    const response = await axios.get(validationUrlWithJson, {
      headers: { 
        "Accept": "application/json",
        "Content-Type": "application/x-www-form-urlencoded" 
      },
    });

    // Log the raw response
    // console.log('Raw response:', response.data);

    const u_email = response.data.serviceResponse.authenticationSuccess.user;

    console.log('Email:', u_email);
    
    // Check if user exists
    let user = await User.findOne({ email: u_email });
    
    if (!user) {
      // Create new user with available information
      user = new User({
        firstName: "SSO",
        lastName: "User",
        email: u_email,
        age : 18,
        contactNumber : 0,
        password: u_email,
      });
      
      await user.save();
    }
    
    console.log('Email:', u_email);
    // Generate JWT token
    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET);

    // Redirect to frontend with token
    console.log("Token:", token);
    console.log("Frontend:", frontend);

    return res.send(`
      <script>
        window.opener.postMessage({ 
          token: "${token}",
          success: true 
        }, "${frontend}");
        window.close();
      </script>
    `);

  } catch (error) {
    console.error('CAS Login Error:', error);
    return res.status(500).json({ message: "Server Error" });
  } 
};

export { registerUser, loginUser , getUserProfile, updateProfile , changePassword, casLogin };
