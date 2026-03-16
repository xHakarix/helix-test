const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const userRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const searchRoutes = require('./routes/search');
const adminRoutes = require('./routes/admin');
const profileRoutes = require('./routes/profile');

app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);
app.use('/admin', adminRoutes);
app.use('/profile', profileRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', version: '1.0.0' });
});

app.listen(4000, () => {
  console.log('Server running on port 4000');
});
