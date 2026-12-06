import { defineConfig, loadEnv, type Plugin, type ViteDevServer } from 'vite';
import react from '@vitejs/plugin-react';

/**
 * Local stand-in for the Vercel function, so `npm run dev` serves /api/ai too.
 * Reads keys from .env.local (never committed). In production Vercel runs api/ai.ts.
 */
function localApi(mode: string): Plugin {
  return {
    name: 'local-api',
    configureServer(server: ViteDevServer) {
      const env = { LOCAL_CORPUS_PATH: 'data/corpus.local.json', LOCAL_PROGRAMS_PATH: 'data/programs.local.json', ...loadEnv(mode, process.cwd(), '') };
      server.middlewares.use('/api/ai', async (req, res) => {
        try {
          const chunks: Buffer[] = [];
          for await (const c of req) chunks.push(c as Buffer);
          const { handleAi } = (await server.ssrLoadModule('/server/handler.ts')) as typeof import('./server/handler');
          const request = new Request('http://localhost/api/ai', {
            method: req.method,
            headers: req.headers as Record<string, string>,
            body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
          });
          const response = await handleAi(request, env);
          res.statusCode = response.status;
          response.headers.forEach((v, k) => res.setHeader(k, v));
          if (response.body) {
            const reader = response.body.getReader();
            for (;;) {
              const { value, done } = await reader.read();
              if (done) break;
              res.write(value);
            }
          }
          res.end();
        } catch (err) {
          res.statusCode = 500;
          res.end(JSON.stringify({ error: String(err) }));
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), localApi(mode)],
}));
