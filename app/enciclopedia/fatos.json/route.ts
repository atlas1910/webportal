import { getFatos } from "../linha-do-tempo";

export const dynamic = "force-static";

export function GET() {
  return Response.json(getFatos());
}
