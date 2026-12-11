// Integration tests must never touch the dev database.
if (process.env.TEST_DATABASE_URL) {
  process.env.DATABASE_URL = process.env.TEST_DATABASE_URL;
} else {
  process.env.DATABASE_URL = 'postgres://rapid:rapid@localhost:5433/rapiddispatch_test';
}
