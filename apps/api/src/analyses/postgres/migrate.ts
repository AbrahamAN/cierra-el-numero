import { createDataSource } from './schema.js';

const url = process.env.DATABASE_URL;
if (!url) {
  console.log('Sin DATABASE_URL: no hay migraciones para correr.');
} else {
  const dataSource = await createDataSource(url).initialize();
  const applied = await dataSource.runMigrations();
  console.log(`Migraciones aplicadas: ${applied.length}`);
  await dataSource.destroy();
}
