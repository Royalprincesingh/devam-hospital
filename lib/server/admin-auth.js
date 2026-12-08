import {randomBytes,scryptSync,timingSafeEqual} from 'node:crypto';
import {getDb} from './mongodb.js';

function hashPassword(password,salt=randomBytes(16).toString('hex')){
 const derived=scryptSync(password,salt,64).toString('hex');
 return salt+':'+derived;
}

function verifyHash(password,stored){
 if(typeof password!=='string'||typeof stored!=='string'||!stored.includes(':'))return false;
 const [salt,expectedHex]=stored.split(':');
 if(!salt||!expectedHex)return false;
 const actual=scryptSync(password,salt,64);
 const expected=Buffer.from(expectedHex,'hex');
 if(actual.length!==expected.length)return false;
 return timingSafeEqual(actual,expected);
}

export async function getAdminRecord(){
 const db=await getDb();
 const col=db.collection('admin_auth');
 let record=await col.findOne({_id:'primary'});
 if(!record){
  const envSecret=process.env.ADMIN_SESSION_SECRET;
  const sessionSecret=/^[0-9a-f]{64}$/i.test(envSecret||'')?envSecret:randomBytes(32).toString('hex');
  const username=process.env.ADMIN_USERNAME||'admin';
  const initialPassword=process.env.ADMIN_PASSWORD||'admin123';
  const doc={
   _id:'primary',
   username,
   passwordHash:hashPassword(initialPassword),
   sessionSecret,
   updatedAt:new Date().toISOString()
  };
  await col.updateOne({_id:'primary'},{$setOnInsert:doc},{upsert:true});
  record=await col.findOne({_id:'primary'});
 }
 return record;
}

export async function verifyAdminCredentials(username,password){
 if(typeof username!=='string'||typeof password!=='string'||username.length>128||password.length>512)return false;
 const record=await getAdminRecord();
 const uA=Buffer.from(username);
 const uB=Buffer.from(record.username);
 if(uA.length!==uB.length||!timingSafeEqual(uA,uB))return false;
 return verifyHash(password,record.passwordHash);
}

export async function updateAdminPassword(currentPassword,newPassword){
 if(typeof currentPassword!=='string'||typeof newPassword!=='string')throw new Error('Password is required.');
 if(newPassword.length<6||newPassword.length>128)throw new Error('New password must be 6–128 characters.');
 const record=await getAdminRecord();
 if(!verifyHash(currentPassword,record.passwordHash))throw new Error('Current password is incorrect.');
 const db=await getDb();
 const nextHash=hashPassword(newPassword);
 await db.collection('admin_auth').updateOne(
  {_id:'primary'},
  {$set:{passwordHash:nextHash,updatedAt:new Date().toISOString()}}
 );
 return true;
}
