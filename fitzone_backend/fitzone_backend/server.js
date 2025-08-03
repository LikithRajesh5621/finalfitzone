const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const bcrypt = require('bcrypt');
const path = require('path');

const User = require('./models/User');
const Workout = require('./models/Workout');
const Nutrition = require('./models/Nutrition');
const Meal = require('./models/Meal');

const app = express();
app.use(cors());
app.use(express.json());

// MongoDB Connection
mongoose.connect('mongodb://127.0.0.1:27017/fitzoneDB', {
  useNewUrlParser: true,
  useUnifiedTopology: true
}).then(() => console.log("✅ MongoDB Connected"))
  .catch(err => console.error("❌ MongoDB Error:", err));

// ========== API ROUTES ========== //

// 👉 REGISTER USER
app.post('/api/users', async (req, res) => {
  try {
    const { password, ...rest } = req.body;
    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ ...rest, password: hashedPassword });
    await user.save();
    res.status(201).json({ message: 'User registered successfully' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 👉 LOGIN USER
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const user = await User.findOne({ email });
    if (!user) return res.status(400).json({ error: "User not found" });
    const match = await bcrypt.compare(password, user.password);
    if (!match) return res.status(400).json({ error: "Incorrect password" });

    res.status(200).json({
      message: "Login successful",
      user: {
        name: user.name,
        email: user.email
      },
      token: "dummy-token"
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 UPDATE USER PROFILE WITH CALORIES & MACROS
app.put('/api/users/:email', async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email);
    const userData = req.body;

    const birth = new Date(userData.birthdate);
    const today = new Date();
    const age = birth instanceof Date && !isNaN(birth)
      ? today.getFullYear() - birth.getFullYear()
      : 25;

    const { gender, height, weight, fitnessGoal, activityLevel } = userData;

    // BMR calculation
    let BMR = 1500;
    if (height && weight && age) {
      BMR = gender === "male"
        ? 10 * weight + 6.25 * height - 5 * age + 5
        : 10 * weight + 6.25 * height - 5 * age - 161;
    }

    const activityFactor = {
      sedentary: 1.2,
      light: 1.375,
      moderate: 1.55,
      active: 1.725,
      "very-active": 1.9
    }[activityLevel] || 1.2;

    let calorieGoal = Math.round(BMR * activityFactor);
    if (fitnessGoal === "weight-loss") calorieGoal -= 500;
    else if (fitnessGoal === "muscle-gain") calorieGoal += 300;

    const proteinGoal = Math.round(weight * 2);
    const fatGoal = Math.round(weight * 1);
    const carbsGoal = Math.round((calorieGoal - (proteinGoal * 4 + fatGoal * 9)) / 4);

    Object.assign(userData, {
      calorieGoal,
      proteinGoal,
      fatGoal,
      carbsGoal
    });

    const updatedUser = await User.findOneAndUpdate({ email }, userData, { new: true });
    if (!updatedUser) return res.status(404).json({ error: "User not found" });

    res.json({ message: "Profile updated", user: updatedUser });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 👉 FETCH USER BY EMAIL
app.get('/api/users/:email', async (req, res) => {
  try {
    const email = decodeURIComponent(req.params.email);
    const user = await User.findOne({ email });
    if (!user) return res.status(404).json({ error: "User not found" });
    res.json(user);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 👉 WORKOUT ROUTES
app.post('/api/workouts', async (req, res) => {
  try {
    const workout = new Workout(req.body);
    await workout.save();
    res.status(201).json({ message: 'Workout saved' });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.get('/api/workouts/:email', async (req, res) => {
  try {
    const workouts = await Workout.find({ userEmail: req.params.email });
    res.json(workouts);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.put('/api/workouts/:id', async (req, res) => {
  try {
    const updated = await Workout.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

app.delete('/api/workouts/:id', async (req, res) => {
  try {
    await Workout.findByIdAndDelete(req.params.id);
    res.json({ message: "Workout deleted" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 👉 MEAL ROUTES
app.get('/api/meals/:email/:date', async (req, res) => {
  try {
    const meals = await Meal.find({ userEmail: req.params.email, date: req.params.date });
    res.json(meals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/meals/:email/all', async (req, res) => {
  try {
    const meals = await Meal.find({ userEmail: req.params.email });
    res.json(meals);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/meals', async (req, res) => {
  try {
    const meal = new Meal(req.body);
    await meal.save();
    res.status(201).json(meal);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.put('/api/meals/:id', async (req, res) => {
  try {
    const updated = await Meal.findByIdAndUpdate(req.params.id, req.body, { new: true });
    res.json(updated);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.delete('/api/meals/:id', async (req, res) => {
  try {
    await Meal.findByIdAndDelete(req.params.id);
    res.json({ message: 'Meal deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// 👉 Serve Frontend Files
app.use(express.static(path.join(__dirname, 'Fitzone')));

// START SERVER
const PORT = 5000;
app.listen(PORT, () => {
  console.log(`🚀 Server running at http://localhost:${PORT}`);
});
