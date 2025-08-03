let workouts = [];
let isEditing = false;
let editIndex = null;

const form = document.getElementById("exerciseForm");
const formContainer = document.getElementById("workoutForm");
const newWorkoutBtn = document.getElementById("newWorkoutBtn");
const cancelBtn = document.getElementById("cancelWorkoutBtn");
const listContainer = document.querySelector(".workout-list");

// 🔄 Load workouts from server
async function loadWorkouts() {
  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    listContainer.innerHTML = "<p>Please log in to view workouts.</p>";
    return;
  }

  try {
    const res = await fetch(`http://localhost:5000/api/workouts/${user.email}`);
    if (!res.ok) throw new Error("Failed to fetch workouts");
    workouts = await res.json();
    console.log("Loaded workouts:", workouts);
    renderWorkouts();
  } catch (err) {
    console.error("Error fetching workouts:", err);
    listContainer.innerHTML = "<p>Error loading workouts</p>";
  }
}

// 📦 Render workouts to page
function renderWorkouts() {
  listContainer.innerHTML = "";

  if (workouts.length === 0) {
    listContainer.innerHTML = `<p style="color:#999;">No workouts yet. Add one to get started!</p>`;
    return;
  }

  workouts.forEach((workout, index) => {
    const exercise = workout.exercises[0];
    const card = document.createElement("div");
    card.className = "workout-card";

    card.innerHTML = `
      <div class="workout-card-header">
        <h3>${exercise.name}</h3>
        <span class="workout-date">${workout.date}</span>
      </div>
      <ul class="exercise-list">
        <li class="exercise-item">
          <div class="exercise-info">
            <span class="exercise-name">${exercise.name}</span>
            <span class="exercise-sets">${exercise.sets} × ${exercise.reps} @ ${exercise.weight}kg</span>
          </div>
          <div class="exercise-actions">
            <button class="icon-btn" onclick="editWorkout(${index})">
              <img src="assets/icons/edit.svg" alt="Edit">
            </button>
            <button class="icon-btn" onclick="deleteWorkout(${index})">
              <img src="assets/icons/delete.svg" alt="Delete">
            </button>
          </div>
        </li>
      </ul>
    `;
    listContainer.appendChild(card);
  });
}

// 🧾 Save workout to server
form.addEventListener("submit", async function (e) {
  e.preventDefault();

  const user = JSON.parse(localStorage.getItem("user"));
  if (!user) {
    alert("Please log in first.");
    return;
  }

  const exercise = document.getElementById("exercise").value.trim();
  const sets = parseInt(document.getElementById("sets").value);
  const reps = parseInt(document.getElementById("reps").value);
  const weight = parseFloat(document.getElementById("weight").value);
  const now = new Date().toLocaleString();

  if (!exercise) {
    alert("Please enter an exercise name.");
    return;
  }

  const workout = {
    userEmail: user.email,
    date: now,
    exercises: [
      {
        name: exercise,
        sets,
        reps,
        weight
      }
    ]
  };

  try {
    if (isEditing) {
      const workoutId = workouts[editIndex]._id;
      const res = await fetch(`http://localhost:5000/api/workouts/${workoutId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workout)
      });
      if (!res.ok) throw new Error("Failed to update workout");
      alert("✅ Workout updated!");
    } else {
      const res = await fetch("http://localhost:5000/api/workouts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(workout)
      });
      if (!res.ok) throw new Error("Workout save failed");
      alert("✅ Workout saved!");
    }
    hideForm();
    await loadWorkouts();
  } catch (err) {
    alert("❌ Failed to save workout");
    console.error(err);
  }
});

// ❌ Delete workout
async function deleteWorkout(index) {
  const workoutId = workouts[index]._id;
  if (confirm("Delete this workout?")) {
    try {
      const res = await fetch(`http://localhost:5000/api/workouts/${workoutId}`, {
        method: "DELETE"
      });
      if (!res.ok) throw new Error("Failed to delete workout");
      await loadWorkouts();
    } catch (err) {
      console.error("Failed to delete workout", err);
    }
  }
}

// ✏️ Edit workout
function editWorkout(index) {
  const exercise = workouts[index].exercises[0];
  document.getElementById("exercise").value = exercise.name;
  document.getElementById("sets").value = exercise.sets;
  document.getElementById("reps").value = exercise.reps;
  document.getElementById("weight").value = exercise.weight;

  showForm();
  isEditing = true;
  editIndex = index;
}

// 🪄 UI toggles
function showForm() {
  formContainer.style.display = "block";
}

function hideForm() {
  form.reset();
  formContainer.style.display = "none";
  isEditing = false;
  editIndex = null;
}

newWorkoutBtn.addEventListener("click", showForm);
cancelBtn.addEventListener("click", hideForm);

window.onload = loadWorkouts;
