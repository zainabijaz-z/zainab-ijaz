(function(){
var $=function(i){return document.getElementById(i)};
var SCH={
profile:{n:'Profile',one:1,f:[['name','Your name'],['tag','Small greeting above the name'],['roles','Typing roles (one per line)','l'],['lead','Intro paragraph','a'],['tagline','Footer tagline'],['photo','Profile photo','i']]},
about:{n:'About',one:1,f:[['text','About text (blank line = new paragraph)','a']]},
skills:{n:'Skills',one:1,f:[['groups','Skill groups: one group per line, skills separated by commas','g']]},
projects:{n:'Projects',f:[['title','Title'],['category','Category label (e.g. Cloud Security)'],['summary','Short description','a'],['meta','Sub-heading line'],['tools','Tool badges (comma separated)','c'],['body','Details paragraph (Read more)','a'],['points','Detail bullets (one per line)','l'],['tags','Tags (comma separated)','c'],['image','Project picture','i']]},
experience:{n:'Experience',top:1,f:[['title','Role'],['org','Company / place'],['period','Period (e.g. 2026 – Present)'],['status','Badge (Active / Past / Completed)'],['summary','Description','a'],['points','Bullets (one per line)','l'],['tags','Tags (comma separated)','c']]},
certs:{n:'Certifications',f:[['title','Name'],['issuer','Issuer'],['link','Verify link (https://)'],['image','Certificate picture','i']]},
contact:{n:'Contact',one:1,f:[['heading','Heading'],['text','Text','a'],['email','Email'],['linkedin','LinkedIn URL (https://)']]}};
var data=null,type='profile',editing=null,busy=false,form=$('edit'),login=$('login');
function say(m,bad){var s=$('status');s.textContent=m;s.className=m?'note '+(bad?'err':'ok'):''}
function el(t,c,x){var e=document.createElement(t);if(c)e.className=c;if(x)e.textContent=x;return e}
function api(path,o){o=o||{};return fetch('/api/gh?p='+encodeURIComponent(path),{method:o.method||'GET',cache:'no-store',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Admin':'1'},body:o.body&&JSON.stringify({message:o.body.message,content:o.body.content,sha:o.body.sha})}).then(function(r){if(r.ok)return r.json();return r.json().catch(function(){return{}}).then(function(j){throw new Error(j.error||({401:'Session expired. Please sign in again.',409:'The file changed meanwhile. Please try again.',422:'GitHub rejected the change.'}[r.status])||'Error '+r.status)})})}
function b64(b){var s='';for(var i=0;i<b.length;i+=32768)s+=String.fromCharCode.apply(null,b.subarray(i,i+32768));return btoa(s)}
function read(){return api('/contents/data/content.json').then(function(f){var d=JSON.parse(new TextDecoder().decode(Uint8Array.from(atob(f.content.replace(/\n/g,'')),function(c){return c.charCodeAt(0)})));Object.keys(SCH).forEach(function(k){if(d[k]==null)d[k]=SCH[k].one?{}:[]});return{d:d,sha:f.sha}})}
function put(path,content,msg,sha){return api('/contents/'+path,{method:'PUT',body:{message:msg,content:content,sha:sha}})}
function commit(change,msg){return read().then(function(x){change(x.d);return put('data/content.json',b64(new TextEncoder().encode(JSON.stringify(x.d,null,2))),msg,x.sha).then(function(){data=x.d})})}
function run(fn,done){if(busy)return;busy=true;say('Saving…');fn().then(function(){render();say(done)}).catch(function(e){say(e.message,true)}).then(function(){busy=false})}
function upload(file,key){if(!file)return Promise.resolve(null);return createImageBitmap(file).then(function(img){var k=Math.min(1,1200/img.width),c=document.createElement('canvas');c.width=Math.round(img.width*k);c.height=Math.round(img.height*k);c.getContext('2d').drawImage(img,0,0,c.width,c.height);var u=c.toDataURL('image/webp',.85),ext=u.indexOf('data:image/webp')===0?'webp':'png',p='assets/uploads/'+key+'-'+Date.now()+'.'+ext;return put(p,u.split(',')[1],'Upload picture').then(function(){return p})})}
var get={t:function(v){return v||''},a:function(v){return v||''},l:function(v){return(v||[]).join('\n')},c:function(v){return(v||[]).join(', ')},g:function(v){return(v||[]).map(function(x){return x.join(', ')}).join('\n')}};
var set={t:function(v){return v.trim()},a:function(v){return v.trim()},l:function(v){return v.split('\n').map(function(x){return x.trim()}).filter(Boolean)},c:function(v){return v.split(',').map(function(x){return x.trim()}).filter(Boolean)},g:function(v){return v.split('\n').map(function(r){return set.c(r)}).filter(function(r){return r.length})}};
function open(i){editing=i;var s=SCH[type];$('fields').textContent='';
s.f.forEach(function(f){var k=f[0],t=f[2]||'t',lb=el('label','',f[1]),inp;
if(t==='i'){inp=el('input');inp.type='file';inp.accept='image/png,image/jpeg,image/webp';lb.appendChild(inp);if(i&&i[k]){var r=el('label','chk');var cb=el('input');cb.type='checkbox';cb.name='rm_'+k;r.appendChild(cb);r.appendChild(document.createTextNode(' Remove current picture'));lb.appendChild(r)}}
else{inp=t==='t'?el('input'):el('textarea');inp.value=get[t](i&&i[k]);if(t==='l'||t==='g')inp.rows=5;lb.appendChild(inp)}
inp.name=k;$('fields').appendChild(lb)});
form.elements.hidden.checked=!!(i&&i.hidden);$('hidebox').hidden=!!s.one;
$('formtitle').textContent=s.one?'Edit '+s.n:(i?'Edit: '+i.title:'Add new')}
function btn(t,fn,c){var b=el('button','btn sm '+(c||''),t);b.type='button';b.addEventListener('click',fn);return b}
function render(){$('tabs').textContent='';
Object.keys(SCH).forEach(function(k){var b=btn(SCH[k].n,function(){type=k;say('');editing=null;render()});b.setAttribute('aria-selected',k===type);$('tabs').appendChild(b)});
var s=SCH[type];$('heading').textContent=s.n;var rows=$('rows');rows.textContent='';$('listbox').hidden=!!s.one;
if(!s.one){var list=data[type];list.forEach(function(i){var tr=el('tr'),td=el('td','',i.title+(i.hidden?' (hidden)':'')),c=el('td'),a=el('div','acts');
var move=function(st){run(function(){return commit(function(d){var x=d[type].findIndex(function(y){return y.id===i.id}),y=x+st;if(x<0||y<0||y>=d[type].length)return;var t=d[type][x];d[type][x]=d[type][y];d[type][y]=t},'Reorder '+type)},'Order saved.')};
a.appendChild(btn('Edit',function(){open(i);form.scrollIntoView()}));a.appendChild(btn('↑',function(){move(-1)}));a.appendChild(btn('↓',function(){move(1)}));
a.appendChild(btn('Delete',function(){if(!confirm('Delete "'+i.title+'"?'))return;run(function(){return commit(function(d){d[type]=d[type].filter(function(y){return y.id!==i.id})},'Delete from '+type).then(function(){editing=null})},'Deleted.')},'danger'));
c.appendChild(a);tr.appendChild(td);tr.appendChild(c);rows.appendChild(tr)});
if(!list.length){var tr=el('tr');tr.appendChild(el('td','','Nothing here yet. Use the form below.'));rows.appendChild(tr)}}
open(s.one?data[type]:editing&&data[type].some(function(y){return y.id===editing.id})?editing:null)}
form.addEventListener('submit',function(e){e.preventDefault();var s=SCH[type],t=type,old=editing,vals={},files={},bad=null;
s.f.forEach(function(f){var k=f[0],ty=f[2]||'t',n=form.elements[k];if(ty==='i'){files[k]=n.files[0];vals['rm_'+k]=form.elements['rm_'+k]&&form.elements['rm_'+k].checked}else{vals[k]=set[ty](n.value);if(/^(link|linkedin)$/.test(k)&&vals[k]&&!/^https:\/\//i.test(vals[k]))bad='"'+f[1]+'" must start with https://'}});
if(bad){say(bad,true);return}
run(function(){var keys=Object.keys(files),ups=keys.map(function(k){return upload(files[k],k)});
return Promise.all(ups).then(function(paths){var item=s.one?{}:Object.assign({},old||{id:(vals.title||'item').toLowerCase().replace(/[^a-z0-9]+/g,'-').replace(/^-|-$/g,'')+'-'+Date.now().toString(36)});
s.f.forEach(function(f){var k=f[0];if(f[2]==='i'){var p=paths[keys.indexOf(k)];if(p){item[k]=p}else if(vals['rm_'+k]){item[k]=''}}else item[k]=vals[k]});
if(!s.one){item.hidden=form.elements.hidden.checked;if(!old&&item.title&&!item.alt)item.alt=item.title}
return commit(function(d){if(s.one)d[t]=Object.assign(d[t]||{},item);else{var a=d[t].findIndex(function(y){return y.id===item.id});if(a>=0)d[t][a]=item;else if(s.top)d[t].unshift(item);else d[t].push(item)}},'Update '+t).then(function(){if(!s.one)editing=null})})},'Saved. The site updates in a minute or two.')});
$('cancel').addEventListener('click',function(){open(SCH[type].one?data[type]:null)});
function enter(){read().then(function(x){data=x.d;login.hidden=true;$('dash').hidden=false;say('');render()}).catch(function(e){login.hidden=false;$('dash').hidden=true;if(!/Session expired/.test(e.message))say(e.message,true)})}
login.addEventListener('submit',function(e){e.preventDefault();var f=login.elements;say('Signing in…');fetch('/api/login',{method:'POST',credentials:'same-origin',headers:{'Content-Type':'application/json','X-Admin':'1'},body:JSON.stringify({password:f.password.value,code:f.code.value})}).then(function(r){return r.json().catch(function(){return{}}).then(function(j){if(!r.ok)throw new Error(j.error||'Sign-in failed.');f.password.value='';f.code.value='';enter()})}).catch(function(e){say(e.message,true)})});
$('out').addEventListener('click',function(){fetch('/api/logout',{method:'POST',credentials:'same-origin',headers:{'X-Admin':'1'}}).then(function(){location.reload()})});
enter();
})();
