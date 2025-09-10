import fetch from "node-fetch";

export async function googleTextSearch(query: string) {
  const url = "https://places.googleapis.com/v1/places:searchText";
  const r = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_API_KEY || "",
      "X-Goog-FieldMask":
        "places.displayName,places.formattedAddress,places.location,places.id,places.rating",
    },
    body: JSON.stringify({ textQuery: query }),
  });
  if (!r.ok) throw new Error("Google Places error: " + (await r.text()));
  return r.json();
}

export async function getDirections(
  originLat: number,
  originLng: number,
  destLat: number,
  destLng: number,
  travelMode: string = "DRIVE",
  routingPreference: string = "TRAFFIC_AWARE_OPTIMAL",
  computeAlternativeRoutes: boolean = false,
  routeModifiers: {
    avoidTolls: boolean;
    avoidHighways: boolean;
    avoidFerries: boolean;
  } = {
    avoidTolls: false,
    avoidHighways: false,
    avoidFerries: false,
  }
) {
  const url = "https://routes.googleapis.com/directions/v2:computeRoutes";
  const r = await fetch(url, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      "X-Goog-Api-Key": process.env.GOOGLE_API_KEY || "",
      "X-Goog-FieldMask":
        "routes.distanceMeters,routes.duration,routes.polyline.encodedPolyline",
    },
    body: JSON.stringify({
      origin: {
        location: { latLng: { latitude: originLat, longitude: originLng } },
      },
      destination: {
        location: { latLng: { latitude: destLat, longitude: destLng } },
      },
      travelMode,
      routingPreference,
      computeAlternativeRoutes,
      routeModifiers,
    }),
  });
  if (!r.ok) throw new Error("Google Directions error: " + (await r.text()));
  return r.json();
}
