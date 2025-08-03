const mongoose = require('mongoose');

const workoutSchema = new mongoose.Schema({
  userEmail: { type: String, required: true },
  date: {
    type: String,
    default: () => {
      const d = new Date();
      return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
    }
  },
  exercises: [
    {
      name: String,
      sets: Number,
      reps: Number,
      weight: Number
    }
  ]
});

module.exports = mongoose.model('Workout', workoutSchema);
