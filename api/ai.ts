// Vercel Function: POST /api/ai, the Correspondent.
import { handleAi } from '../server/handler';

export async function POST(request: Request): Promise<Response> {
  return handleAi(request, process.env);
}
