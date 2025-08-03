const mongoose = require('mongoose');

const nutritionSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: String,
  meals: [
    {
      name: String,
      time: String,              // e.g., "08:30 AM"
      description: String,       // e.g., "Oats with banana"
      calories: Number,
      protein: Number,
      carbs: Number,
      fats: Number
    }
  ]
});

module.exports = mongoose.model('Nutrition', nutritionSchema);
