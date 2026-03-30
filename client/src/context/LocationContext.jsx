import { createContext, useState, useEffect, useContext } from "react";
import { AuthContext } from "./AuthContext";
import { updateProfile } from "../services/api";

export const LocationContext = createContext();

const CITY_COORDS = {
  Nashik:    { lat: 19.9975, lng: 73.7898 },
  Pune:      { lat: 18.5204, lng: 73.8567 },
  Mumbai:    { lat: 19.0760, lng: 72.8777 },
  Bangalore: { lat: 12.9716, lng: 77.5946 },
};

export function LocationProvider({ children }) {
  const { user, isLoggedIn, refreshUser } = useContext(AuthContext);

  const [coords, setCoords] = useState(null);   // { lat, lng }
  const [city, setCity] = useState("");
  const [detecting, setDetecting] = useState(false);
  const [error, setError] = useState("");

  // On load — restore from user profile or sessionStorage
  useEffect(() => {
    if (isLoggedIn && user?.savedLocation?.coordinates?.lat) {
      setCoords(user.savedLocation.coordinates);
      setCity(user.savedLocation.city || "");
    } else {
      const saved = sessionStorage.getItem("biteup_location");
      if (saved) {
        const parsed = JSON.parse(saved);
        setCoords(parsed.coords);
        setCity(parsed.city || "");
      }
    }
  }, [isLoggedIn, user]);

  // Reverse-geocode: find nearest seeded city from browser GPS
  const nearestCity = (lat, lng) => {
    let nearest = null;
    let minDist = Infinity;
    for (const [name, c] of Object.entries(CITY_COORDS)) {
      const d = Math.hypot(lat - c.lat, lng - c.lng);
      if (d < minDist) { minDist = d; nearest = name; }
    }
    return nearest;
  };

  const detectLocation = () => {
    if (!navigator.geolocation) {
      setError("Geolocation not supported by your browser");
      return;
    }
    setDetecting(true);
    setError("");
    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude: lat, longitude: lng } = pos.coords;
        const detectedCity = nearestCity(lat, lng);
        setCoords({ lat, lng });
        setCity(detectedCity || "");
        sessionStorage.setItem("biteup_location", JSON.stringify({ coords: { lat, lng }, city: detectedCity }));

        // Persist to server if logged in
        if (isLoggedIn) {
          try {
            await updateProfile({ savedLocation: { city: detectedCity, coordinates: { lat, lng } } });
            refreshUser();
          } catch { /* non-critical */ }
        }
        setDetecting(false);
      },
      (err) => {
        setError("Could not detect location. Please select a city manually.");
        setDetecting(false);
      },
      { timeout: 8000 }
    );
  };

  const selectCity = async (selectedCity) => {
    const c = CITY_COORDS[selectedCity];
    if (!c) return;
    setCity(selectedCity);
    setCoords(c);
    sessionStorage.setItem("biteup_location", JSON.stringify({ coords: c, city: selectedCity }));
    if (isLoggedIn) {
      try {
        await updateProfile({ savedLocation: { city: selectedCity, coordinates: c } });
        refreshUser();
      } catch { /* non-critical */ }
    }
  };

  const clearLocation = () => {
    setCoords(null);
    setCity("");
    sessionStorage.removeItem("biteup_location");
  };

  return (
    <LocationContext.Provider value={{ coords, city, detecting, error, detectLocation, selectCity, clearLocation, availableCities: Object.keys(CITY_COORDS) }}>
      {children}
    </LocationContext.Provider>
  );
}
