import { buildApp } from './app.js';
import { env } from './lib/env.js';

const start = async () => {
  const app = await buildApp();
  await app.listen({ port: env.port, host: '0.0.0.0' });
  app.log.info(`PINCUP backend listening on http://localhost:${env.port}`);
};

start().catch((err) => {
  console.error(err);
  process.exit(1);
});
