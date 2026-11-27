const http = require("http");

const PORT = process.env.PORT || 10000;
const API_FOOTBALL_KEY = process.env.API_FOOTBALL_KEY;
const FOOTBALL_DATA_TOKEN = process.env.FOOTBALL_DATA_TOKEN;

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
  const path = url.pathname;

  if (path === "/") {
    return res.end(JSON.stringify({
      app: "Foot Analyst",
      status: "online",
      version: "3.0.0",
      providers: ["Football-data.org", "API-Football"]
    }));
  }

  if (path === "/api/health") {
    return res.end(JSON.stringify({ status: "ok" }));
  }

  if (path === "/api/providers") {
    return res.end(JSON.stringify({
      footballData: Boolean(FOOTBALL_DATA_TOKEN),
      apiFootball: Boolean(API_FOOTBALL_KEY)
    }));
  }

  const footballDataRoutes = {
    "/api/data/competitions": "/competitions",
    "/api/data/matches": "/matches",
    "/api/data/standings": "/standings",
    "/api/data/teams": "/teams",
    "/api/data/scorers": "/scorers"
  };

  const apiFootballRoutes = {
    "/api/football/leagues": "/leagues",
    "/api/football/teams": "/teams",
    "/api/football/fixtures": "/fixtures",
    "/api/football/statistics": "/fixtures/statistics",
    "/api/football/events": "/fixtures/events",
    "/api/football/standings": "/standings",
    "/api/football/players": "/players"
  };

  try {
    let endpoint;
    let base;
    let headers;

    if (footballDataRoutes[path]) {
      if (!FOOTBALL_DATA_TOKEN) {
        res.statusCode = 503;
        return res.end(JSON.stringify({
          error: "Token Football-data.org manquant"
        }));
      }

      endpoint = footballDataRoutes[path];
      base = "https://api.football-data.org/v4";
      headers = { "X-Auth-Token": FOOTBALL_DATA_TOKEN };

    } else if (apiFootballRoutes[path]) {
      if (!API_FOOTBALL_KEY) {
        res.statusCode = 503;
        return res.end(JSON.stringify({
          error: "Clé API-Football manquante"
        }));
      }

      endpoint = apiFootballRoutes[path];
      base = "https://v3.football.api-sports.io";
      headers = { "x-apisports-key": API_FOOTBALL_KEY };

    } else {
      res.statusCode = 404;
      return res.end(JSON.stringify({ error: "Route inconnue" }));
    }

    const params = new URLSearchParams(url.searchParams);

    const response = await fetch(
      `${base}${endpoint}?${params.toString()}`,
      { headers }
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
