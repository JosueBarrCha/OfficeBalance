"use strict";
let session=0,revision=0,ref=null,unsubscribe=null,auth,db,saving=false,confirmed=empty(),pending=null;
function gate(message,login=false,signed=false){
 $('workspace').hidden=true;$('gate').hidden=false;$('message').textContent=message;
 $('login').hidden=!login;$('leave').hidden=!signed;$('reload').hidden=login;
}
function resetUI(){
 selected.clear();selecting=false;editing=[];editingRange=null;
 for(const id of ['modal','rangeModal','toast'])$(id).classList.remove('show');
 $('file').value='';$('workspace').inert=false;$('busy').hidden=true;
}
function accept(record){
 if(record.revision<revision)return;
 const changed=revision!==record.revision&&!$('workspace').hidden;
 if(changed){resetUI();toast('Se actualizaron los datos desde otro dispositivo.')}
 revision=record.revision;confirmed=record.payload;data=structuredClone(confirmed);
 $('cloudState').textContent=revision?'Sincronizado con Firebase':'Sin registros. Puedes importar tu copia JSON.';
 $('workspace').hidden=false;$('gate').hidden=true;render();
}
function readRecord(snapshot){
 if(!snapshot.exists)return {revision:0,payload:empty()};
 const v=snapshot.data();
 if(!Number.isSafeInteger(v.revision)||v.revision<1)throw Error('invalid');
 return {revision:v.revision,payload:normalize(JSON.parse(v.payload))};
}
function connect(user){
 const token=++session;
 unsubscribe?.();unsubscribe=null;ref=null;revision=0;saving=false;pending=null;confirmed=empty();data=empty();resetUI();render();
 $('identity').textContent=user?.email||'';
 if(!user)return gate('Inicia sesión para consultar y sincronizar tu asistencia.',true);
 gate('Cargando tu calendario…',false,true);
 ref=db.collection('users').doc(user.uid).collection('officeBalance').doc('calendar');
 unsubscribe=ref.onSnapshot({includeMetadataChanges:true},snapshot=>{
  if(token!==session||snapshot.metadata.hasPendingWrites)return;
  if(snapshot.metadata.fromCache){
   if($('workspace').hidden)gate('Esperando conexión con Firestore…',false,true);
   else $('cloudState').textContent='Esperando conexión. Los cambios requieren internet.';
   return;
  }
  try{const record=readRecord(snapshot);if(saving)pending=record;else accept(record)}
  catch{gate('Los datos no tienen el formato esperado. No se modificaron.',false,true)}
 },err=>{if(token===session)gate('No se pudo leer Firestore. Revisa la base de datos y las reglas de acceso ('+err.code+').',false,true)});
}
async function persist(){
 const target=ref,token=session,base=revision;
 if(!target||saving||$('workspace').hidden)return;
 const payload=JSON.stringify(data);
 saving=true;$('busy').hidden=false;$('workspace').inert=true;pending=null;
 let message='';
 try{
  if(new Blob([payload]).size>950000)throw Error('size');
  await db.runTransaction(async tx=>{
   const current=readRecord(await tx.get(target));
   if(current.revision!==base){pending=current;throw Error('conflict')}
   if(token!==session)throw Error('session');
   tx.set(target,{revision:base+1,payload,updatedAt:firebase.firestore.FieldValue.serverTimestamp()});
  });
  if(token!==session)return;
  revision=base+1;confirmed=JSON.parse(payload);message='Guardado en Firebase';
 }catch(e){
  if(token!==session)return;
  message=e.message==='conflict'?'Otra sesión cambió el calendario. Revisa los datos y repite el cambio.':e.message==='size'?'La copia supera el límite de 950 KB. No se guardó.':'No se guardó el cambio. Revisa la conexión y los permisos.';
 }finally{
  if(token===session){
   saving=false;$('busy').hidden=true;$('workspace').inert=false;
   if(pending&&pending.revision>revision)accept(pending);
   else {data=structuredClone(confirmed);render()}
   pending=null;$('cloudState').textContent=message;toast(message);
  }
 }
}
async function initCloud(){
 if(typeof firebaseConfig==='undefined'||!firebaseConfig.apiKey||!firebaseConfig.authDomain||!firebaseConfig.projectId||!firebaseConfig.appId)
  return gate('Falta configurar Firebase. Agrega los datos de la app web en firebase-config.js y vuelve a publicar.');
 try{
  firebase.initializeApp(firebaseConfig);auth=firebase.auth();db=firebase.firestore();
  await auth.setPersistence(firebase.auth.Auth.Persistence.SESSION);
  $('login').onclick=async()=>{
   $('login').disabled=true;
   try{await auth.signInWithPopup(new firebase.auth.GoogleAuthProvider())}
   catch(err){gate(({'auth/unauthorized-domain':'Agrega este dominio a los dominios autorizados de Firebase.','auth/popup-blocked':'Permite las ventanas emergentes e inténtalo de nuevo.','auth/popup-closed-by-user':'Se cerró el inicio de sesión.','auth/operation-not-allowed':'Activa Google en Firebase Authentication.'})[err.code]||'No se pudo iniciar sesión ('+err.code+').',true)}
   finally{$('login').disabled=false}
  };
  $('logout').onclick=$('leave').onclick=async()=>{try{await auth.signOut()}catch{alert('No se pudo cerrar la sesión. Inténtalo de nuevo.')}};
  auth.onAuthStateChanged(connect,()=>gate('Error al verificar la sesión. Vuelve a intentarlo.'));
 }catch{gate('No se pudo iniciar Firebase. Revisa la conexión y firebase-config.js.')}
}
initCloud();
