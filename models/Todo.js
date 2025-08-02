// models/Todo.js
const mongoose = require('mongoose');

const todoSchema = new mongoose.Schema({
  userId: mongoose.Schema.Types.ObjectId,
  title: String,
  description: String,
  status: { type: String, enum: ['pending', 'completed'], default: 'pending' },
  date: Date
});

module.exports = mongoose.model('Task', todoSchema); // It's still "Task" here
