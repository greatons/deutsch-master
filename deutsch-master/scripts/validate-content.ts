import { validateAll } from '../src/content/validate';

const { errors, warnings, stats } = validateAll();
for (const w of warnings) console.warn('WARN ', w);
for (const e of errors) console.error('ERROR', e);
console.log(stats);
if (errors.length) process.exit(1);
