const express = require("express");
const path = require("path");

const app = express();
const PORT = 3000;

// Serve frontend
app.use(express.static(path.join(__dirname, "public")));

// Backend API route to fetch weather
app.get("/api/weather/:city", async (req, res) => {
  const city = req.params.city;
  const apiKey = "1d6fd735ca8afd1fd1a7d50febf322ff"; // your OpenWeatherMap key
  const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${apiKey}&units=metric`;

  try {
    const response = await fetch(url); // native fetch
    if (!response.ok) throw new Error("API request failed");
    const data = await response.json();
    res.json(data); // send JSON to frontend
  } catch (error) {
    res.status(500).json({ error: "Failed to fetch weather" });
  }
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
