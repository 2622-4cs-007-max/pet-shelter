import express from "express";
import cors from "cors";
import petsRoutes from "./routes/pets.js";

const app = express();

const allowedOrigins = process.env.FRONTEND_URL
  ? process.env.FRONTEND_URL.split(",").map((url) => url.trim())
  : ["http://localhost:5173"];

app.use(cors({
  origin: (origin, callback) => {
    // Allow tools such as Thunder Client that do not send an Origin header.
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  }
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Pet Shelter API is running" });
});

app.use("/api/pets", petsRoutes);

export default app;