
import express from "express";
import cors from "cors";
import petsRoutes from "./routes/pets.js";

const app = express();

const allowedOrigins = [
  "http://localhost:5173",
  "https://pet-shelter-rho.vercel.app"
];

app.use(cors({
  origin: allowedOrigins
}));

app.use(express.json());

app.get("/", (req, res) => {
  res.json({ message: "Pet Shelter API is running" });
});

app.use("/api/pets", petsRoutes);

export default app;
