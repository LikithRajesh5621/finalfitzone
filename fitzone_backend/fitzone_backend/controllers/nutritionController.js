const Nutrition = require('../models/Nutrition');
const { formatDate } = require('../utils/helpers');

// @desc    Create a new nutrition entry
// @route   POST /api/nutrition
// @access  Private
exports.createNutritionEntry = async (req, res) => {
  try {
    const { mealName, calories, protein, carbs, fat, date } = req.body;
    
    const nutritionEntry = new Nutrition({
      userId: req.userId,
      mealName,
      calories,
      protein: protein || 0,
      carbs: carbs || 0,
      fat: fat || 0,
      date: date || Date.now()
    });

    await nutritionEntry.save();
    
    res.status(201).json({
      success: true,
      data: nutritionEntry
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get all nutrition entries for a user
// @route   GET /api/nutrition
// @access  Private
exports.getNutritionEntries = async (req, res) => {
  try {
    const { date } = req.query;
    
    let query = { userId: req.userId };
    
    if (date) {
      const startDate = new Date(date);
      startDate.setHours(0, 0, 0, 0);
      
      const endDate = new Date(date);
      endDate.setHours(23, 59, 59, 999);
      
      query.date = {
        $gte: startDate,
        $lte: endDate
      };
    }

    const nutritionEntries = await Nutrition.find(query).sort({ date: -1 });
    
    // Calculate daily totals
    const dailyTotals = {
      calories: 0,
      protein: 0,
      carbs: 0,
      fat: 0
    };

    nutritionEntries.forEach(entry => {
      dailyTotals.calories += entry.calories;
      dailyTotals.protein += entry.protein;
      dailyTotals.carbs += entry.carbs;
      dailyTotals.fat += entry.fat;
    });

    res.status(200).json({
      success: true,
      count: nutritionEntries.length,
      dailyTotals,
      data: nutritionEntries
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Update a nutrition entry
// @route   PUT /api/nutrition/:id
// @access  Private
exports.updateNutritionEntry = async (req, res) => {
  try {
    const { mealName, calories, protein, carbs, fat, date } = req.body;
    
    const nutritionEntry = await Nutrition.findOneAndUpdate(
      { _id: req.params.id, userId: req.userId },
      { mealName, calories, protein, carbs, fat, date },
      { new: true, runValidators: true }
    );

    if (!nutritionEntry) {
      return res.status(404).json({
        success: false,
        error: 'Nutrition entry not found'
      });
    }

    res.status(200).json({
      success: true,
      data: nutritionEntry
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Delete a nutrition entry
// @route   DELETE /api/nutrition/:id
// @access  Private
exports.deleteNutritionEntry = async (req, res) => {
  try {
    const nutritionEntry = await Nutrition.findOneAndDelete({
      _id: req.params.id,
      userId: req.userId
    });

    if (!nutritionEntry) {
      return res.status(404).json({
        success: false,
        error: 'Nutrition entry not found'
      });
    }

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};

// @desc    Get nutrition summary (weekly/monthly)
// @route   GET /api/nutrition/summary
// @access  Private
exports.getNutritionSummary = async (req, res) => {
  try {
    const { period } = req.query; // 'week' or 'month'
    const userId = req.userId;
    
    let startDate;
    const endDate = new Date();
    
    if (period === 'week') {
      startDate = new Date();
      startDate.setDate(startDate.getDate() - 7);
    } else if (period === 'month') {
      startDate = new Date();
      startDate.setMonth(startDate.getMonth() - 1);
    } else {
      startDate = new Date(0); // All time
    }

    const summary = await Nutrition.aggregate([
      {
        $match: {
          userId: mongoose.Types.ObjectId(userId),
          date: { $gte: startDate, $lte: endDate }
        }
      },
      {
        $group: {
          _id: { $dateToString: { format: "%Y-%m-%d", date: "$date" } },
          totalCalories: { $sum: "$calories" },
          totalProtein: { $sum: "$protein" },
          totalCarbs: { $sum: "$carbs" },
          totalFat: { $sum: "$fat" },
          entries: { $sum: 1 }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    res.status(200).json({
      success: true,
      period,
      data: summary
    });
  } catch (err) {
    res.status(400).json({
      success: false,
      error: err.message
    });
  }
};