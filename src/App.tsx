import { useState, useEffect } from "react";

const App = () => {
  type CurrentWeather = {
    temperature: number;
    windspeed: number;
    winddirection: number;
    weathercode: number;
    time: string;
  };

  const [coords, setCoords] = useState({ latitude: -6.2, longitude: 106.8 }); // default for Jakarta
  const [weather, setWeather] = useState<CurrentWeather | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [clock, setClock] = useState(new Date());

  useEffect(() => {
    const fetchWeather = async () => {
      setLoading(true);
      setError(null);
      try {
        const url = `https://api.open-meteo.com/v1/forecast?latitude=${coords.latitude}&longitude=${coords.longitude}&current_weather=true`;
        const res = await fetch(url);

        if (!res.ok) throw new Error("Failed to fetch weather data");
        const data = await res.json();
        setWeather(data.current_weather);
      } catch (err: unknown) {
        if (err instanceof Error) {
          setError(err.message);
        } else {
          setError(String(err));
        }
      } finally {
        setLoading(false);
      }
    };

    fetchWeather();
  }, [coords]);

  useEffect(() => {
    const interval = setInterval(() => {
      setClock(new Date());
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Optional: get user location
  const getLocation = () => {
    if (!navigator.geolocation) {
      alert("Geolocation not supported");
      return;
    }
    navigator.geolocation.getCurrentPosition(
      (pos) => {
        setCoords({
          latitude: pos.coords.latitude,
          longitude: pos.coords.longitude,
        });
      },
      () => {
        alert("Failed to get location");
      }
    );
  };

  return (
    <div className="min-h-screen bg-gradient-to-r from-blue-400 to-cyan-500 flex flex-col items-center justify-center text-white p-4">
      <h1 className="text-4xl font-bold mb-6">Weather App</h1>

      <button
        onClick={getLocation}
        className="mb-6 px-4 py-2 bg-white text-blue-600 rounded hover:bg-gray-200 transition"
      >
        Get My Location Weather
      </button>

      {loading && <p>Loading...</p>}
      {error && <p className="text-red-300">{error}</p>}

      {weather && (
        <div className="bg-white bg-opacity-20 p-6 rounded-lg shadow-lg text-center w-72">
          <p className="text-xl font-semibold mb-2">
            Temperature: {weather.temperature}°C
          </p>
          <p>Wind Speed: {weather.windspeed} km/h</p>
          <p>Wind Direction: {weather.winddirection}°</p>
          <p>Weather Code: {weather.weathercode}</p>
          <p>
            Real Time:{" "}
            {clock.toLocaleTimeString("en-GB", {
              hour: "2-digit",
              minute: "2-digit",
              second: "2-digit",
              hour12: false,
            })}
          </p>
        </div>
      )}
    </div>
  );
};

export default App;
