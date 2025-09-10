import { z } from "zod";

export const SearchSchema = z.object({
  prompt: z.string().min(1).max(200),
  origin: z
    .object({
      lat: z.number().gte(-90).lte(90),
      lng: z.number().gte(-180).lte(180),
    })
    .optional(),
  travelMode: z
    .enum(["DRIVE", "WALK", "BICYCLE", "TRANSIT", "TWO_WHEELER"])
    .optional(),
  routingPreference: z
    .enum(["TRAFFIC_UNAWARE", "TRAFFIC_AWARE", "TRAFFIC_AWARE_OPTIMAL"])
    .optional(),
  routeModifiers: z
    .object({
      avoidTolls: z.boolean().optional(),
      avoidHighways: z.boolean().optional(),
      avoidFerries: z.boolean().optional(),
    })
    .optional(),
  computeAlternativeRoutes: z.boolean().optional(),
});
