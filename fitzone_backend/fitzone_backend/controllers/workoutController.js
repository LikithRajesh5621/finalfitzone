const Workout = require('../models/Workout');

exports.createWorkout = async (req, res) => {
  try {
    const { exercise, sets, reps, weight } = req.body;
    const workout = new Workout({
      userId: req.userId,
      exercise,
      sets,
      reps,
      weight
    });
    await workout.save();
    res.status(201).json(workout);
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

/ fitzone-backend/controllers/workoutController.js
exports.getWorkoutAnalytics = async (req, res) => {
  const workouts = await Workout.find({ userId: req.user.id })
    .sort({ date: 1 });
  res.json(workouts);
};
