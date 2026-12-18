// Opt-in live RLS regression check. Supply two temporary signed-in sessions;
// never put access tokens in source control. All created data is removed.
import {afterAll, beforeAll, describe, expect, it} from 'vitest';
import {createClient} from '@supabase/supabase-js';
import {randomUUID} from 'node:crypto';

const url = process.env['STORAGE_TEST_URL'];
const key = process.env['STORAGE_TEST_KEY'];
const ownerToken = process.env['STORAGE_TEST_OWNER_TOKEN'];
const peerToken = process.env['STORAGE_TEST_PEER_TOKEN'];

describe.skipIf(!url || !key || !ownerToken || !peerToken)('private SIPRAS media access (live RLS)', () => {
 const client = (token?: string) => createClient(url!, key!, {
  auth: {persistSession:false, autoRefreshToken:false, storageKey:`storage-test-${randomUUID()}`},
  ...(token ? {global:{headers:{Authorization:`Bearer ${token}`}}} : {}),
 });
 let owner: ReturnType<typeof client>;
 let peer: ReturnType<typeof client>;
 let anonymous: ReturnType<typeof client>;
 const path = `security-check-${randomUUID()}.png`;
 let inventoryId: string | undefined;
 let uploaded = false;

 beforeAll(async () => {
  owner = client(ownerToken);
  peer = client(peerToken);
  anonymous = client();
  const {error} = await owner.storage.from('sipras-media').upload(path, new Uint8Array([137,80,78,71,13,10,26,10]), {contentType:'image/png'});
  expect(error).toBeNull();
  uploaded = true;
 });

 it('lets the uploader read an unattached file', async () => {
  const result = await owner.storage.from('sipras-media').download(path);
  expect(result.error).toBeNull();
  expect(result.data?.size).toBe(8);
 });

 it('denies another manager an unattached file and signed link', async () => {
  const result = await peer.storage.from('sipras-media').download(path);
  expect(result.error).not.toBeNull();
  expect(result.data).toBeNull();
  const signed = await peer.storage.from('sipras-media').createSignedUrl(path,60);
  expect(signed.error).not.toBeNull();
  expect(signed.data).toBeNull();
 });

 it('keeps inventory photos shared between DKM managers', async () => {
  const category = await owner.from('categories').select('id').limit(1).single();
  const location = await owner.from('locations').select('id').limit(1).single();
  expect(category.error).toBeNull();
  expect(location.error).toBeNull();
  const saved = await owner.from('inventory').insert({
   code:`SEC-${randomUUID()}`, name:'Pemeriksaan akses foto sementara',
   quantity:1, unit:'Unit', condition:'Baik', acquired_on:'2026-12-18',
   category_id:category.data?.id, location_id:location.data?.id, photo_url:path,
  }).select('id').single();
  inventoryId = saved.data?.id;
  expect(saved.error).toBeNull();
  const result = await peer.storage.from('sipras-media').download(path);
  expect(result.error).toBeNull();
  expect(result.data?.size).toBe(8);
 });

 it('denies unsigned visitors even a linked inventory photo', async () => {
  const result = await anonymous.storage.from('sipras-media').download(path);
  expect(result.error).not.toBeNull();
  expect(result.data).toBeNull();
 });

 afterAll(async () => {
  if(inventoryId) {
   const removed = await owner.from('inventory').delete().eq('id',inventoryId);
   expect(removed.error).toBeNull();
  }
  if(uploaded) {
   const removed = await owner.storage.from('sipras-media').remove([path]);
   expect(removed.error).toBeNull();
  }
 });
});