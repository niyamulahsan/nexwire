// ./src/framework/http/cors.ts

import cors from "cors";
import { corsConfig } from "@/config/index.js";
import { parseCsvOrFallback } from "@/framework/support/lifecycle.js";

const corsOrigins = parseCsvOrFallback(corsConfig.origin, []);

export const corsMiddleware = cors({
  origin: corsConfig.origin === "*" ? true : corsOrigins,
  credentials: true
});
