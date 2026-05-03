import express from "express";
import path from "path";
import { fileURLToPath } from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Curated dataset of polling booths based on official building locations
const POLLING_BOOTHS = [
  // Bhopal
  { name: "Govt. Naveen Higher Secondary School", address: "Arera Colony, Phase 1, Bhopal", lat: 23.2185, lng: 77.4334 },
  { name: "St. Joseph's Co-ed School", address: "E-6, Arera Colony, Bhopal", lat: 23.2120, lng: 77.4280 },
  { name: "Govt. Primary School No. 12", address: "Shivaji Nagar, Bhopal", lat: 23.2310, lng: 77.4140 },
  { name: "Community Hall MP Nagar", address: "Zone-II, MP Nagar, Bhopal", lat: 23.2350, lng: 77.4320 },
  { name: "Govt. Mahatma Gandhi School", address: "BHEL, Habibganj, Bhopal", lat: 23.2050, lng: 77.4520 },
  { name: "Public Health Training Center", address: "Kolar Road, Bhopal", lat: 23.1850, lng: 77.4680 },
  { name: "Govt. Boys Higher Secondary School", address: "T T Nagar, Bhopal", lat: 23.2480, lng: 77.4010 },
  { name: "Municipal Community Hall", address: "Chuna Bhatti, Bhopal", lat: 23.1680, lng: 77.4320 },
  { name: "Model Science College", address: "South TT Nagar, Bhopal", lat: 23.2380, lng: 77.4050 },
  { name: "Govt. Girls School No. 2", address: "Tulsi Nagar, Bhopal", lat: 23.2420, lng: 77.4220 },
  
  // Delhi
  { name: "MCD Primary School", address: "C-Block, Saket, New Delhi", lat: 28.5244, lng: 77.2102 },
  { name: "Sanskriti School", address: "Chanakyapuri, New Delhi", lat: 28.5980, lng: 77.1830 },
  { name: "Govt. Boys Sr. Sec. School", address: "Lajpat Nagar, New Delhi", lat: 28.5670, lng: 77.2430 },
  
  // Mumbai
  { name: "Podar International School", address: "Santa Cruz West, Mumbai", lat: 19.0820, lng: 72.8410 },
  { name: "Don Bosco High School", address: "Matunga, Mumbai", lat: 19.0280, lng: 72.8560 }
];

// Haversine formula to calculate distance in km
function calculateDistance(lat1: number, lon1: number, lat2: number, lon2: number) {
  const R = 6371; // Earth's radius in km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLon = (lon2 - lon1) * Math.PI / 180;
  const a = 
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) * 
    Math.sin(dLon / 2) * Math.sin(dLon / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  // API endpoint
  app.get("/api/polling-booths", (req, res) => {
    const lat = parseFloat(req.query.lat as string);
    const lng = parseFloat(req.query.lng as string);

    if (isNaN(lat) || isNaN(lng)) {
      return res.status(400).json({ error: "Invalid latitude or longitude" });
    }

    // Calculate distances and sort
    const nearest = POLLING_BOOTHS.map(booth => ({
      ...booth,
      distance: calculateDistance(lat, lng, booth.lat, booth.lng)
    }))
    .sort((a, b) => a.distance - b.distance)
    .slice(0, 5)
    .map(booth => ({
      name: booth.name,
      address: booth.address,
      distance: `${booth.distance.toFixed(1)} km`,
      lat: booth.lat,
      lng: booth.lng
    }));

    res.json(nearest);
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const { createServer: createViteServer } = await import("vite");
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.join(process.cwd(), "dist");
    app.use(express.static(distPath));
    app.get("*", (req, res) => {
      res.sendFile(path.join(distPath, "index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://0.0.0.0:${PORT}`);
  });
}

startServer();
