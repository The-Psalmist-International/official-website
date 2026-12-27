/* Append Shop and Italy to the lists already published in Sanity. Existing items are never changed.
   Preview with `npm run cms:add-shop-italy`; write with `npm run cms:add-shop-italy -- --apply`. */
import { createClient } from '@sanity/client';
import nextEnv from '@next/env';
import { readFile } from 'node:fs/promises';

nextEnv.loadEnvConfig(process.cwd());
const projectId = process.env.NEXT_PUBLIC_SANITY_PROJECT_ID;
const dataset = process.env.NEXT_PUBLIC_SANITY_DATASET;
const token = process.env.SANITY_API_WRITE_TOKEN;
const apply = process.argv.includes('--apply');
if (!projectId || !dataset || (apply && !token)) throw new Error('Set the Sanity project, dataset and (to apply) SANITY_API_WRITE_TOKEN.');
const collections = JSON.parse(await readFile(new URL('../content/cms-collections.json', import.meta.url), 'utf8'));
const additions = [['navigation', 'label', 'Shop'], ['footerLinks', 'label', 'Shop'], ['locations', 'name', 'Italy']];
const client = createClient({ projectId, dataset, token, apiVersion: '2025-02-19', useCdn: false, perspective: 'raw' });

for (const [key, field, value] of additions) {
  const item = collections[key].find(entry => entry[field] === value);
  // An open draft gets the item too, otherwise publishing that draft would remove it again.
  const documents = await client.fetch('*[_id in [$id, "drafts." + $id]]{_id,_rev,items}', { id: `collection-${key}` });
  if (!documents.length) console.log(`${key}: nothing published, the site already uses its built-in list`);
  for (const doc of documents) {
    if (doc.items?.some(entry => entry[field] === value)) { console.log(`${doc._id}: ${value} already present`); continue; }
    if (!doc.items?.length) { console.log(`${doc._id}: empty, the built-in list is used`); continue; }
    if (apply) await client.patch(doc._id).ifRevisionId(doc._rev).append('items', [{ ...item, _type: `${key}Item`, _key: `added-${value.toLowerCase()}` }]).commit();
    console.log(`${doc._id}: ${apply ? 'added' : 'would add'} ${value}`);
  }
}
