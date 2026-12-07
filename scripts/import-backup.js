// Import a Mkulima backup JSON file into the Supabase `records` table.
//
// Usage:
//   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... node scripts/import-backup.js path/to/backup.json [--dry-run]
//
// Requires @supabase/supabase-js (already a devDependency). Run `npm install` first.
// Uses the service-role key so it bypasses RLS; never commit that key or print it.
// --dry-run prints what would be imported without writing anything.
const fs = require('fs');
const path = require('path');
const { createClient } = require('@supabase/supabase-js');

const args = process.argv.slice(2);
const dryRun = args.includes('--dry-run');
const file = args.find((a) => !a.startsWith('--'));

const SUPABASE_URL = process.env.SUPABASE_URL;
const SERVICE_KEY = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!file) {
  console.error('Usage: node scripts/import-backup.js <backup.json> [--dry-run]');
  process.exit(1);
}
if (!dryRun && (!SUPABASE_URL || !SERVICE_KEY)) {
  console.error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY in the environment (not needed for --dry-run).');
  process.exit(1);
}

const backup = JSON.parse(fs.readFileSync(path.resolve(file), 'utf8'));
const sb = dryRun
  ? null
  : createClient(SUPABASE_URL, SERVICE_KEY, { auth: { persistSession: false } });

function buildRows() {
  const rows = [];

  // Collections: any top-level array becomes one coll.
  for (const key of Object.keys(backup)) {
    if (key === 'meta') continue;
    const arr = backup[key];
    if (!Array.isArray(arr)) continue;
    for (const r of arr) {
      if (!r || r.id == null) continue;
      rows.push({ coll: key, id: String(r.id), data: r, deleted: false });
    }
  }

  // Meta: flatten into _meta rows, mirroring syncFlatten().
  const meta = backup.meta || {};
  for (const k of Object.keys(meta)) {
    if (k === 'passwords') continue;
    rows.push({ coll: '_meta', id: 'meta.' + k, data: meta[k], deleted: false });
  }

  // autofill: top-level or under meta.
  const autofill = backup.autofill !== undefined ? backup.autofill : meta.autofill;
  if (autofill !== undefined) {
    rows.push({ coll: '_meta', id: 'autofill', data: autofill || {}, deleted: false });
  }

  // mpesa settings.
  if (backup.mpesa !== undefined) {
    rows.push({ coll: '_meta', id: 'mpesa', data: backup.mpesa, deleted: false });
  }

  return rows;
}

async function upsertBatch(rows) {
  if (!rows.length) return;
  const { error } = await sb.from('records').upsert(rows, { onConflict: 'coll,id' });
  if (error) throw error;
}

async function main() {
  const rows = buildRows();

  // Summary by coll.
  const byColl = {};
  for (const r of rows) byColl[r.coll] = (byColl[r.coll] || 0) + 1;
  console.log('Rows to import:', rows.length);
  for (const c of Object.keys(byColl).sort()) console.log(' ', c, byColl[c]);

  if (dryRun) {
    console.log('--dry-run: no changes written.');
    return;
  }

  const CHUNK = 500;
  let done = 0;
  for (let i = 0; i < rows.length; i += CHUNK) {
    await upsertBatch(rows.slice(i, i + CHUNK));
    done += Math.min(CHUNK, rows.length - i);
    console.log('imported', done, 'of', rows.length);
  }
  console.log('Done. Total rows:', rows.length);
}

main().catch((e) => {
  console.error('Import failed:', e.message || e);
  process.exit(1);
});
