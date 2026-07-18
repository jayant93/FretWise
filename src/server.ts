import { AppFactory } from './app.js';
import { DatabaseConnection } from './db/DatabaseConnection.js';

const PORT = parseInt(process.env['PORT'] ?? '3000', 10);

const app = AppFactory.create();

// Count lessons for startup banner (db already open at this point)
const db = DatabaseConnection.getInstance();
const lessonCount = (db.prepare('SELECT COUNT(*) AS n FROM lessons').get() as { n: number }).n;

app.listen(PORT, () => {
  console.log('');
  console.log('  ┌─────────────────────────────────────────┐');
  console.log('  │   fretwise — guitar practice LMS         │');
  console.log('  ├─────────────────────────────────────────┤');
  console.log(`  │   http://localhost:${PORT}                 │`);
  console.log(`  │   ${lessonCount} lessons loaded across 26 weeks   │`);
  console.log('  └─────────────────────────────────────────┘');
  console.log('');
});
