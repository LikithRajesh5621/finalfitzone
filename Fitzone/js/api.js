const API_BASE = window.location.origin.includes('localhost') 
  ? 'http://localhost:5000/api' 
  : '/api';

// Centralized response/error handler
const handleResponse = async (response) => {
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.message || 'API request failed');
  }
  return response.json();
};

// Auth API
const login = async (email, password) => {
  const res = await fetch(`${API_BASE}/auth/login`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email, password }),
  });
  return handleResponse(res);
};

const register = async (userData) => {
  const res = await fetch(`${API_BASE}/auth/register`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(userData),
  });
  return handleResponse(res);
};

// Workout API
const getWorkouts = async () => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/workouts`, {
    headers: { 
      'Authorization': `Bearer ${token}`,
    },
  });
  return handleResponse(res);
};

const createWorkout = async (workoutData) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/workouts`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(workoutData),
  });
  return handleResponse(res);
};

// Nutrition API (example structure)
const logNutrition = async (nutritionData) => {
  const token = localStorage.getItem('token');
  const res = await fetch(`${API_BASE}/nutrition`, {
    method: 'POST',
    headers: { 
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${token}`,
    },
    body: JSON.stringify(nutritionData),
  });
  return handleResponse(res);
};

// Export all methods
export default {
  // Auth
  login,
  register,

  // Workouts
  getWorkouts,
  createWorkout,

  // Nutrition
  logNutrition,
};