# LLM Google Maps Backend

This backend provides an API to search for places, get directions, and generate Google Maps embed links using a local LLM (Ollama, etc.) and Google Maps APIs.

## Features

- Uses a local LLM to parse user prompts into location queries
- Searches Google Places and Directions APIs
- Returns embed and directions links for Google Maps
- Secured with JWT and request quota
- Configurable LLM model

## Setup

1. Clone the repo and install dependencies:
   ```bash
   npm install
   ```
2. Copy `_env_example` to `.env` and fill in your values:
   ```bash
   cp _env_example .env
   # Edit .env with your GOOGLE_API_KEY, LLM_HOST, LLM_MODEL, etc.
   ```
3. Start your local LLM server (Ollama or compatible)
4. Run the backend:
   ```bash
   npm run dev
   # or
   npm run build && npm start
   ```

## API Endpoints

### `POST /api/search`

Search for places and get directions.

#### Request Body

```
{
  "prompt": "Find sushi near Tokyo station",
  "origin": { "lat": 35.681236, "lng": 139.767125 },
  "travelMode": "DRIVE", // optional
  "routingPreference": "TRAFFIC_AWARE_OPTIMAL", // optional
  "routeModifiers": { "avoidTolls": false }, // optional
  "computeAlternativeRoutes": false // optional
}
```

#### Response

```
{
  "prompt": "Find sushi near Tokyo station",
  "queries": [ { "query": "sushi Tokyo station", "type": "food" } ],
  "places": [
    {
      "query": "sushi Tokyo station food",
      "results": [
        {
          "name": "Sushi Place",
          "address": "1-2-3 Tokyo",
          "lat": 35.68,
          "lng": 139.76,
          "embedUrl": "https://www.google.com/maps/embed/v1/view?...",
          "mapsUrl": "https://www.google.com/maps/dir/?api=1&destination=...",
          "directions": { "distanceMeters": 1200, ... }
        }
      ]
    }
  ],
  "timestamp": "2025-09-10T12:00:00Z"
}
```

## Security & Quota

- JWT authentication required (see `DUMMY_JWT` in `.env`)
- Quota: 30 requests/minute per user

## Environment Variables

- `PORT`: Server port
- `LLM_HOST`: Local LLM endpoint
- `LLM_MODEL`: LLM model name (e.g., `llama2:7b`)
- `GOOGLE_API_KEY`: Google Maps API key
- `DUMMY_JWT`: JWT for testing

## License

MIT
