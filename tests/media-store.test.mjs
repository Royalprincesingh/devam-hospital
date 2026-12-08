import test from 'node:test';
import assert from 'node:assert/strict';
import {randomUUID} from 'node:crypto';
import {getDb,closeDb} from '../lib/server/mongodb.js';
import {
 getPublicContent,
 readUploadedMedia,
 addDoctor,
 updateDoctor,
 deleteDoctor,
 addGalleryItem,
 updateGalleryItem,
 deleteGalleryItem
} from '../lib/server/media-store.js';

function fakeFile(bytes,name='photo.png',type='image/png'){
 return {
  name,
  type,
  size:bytes.length,
  async arrayBuffer(){return bytes.buffer.slice(bytes.byteOffset,bytes.byteOffset+bytes.byteLength)}
 };
}

const PNG_BYTES=Buffer.from([0x89,0x50,0x4e,0x47,0x0d,0x0a,0x1a,0x0a,0,0,0,13]);
const JPG_BYTES=Buffer.from([0xff,0xd8,0xff,0xe0,0,16,0x4a,0x46,0x49,0x46,0,1]);
const WEBP_BYTES=Buffer.from('RIFF0000WEBPdata');

test('MongoDB doctor and gallery photo CRUD lifecycle with binary upload validation and cleanup',async()=>{
 const testDb='devam_hospital_test_'+randomUUID().slice(0,8);
 process.env.MONGODB_URI='mongodb://127.0.0.1:27017/'+testDb;
 process.env.MONGODB_DB=testDb;
 try{
  const seeded=await getPublicContent();
  assert.ok(seeded.doctors.length>=10);
  assert.equal(seeded.gallery.length,2);

  await assert.rejects(()=>addDoctor({name:'Dr. Bad',specialty:'Cardiology'},fakeFile(Buffer.from('<svg></svg>'),'xss.svg','image/svg+xml')),/Only valid JPG, PNG, or WebP/);

  const addedDoc=await addDoctor({name:'Dr. Mongo Card',specialty:'Cardiology',qualification:'MBBS, MD',department:'cardiology',verified:true},fakeFile(PNG_BYTES));
  assert.ok(addedDoc.id.startsWith('doc-'));
  assert.ok(addedDoc.photo?.startsWith('/api/media/'));
  const firstFile=addedDoc.photo.replace('/api/media/','');
  const read1=await readUploadedMedia(firstFile);
  assert.equal(read1?.mime,'image/png');

  const updatedDoc=await updateDoctor(addedDoc.id,{name:'Dr. Mongo Updated'},fakeFile(JPG_BYTES,'doc.jpg','image/jpeg'),false);
  assert.equal(updatedDoc.name,'Dr. Mongo Updated');
  assert.notEqual(updatedDoc.photo,addedDoc.photo);
  assert.equal(await readUploadedMedia(firstFile),null);
  const secondFile=updatedDoc.photo.replace('/api/media/','');
  assert.equal((await readUploadedMedia(secondFile))?.mime,'image/jpeg');

  const clearedDoc=await updateDoctor(addedDoc.id,{},null,true);
  assert.equal(clearedDoc.photo,null);
  assert.equal(await readUploadedMedia(secondFile),null);

  assert.equal(await deleteDoctor(addedDoc.id),true);
  assert.equal(await deleteDoctor(addedDoc.id),false);

  const addedGal=await addGalleryItem({title:'ICU Ward',description:'Modern ICU beds'},fakeFile(WEBP_BYTES,'icu.webp','image/webp'));
  assert.ok(addedGal.src.startsWith('/api/media/'));
  const galFile1=addedGal.src.replace('/api/media/','');
  assert.equal((await readUploadedMedia(galFile1))?.mime,'image/webp');

  const updatedGal=await updateGalleryItem(addedGal.id,{title:'NICU Ward'},fakeFile(PNG_BYTES,'nicu.png','image/png'));
  assert.equal(updatedGal.title,'NICU Ward');
  assert.equal(await readUploadedMedia(galFile1),null);
  const galFile2=updatedGal.src.replace('/api/media/','');

  assert.equal(await deleteGalleryItem(addedGal.id),true);
  assert.equal(await readUploadedMedia(galFile2),null);
  assert.equal(await readUploadedMedia('../content.json'),null);
 }finally{
  const db=await getDb();
  await db.dropDatabase();
  await closeDb();
  delete process.env.MONGODB_URI;
  delete process.env.MONGODB_DB;
 }
});
