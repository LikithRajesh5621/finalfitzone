document.addEventListener("DOMContentLoaded", async () => {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) return window.location.href = "login.html";

  document.getElementById("username").textContent = user.name || "User";
  document.getElementById("currentDate").textContent = new Date().toLocaleDateString('en-US', {
    weekday: 'long', year: 'numeric', month: 'long', day: 'numeric'
  });

  try {
    const [workoutRes, mealRes] = await Promise.all([
      fetch(`http://localhost:5000/api/workouts/${user.email}`),
      fetch(`http://localhost:5000/api/meals/${user.email}/${formatDate(new Date())}`)
    ]);

    const workouts = await workoutRes.json();
    const meals = await mealRes.json();

    document.getElementById("workoutCount").textContent = workouts.length;
    if (user.weight) {
      document.getElementById("latestWeight").textContent = `${user.weight}kg`;
    }

    const todayCalories = meals.reduce((sum, m) => sum + (m.calories || 0), 0);
    document.getElementById("averageCalories").textContent = todayCalories;

    const activityList = document.getElementById("activityList");
    activityList.innerHTML = "";

    if (workouts.length > 0) {
      const lastWorkout = workouts[workouts.length - 1];
      const workoutName = lastWorkout.exercises?.[0]?.name || "Workout Session";
      const wItem = createActivityItem("Workout", workoutName, `${lastWorkout.exercises.length} exercises`, "assets/icons/workout-complete.svg");
      activityList.appendChild(wItem);
    }

    if (meals.length > 0) {
      const lastMeal = meals[meals.length - 1];
      const mItem = createActivityItem("Meal Logged", lastMeal.name, `${lastMeal.calories} kcal`, "assets/icons/meal.svg");
      activityList.appendChild(mItem);
    }

    const now = new Date();
    const currentWeek = getISOWeekNumber(now);
    const currentMonth = now.getMonth() + 1;

    const allMealsRes = await fetch(`http://localhost:5000/api/meals/${user.email}/all`);
    const allMeals = await allMealsRes.json();

    const weeklyWorkouts = workouts.filter(w => getISOWeekNumber(parseDate(w.date)) === currentWeek);
    const monthlyWorkouts = workouts.filter(w => (parseDate(w.date).getMonth() + 1) === currentMonth);

    const weeklyMeals = allMeals.filter(m => getISOWeekNumber(parseDate(m.date)) === currentWeek);
    const monthlyMeals = allMeals.filter(m => (parseDate(m.date).getMonth() + 1) === currentMonth);

    const weeklyCalories = weeklyMeals.reduce((sum, m) => sum + (m.calories || 0), 0);
    const monthlyCalories = monthlyMeals.reduce((sum, m) => sum + (m.calories || 0), 0);

    document.getElementById("weeklyWorkouts").textContent = `Workouts: ${weeklyWorkouts.length}`;
    document.getElementById("monthlyWorkouts").textContent = `Workouts: ${monthlyWorkouts.length}`;
    document.getElementById("weeklyCalories").textContent = `Calories: ${weeklyCalories}`;
    document.getElementById("monthlyCalories").textContent = `Calories: ${monthlyCalories}`;

    const weeklyCalData = getDailySums(weeklyMeals, 'calories');
    const monthlyWorkoutData = getWorkoutSumsByDate(workouts, currentMonth);

    const sortedWeekly = getSortedLabelsAndData(weeklyCalData);
    const sortedMonthly = getSortedLabelsAndData(monthlyWorkoutData);

    renderBarChart("weeklyCaloriesChart", sortedWeekly.labels, sortedWeekly.values, "Calories");
    renderBarChart("monthlyWorkoutsChart", sortedMonthly.labels, sortedMonthly.values, "Workouts");

  } catch (err) {
    console.error("❌ Failed to load dashboard data:", err);
  }
});

function createActivityItem(title, name, details, icon) {
  const item = document.createElement("div");
  item.className = "activity-item";
  item.innerHTML = `
    <div class="activity-icon"><img src="${icon}" alt="${title}"></div>
    <div class="activity-details">
      <h3>${name}</h3>
      <p>${details}</p>
      <span class="activity-time">Just now</span>
    </div>
  `;
  return item;
}

function parseDate(dateStr) {
  const parsed = new Date(dateStr);
  if (!isNaN(parsed)) return parsed;

  const [dd, mm, yyyy] = dateStr.split(/[-/]/).map(Number);
  return new Date(yyyy, mm - 1, dd);
}

function getISOWeekNumber(date) {
  const d = new Date(date.getTime());
  d.setHours(0, 0, 0, 0);
  d.setDate(d.getDate() + 4 - (d.getDay() || 7));
  const yearStart = new Date(d.getFullYear(), 0, 1);
  const weekNo = Math.ceil((((d - yearStart) / 86400000) + 1) / 7);
  return weekNo;
}

function formatDate(d) {
  return `${String(d.getDate()).padStart(2, '0')}-${String(d.getMonth() + 1).padStart(2, '0')}-${d.getFullYear()}`;
}

function getDailySums(meals, field) {
  const sums = {};
  meals.forEach(m => {
    const date = m.date;
    sums[date] = (sums[date] || 0) + (m[field] || 0);
  });
  return sums;
}

function getWorkoutSumsByDate(workouts, targetMonth) {
  const sums = {};
  workouts.forEach(w => {
    const date = parseDate(w.date);
    if (date.getMonth() + 1 === targetMonth) {
      const dateLabel = `${date.getDate()}-${date.getMonth() + 1}`;
      sums[dateLabel] = (sums[dateLabel] || 0) + 1;
    }
  });
  return sums;
}

function getSortedLabelsAndData(dataObj) {
  const sortedKeys = Object.keys(dataObj).sort((a, b) => parseDate(a) - parseDate(b));
  const values = sortedKeys.map(k => dataObj[k]);
  return { labels: sortedKeys, values };
}

function renderBarChart(canvasId, labels, data, label) {
  const ctx = document.getElementById(canvasId).getContext("2d");
  new Chart(ctx, {
    type: 'bar',
    data: {
      labels,
      datasets: [{
        label,
        data,
        backgroundColor: '#e50914'
      }]
    },
    options: {
      responsive: true,
      plugins: {
        legend: { display: false }
      },
      scales: {
        y: {
          beginAtZero: true
        }
      }
    }
  });
}
