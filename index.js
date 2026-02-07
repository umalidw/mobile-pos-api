const express = require("express");
const authRoutes = require("./routes/authRoutes");
const dotenv = require("dotenv");
const connectDB = require("./config/db");
const cors = require("cors");

dotenv.config();
connectDB();

const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());
app.use("/api/v1/auth", authRoutes);

//Root route

app.get("/", (req, res) => {
  res
    .status(200)
    .json({ message: "Express Mongodb MVC API", version: "1.0.0" });
});

app.use((error, res, next) => {
  console.error(error.stack);
  res.status(500).json({
    status: false,
    message: "Sever error",
    error: error.message,
  });
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
