require('dotenv').config();

const express = require('express');
const cors = require('cors');
const connectDB = require('./config/db');
const session = require('express-session');
const MongoStore = require('connect-mongo').default;
const path = require('path');

const itemRoutes = require('./routes/ItemRoutes');
const authRoutes = require('./routes/authRoutes');
const adminRoutes = require('./routes/adminRoutes');
const notificationRoutes = require('./routes/notificationRoutes');
const trackingRoutes = require('./routes/trackingRoutes')



const app = express();


// CORS configuration
app.use(cors({
  origin: 'http://localhost:5173',
  credentials: true
}));


// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: true }));


// Session configuration
app.use(
  session({
    secret: process.env.SESSION_SECRET,
    resave: false,
    saveUninitialized: false,

    store: MongoStore.create({
      mongoUrl: process.env.MONGODB_URL
    }),

    cookie: {
      httpOnly: true,
      secure: false,
      sameSite: 'lax',
      maxAge: 24 * 60 * 60 * 1000
    }
  })
);


// Test route
app.get('/', (req, res) => {
  res.json({
    message: 'MEWA backend is running!'
  });
});


// Start server
async function startServer() {
  await connectDB();

  app.use('/api/items', itemRoutes);

  app.use('/api/auth', authRoutes);

  app.use('/api/admin', adminRoutes);

  app.use('/api/notifications',notificationRoutes);

  app.use('/api/tracking',trackingRoutes);


  app.use(
    '/uploads',
    express.static(path.join(__dirname, 'uploads'))
  );

  const PORT = process.env.PORT || 5000;

  app.listen(PORT, () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}


startServer();