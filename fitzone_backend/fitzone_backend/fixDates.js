const mongoose = require("mongoose");

mongoose.connect("mongodb://localhost:27017/fitzoneDB")
console.log("📌 Connected to DB:", mongoose.connection.name);



function formatToDDMMYYYY(date) {
  if (typeof date === "string") {
    const parts = date.split(/[-/]/).map(p => p.trim());
    if (parts.length === 3) {
      let [a, b, c] = parts;
      a = a.padStart(2, "0");
      b = b.padStart(2, "0");
      c = c.length === 4 ? c : `20${c}`;

      let dd = a, mm = b;

      if (parseInt(a) > 12 && parseInt(b) <= 12) {
        dd = a;
        mm = b;
      } else if (parseInt(b) > 12 && parseInt(a) <= 12) {
        dd = b;
        mm = a;
      } else {
        dd = a;
        mm = b;
      }

      return `${dd}-${mm}-${c}`;
    }
  }

  const d = new Date(date);
  const dd = String(d.getDate()).padStart(2, "0");
  const mm = String(d.getMonth() + 1).padStart(2, "0");
  const yyyy = d.getFullYear();
  return `${dd}-${mm}-${yyyy}`;
}

async function fixCollectionDates(collectionName, db) {
  const collection = db.collection(collectionName);
  const docs = await collection.find({}).toArray();

  for (const doc of docs) {
    const oldDate = doc.date;
    const newDate = formatToDDMMYYYY(oldDate);

    if (newDate !== oldDate) {
      console.log(`🔁 Updating ${collectionName} _id=${doc._id}`);
      console.log(`   Before: ${oldDate}`);
      console.log(`   After : ${newDate}`);

      await collection.updateOne(
        { _id: doc._id },
        { $set: { date: newDate } }
      );
    }
  }
}

async function run() {
  try {
    await mongoose.connection.once("open", async () => {
      const db = mongoose.connection.db;

      await fixCollectionDates("meals", db);
      await fixCollectionDates("workouts", db);

      console.log("✅ Raw date update completed");
      mongoose.disconnect();
    });
  } catch (err) {
    console.error("❌ Error:", err);
    mongoose.disconnect();
  }
}

run();
