const express = require("express");

const router = express.Router();

const Reading = require("../models/Reading");

const fetchWeather = require("../utils/fetchWeather");

router.post("/readings/fetch-now", async (req, res) => {
  try {
    const weather = await fetchWeather();

    const reading = await Reading.create(weather);

    res.status(201).json(reading);
  } catch (error) {
    console.error(
      "Weather API error:",
      error.response?.status,
      error.response?.data || error.message,
    );

    res.status(error.response?.status || 500).json({
      message: error.response?.data?.reason || error.message,
    });
  }
});

router.get("/readings/current", async (req, res) => {
  try {
    const reading = await Reading.findOne().sort({ timestamp: -1 });

    res.json(reading);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/readings/last24", async (req, res) => {
  try {
    const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);

    const readings = await Reading.find({
      timestamp: { $gte: yesterday },
    }).sort({ timestamp: -1 });

    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.get("/readings", async (req, res) => {
  try {
    const readings = await Reading.find().sort({ timestamp: -1 });

    res.json(readings);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

router.delete("/readings/:id", async (req, res) => {
  try {
    const reading = await Reading.findByIdAndDelete(req.params.id);

    if (!reading) {
      return res.status(404).json({ message: "Reading not found" });
    }

    res.json({ message: "Reading deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
});

module.exports = router;
