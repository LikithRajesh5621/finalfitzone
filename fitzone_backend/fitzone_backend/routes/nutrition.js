const express = require('express');
const router = express.Router();
const Nutrition = require('../models/Nutrition');
const auth = require('../middleware/auth'); // For protected routes

// @route   GET api/nutrition/meals
// @desc    Get all meals for logged-in user
// @access  Private
router.get('/meals', auth, async (req, res) => {
  try {
    const meals = await Nutrition.find({ user: req.user.id })
                              .sort({ date: -1 });
    res.json(meals);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   POST api/nutrition/meals
// @desc    Add new meal
// @access  Private
router.post('/meals', auth, async (req, res) => {
  const { name, calories, protein, carbs, fat, mealTime } = req.body;

  try {
    const newMeal = new Nutrition({
      user: req.user.id,
      name,
      calories,
      protein,
      carbs, 
      fat,
      mealTime,
      date: new Date()
    });

    const meal = await newMeal.save();
    res.json(meal);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   PUT api/nutrition/meals/:id
// @desc    Update meal
// @access  Private
router.put('/meals/:id', auth, async (req, res) => {
  const { name, calories, protein, carbs, fat, mealTime } = req.body;

  // Build meal object
  const mealFields = {};
  if (name) mealFields.name = name;
  if (calories) mealFields.calories = calories;
  if (protein) mealFields.protein = protein;
  if (carbs) mealFields.carbs = carbs;
  if (fat) mealFields.fat = fat;
  if (mealTime) mealFields.mealTime = mealTime;

  try {
    let meal = await Nutrition.findById(req.params.id);

    if (!meal) {
      return res.status(404).json({ msg: 'Meal not found' });
    }

    // Verify user owns the meal
    if (meal.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    meal = await Nutrition.findByIdAndUpdate(
      req.params.id,
      { $set: mealFields },
      { new: true }
    );

    res.json(meal);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   DELETE api/nutrition/meals/:id
// @desc    Delete meal
// @access  Private
router.delete('/meals/:id', auth, async (req, res) => {
  try {
    const meal = await Nutrition.findById(req.params.id);

    if (!meal) {
      return res.status(404).json({ msg: 'Meal not found' });
    }

    // Verify user owns the meal
    if (meal.user.toString() !== req.user.id) {
      return res.status(401).json({ msg: 'Not authorized' });
    }

    await Nutrition.findByIdAndRemove(req.params.id);
    res.json({ msg: 'Meal removed' });
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

// @route   GET api/nutrition/summary
// @desc    Get nutrition summary for today
// @access  Private
router.get('/summary', auth, async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const meals = await Nutrition.find({
      user: req.user.id,
      date: { $gte: today }
    });

    const summary = {
      calories: meals.reduce((acc, meal) => acc + meal.calories, 0),
      protein: meals.reduce((acc, meal) => acc + meal.protein, 0),
      carbs: meals.reduce((acc, meal) => acc + meal.carbs, 0),
      fat: meals.reduce((acc, meal) => acc + meal.fat, 0),
      mealCount: meals.length
    };

    res.json(summary);
  } catch (err) {
    console.error(err.message);
    res.status(500).send('Server Error');
  }
});

module.exports = router;