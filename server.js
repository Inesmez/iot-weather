require("dotenv").config();

const express = require("express");
const mongoose = require("mongoose");

const Reading = require("./models/Reading");
const fetchWeather = require("./utils/fetchWeather");
const readingRoutes = require("./routes/readingRoutes");

const app = express();

app.use(express.json());
app.use(express.static("public"));

app.use("/api", readingRoutes);

async function fetchAndStore() {
  try {
    const weather = await fetchWeather();
    await Reading.create(weather);

    console.log("Weather reading saved:", weather);
  } catch (error) {
    console.error("Weather collection error:", error.message);
  }
}

mongoose
  .connect(process.env.MONGODB_URI)
  .then(() => {
    console.log("MongoDB Connected");

    //setInterval(fetchAndStore, 60 * 60 * 1000);

    const PORT = process.env.PORT || 3000;

    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((error) => {
    console.error("MongoDB connection error:", error);
  });
