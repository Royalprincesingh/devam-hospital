import {randomBytes} from 'node:crypto';
import {readFile,writeFile,chmod,mkdir} from 'node:fs/promises';
import {homedir} from 'node:os';
import path from 'node:path';
const file=path.resolve('.env.local');
let old='';try{old=await readFile(file,'utf8')}catch(e){if(e.code!=='ENOENT')throw e}
const keys=['ADMIN_USERNAME','ADMIN_PASSWORD','ADMIN_SESSION_SECRET','APPOINTMENT_DATA_KEY','APPOINTMENT_DATA_DIR'];
// Remove empty placeholders from a copied example, never overwrite configured secrets.
old=old.split('\n').filter(line=>!keys.some(k=>new RegExp('^\\s*'+k+'\\s*=\\s*(?:""|\'\')?\\s*
if(keys.some(k=>new RegExp('^\\s*(?:export\\s+)?'+k+'\\s*=', 'm').test(old))){console.error('Admin settings already exist in .env.local. Review them manually. No secrets were overwritten.');process.exit(1)}
const dir=path.join(homedir(),'.devam-hospital-data');
await mkdir(dir,{recursive:true,mode:0o700});
const password=randomBytes(24).toString('base64url');
const values={ADMIN_USERNAME:'admin',ADMIN_PASSWORD:password,ADMIN_SESSION_SECRET:randomBytes(32).toString('hex'),APPOINTMENT_DATA_KEY:randomBytes(32).toString('hex'),APPOINTMENT_DATA_DIR:dir};
await writeFile(file,old+'\n'+Object.entries(values).map(([k,v])=>k+'='+JSON.stringify(v)).join('\n')+'\n',{mode:0o600});await chmod(file,0o600);
console.log('Admin username: admin\nAdmin password: '+password+'\nSave this password securely. Do not commit or share .env.local.\nRestart Next.js, then open /admin.');
).test(line))).join('\n');
if(keys.some(k=>new RegExp('^\\s*(?:export\\s+)?'+k+'\\s*=', 'm').test(old))){console.error('Admin settings already exist in .env.local. Review them manually. No secrets were overwritten.');process.exit(1)}
const dir=path.join(homedir(),'.devam-hospital-data');
await mkdir(dir,{recursive:true,mode:0o700});
const password=randomBytes(24).toString('base64url');
const values={ADMIN_USERNAME:'admin',ADMIN_PASSWORD:password,ADMIN_SESSION_SECRET:randomBytes(32).toString('hex'),APPOINTMENT_DATA_KEY:randomBytes(32).toString('hex'),APPOINTMENT_DATA_DIR:dir};
await writeFile(file,old+'\n'+Object.entries(values).map(([k,v])=>k+'='+JSON.stringify(v)).join('\n')+'\n',{mode:0o600});await chmod(file,0o600);
console.log('Admin username: admin\nAdmin password: '+password+'\nSave this password securely. Do not commit or share .env.local.\nRestart Next.js, then open /admin.');
