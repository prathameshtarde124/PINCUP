if (process.env.NODE_ENV === 'production') {
  if (!process.env.DATABASE_URL?.match(/^postgres(ql)?:\/\//)) throw new Error('Production requires PostgreSQL');
  if (!process.env.JWT_SECRET || process.env.JWT_SECRET.length < 32 || process.env.JWT_SECRET.startsWith('replace-')) throw new Error('Set a random JWT_SECRET of at least 32 characters');
}

export const env = {
  port: Number(process.env.PORT ?? 4000),
  nodeEnv: process.env.NODE_ENV ?? 'development',
  jwtSecret:
    process.env.JWT_SECRET ??
    (process.env.NODE_ENV === 'production'
      ? (() => {
          throw new Error('JWT_SECRET must be set in production');
        })()
      : 'pincup-dev-only-secret-change-in-production-32ch'),
  corsOrigins: (process.env.CORS_ORIGINS ?? 'http://localhost:3000,http://localhost:5173')
    .split(',')
    .map((s) => s.trim())
    .filter(Boolean),
  openAiApiKey: process.env.OPENAI_API_KEY ?? '',
  openAiModel: process.env.OPENAI_MODEL ?? 'gpt-4o-mini',
  stripeWebhookSecret: process.env.STRIPE_WEBHOOK_SECRET ?? ''
};
