import { Request, Response } from "express";
import { SearchSchema } from "../schemas/searchSchema";
import { callLocalLLM } from "../services/llmService";
import { googleTextSearch, getDirections } from "../services/googleService";
import NodeCache from "node-cache";

const cache = new NodeCache({ stdTTL: 600, checkperiod: 120 });

export const searchHandler = async (
  req: Request,
  res: Response
): Promise<void> => {
  try {
    const parsed = SearchSchema.safeParse(req.body);
    if (!parsed.success) {
      res
        .status(400)
        .json({ error: "Invalid input", details: parsed.error.issues });
      return;
    }
    const {
      prompt,
      origin,
      routingPreference,
      computeAlternativeRoutes,
      routeModifiers,
      travelMode,
    } = parsed.data;
    if (cache.has(prompt)) {
      res.json(cache.get(prompt));
      return;
    }
    const llmParsed = await callLocalLLM(prompt);
    if (!llmParsed?.queries || !Array.isArray(llmParsed.queries)) {
      res
        .status(500)
        .json({ error: "LLM produced invalid schema", raw: llmParsed });
      return;
    }
    const placesResults: any[] = [];
    for (const q of llmParsed.queries.slice(0, 3)) {
      const query = q.type ? `${q.query} ${q.type}` : q.query;
      const result = (await googleTextSearch(query)) as any;
      const mapped = await Promise.all(
        (result.places || []).slice(0, 6).map(async (r: any) => {
          const lat = r.location?.latitude;
          const lng = r.location?.longitude;
          const name = r.displayName?.text;
          const address = r.formattedAddress;
          const embedUrl = `https://www.google.com/maps/embed/v1/view?key=${process.env.GOOGLE_API_KEY}&center=${lat},${lng}&zoom=15`;
          const mapsUrl = `https://www.google.com/maps/dir/?api=1&destination=${lat},${lng}`;
          let directions = null;
          try {
            if (origin) {
              const dir: any = await getDirections(
                origin.lat,
                origin.lng,
                lat,
                lng,
                travelMode,
                routingPreference,
                computeAlternativeRoutes,
                {
                  avoidTolls: routeModifiers?.avoidTolls ?? false,
                  avoidHighways: routeModifiers?.avoidHighways ?? false,
                  avoidFerries: routeModifiers?.avoidFerries ?? false,
                }
              );
              directions = Array.isArray(dir.routes) ? dir.routes[0] : null;
            }
          } catch (e: any) {
            console.error("Directions failed:", e.message);
          }
          return { name, address, lat, lng, embedUrl, mapsUrl, directions };
        })
      );
      placesResults.push({
        query,
        results: mapped.sort(
          (b: any, a: any) =>
            (b.directions?.distanceMeters || 0) -
            (a.directions?.distanceMeters || 0)
        ),
      });
    }
    const out = {
      prompt,
      queries: llmParsed.queries,
      places: placesResults,
      timestamp: new Date().toISOString(),
    };
    cache.set(prompt, out);
    res.json(out);
  } catch (err: any) {
    console.error(err);
    res.status(500).json({ error: err.message || String(err), status: false });
  }
};
