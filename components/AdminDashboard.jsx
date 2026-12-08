'use client';
import {useState,useEffect,useCallback} from 'react';
import {care} from '../lib/care';
import {doctors as defaultDoctors} from '../lib/doctors';
import {services} from '../lib/hospital';
import s from './AppointmentAdmin.module.css';

const statuses=['Pending','Confirmed','Completed','Cancelled'];
const transitions={Pending:['Confirmed','Cancelled'],Confirmed:['Completed','Cancelled'],Completed:[],Cancelled:[]};
const serviceName=id=>care.find(c=>c.slug===id)?.title||id;
const doctorName=id=>defaultDoctors.find(d=>d.id===id)?.name||'Any available doctor';

async function api(path,method='GET',body){
 const isForm=typeof FormData!=='undefined'&&body instanceof FormData;
 const r=await fetch(path,{
  method,
  cache:'no-store',
  credentials:'same-origin',
  ...(body?(isForm?{body}:{headers:{'Content-Type':'application/json'},body:JSON.stringify(body)}):{})
 });
 const raw=await r.text();
 let v={};
 if(raw){
  try{v=JSON.parse(raw)}catch{v={error:r.ok?'Invalid server response.':'Server error ('+r.status+').'}}
 }
 if(!r.ok)throw Object.assign(new Error(v.error||'Request failed ('+r.status+').'),{status:r.status});
 return v;
}

function DoctorManager({doctors,busy,setBusy,setError,setNotice,reload}){
 const [newDoc,setNewDoc]=useState({name:'',specialty:'',qualification:'',department:'',featured:false,verified:false});
 const [newFile,setNewFile]=useState(null);
 const [newPreview,setNewPreview]=useState('');
 const [editingId,setEditingId]=useState(null);
 const [editForm,setEditForm]=useState({});
 const [editFile,setEditFile]=useState(null);
 const [editPreview,setEditPreview]=useState('');

 useEffect(()=>{
  if(!newFile){setNewPreview('');return}
  const url=URL.createObjectURL(newFile);
  setNewPreview(url);
  return()=>URL.revokeObjectURL(url);
 },[newFile]);

 useEffect(()=>{
  if(!editFile){setEditPreview('');return}
  const url=URL.createObjectURL(editFile);
  setEditPreview(url);
  return()=>URL.revokeObjectURL(url);
 },[editFile]);

 async function handleAdd(e){
  e.preventDefault();
  setBusy(true);setError('');setNotice('');
  try{
   const fd=new FormData();
   fd.set('name',newDoc.name);
   fd.set('specialty',newDoc.specialty);
   fd.set('qualification',newDoc.qualification);
   fd.set('department',newDoc.department);
   fd.set('featured',String(newDoc.featured));
   fd.set('verified',String(newDoc.verified));
   if(newFile)fd.set('photo',newFile);
   await api('/api/admin/doctors','POST',fd);
   setNewDoc({name:'',specialty:'',qualification:'',department:'',featured:false,verified:false});
   setNewFile(null);
   setNotice('Doctor added successfully.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 function startEdit(doc){
  setEditingId(doc.id);
  setEditForm({
   name:doc.name||'',
   specialty:doc.specialty||'',
   qualification:doc.qualification||'',
   department:doc.department||'',
   featured:Boolean(doc.featured),
   verified:Boolean(doc.verified)
  });
  setEditFile(null);
 }

 async function handleSaveEdit(e,id){
  e.preventDefault();
  setBusy(true);setError('');setNotice('');
  try{
   const fd=new FormData();
   fd.set('id',id);
   fd.set('name',editForm.name);
   fd.set('specialty',editForm.specialty);
   fd.set('qualification',editForm.qualification);
   fd.set('department',editForm.department);
   fd.set('featured',String(editForm.featured));
   fd.set('verified',String(editForm.verified));
   if(editFile)fd.set('photo',editFile);
   await api('/api/admin/doctors','PATCH',fd);
   setEditingId(null);
   setEditFile(null);
   setNotice('Doctor updated successfully.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 async function quickReplacePhoto(doc,file){
  if(!file)return;
  setBusy(true);setError('');setNotice('');
  try{
   const fd=new FormData();
   fd.set('id',doc.id);
   fd.set('photo',file);
   await api('/api/admin/doctors','PATCH',fd);
   setNotice('Updated photo for '+doc.name+'.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 async function removePhoto(doc){
  if(!window.confirm('Remove photo for '+doc.name+'?'))return;
  setBusy(true);setError('');setNotice('');
  try{
   await api('/api/admin/doctors','PATCH',{id:doc.id,removePhoto:true});
   setNotice('Removed photo for '+doc.name+'.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 async function removeDoctor(doc){
  if(!window.confirm('Permanently delete '+doc.name+' from the doctor roster?'))return;
  setBusy(true);setError('');setNotice('');
  try{
   await api('/api/admin/doctors','DELETE',{id:doc.id});
   if(editingId===doc.id)setEditingId(null);
   setNotice('Deleted '+doc.name+'.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 return <div className={s.mediaSection}>
  <form className={s.mediaForm} onSubmit={handleAdd}>
   <div className={s.formHead}>
    <h3>Add New Doctor</h3>
    <span className={s.muted}>JPG, PNG, or WebP up to 5 MB</span>
   </div>
   <div className={s.mediaFields}>
    <label>Doctor Name *<input required minLength={2} maxLength={100} placeholder="e.g. Dr. Rakesh Verma" value={newDoc.name} onChange={e=>setNewDoc(v=>({...v,name:e.target.value}))}/></label>
    <label>Specialty *<input required minLength={2} maxLength={80} placeholder="e.g. Cardiology" value={newDoc.specialty} onChange={e=>setNewDoc(v=>({...v,specialty:e.target.value}))}/></label>
    <label>Qualification<input maxLength={120} placeholder="e.g. MBBS, MD (Medicine)" value={newDoc.qualification} onChange={e=>setNewDoc(v=>({...v,qualification:e.target.value}))}/></label>
    <label>Department Link<select value={newDoc.department} onChange={e=>setNewDoc(v=>({...v,department:e.target.value}))}><option value="">None / General</option>{services.map(([slug,name,sub])=><option key={slug} value={slug}>{name}{sub?' — '+sub:''}</option>)}</select></label>
   </div>
   <div className={s.uploadRow}>
    <label className={s.fileLabel}>Doctor Photo (optional)<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setNewFile(e.target.files?.[0]||null)}/></label>
    {newPreview&&<img src={newPreview} alt="New doctor preview" className={s.thumbPreview}/>}
    <label className={s.checkInline}><input type="checkbox" checked={newDoc.featured} onChange={e=>setNewDoc(v=>({...v,featured:e.target.checked}))}/><span>Featured on Homepage</span></label>
    <label className={s.checkInline}><input type="checkbox" checked={newDoc.verified} onChange={e=>setNewDoc(v=>({...v,verified:e.target.checked}))}/><span>Credentials Verified</span></label>
    <button type="submit" className="btn" disabled={busy}>{busy?'Saving…':'Add Doctor'}</button>
   </div>
  </form>

  <div className={s.mediaGrid}>
   {doctors.map(doc=>{
    const editing=editingId===doc.id;
    return <article key={doc.id} className={s.mediaCard}>
     <div className={s.mediaThumb}>
      {(editing&&editPreview)||doc.photo?<img src={(editing&&editPreview)||doc.photo} alt={doc.name}/>:<span className={s.noPhoto}>No photo uploaded</span>}
      {doc.featured&&<span className={s.badge}>Featured</span>}
      {doc.verified&&<span className={s.badgeOk}>Verified</span>}
     </div>
     {editing?<form className={s.editBody} onSubmit={e=>handleSaveEdit(e,doc.id)}>
      <label>Name<input required minLength={2} maxLength={100} value={editForm.name} onChange={e=>setEditForm(v=>({...v,name:e.target.value}))}/></label>
      <label>Specialty<input required minLength={2} maxLength={80} value={editForm.specialty} onChange={e=>setEditForm(v=>({...v,specialty:e.target.value}))}/></label>
      <label>Qualification<input maxLength={120} value={editForm.qualification} onChange={e=>setEditForm(v=>({...v,qualification:e.target.value}))}/></label>
      <label>Department<select value={editForm.department} onChange={e=>setEditForm(v=>({...v,department:e.target.value}))}><option value="">None</option>{services.map(([slug,name])=><option key={slug} value={slug}>{name}</option>)}</select></label>
      <label>Replace Photo<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setEditFile(e.target.files?.[0]||null)}/></label>
      <div className={s.checkGroup}>
       <label className={s.checkInline}><input type="checkbox" checked={editForm.featured} onChange={e=>setEditForm(v=>({...v,featured:e.target.checked}))}/><span>Featured</span></label>
       <label className={s.checkInline}><input type="checkbox" checked={editForm.verified} onChange={e=>setEditForm(v=>({...v,verified:e.target.checked}))}/><span>Verified</span></label>
      </div>
      <div className={s.rowActions}>
       <button type="submit" disabled={busy}>Save</button>
       <button type="button" disabled={busy} onClick={()=>{setEditingId(null);setEditFile(null)}}>Cancel</button>
      </div>
     </form>:<div className={s.mediaBody}>
      <p className={s.cardSub}>{doc.specialty}</p>
      <h4>{doc.name}</h4>
      <p className={s.muted}>{doc.qualification||'Qualification pending'}</p>
      <div className={s.cardActions}>
       <label className={s.uploadBtn}>
        {doc.photo?'Change Photo':'Upload Photo'}
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';quickReplacePhoto(doc,f)}}/>
       </label>
       {doc.photo&&<button type="button" className={s.warnBtn} disabled={busy} onClick={()=>removePhoto(doc)}>Remove Photo</button>}
       <button type="button" className={s.secBtn} disabled={busy} onClick={()=>startEdit(doc)}>Edit Info</button>
       <button type="button" className={s.dangerBtn} disabled={busy} onClick={()=>removeDoctor(doc)}>Delete</button>
      </div>
     </div>}
    </article>;
   })}
  </div>
 </div>;
}

function GalleryManager({gallery,busy,setBusy,setError,setNotice,reload}){
 const [title,setTitle]=useState('');
 const [description,setDescription]=useState('');
 const [file,setFile]=useState(null);
 const [preview,setPreview]=useState('');
 const [editingId,setEditingId]=useState(null);
 const [editTitle,setEditTitle]=useState('');
 const [editDesc,setEditDesc]=useState('');
 const [editFile,setEditFile]=useState(null);
 const [editPreview,setEditPreview]=useState('');

 useEffect(()=>{
  if(!file){setPreview('');return}
  const url=URL.createObjectURL(file);
  setPreview(url);
  return()=>URL.revokeObjectURL(url);
 },[file]);

 useEffect(()=>{
  if(!editFile){setEditPreview('');return}
  const url=URL.createObjectURL(editFile);
  setEditPreview(url);
  return()=>URL.revokeObjectURL(url);
 },[editFile]);

 async function handleAdd(e){
  e.preventDefault();
  if(!file){setError('Please select a photo to upload.');return}
  setBusy(true);setError('');setNotice('');
  try{
   const fd=new FormData();
   fd.set('title',title);
   fd.set('description',description);
   fd.set('photo',file);
   await api('/api/admin/gallery','POST',fd);
   setTitle('');setDescription('');setFile(null);
   setNotice('Gallery photo added.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 function startEdit(item){
  setEditingId(item.id);
  setEditTitle(item.title||'');
  setEditDesc(item.description||'');
  setEditFile(null);
 }

 async function handleSaveEdit(e,id){
  e.preventDefault();
  setBusy(true);setError('');setNotice('');
  try{
   const fd=new FormData();
   fd.set('id',id);
   fd.set('title',editTitle);
   fd.set('description',editDesc);
   if(editFile)fd.set('photo',editFile);
   await api('/api/admin/gallery','PATCH',fd);
   setEditingId(null);setEditFile(null);
   setNotice('Gallery photo updated.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 async function quickReplacePhoto(item,newFile){
  if(!newFile)return;
  setBusy(true);setError('');setNotice('');
  try{
   const fd=new FormData();
   fd.set('id',item.id);
   fd.set('photo',newFile);
   await api('/api/admin/gallery','PATCH',fd);
   setNotice('Replaced photo for '+item.title+'.');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 async function removeItem(item){
  if(!window.confirm('Delete "'+item.title+'" from gallery?'))return;
  setBusy(true);setError('');setNotice('');
  try{
   await api('/api/admin/gallery','DELETE',{id:item.id});
   if(editingId===item.id)setEditingId(null);
   setNotice('Deleted gallery photo "'+item.title+'".');
   await reload();
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 return <div className={s.mediaSection}>
  <form className={s.mediaForm} onSubmit={handleAdd}>
   <div className={s.formHead}>
    <h3>Add Gallery Photo</h3>
    <span className={s.muted}>Shown on homepage tour and /gallery page</span>
   </div>
   <div className={s.mediaFields}>
    <label>Photo Title *<input required minLength={2} maxLength={100} placeholder="e.g. ICU Ward" value={title} onChange={e=>setTitle(e.target.value)}/></label>
    <label>Description<input maxLength={240} placeholder="Short caption describing this area" value={description} onChange={e=>setDescription(e.target.value)}/></label>
   </div>
   <div className={s.uploadRow}>
    <label className={s.fileLabel}>Choose Image *<input type="file" required accept="image/jpeg,image/png,image/webp" onChange={e=>setFile(e.target.files?.[0]||null)}/></label>
    {preview&&<img src={preview} alt="New gallery preview" className={s.thumbPreview}/>}
    <button type="submit" className="btn" disabled={busy}>{busy?'Uploading…':'Add to Gallery'}</button>
   </div>
  </form>

  <div className={s.mediaGrid}>
   {gallery.map(item=>{
    const editing=editingId===item.id;
    return <article key={item.id} className={s.mediaCard}>
     <div className={s.mediaThumb}>
      <img src={(editing&&editPreview)||item.src} alt={item.title}/>
     </div>
     {editing?<form className={s.editBody} onSubmit={e=>handleSaveEdit(e,item.id)}>
      <label>Title<input required minLength={2} maxLength={100} value={editTitle} onChange={e=>setEditTitle(e.target.value)}/></label>
      <label>Description<input maxLength={240} value={editDesc} onChange={e=>setEditDesc(e.target.value)}/></label>
      <label>Replace Image<input type="file" accept="image/jpeg,image/png,image/webp" onChange={e=>setEditFile(e.target.files?.[0]||null)}/></label>
      <div className={s.rowActions}>
       <button type="submit" disabled={busy}>Save</button>
       <button type="button" disabled={busy} onClick={()=>{setEditingId(null);setEditFile(null)}}>Cancel</button>
      </div>
     </form>:<div className={s.mediaBody}>
      <h4>{item.title}</h4>
      <p className={s.muted}>{item.description}</p>
      <div className={s.cardActions}>
       <label className={s.uploadBtn}>
        Replace Photo
        <input type="file" accept="image/jpeg,image/png,image/webp" disabled={busy} onChange={e=>{const f=e.target.files?.[0];e.target.value='';quickReplacePhoto(item,f)}}/>
       </label>
       <button type="button" className={s.secBtn} disabled={busy} onClick={()=>startEdit(item)}>Edit Caption</button>
       <button type="button" className={s.dangerBtn} disabled={busy} onClick={()=>removeItem(item)}>Delete</button>
      </div>
     </div>}
    </article>;
   })}
  </div>
  {gallery.length===0&&<p className={s.empty}>No gallery photos found. Upload one above.</p>}
 </div>;
}

function PasswordManager({busy,setBusy,setError,setNotice}){
 const [currentPassword,setCurrentPassword]=useState('');
 const [newPassword,setNewPassword]=useState('');
 const [confirmPassword,setConfirmPassword]=useState('');

 async function handleReset(e){
  e.preventDefault();
  setError('');setNotice('');
  if(newPassword!==confirmPassword){
   setError('New password and confirm password do not match.');
   return;
  }
  setBusy(true);
  try{
   await api('/api/admin/password','POST',{currentPassword,newPassword});
   setCurrentPassword('');setNewPassword('');setConfirmPassword('');
   setNotice('Admin password updated successfully.');
  }catch(err){setError(err.message)}finally{setBusy(false)}
 }

 return <form className={s.mediaForm} onSubmit={handleReset} style={{maxWidth:'520px'}}>
  <div className={s.formHead}>
   <h3>Reset Admin Password</h3>
   <span className={s.muted}>Minimum 6 characters</span>
  </div>
  <label>Current Password<input type="password" required autoComplete="current-password" value={currentPassword} onChange={e=>setCurrentPassword(e.target.value)}/></label>
  <label>New Password<input type="password" required minLength={6} maxLength={128} autoComplete="new-password" value={newPassword} onChange={e=>setNewPassword(e.target.value)}/></label>
  <label>Confirm New Password<input type="password" required minLength={6} maxLength={128} autoComplete="new-password" value={confirmPassword} onChange={e=>setConfirmPassword(e.target.value)}/></label>
  <div className={s.actions}>
   <button type="submit" className="btn" disabled={busy}>{busy?'Updating…':'Update Password'}</button>
  </div>
 </form>;
}

export default function AdminDashboard(){
 const [auth,setAuth]=useState('loading');
 const [tab,setTab]=useState('appointments');
 useEffect(()=>{
  const param=new URLSearchParams(window.location.search).get('tab');
  if(param==='doctors'||param==='gallery'||param==='appointments')setTab(param);
 },[]);
 const [rows,setRows]=useState([]);
 const [doctors,setDoctors]=useState([]);
 const [gallery,setGallery]=useState([]);
 const [error,setError]=useState('');
 const [notice,setNotice]=useState('');
 const [busy,setBusy]=useState(false);
 const [username,setUsername]=useState('');
 const [password,setPassword]=useState('');
 const [filter,setFilter]=useState('All');
 const [query,setQuery]=useState('');

 const load=useCallback(async()=>{
  try{
   const [docRes,galRes]=await Promise.all([
    api('/api/admin/doctors'),
    api('/api/admin/gallery')
   ]);
   setDoctors(docRes.doctors||[]);
   setGallery(galRes.gallery||[]);
   try{
    const apptRes=await api('/api/admin/appointments');
    setRows(apptRes.appointments||[]);
   }catch(apptErr){
    if(apptErr.status===401)throw apptErr;
    setRows([]);
   }
   setAuth('yes');
   setError('');
  }catch(e){
   setRows([]);setDoctors([]);setGallery([]);
   setAuth(e.status===401?'no':'unavailable');
   setError(e.status===401?'':e.message);
  }
 },[]);

 useEffect(()=>{load()},[load]);

 async function login(e){
  e.preventDefault();setBusy(true);setError('');setNotice('');
  try{
   await api('/api/admin/session','POST',{username,password});
   setPassword('');
   await load();
  }catch(e){setError(e.message)}finally{setBusy(false)}
 }

 async function logout(){
  setBusy(true);
  try{
   await api('/api/admin/session','DELETE');
  }catch{
   // Clear client session state even if the network request fails.
  }finally{
   setRows([]);setDoctors([]);setGallery([]);setQuery('');setAuth('no');setError('');setNotice('');setBusy(false);
  }
 }

 async function update(row,status){
  if(!window.confirm('Change '+row.reference+' to '+status+'?'))return;
  setBusy(true);
  try{await api('/api/admin/appointments','PATCH',{id:row.id,status});await load()}catch(e){setError(e.message)}finally{setBusy(false)}
 }

 async function remove(row){
  if(!window.confirm('Permanently delete '+row.reference+'?'))return;
  setBusy(true);
  try{await api('/api/admin/appointments','DELETE',{id:row.id});await load()}catch(e){setError(e.message)}finally{setBusy(false)}
 }

 const visible=rows.filter(r=>(filter==='All'||r.status===filter)&&[r.reference,r.name,r.mobile,serviceName(r.service),doctorName(r.doctor)].join(' ').toLowerCase().includes(query.trim().toLowerCase()));

 if(auth==='loading')return <p role="status">Loading reception dashboard…</p>;
 if(auth==='unavailable')return <section className={s.login}><h2>Dashboard unavailable</h2><p role="alert">{error}</p><button className="btn" onClick={load}>Retry</button><button className="btn outline" onClick={logout}>Sign out</button></section>;
 if(auth==='no')return <form className={s.login} onSubmit={login}><p className={s.kicker}>AUTHORIZED STAFF ONLY</p><h2>Reception &amp; Media Admin</h2><label>Username<input autoComplete="username" required value={username} onChange={e=>setUsername(e.target.value)} placeholder="admin"/></label><label>Password<input autoComplete="current-password" type="password" required value={password} onChange={e=>setPassword(e.target.value)}/></label><p className={s.muted}>Initial login: <strong>admin</strong> / <strong>admin123</strong> (reset inside after login)</p>{error&&<p className={s.error} role="alert">{error}</p>}<button className="btn" disabled={busy}>{busy?'Signing in…':'Sign in'}</button></form>;

 return <section className={s.dashboard}>
  <div className={s.adminHead}>
   <div>
    <p className={s.kicker}>DEVAM HOSPITAL · ADMIN PANEL</p>
    <h2>Hospital Management Console</h2>
    <p>Manage appointment requests, doctor portraits &amp; roster, and hospital gallery photos.</p>
   </div>
   <div className={s.actions}>
    <button className="btn outline" onClick={load} disabled={busy}>Refresh</button>
    <button className="btn" onClick={logout} disabled={busy}>Sign out</button>
   </div>
  </div>

  <nav className={s.adminTabs} aria-label="Admin sections">
   <button type="button" aria-pressed={tab==='appointments'} onClick={()=>{setTab('appointments');setError('');setNotice('')}}>Appointments <span>{rows.length}</span></button>
   <button type="button" aria-pressed={tab==='doctors'} onClick={()=>{setTab('doctors');setError('');setNotice('')}}>Doctor Photos &amp; Roster <span>{doctors.length}</span></button>
   <button type="button" aria-pressed={tab==='gallery'} onClick={()=>{setTab('gallery');setError('');setNotice('')}}>Hospital Gallery <span>{gallery.length}</span></button>
   <button type="button" aria-pressed={tab==='password'} onClick={()=>{setTab('password');setError('');setNotice('')}}>Reset Password</button>
  </nav>

  {notice&&<p className={s.success} role="status">{notice}</p>}
  {error&&<p className={s.error} role="alert">{error}</p>}

  {tab==='appointments'&&<>
   <div className={s.metrics}>{['All',...statuses].map(t=><button type="button" key={t} aria-pressed={filter===t} onClick={()=>setFilter(t)}><span>{t==='All'?'Total requests':t}</span><strong>{t==='All'?rows.length:rows.filter(r=>r.status===t).length}</strong></button>)}</div>
   <div className={s.toolbar}><label>Search requests<input value={query} onChange={e=>setQuery(e.target.value)} placeholder="Name, mobile or reference"/></label><label>Status<select value={filter} onChange={e=>setFilter(e.target.value)}>{['All',...statuses].map(t=><option key={t}>{t}</option>)}</select></label></div>
   <p className={s.muted} aria-live="polite">{visible.length} matching requests · Contact the patient before confirming; status updates do not send messages.</p>
   <div className={s.tableWrap}><table><thead><tr>{['Reference / Patient','Contact','Service / Doctor','Preferred visit','Status','Actions'].map(t=><th key={t}>{t}</th>)}</tr></thead><tbody>{visible.map(r=><tr key={r.id}><td><strong>{r.name}</strong><small>{r.reference}</small></td><td><a href={'tel:+91'+r.mobile}>+91 {r.mobile}</a></td><td>{serviceName(r.service)}<small>{doctorName(r.doctor)}</small></td><td>{r.date}<small>{r.timing}</small></td><td><span className={s.status} data-status={r.status}>{r.status}</span></td><td><div className={s.rowActions}>{transitions[r.status]?.map(t=><button key={t} type="button" disabled={busy} onClick={()=>update(r,t)}>{t}</button>)}{['Completed','Cancelled'].includes(r.status)&&<button type="button" disabled={busy} onClick={()=>remove(r)}>Delete</button>}</div></td></tr>)}</tbody></table>{visible.length===0&&<p className={s.empty}>No appointment requests found.</p>}</div>
  </>}

  {tab==='doctors'&&<DoctorManager doctors={doctors} busy={busy} setBusy={setBusy} setError={setError} setNotice={setNotice} reload={load}/>}
  {tab==='gallery'&&<GalleryManager gallery={gallery} busy={busy} setBusy={setBusy} setError={setError} setNotice={setNotice} reload={load}/>}
  {tab==='password'&&<PasswordManager busy={busy} setBusy={setBusy} setError={setError} setNotice={setNotice}/>}
 </section>;
}
