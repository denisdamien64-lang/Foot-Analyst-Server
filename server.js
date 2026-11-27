const http = require("http");

const PORT = process.env.PORT || 10000;
const API_KEY = process.env.API_FOOTBALL_KEY;
const API_BASE = "https://v3.football.api-sports.io";

const server = http.createServer(async (req, res) => {
  res.setHeader("Content-Type", "application/json; charset=utf-8");
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "GET, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") {
    res.writeHead(204);
    return res.end();
  }

  const url = new URL(req.url, `http://${req.headers.host}`);

  if (url.pathname === "/") {
    return res.end(JSON.stringify({
      app: "Foot Analyst",
      status: "online",
      version: "2.0.0"
    }));
  }

  if (url.pathname === "/api/health") {
    return res.end(JSON.stringify({ status: "ok" }));
  }

  const routes = {
    "/api/football/leagues": "/leagues",
    "/api/football/teams": "/teams",
    "/api/football/fixtures": "/fixtures",
    "/api/football/statistics": "/fixtures/statistics",
    "/api/football/events": "/fixtures/events",
    "/api/football/standings": "/standings",
    "/api/football/players": "/players"
  };

  const endpoint = routes[url.pathname];

  if (!endpoint) {
    res.statusCode = 404;
    return res.end(JSON.stringify({ error: "Route inconnue" }));
  }

  if (!API_KEY) {
    res.statusCode = 503;
    return res.end(JSON.stringify({
      error: "Clé API manquante sur le serveur"
    }));
  }

  try {
    const params = new URLSearchParams();

    for (const [key, value] of url.searchParams) {
      params.append(key, value);
    }

    const response = await fetch(
      `${API_BASE}${endpoint}?${params.toString()}`,
      {
        headers: {
          "x-apisports-key": API_KEY
        }
      }
    );

    const data = await response.json();

    res.statusCode = response.status;
    return res.end(JSON.stringify(data));

  } catch (error) {
    res.statusCode = 500;
    return res.end(JSON.stringify({
      error: "Erreur serveur",
      message: error.message
    }));
  }
});

server.listen(PORT, "0.0.0.0", () => {
  console.log("Foot Analyst server started on port " + PORT);
});
