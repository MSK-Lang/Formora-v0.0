import fs from 'fs';
import { createClient } from '@libsql/client';

const db = createClient({
  url: 'file:formora.db',
});

// Use absolute path to be safe
const schemaPath = '/home/team/shared/formora/schema.sql';
console.log(`Loading schema from: ${schemaPath}`);
const schema = fs.readFileSync(schemaPath, 'utf8');

// Split schema into individual statements
const statements = schema
  .split(';')
  .map(s => s.trim())
  .filter(s => s.length > 0);

console.log('Initializing database...');

for (const statement of statements) {
  try {
    await db.execute(statement);
  } catch (err) {
    console.error(`Error executing: ${statement}`);
    console.error(err);
  }
}

console.log('Database initialized successfully.');