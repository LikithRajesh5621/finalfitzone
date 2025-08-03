const mongoose = require('mongoose');

const mealSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  date: {
    type: String,
    required: true,
    default: () => {
      const d = new Date();
      return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    }
  },
  name: String,
  time: String,
  description: String,
  calories: Number,
  protein: Number,
  carbs: Number,
  fats: Number
});

module.exports = mongoose.model('Meal', mealSchema);
