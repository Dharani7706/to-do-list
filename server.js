const express = require('express');
const mongoose = require('mongoose');
const session = require('express-session');
const path = require('path');
const User = require('./models/User');
const Task = require('./models/Todo'); // ✅ updated line

const app = express();
mongoose.connect('mongodb://localhost:27017/todo-app');

app.use(express.static('public'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(session({ secret: 'secret-key', resave: false, saveUninitialized: true }));

// Serve HTML pages
app.get('/', (req, res) => res.sendFile(path.join(__dirname, 'views/login.html')));
app.get('/register', (req, res) => res.sendFile(path.join(__dirname, 'views/register.html')));
app.get('/forget', (req, res) => res.sendFile(path.join(__dirname, 'views/forget.html')));
app.get('/dashboard', (req, res) => {
  if (req.session.userId) {
    res.sendFile(path.join(__dirname, 'public/dashboard.html'));
  } else {
    res.redirect('/');
  }
});

// Auth routes
app.post('/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username, password });
  if (user) {
    req.session.userId = user._id;
    res.redirect('/dashboard');
  } else {
    res.send('Invalid credentials');
  }
});

app.post('/register', async (req, res) => {
  const { username, email, password } = req.body;
  const existing = await User.findOne({ username });
  if (existing) return res.send('User already exists');
  await User.create({ username, email, password });
  res.redirect('/');
});

app.post('/forget', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ username });
  if (!user) return res.send('User not found');
  user.password = password;
  await user.save();
  res.redirect('/');
});

app.get('/forget', (req, res) => {
  res.sendFile(path.join(__dirname, 'views/forget.html'));
});

// Task routes
app.post('/task/create', async (req, res) => {
  const { title, description, date } = req.body;
  await Task.create({ userId: req.session.userId, title, description, date });
  res.sendStatus(200);
});

app.post('/task/update/:id', async (req, res) => {
  const { title, description, status, date } = req.body;
  await Task.findByIdAndUpdate(req.params.id, { title, description, status, date });
  res.sendStatus(200);
});

app.delete('/task/delete/:id', async (req, res) => {
  await Task.findByIdAndDelete(req.params.id);
  res.sendStatus(200);
});

app.get('/tasks', async (req, res) => {
  const { status, sort = 'date', order = 'asc' } = req.query;
  const sortOrder = order === 'desc' ? -1 : 1;
  const filter = { userId: req.session.userId };
  if (status) filter.status = status;
  const tasks = await Task.find(filter).sort({ [sort]: sortOrder });
  res.json(tasks);
});

app.listen(3000, () => console.log('✅ Server running at http://localhost:3000'));
