require("dotenv").config();
const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const session = require("express-session");
const passport = require("./config/passport");
const connectDB = require("./config/db");

connectDB();

const app = express();
const server = http.createServer(app);
const io = new Server(server);

// Middleware
app.use(express.json());
app.use(
  session({
    secret: process.env.SESSION_SECRET || "your-session-secret",
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 hours
  })
);

// Passport middleware
app.use(passport.initialize());
app.use(passport.session());

// Serve static files
app.use(express.static("public"));

// Routes
app.use("/api/auth", require("./routes/authRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));

// Redirect root to frontend
app.get("/", (req, res) => {
  res.redirect("/index.html");
});

// Socket.IO for real-time location tracking
io.on("connection", (socket) => {
  console.log("User connected:", socket.id);

  // Join order room for real-time updates
  socket.on("join-order", (orderId) => {
    socket.join(orderId);
    console.log(`Socket ${socket.id} joined order: ${orderId}`);
  });

  // Provider sends location update
  socket.on("location-update", (data) => {
    // Broadcast to all users tracking this order
    io.to(data.orderId).emit("provider-location", {
      latitude: data.latitude,
      longitude: data.longitude,
      timestamp: new Date()
    });
  });

  // Status update
  socket.on("status-update", (data) => {
    io.to(data.orderId).emit("order-status", {
      status: data.status,
      timestamp: new Date()
    });
  });

  socket.on("disconnect", () => {
    console.log("User disconnected:", socket.id);
  });
});

server.listen(process.env.PORT, () =>
  console.log(`Server running on port ${process.env.PORT}`)
);
