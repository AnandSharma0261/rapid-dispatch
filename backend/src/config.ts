// Defaults match docker-compose so local dev works without a .env file.
export const config = {
  port: Number(process.env.PORT ?? 4000),
  databaseUrl:
    process.env.DATABASE_URL ?? 'postgres://rapid:rapid@localhost:5433/rapiddispatch',
  corsOrigin: process.env.CORS_ORIGIN ?? '*',
};
