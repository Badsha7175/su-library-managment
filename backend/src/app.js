const express = require('express');
const cors = require('cors');
require('dotenv').config();

// রাউট ফাইল ইমপোর্ট করা
const authRoutes = require('./routes/authRoutes');

const app = express();

// মিডলওয়্যার
app.use(cors());
app.use(express.json()); // JSON বডি পার্স করার জন্য আবশ্যক

// মূল এপিআই রাউট মাউন্ট করা
app.use('/api/auth', authRoutes);

// হেলথ চেক রাউট
app.get('/api/health', (req, res) => {
  res.json({ status: 'SU Library Backend is active and running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);

  const bookRoutes = require('./routes/bookRoutes');

// authRoutes-এর ঠিক নিচে যোগ করুন:
app.use('/api/books', bookRoutes);

const express = require('express');
const cors = require('cors');
require('dotenv').config();

const authRoutes = require('./routes/authRoutes');
const bookRoutes = require('./routes/bookRoutes');
const borrowRoutes = require('./routes/borrowRoutes'); // এটি ইমপোর্ট করুন

const app = express();

app.use(cors());
app.use(express.json());

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/books', bookRoutes);
app.use('/api/borrow', borrowRoutes); // এটি মাউন্ট করুন

app.get('/api/health', (req, res) => {
  res.json({ status: 'SU Library Backend is active and running!' });
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running at http://localhost:${PORT}`);
});

});