import {MongoClient} from 'mongodb';

const globalState=globalThis[Symbol.for('devam.mongo')] ||= {uri:null,promise:null};

function resolveUri(){
 return process.env.MONGODB_URI||'mongodb://127.0.0.1:27017/devam_hospital';
}

function resolveDbName(uri){
 if(process.env.MONGODB_DB)return process.env.MONGODB_DB;
 try{
  const parsed=new URL(uri);
  const pathName=parsed.pathname.replace(/^\//,'');
  return pathName||'devam_hospital';
 }catch{
  return 'devam_hospital';
 }
}

export async function getDb(){
 const uri=resolveUri();
 if(!globalState.promise||globalState.uri!==uri){
  globalState.uri=uri;
  const client=new MongoClient(uri,{maxPoolSize:10,serverSelectionTimeoutMS:5000});
  globalState.promise=client.connect().catch(err=>{
   globalState.promise=null;
   throw err;
  });
 }
 const client=await globalState.promise;
 return client.db(resolveDbName(uri));
}

export async function closeDb(){
 if(!globalState.promise)return;
 const client=await globalState.promise;
 globalState.promise=null;
 globalState.uri=null;
 await client.close();
}
