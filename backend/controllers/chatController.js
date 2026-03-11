import dotenv from "dotenv";
dotenv.config();

import { GoogleGenerativeAI } from "@google/generative-ai";

const API_KEY = process.env.GEMINI_API_KEY;


// Endpoint to handle user queries
const chatBot =  async (req, res) => {
    try {
        const { message , conversationHistory} = req.body;

        const context = conversationHistory.map(msg => `${msg.sender}: ${msg.text}`).join("\n");

        // Use the combined context with the new message for the model's input
        const content = `${context}\nuser: ${message}`;

        const genAI = new GoogleGenerativeAI(API_KEY); // Replace with your actual API key
        const model = genAI.getGenerativeModel({ model: "gemini-1.5-flash" });

        const result = await model.generateContent(content);
        console.log("Response:", result.response.text());

        res.json({ response: result.response.text().replace(/^bot: /i, "") });
    } catch (error) {
        console.log("Error in chatBot controller:", error);
        res.status(500).json({ error: error.message });
    }
};

export { chatBot };