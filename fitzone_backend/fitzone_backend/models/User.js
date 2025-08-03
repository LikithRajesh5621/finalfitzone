const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  email: { type: String, unique: true, required: true },
  password: { type: String, required: true },

  // Profile Details
  gender: String,
  birthdate: String,

  // Fitness Goals
  weightGoal: Number,
  activityLevel: String,
  fitnessGoal: String,

  // Body Measurements
  height: Number,
  weight: Number,
  waist: Number,
  chest: Number,

  // Nutrition Goals
  calorieGoal: Number,
  proteinGoal: Number,
  carbsGoal: Number,
  fatGoal: Number,

  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('User', userSchema);
