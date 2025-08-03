let meals = [];
let isEditing = false;
let editIndex = null;
let editingMealId = null;

const mealModal = document.getElementById("mealModal");
const mealForm = document.getElementById("mealForm");
const addMealBtn = document.getElementById("addMealBtn");
const closeBtns = document.querySelectorAll(".close-modal");
const mealList = document.querySelector(".meal-list");

const todayDate = (() => {
  const d = new Date();
  const day = String(d.getDate()).padStart(2, '0');
  const month = String(d.getMonth() + 1).padStart(2, '0');
  const year = d.getFullYear();
  return `${day}-${month}-${year}`;
})();

let user = JSON.parse(localStorage.getItem("user"));

async function fetchUserFromDB(email) {
  try {
    const res = await fetch(`http://localhost:5000/api/users/${email}`);
    if (!res.ok) throw new Error("Failed to fetch user");
    return await res.json();
  } catch (err) {
    console.error("Failed to refresh user data:", err);
    return null;
  }
}

window.onload = async function () {
  if (!user) {
    mealList.innerHTML = "<p>Please log in to view meals.</p>";
    return;
  }

  // Fetch latest user data from DB
  const latestUser = await fetchUserFromDB(user.email);
  if (latestUser) {
    user = latestUser;
    localStorage.setItem("user", JSON.stringify(user)); // update localStorage
  }

  // Display macro goals
  const macroDisplay = document.getElementById("macroDisplay");
  if (macroDisplay && user.calorieGoal) {
    macroDisplay.innerHTML = `
      <strong>Calories:</strong> ${user.calorieGoal} kcal &nbsp; | &nbsp;
      <strong>Protein:</strong> ${user.proteinGoal}g &nbsp; | &nbsp;
      <strong>Carbs:</strong> ${user.carbsGoal}g &nbsp; | &nbsp;
      <strong>Fat:</strong> ${user.fatGoal}g
    `;
  }

  try {
    const res = await fetch(`http://localhost:5000/api/meals/${user.email}/${todayDate}`);
    meals = await res.json();
    renderMeals();
  } catch (err) {
    console.error("Failed to load meals", err);
  }
};

function renderMeals() {
  mealList.innerHTML = "";
  let totalCalories = 0, totalProtein = 0, totalCarbs = 0, totalFat = 0;

  meals.forEach((meal, index) => {
    totalCalories += parseInt(meal.calories || 0);
    totalProtein += parseInt(meal.protein || 0);
    totalCarbs += parseInt(meal.carbs || 0);
    totalFat += parseInt(meal.fats || 0);

    const card = document.createElement("div");
    card.className = "meal-card";
    card.innerHTML = `
      <div class="meal-time">${meal.time}</div>
      <div class="meal-info">
        <h3>${meal.name}</h3>
        <p>${meal.description}</p>
        <div class="meal-macros">
          <span>${meal.calories} kcal</span>
          <span>•</span>
          <span>${meal.protein}g protein</span>
        </div>
      </div>
      <div class="meal-actions">
        <button class="icon-btn" onclick="editMeal(${index})">
          <img src="assets/icons/edit.svg" alt="Edit">
        </button>
        <button class="icon-btn" onclick="deleteMeal(${index})">
          <img src="assets/icons/delete.svg" alt="Delete">
        </button>
      </div>
    `;
    mealList.appendChild(card);
  });

  updateMacros({ totalCalories, totalProtein, totalCarbs, totalFat });
}

function updateMacros({ totalCalories, totalProtein, totalCarbs, totalFat }) {
  document.getElementById("caloriesConsumed").textContent = totalCalories;

  const calorieGoal = parseInt(user.calorieGoal || 2000);
  const proteinGoal = parseInt(user.proteinGoal || 150);
  const carbsGoal = parseInt(user.carbsGoal || 300);
  const fatGoal = parseInt(user.fatGoal || 70);

  const percent = Math.min((totalCalories / calorieGoal) * 100, 100);
  document.getElementById("calorieProgressBar").style.width = percent + "%";

  document.querySelector(".protein .macro-value").textContent = totalProtein;
  document.querySelector(".protein .macro-progress-bar").style.width = Math.min((totalProtein / proteinGoal) * 100, 100) + "%";

  document.querySelector(".carbs .macro-value").textContent = totalCarbs;
  document.querySelector(".carbs .macro-progress-bar").style.width = Math.min((totalCarbs / carbsGoal) * 100, 100) + "%";

  document.querySelector(".fat .macro-value").textContent = totalFat;
  document.querySelector(".fat .macro-progress-bar").style.width = Math.min((totalFat / fatGoal) * 100, 100) + "%";
}

function openModal() {
  mealModal.style.display = "flex";
}

function closeModal() {
  mealForm.reset();
  mealModal.style.display = "none";
  isEditing = false;
  editIndex = null;
  editingMealId = null;
}

function editMeal(index) {
  const meal = meals[index];
  document.getElementById("mealName").value = meal.name;
  document.getElementById("mealTime").value = meal.time;
  document.getElementById("mealDescription").value = meal.description;
  document.getElementById("calories").value = meal.calories;
  document.getElementById("protein").value = meal.protein;
  document.getElementById("carbs").value = meal.carbs;
  document.getElementById("fat").value = meal.fats;

  editingMealId = meal._id;
  openModal();
  isEditing = true;
  editIndex = index;
}

async function deleteMeal(index) {
  const mealId = meals[index]._id;
  if (confirm("Delete this meal?")) {
    try {
      const res = await fetch(`http://localhost:5000/api/meals/${mealId}`, {
        method: "DELETE",
      });
      if (!res.ok) throw new Error("Failed to delete meal");
      meals.splice(index, 1);
      renderMeals();
    } catch (err) {
      console.error("❌ Failed to delete meal:", err);
    }
  }
}

addMealBtn.addEventListener("click", openModal);
closeBtns.forEach(btn => btn.addEventListener("click", closeModal));

mealForm.addEventListener("submit", async function (e) {
  e.preventDefault();

  const meal = {
    name: document.getElementById("mealName").value,
    time: document.getElementById("mealTime").value,
    description: document.getElementById("mealDescription").value,
    calories: Number(document.getElementById("calories").value || 0),
    protein: Number(document.getElementById("protein").value || 0),
    carbs: Number(document.getElementById("carbs").value || 0),
    fats: Number(document.getElementById("fat").value || 0),
    date: todayDate,
    userEmail: user.email
  };

  try {
    let res;
    if (isEditing) {
      res = await fetch(`http://localhost:5000/api/meals/${editingMealId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meal),
      });
    } else {
      res = await fetch("http://localhost:5000/api/meals", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(meal),
      });
    }

    if (!res.ok) throw new Error("Failed to save meal");
    const savedMeal = await res.json();

    if (isEditing) {
      meals[editIndex] = savedMeal;
    } else {
      meals.push(savedMeal);
    }

    closeModal();
    renderMeals();
  } catch (err) {
    alert("❌ Could not save meal.");
    console.error(err);
  }
});
