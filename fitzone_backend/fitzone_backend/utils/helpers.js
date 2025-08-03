// Date and Time Helpers
exports.formatDate = (date = new Date()) => {
  return date.toISOString().split('T')[0]; // Returns YYYY-MM-DD
};

exports.formatDateTime = (date = new Date()) => {
  return date.toISOString().replace('T', ' ').replace(/\..+/, ''); // Returns YYYY-MM-DD HH:MM:SS
};

// String Formatting
exports.capitalize = (str) => {
  return str.charAt(0).toUpperCase() + str.slice(1).toLowerCase();
};

// Number Helpers
exports.roundToDecimal = (num, decimals = 2) => {
  return parseFloat(num.toFixed(decimals));
};

// API Response Formatter
exports.formatResponse = (success, data = null, error = null) => {
  return {
    success,
    data,
    error,
    timestamp: new Date().toISOString()
  };
};

// Validation Helpers
exports.isValidEmail = (email) => {
  const re = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return re.test(email);
};

exports.isValidPassword = (password) => {
  return password.length >= 8;
};

// Workout/Nutrition Specific
exports.calculateWorkoutVolume = (sets, reps, weight) => {
  return sets * reps * (weight || 1);
};

exports.calculateMacroCalories = (protein, carbs, fat) => {
  return {
    proteinCalories: protein * 4,
    carbCalories: carbs * 4,
    fatCalories: fat * 9,
    total: (protein * 4) + (carbs * 4) + (fat * 9)
  };
};

// Error Handling
exports.errorHandler = (res, error, statusCode = 400) => {
  console.error(error);
  return res.status(statusCode).json({
    success: false,
    error: error.message || 'An error occurred',
    timestamp: new Date().toISOString()
  });
};