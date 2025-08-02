const mongoose = require('mongoose');
const userSchema = new mongoose.Schema({
  username: String,
  password: String, // Note: as per your requirement, no encryption
  email: String
});
module.exports = mongoose.model('User', userSchema);
