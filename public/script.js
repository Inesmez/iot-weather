const temperatureElement = document.getElementById("temperature");
const humidityElement = document.getElementById("humidity");
const timestampElement = document.getElementById("timestamp");
const readingsTable = document.getElementById("readingsTable");
const fetchBtn = document.getElementById("fetchBtn");
const messageElement = document.getElementById("message");

async function loadCurrentReading() {
  try {
    const response = await fetch("/api/readings/current");

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error("Unable to fetch weather data: " + errorData.message);
    }

    const reading = await response.json();

    if (!reading) {
      temperatureElement.textContent = "-- °C";
      humidityElement.textContent = "-- %";
      timestampElement.textContent = "No readings available yet";
      return;
    }

    temperatureElement.textContent = reading.temperature + " °C";
    humidityElement.textContent = reading.humidity + " %";

    timestampElement.textContent =
      "Last update: " + new Date(reading.timestamp).toLocaleString();
  } catch (error) {
    messageElement.textContent = error.message;
  }
}

async function loadLast24Hours() {
  try {
    const response = await fetch("/api/readings/last24");

    if (!response.ok) {
      throw new Error("Unable to load readings");
    }

    const readings = await response.json();

    readingsTable.innerHTML = "";

    if (readings.length === 0) {
      readingsTable.innerHTML =
        "<tr><td colspan='4'>No readings available</td></tr>";
      return;
    }

    readings.forEach((reading, index) => {
      const row = document.createElement("tr");

      row.innerHTML = `
    <td>${index + 1}</td>
    <td>${reading.temperature}</td>
    <td>${reading.humidity}</td>
    <td>${new Date(reading.timestamp).toLocaleString()}</td>
  `;

      readingsTable.appendChild(row);
    });
  } catch (error) {
    messageElement.textContent = error.message;
  }
}

fetchBtn.addEventListener("click", async () => {
  try {
    fetchBtn.disabled = true;
    messageElement.textContent = "Fetching weather data...";

    const response = await fetch("/api/readings/fetch-now", {
      method: "POST",
    });

    if (!response.ok) {
      const errorData = await response.json();
      throw new Error(errorData.message);
    }

    await response.json();

    messageElement.textContent = "New reading saved successfully!";

    await loadCurrentReading();
    await loadLast24Hours();
  } catch (error) {
    messageElement.textContent = error.message;
  } finally {
    fetchBtn.disabled = false;
  }
});

loadCurrentReading();
loadLast24Hours();
