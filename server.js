// server.js
require("dotenv").config();
const express = require("express");
const mongoose = require("mongoose");
const session = require("express-session");
const MongoStore = require("connect-mongo");
const bodyParser = require("body-parser");
const morgan = require("morgan");
const path = require("path");
const bcrypt = require("bcryptjs");

const Admin = require("./models/Admin");
const Partner = require("./models/Partner");
const Booking = require("./models/Booking");
const Winning = require("./models/Winning");
const Feedback = require("./models/Feedback");

const app = express();

// ===== Middleware =====
app.set("view engine", "ejs");
app.set("views", path.join(__dirname, "views"));
app.use(express.static(path.join(__dirname, "public")));
app.use(bodyParser.urlencoded({ extended: true }));
app.use(morgan("dev"));

app.use(
  session({
    secret: process.env.SESSION_SECRET || "luxurysecret",
    resave: false,
    saveUninitialized: false,
    store: MongoStore.create({
      mongoUrl: process.env.MONGO_URI,
    }),
  })
);

// ===== Database Connection =====
mongoose
  .connect(process.env.MONGO_URI, {
    useNewUrlParser: true,
    useUnifiedTopology: true,
  })
  .then(() => console.log("✅ MongoDB connected"))
  .catch((err) => console.error("❌ MongoDB error:", err));

// ===== Routes =====
app.get("/", async (req, res) => {
  const latestWinning = await Winning.find().sort({ date: -1 }).limit(1);
  res.render("index", { winning: latestWinning[0] || null });
});

// Admin login page
app.get("/login", (req, res) => {
  res.render("login");
});

// Feedback
app.post("/feedback", async (req, res) => {
  await Feedback.create({ name: req.body.name, message: req.body.message });
  res.redirect("/");
});

// ===== 404 =====
app.use((req, res) => {
  res.status(404).send("Page not found");
});

// ===== Start Server =====
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
});
