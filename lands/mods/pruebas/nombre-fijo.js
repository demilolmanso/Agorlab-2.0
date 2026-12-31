// el nombre atado a la cuenta de Google, con el Firebase de mentira de nube.js. node nombre-fijo.js
const B=require('./base');
// el Firestore de mentira: camino -> { fields, updateTime }
const DB=new Map();let reloj=0,cae=false,niega=false,pedidos=0;const ut=()=>new Date(17e11+(++reloj)*1000).toISOString();
const SDK=`window.firebase||(window.firebase={initializeApp:()=>({auth:()=>A})});const mk=u=>({uid:u,email:u+'@prueba',getIdToken:async()=>'ficha-'+u});let f=[];const A={onAuthStateChanged(fn){f.push(fn);const u=localStorage.getItem('fb');setTimeout(()=>fn(u?mk(u):null),30)},async signInWithPopup(){const u=window.QUIEN||'ana';localStorage.setItem('fb',u);return {user:mk(u)}},async signOut(){localStorage.removeItem('fb')}};firebase.auth=Object.assign(()=>A,{GoogleAuthProvider:class{setCustomParameters(){}}});`;
const nube=async p=>{await p.context().route('https://www.gstatic.com/**',r=>r.fulfill({contentType:'text/javascript',body:r.request().url().includes('app')?SDK:''}));
await p.context().route('https://firestore.googleapis.com/**',async r=>{const q=r.request(),u=new URL(q.url());if(!u.pathname.includes('/jugadores/'))return r.abort();pedidos++;if(cae)return r.abort();const c=u.pathname.split('/documents/')[1],m=q.method(),uid=c.split('/')[1];const H={'access-control-allow-origin':'*'};
const mal=(s,t)=>r.fulfill({status:s,headers:H,body:t});if(niega||q.headers().authorization!=='Bearer ficha-'+uid)return mal(403,'PERMISSION_DENIED');
const doc=k=>({name:'x/'+k,...DB.get(k)});if(m==='GET'){if(c.split('/').length%2){const l=[...DB.keys()].filter(k=>k.startsWith(c+'/')&&k.split('/').length===c.split('/').length+1);return r.fulfill({headers:H,json:l.length?{documents:l.map(doc)}:{}})}return DB.has(c)?r.fulfill({headers:H,json:doc(c)}):mal(404,'NOT_FOUND')}
if(m==='DELETE'){DB.delete(c);return r.fulfill({headers:H,json:{}})}
const e=u.searchParams.get('currentDocument.exists'),t=u.searchParams.get('currentDocument.updateTime');if((e==='false'&&DB.has(c))||(t&&DB.get(c)?.updateTime!==t))return mal(e?409:400,'FAILED_PRECONDITION');
DB.set(c,{fields:JSON.parse(q.postData()).fields,updateTime:ut()});return r.fulfill({headers:H,json:doc(c)})})};

(async () => {
  const P = 8650; await B.server(P); const b = await B.abrir();
  const nueva = async nom => { const p = await B.pagina(b, { port: P, nom }); await nube(p); await p.ir(); return p; };
  const entrar = async (p, q) => {
    await p.boton0('Guardar en tu cuenta');
    await p.waitForFunction(() => [...document.querySelectorAll('#prIni button')].some(b => b.textContent === 'Entrar con Google' && !b.disabled));
    await p.evaluate(q => (window.QUIEN = q), q);
    await p.boton0('Entrar con Google'); await p.waitForTimeout(3000);
  };
  const est = p => p.evaluate(() => ({ titulo: document.querySelector('#prIni h2')?.textContent, nom: JUG[0].nom, casillero: $('n1').value, fijo: $('n1').disabled, guardado: localStorage.getItem('ruta-nombre') }));
  const A = await nueva('Viejo'); console.log('sin cuenta', await est(A));
  await entrar(A, 'ana'); console.log('entró', await est(A)); await A.screenshot({ path: B.foto('nombre.png') });
  await A.evaluate(() => { document.querySelector('#prIni input').value = 'Demián'; }); await A.boton0('Es mi nombre'); await A.waitForTimeout(1500);
  console.log('eligió', await est(A), [...DB].filter(([k]) => /minombre/.test(k)).map(([k, d]) => k + ' ' + d.fields.nombre.stringValue));
  await A.reload(); await A.listo(); await A.waitForTimeout(2500); console.log('abre de nuevo', await est(A));
  const C = await nueva('Otro'); await entrar(C, 'ana'); console.log('otro aparato', await est(C));
  const D = await nueva('Beto'); await entrar(D, 'beto'); console.log('otra persona', await est(D)); await D.boton0('Más tarde'); console.log('más tarde', await est(D));
  await C.evaluate(() => [...document.querySelectorAll('#prIni button')].find(b => /cuenta|Cuenta/.test(b.textContent)).click()); await C.waitForTimeout(400); await C.boton0('Salir de la cuenta'); await C.waitForTimeout(600); console.log('salió', await est(C));
  console.log('ERRORES', A.E.slice(0, 3), C.E.slice(0, 3), D.E.slice(0, 3)); process.exit();
})().catch(e => { console.log(e); process.exit(1); });
