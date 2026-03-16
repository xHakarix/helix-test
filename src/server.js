const express = require('express');
const app = express();

app.use(express.json());
app.use(express.urlencoded({ extended: true }));

const userRoutes = require('./routes/users');
const authRoutes = require('./routes/auth');
const searchRoutes = require('./routes/search');
const adminRoutes = require('./routes/admin');
const profileRoutes = require('./routes/profile');
const fileRoutes = require('./routes/files');
const paymentRoutes = require('./routes/payments');
const commentRoutes = require('./routes/comments');
const exportRoutes = require('./routes/export');
const { authenticate } = require('./middleware/auth');

app.use('/api/users', userRoutes);
app.use('/api/auth', authRoutes);
app.use('/api/search', searchRoutes);
app.use('/admin', adminRoutes);
app.use('/profile', profileRoutes);
app.use('/api/files', fileRoutes);
app.use('/api/payments', authenticate, paymentRoutes);
app.use('/api/comments', commentRoutes);
app.use('/api/export', authenticate, exportRoutes);

app.get('/', (req, res) => {
  res.json({ status: 'ok', version: '2.0.0' });
});

app.listen(4000, () => {
  console.log('Server running on port 4000');
});
// trigger
// trigger2
// trigger3
// real scan
// real scan 2
// scan3
