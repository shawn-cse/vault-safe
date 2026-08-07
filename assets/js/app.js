const $=(s,c=document)=>c.querySelector(s);
const $$=(s,c=document)=>[...c.querySelectorAll(s)];
const store= {
  get(k,f) {
    try {
      return JSON.parse(localStorage.getItem(k))??f
    }
    catch {
      return f
    }
  }, set(k,v) {
    localStorage.setItem(k,JSON.stringify(v))
  }
};
const money=(n)=>new Intl.NumberFormat('en-US', {
  style:'currency',currency:'USD',maximumFractionDigits:0
}).format(Number(n)||0);
function toast(msg) {
  const el=$('#toast');
  if(!el)return;
  el.textContent=msg;
  el.classList.add('show');
  clearTimeout(window.__toast);
  window.__toast=setTimeout(()=>el.classList.remove('show'),2300)
}
$('#menuBtn')?.addEventListener('click',()=>document.body.classList.toggle('menu-open'));
$$('.nav a').forEach(a=>a.addEventListener('click',()=>document.body.classList.remove('menu-open')));
function esc(v='') {
  return String(v).replace(/[&<>'"]/g,c=>( {
    '&':'&amp;','<':'&lt;','>':'&gt;',"'":'&#39;','"':'&quot;'
  }
  [c]))
}
function downloadText(name,text,type='text/plain') {
  const a=document.createElement('a');
  a.href=URL.createObjectURL(new Blob([text], {
    type
  }));
  a.download=name;
  a.click();
  URL.revokeObjectURL(a.href)
}
let master='', credentials=[];
const vkey='vaultsafe_data';
function bytesToB64(a) {
  return btoa(String.fromCharCode(...a))
}
function b64ToBytes(s) {
  return Uint8Array.from(atob(s),c=>c.charCodeAt(0))
}
async function derive(password,salt) {
  const material=await crypto.subtle.importKey('raw',new TextEncoder().encode(password),'PBKDF2',false,['deriveKey']);
  return crypto.subtle.deriveKey( {
    name:'PBKDF2',salt,iterations:120000,hash:'SHA-256'
  },material, {
    name:'AES-GCM',length:256
  },false,['encrypt','decrypt'])
}
async function encrypt(data,password) {
  const salt=crypto.getRandomValues(new Uint8Array(16)), iv=crypto.getRandomValues(new Uint8Array(12)), key=await derive(password,salt), cipher=await crypto.subtle.encrypt( {
    name:'AES-GCM',iv
  },key,new TextEncoder().encode(JSON.stringify(data)));
  return {
    salt:bytesToB64(salt), iv:bytesToB64(iv), cipher:bytesToB64(new Uint8Array(cipher))
  }
}
async function decrypt(payload,password) {
  const salt=b64ToBytes(payload.salt), iv=b64ToBytes(payload.iv), key=await derive(password,salt), plain=await crypto.subtle.decrypt( {
    name:'AES-GCM',iv
  },key,b64ToBytes(payload.cipher));
  return JSON.parse(new TextDecoder().decode(plain))
}
async function saveVault() {
  localStorage.setItem(vkey,JSON.stringify(await encrypt(credentials,master)));
  $('#credentialCount').textContent=credentials.length
}
function renderVault() {
  const q=$('#credentialSearch').value.toLowerCase();
  $('#credentialList').innerHTML=credentials.filter(c=>(c.service+c.username).toLowerCase().includes(q)).map(c=>`<article class="card"><span class="pill">${esc(c.service)}</span><h3>${esc(c.username)}</h3><p class="muted">••••••••••••</p><div class="actions"><button class="btn btn-secondary btn-sm" data-copy="${c.id}">Copy</button><button class="btn btn-danger btn-sm" data-del="${c.id}">Delete</button></div></article>`).join('')||'<article class="card empty">No credentials saved.</article>';
  $('#credentialCount').textContent=credentials.length
}
async function unlock() {
  const password=$('#masterPassword').value;
  if(password.length<8) {
    $('#lockMessage').innerHTML='<div class="notice danger-notice">Use at least 8 characters.</div>';
    return
  }
  try {
    const raw=localStorage.getItem(vkey);
    credentials=raw?await decrypt(JSON.parse(raw),password):[];
    master=password;
    $('#lockPanel').classList.add('hidden');
    $('#vaultPanel').classList.remove('hidden');
    $('#vaultStatus').textContent='Unlocked';
    renderVault();
    if(!raw)await saveVault();
    toast('Vault unlocked')
  }
  catch {
    $('#lockMessage').innerHTML='<div class="notice danger-notice">Incorrect master password or damaged vault.</div>'
  }
}
function lock() {
  master='';
  credentials=[];
  $('#masterPassword').value='';
  $('#vaultPanel').classList.add('hidden');
  $('#lockPanel').classList.remove('hidden');
  $('#vaultStatus').textContent='Locked';
  toast('Vault locked')
}
$('#unlockVault').onclick=unlock;
$('#lockVault').onclick=lock;
$('#credentialForm').onsubmit=async e=> {
  e.preventDefault();
  const f=new FormData(e.currentTarget);
  credentials.unshift( {
    id:Date.now(),service:f.get('service').trim(),username:f.get('username').trim(),password:f.get('password'),url:f.get('url')
  });
  await saveVault();
  e.currentTarget.reset();
  renderVault();
  toast('Credential encrypted')
};
$('#credentialSearch').oninput=renderVault;
$('#credentialList').onclick=async e=> {
  const id=+e.target.dataset.copy, del=+e.target.dataset.del;
  if(id) {
    const c=credentials.find(x=>x.id===id);
    await navigator.clipboard.writeText(c.password);
    toast('Password copied')
  }
  if(del) {
    credentials=credentials.filter(c=>c.id!==del);
    await saveVault();
    renderVault();
    toast('Credential deleted')
  }
};
