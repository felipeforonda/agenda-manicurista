// ============================================================
// AGENDA PARA MANICURISTAS · app.js
// Todo el comportamiento de la app: datos, cálculos, pantallas y botones.
// El código va dentro de { } para que sus variables no choquen con otras del navegador.
// ============================================================
{

    // ---------- 1. CONSTANTES Y FUNCIONES DE AYUDA ----------
    // Nombres con los que se guardan los datos en el navegador (localStorage).
    // OLD es la versión anterior del demo, para no perder datos al actualizar.
    const KEY='agenda-manicura-v2',OLD='agenda-manicura-demo-v1';
    // $('id'): atajo para buscar un elemento del HTML por su id.
    const $=id=>document.getElementById(id);
    // pad(5) → '05': agrega un cero adelante (para fechas y horas).
    const pad=n=>String(n).padStart(2,'0');
    // ymd(fecha) → '2026-12-28': convierte una fecha en texto año-mes-día.
    const ymd=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
    // parse('2026-12-28') → fecha: lo contrario de ymd.
    const parse=s=>{const[y,m,d]=s.split('-').map(Number);return new Date(y,m-1,d)};
    // addDays('2026-12-28', 1) → '2026-12-29': suma o resta días.
    const addDays=(s,n)=>{const d=parse(s);d.setDate(d.getDate()+n);return ymd(d)};
    // today(): la fecha de hoy en formato '2026-12-28'.
    const today=()=>ymd(new Date());
    // nowMin(): la hora actual en minutos desde la medianoche (14:30 → 870).
    const nowMin=()=>{const d=new Date();return d.getHours()*60+d.getMinutes()};
    // money(45000) → '$45.000': formato de pesos colombianos.
    const money=n=>(n<0?'-':'')+'$'+Math.abs(Math.round(n)).toLocaleString('es-CO');
    // esc(texto): protege contra código malicioso al mostrar textos escritos por la usuaria.
    const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
    // Nombres de los días y los meses en español.
    const DIAS=['domingo','lunes','martes','miércoles','jueves','viernes','sábado'];
    const MESES=['enero','febrero','marzo','abril','mayo','junio','julio','agosto','septiembre','octubre','noviembre','diciembre'];
    // cap('lunes') → 'Lunes': primera letra en mayúscula.
    const cap=s=>s[0].toUpperCase()+s.slice(1);
    // toMin('14:30') → 870: hora en texto a minutos. Facilita comparar horas.
    const toMin=h=>{const[a,b]=h.split(':').map(Number);return a*60+b};
    // toH(870) → '14:30': minutos a hora en texto.
    const toH=m=>pad(Math.floor(m/60))+':'+pad(m%60);
    // hora12('14:30') → '2:30 p. m.': formato de 12 horas.
    const hora12=h=>{let[a,b]=h.split(':').map(Number);const ap=a>=12?'p. m.':'a. m.';a=a%12||12;return a+':'+pad(b)+' '+ap};
    // durTxt(90) → '1 h 30 min': duración legible.
    const durTxt=m=>m<60?m+' min':(Math.floor(m/60)+' h'+(m%60?' '+m%60+' min':''));
    // ST: el texto que se muestra para cada estado de una cita.
    const ST={pendiente:'Por confirmar',confirmada:'Confirmada',atendida:'Atendida y pagada',noshow:'No llegó',cancelada:'Espacio liberado'};
    // lunes(fecha): el lunes de la semana de esa fecha (para el tablero semanal).
    const lunes=s=>addDays(s,-((parse(s).getDay()+6)%7));
    

    // ---------- 2. DATOS DE EJEMPLO ----------
    // seed(): crea servicios, clientas, citas y un año de historial inventados
    // para que el demo se vea con vida. sv = servicios, cl = clientas, ci = citas.
    function seed(){
      const sv=[
        {id:'s1',n:'Manicure tradicional',p:20000,d:45},
        {id:'s2',n:'Pedicure tradicional',p:25000,d:60},
        {id:'s3',n:'Semipermanente manos',p:45000,d:75},
        {id:'s4',n:'Semipermanente pies',p:50000,d:75},
        {id:'s5',n:'Uñas acrílicas',p:90000,d:120},
        {id:'s6',n:'Retiro de semipermanente',p:15000,d:30},
        {id:'s7',n:'Spa de pies',p:40000,d:60},
        {id:'s8',n:'Pedicure con uña encarnada',p:35000,d:90}];
      const nom=['Laura Gómez','Daniela Ríos','Camila Ortiz','Valentina Mejía','Juliana Torres','Paola Castaño','Marcela Duque','Sofía Arango','Natalia Pérez','Andrea Muñoz','Luisa Cárdenas','Carolina Vélez','Diana Rojas','Lina Zapata','Mónica Herrera'];
      const cl=nom.map((n,i)=>({id:'c'+(i+1),n,t:'300555'+pad(10+i)+'0'+(i%10)}));
      const t=today();const ci=[];let k=1;
      const svd=id=>sv.find(x=>x.id===id).d;
      const add=(f,h,c,s,st,d)=>ci.push({id:'a'+(k++),f,h,c:'c'+c,s:'s'+s,st,d:d||svd('s'+s)});
      // hoy y próximos días
      add(t,'08:30',1,3,'atendida');add(t,'10:00',2,8,'atendida',120);add(t,'13:00',3,5,'confirmada');
      add(t,'15:30',4,4,'pendiente');add(t,'17:00',6,1,'pendiente');
      const d1=addDays(t,1);add(d1,'09:00',7,3,'pendiente');add(d1,'11:00',8,7,'pendiente');add(d1,'14:00',1,8,'confirmada',90);add(d1,'16:00',9,2,'pendiente');
      add(addDays(t,2),'10:00',9,5,'pendiente');add(addDays(t,2),'15:00',10,3,'pendiente');
      add(addDays(t,3),'09:30',11,1,'pendiente');add(addDays(t,3),'11:00',13,4,'pendiente');
      add(addDays(t,4),'14:00',12,4,'pendiente');add(addDays(t,5),'10:00',2,3,'pendiente');add(addDays(t,5),'12:30',14,2,'pendiente');
      // historial de ~1 año con un generador fijo
      // Generador de números 'aleatorios' fijo: siempre produce el mismo historial.
      let r=7;const rnd=()=>(r=(r*9301+49297)%233280)/233280;
      const horas=['08:30','10:00','11:30','13:30','15:00','16:30'];
      for(let i=1;i<=365;i++){
        const f=addDays(t,-i);if(parse(f).getDay()===0)continue;
        const n=2+Math.floor(rnd()*3);
        for(let j=0;j<n;j++){
          const s=1+Math.floor(rnd()*8),c=1+Math.floor(rnd()*15);
          const st=rnd()<0.08?'noshow':'atendida';
          const extra=rnd()<0.2?30:0;
          add(f,horas[j],c,s,st,svd('s'+s)+extra);
          if(st==='atendida'){const a=ci[ci.length-1];a.cobro=sv.find(x=>x.id===a.s).p+(extra?5000:0);a.medio=rnd()<0.5?'Efectivo':'Nequi'}
        }
      }
      return {ver:3,sv,cl,ci,cfg:{ab:'08:00',ci:'19:00',rec:90},bk:null};
    }
    

    // ---------- 3. ESTADO DE LA APP (los datos) ----------
    // S guarda TODO: S.sv servicios, S.cl clientas, S.ci citas, S.cfg ajustes, S.bk última copia.
    // Se intenta leer lo guardado en el navegador. Si no hay nada, se usan los datos de ejemplo.
    let S=null;
    try{S=JSON.parse(localStorage.getItem(KEY))}catch(e){}
    if(!S||!S.sv){
      S=seed();
      try{const o=JSON.parse(localStorage.getItem(OLD));
        if(o&&o.ci){const ids=new Set(S.cl.map(c=>c.id));
          o.cl.filter(c=>!ids.has(c.id)).forEach(c=>S.cl.push(c));
          const aids=new Set(S.ci.map(a=>a.id));
          o.ci.filter(a=>!aids.has(a.id)).forEach(a=>S.ci.push({...a,d:a.d||(S.sv.find(x=>x.id===a.s)||{d:60}).d}))}}catch(e){}
    }
    // Ajustes por defecto: abre 8:00, cierra 19:00, recordar 90 minutos antes.
    S.cfg=S.cfg||{ab:'08:00',ci:'19:00',rec:90};
    // save(): guarda S en el navegador. Se llama después de cada cambio.
    const save=()=>{try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}};
    save();
    // Variables de la pantalla: sel = día que se ve en Hoy, view = pestaña activa,
    // wk = lunes de la semana del tablero, per y poff = periodo de la Caja,
    // undoFn = función para Deshacer, payId = cita que se está cobrando.
    let sel=today(),view='hoy',wk=lunes(today()),per='mes',poff=0,undoFn=null,tt,payId=null;
    

    // ---------- 4. FUNCIONES SOBRE CITAS Y CLIENTAS ----------
    // svc(id): busca un servicio por su id.
    const svc=id=>S.sv.find(x=>x.id===id)||{n:'Servicio',p:0,d:60};
    // cli(id): busca una clienta por su id.
    const cli=id=>S.cl.find(x=>x.id===id)||{n:'Clienta',t:''};
    // dur(cita): cuántos minutos dura la cita (la ajustada o la del servicio).
    const dur=a=>a.d||svc(a.s).d;
    // valor(cita): lo que se cobró, o el precio del servicio si aún no se cobra.
    const valor=a=>a.cobro??svc(a.s).p;
    // activa(cita): true si la cita ocupa espacio (no es 'no llegó' ni 'liberada').
    const activa=a=>a.st!=='noshow'&&a.st!=='cancelada';
    // wa(teléfono, mensaje): arma el enlace que abre WhatsApp con el mensaje escrito.
    const wa=(tel,msg)=>'https://wa.me/57'+String(tel).replace(/\D/g,'')+'?text='+encodeURIComponent(msg);
    // cuando(fecha) → 'hoy', 'mañana' o 'el jueves 31 de diciembre'.
    function cuando(f){const t=today();if(f===t)return'hoy';if(f===addDays(t,1))return'mañana';const d=parse(f);return'el '+DIAS[d.getDay()]+' '+d.getDate()+' de '+MESES[d.getMonth()]}
    // titulo(fecha): el título grande de la pestaña Hoy.
    function titulo(f){const d=parse(f);const s=DIAS[d.getDay()]+' '+d.getDate()+' de '+MESES[d.getMonth()];return f===today()?'Hoy, '+s:f===addDays(today(),1)?'Mañana, '+s:cap(s)}

    // ---------- 5. DESHACER Y AVISOS ----------
    // snap(): toma una 'foto' de los datos antes de un cambio, para poder deshacerlo.
    const snap=()=>JSON.stringify(S);
    // undoable(): muestra un aviso con botón Deshacer que restaura la foto anterior.
    function undoable(msg,prev){toast(msg,()=>{S=JSON.parse(prev);save();render()})}
    // toast(): muestra el aviso negro de abajo durante 8 segundos.
    function toast(msg,fn){$('tmsg').textContent=msg;undoFn=fn;$('tundo').classList.toggle('hide',!fn);
      const t=$('toast');t.classList.remove('hide');clearTimeout(tt);tt=setTimeout(()=>t.classList.add('hide'),8000)}
    

    // ---------- 6. CÁLCULO DE HORARIOS ----------
    // ocupado(fecha): lista de [inicio, fin, cita] de las citas que ocupan tiempo ese día.
    function ocupado(f,except){return S.ci.filter(a=>a.f===f&&activa(a)&&a.id!==except).map(a=>[toMin(a.h),toMin(a.h)+dur(a),a]).sort((x,y)=>x[0]-y[0])}
    // libres(fecha, duración): horas en las que cabe una cita de esa duración
    // sin cruzarse con otra. Revisa cada 15 minutos entre la apertura y el cierre.
    function libres(f,d,except){
      const ab=toMin(S.cfg.ab),ci=toMin(S.cfg.ci),occ=ocupado(f,except),out=[];
      const desde=f===today()?Math.max(ab,Math.ceil(nowMin()/15)*15):ab;
      for(let m=desde;m+d<=ci;m+=15){if(!occ.some(([s,e])=>m<e&&s<m+d)){out.push(m)}}
      // solo inicios "naturales": el primero de cada hueco y cada media hora
      return out.filter((m,i)=>i===0||out[i-1]!==m-15||m%30===0);
    }
    // tiempoLibre(fecha): minutos sin citas entre la apertura y el cierre.
    function tiempoLibre(f){const ab=toMin(S.cfg.ab),ci=toMin(S.cfg.ci);let used=0;
      ocupado(f).forEach(([s,e])=>used+=Math.max(0,Math.min(e,ci)-Math.max(s,ab)));return Math.max(0,ci-ab-used)}
    

    // ---------- 7. PANTALLAS: cada render...() dibuja una pestaña ----------
    // renderHoy(): resumen del día, lista de citas con sus botones y espacios libres.
    function renderHoy(){
      $('dtitle').textContent=titulo(sel);
      const L=S.ci.filter(a=>a.f===sel).sort((a,b)=>toMin(a.h)-toMin(b.h));
      $('s1').textContent=L.filter(activa).length;
      $('s2').textContent=money(L.filter(a=>a.st==='atendida').reduce((s,a)=>s+valor(a),0));
      $('s3').textContent=money(L.filter(a=>a.st==='pendiente'||a.st==='confirmada').reduce((s,a)=>s+valor(a),0));
      $('s4').textContent=durTxt(tiempoLibre(sel));
      $('hoyBtn').classList.toggle('hide',sel===today());
      if(!L.length){$('lista').innerHTML='<div class="empty">No hay citas este día.<br>Toca «+ Nueva cita» para agendar.</div>'}
      else{
        let html='',prevEnd=toMin(S.cfg.ab);
        L.forEach(a=>{const s=svc(a.s),c=cli(a.c),ini=toMin(a.h),fin=ini+dur(a);
          if(activa(a)&&ini-prevEnd>=30)html+='<div class="free">Libre de '+hora12(toH(prevEnd))+' a '+hora12(a.h)+' ('+durTxt(ini-prevEnd)+')</div>';
          if(activa(a))prevEnd=Math.max(prevEnd,fin);
          const vivo=a.st==='pendiente'||a.st==='confirmada';
          const act=vivo
            ?(a.st==='pendiente'?'<button data-a="confirmada" data-id="'+a.id+'">Confirmó</button>':'<button data-a="pendiente" data-id="'+a.id+'">Quitar confirmación</button>')+
             '<button data-a="cobrar" data-id="'+a.id+'">Atendida y cobrar</button><button data-a="mas" data-id="'+a.id+'">+30 min</button>'+
             '<button data-a="noshow" data-id="'+a.id+'">No llegó</button><button data-a="cancelada" data-id="'+a.id+'">Liberar espacio</button>'
            :'<button data-a="pendiente" data-id="'+a.id+'">Deshacer estado</button>';
          html+='<article class="cita '+a.st+'"><div class="h">'+hora12(a.h).replace(' ','<small>')+'</small><small>a '+hora12(toH(fin))+'</small></div><div>'+
            '<div class="n">'+esc(c.n)+'</div><div class="s">'+esc(s.n)+' · '+durTxt(dur(a))+' · '+money(valor(a))+(a.medio?' · '+esc(a.medio):'')+'</div>'+
            '<span class="chip">'+ST[a.st]+(a.rec&&a.st==='pendiente'?' · recordatorio enviado':'')+'</span><div class="acts">'+act+'<button data-a="borrar" data-id="'+a.id+'">Borrar</button></div></div></article>'});
        const ci=toMin(S.cfg.ci);if(ci-prevEnd>=30&&L.some(activa))html+='<div class="free">Libre desde '+hora12(toH(prevEnd))+' hasta el cierre</div>';
        $('lista').innerHTML=html;
      }
      renderRems();
    }
    // renderRems(): panel 'Recordar y confirmar' con las citas pendientes de hoy y mañana.
    function renderRems(){
      const t=today(),m=addDays(t,1),now=nowMin();
      const L=S.ci.filter(a=>(a.f===t||a.f===m)&&a.st==='pendiente'&&!(a.f===t&&toMin(a.h)+dur(a)<now)).sort((a,b)=>(a.f+a.h).localeCompare(b.f+b.h));
      if(!L.length){$('rems').innerHTML='<p class="note" style="margin:0">No hay citas por confirmar hoy ni mañana.</p>';return}
      $('rems').innerHTML=L.map(a=>{const c=cli(a.c),s=svc(a.s);
        const due=(a.f===t?toMin(a.h):toMin(a.h)+1440)-S.cfg.rec;const ya=now>=due;
        const msg='Hola '+c.n.split(' ')[0]+', te recuerdo tu cita de '+s.n.toLowerCase()+' '+cuando(a.f)+' a las '+hora12(a.h)+'. ¿Me confirmas que vienes? Responde SÍ para confirmar. Gracias.';
        const estado=a.rec?'Recordatorio enviado. Esperando respuesta.':ya?'Ya es hora de recordarle':'Recordar '+(due<0?'ayer':due<1440?'hoy a las '+hora12(toH(due)):'mañana a las '+hora12(toH(due-1440)));
        return '<div class="rem'+(ya&&!a.rec?' due':'')+'"><div class="n">'+esc(c.n)+' · '+cap(cuando(a.f))+' '+hora12(a.h)+'</div><div class="w">'+estado+'</div><div class="acts">'+
          '<a class="wa" data-rec="'+a.id+'" href="'+esc(wa(c.t,msg))+'" target="_blank" rel="noopener">Recordar por WhatsApp</a>'+
          '<button data-a="confirmada" data-id="'+a.id+'">Confirmó</button>'+(a.rec?'<button data-a="cancelada" data-id="'+a.id+'">No respondió: liberar</button>':'')+'</div></div>'}).join('');
    }
    
    // renderSemana(): el tablero de 7 columnas y los totales de la semana.
    function renderSemana(){
      const d0=parse(wk),d6=parse(addDays(wk,6));
      $('wtitle').textContent='Semana del '+d0.getDate()+(d0.getMonth()!==d6.getMonth()?' de '+MESES[d0.getMonth()]:'')+' al '+d6.getDate()+' de '+MESES[d6.getMonth()];
      let tot=0,n=0,cob=0;
      $('board').innerHTML=[...Array(7)].map((_,i)=>{const f=addDays(wk,i),dd=parse(f);
        const L=S.ci.filter(a=>a.f===f).sort((a,b)=>toMin(a.h)-toMin(b.h));
        const v=L.filter(activa).reduce((s,a)=>s+valor(a),0);tot+=v;n+=L.filter(activa).length;cob+=L.filter(a=>a.st==='atendida').reduce((s,a)=>s+valor(a),0);
        return '<div class="col'+(f===today()?' today':'')+'"><h3>'+cap(DIAS[dd.getDay()])+' '+dd.getDate()+'</h3><div class="tot">'+L.filter(activa).length+' citas · '+money(v)+'</div>'+
          (L.map(a=>'<button class="blk '+a.st+'" data-day="'+f+'"><b>'+hora12(a.h)+' – '+hora12(toH(toMin(a.h)+dur(a)))+'</b>'+esc(cli(a.c).n)+'<br>'+esc(svc(a.s).n)+'</button>').join('')||'<span class="note">Sin citas</span>')+'</div>'}).join('');
      $('wksum').innerHTML='<div>Citas: <span>'+n+'</span></div><div>Ya cobrado: <span>'+money(cob)+'</span></div><div>Total de la semana (con lo agendado): <span>'+money(tot)+'</span></div>';
    }
    
    // statsCl(clienta): visitas, total gastado y última visita de una clienta.
    function statsCl(c){const at=S.ci.filter(a=>a.c===c&&a.st==='atendida');return{vis:at.length,gas:at.reduce((s,a)=>s+valor(a),0),last:at.map(a=>a.f).sort().pop()}}
    // renderClientas(): lista de clientas con el buscador.
    function renderClientas(){
      const q=$('q').value.trim().toLowerCase(),qd=q.replace(/\D/g,'');
      const L=S.cl.filter(c=>!q||c.n.toLowerCase().includes(q)||(qd&&c.t.includes(qd))).sort((a,b)=>a.n.localeCompare(b.n));
      $('clist').innerHTML=L.length?L.map(c=>{const s=statsCl(c.id);const ini=c.n.split(' ').map(w=>w[0]).slice(0,2).join('');
        const ult=s.last?'última visita '+cuando(s.last).replace(/^el /,''):'sin visitas aún';
        return '<div class="cl"><div class="av">'+esc(ini)+'</div><div><div class="n">'+esc(c.n)+'</div><div class="s">'+s.vis+(s.vis===1?' visita':' visitas')+' · '+money(s.gas)+' · '+esc(ult)+'</div></div>'+
          '<a class="wa" href="'+esc(wa(c.t,'Hola '+c.n.split(' ')[0]+', ¿cómo estás? Ya tengo agenda para esta semana. ¿Te separo un espacio?'))+'" target="_blank" rel="noopener">WhatsApp</a></div>'}).join('')
        :'<div class="empty">No encontré esa clienta.</div>';
    }
    
    // rango(): fechas de inicio y fin del periodo elegido en Caja (día, semana, mes o año).
    function rango(){
      const t=parse(today());
      if(per==='dia'){const f=addDays(today(),poff);return{a:f,b:f,t:titulo(f)}}
      if(per==='semana'){const a=addDays(lunes(today()),7*poff),b=addDays(a,6);const da=parse(a),db=parse(b);return{a,b,t:'Semana del '+da.getDate()+' de '+MESES[da.getMonth()]+' al '+db.getDate()+' de '+MESES[db.getMonth()]}}
      if(per==='mes'){const d=new Date(t.getFullYear(),t.getMonth()+poff,1),e=new Date(d.getFullYear(),d.getMonth()+1,0);return{a:ymd(d),b:ymd(e),t:cap(MESES[d.getMonth()])+' de '+d.getFullYear()}}
      const y=t.getFullYear()+poff;return{a:y+'-01-01',b:y+'-12-31',t:'Año '+y};
    }
    // sumas(desde, hasta): ingresos, citas atendidas y plantones entre dos fechas.
    function sumas(a,b){const L=S.ci.filter(x=>x.f>=a&&x.f<=b);const at=L.filter(x=>x.st==='atendida'),ns=L.filter(x=>x.st==='noshow');
      const ing=at.reduce((s,x)=>s+valor(x),0);
      return{ing,at:at.length,ns:ns.length,perd:ns.reduce((s,x)=>s+valor(x),0),at_:at}}
    // renderCaja(): la pestaña Caja con totales, barras y la tabla de 12 meses.
    function renderCaja(){
      document.querySelectorAll('.tabs button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.p===per));
      const R=rango(),X=sumas(R.a,R.b);
      $('ptitle').textContent=R.t;$('pnext').disabled=poff>=0;
      $('k1').textContent=money(X.ing);$('k3').textContent=X.at?money(X.ing/X.at):'-';
      $('k4').textContent=X.at;$('k5').textContent=X.ns;$('k6').textContent=money(X.perd);
      let rows=[];
      if(per==='dia'){$('btitle').textContent='Cobros del día';rows=X.at_.sort((a,b)=>a.h.localeCompare(b.h)).map(x=>[hora12(x.h),x.cobro??valor(x),cli(x.c).n.split(' ')[0]])}
      else if(per==='semana'){$('btitle').textContent='Por día';rows=[...Array(7)].map((_,i)=>{const f=addDays(R.a,i);return[cap(DIAS[parse(f).getDay()]).slice(0,3)+' '+parse(f).getDate(),sumas(f,f).ing]})}
      else if(per==='mes'){$('btitle').textContent='Por semana';const out=[];let f=R.a,i=1;while(f<=R.b){let e=addDays(f,6);if(e>R.b)e=R.b;out.push(['Sem '+i++,sumas(f,e).ing]);f=addDays(e,1)}rows=out}
      else{$('btitle').textContent='Por mes';const y=R.a.slice(0,4);rows=MESES.map((m,i)=>{const d=new Date(+y,i,1),e=new Date(+y,i+1,0);return[cap(m).slice(0,3),sumas(ymd(d),ymd(e)).ing]})}
      const mx=Math.max(1,...rows.map(r=>r[1]));
      $('pbars').innerHTML=rows.length?rows.map(r=>'<div class="r"><span>'+esc(r[0])+'</span><span class="bar"><i style="width:'+(r[1]/mx*100)+'%"></i></span><b>'+money(r[1])+'</b></div>').join(''):'<p class="note">Aún no hay cobros en este periodo.</p>';
      const t=parse(today());let tb='<tr><th>Mes</th><th>Citas</th><th>Cobrado</th></tr>';
      for(let i=11;i>=0;i--){const d=new Date(t.getFullYear(),t.getMonth()-i,1),e=new Date(d.getFullYear(),d.getMonth()+1,0);const s=sumas(ymd(d),ymd(e));
        tb+='<tr><td>'+cap(MESES[d.getMonth()]).slice(0,3)+' '+String(d.getFullYear()).slice(2)+'</td><td>'+s.at+'</td><td><b>'+money(s.ing)+'</b></td></tr>'}
      $('anual').innerHTML=tb;
    }
    // resumenTxt(): el resumen de 12 meses en texto, para copiar.
    function resumenTxt(){const t=parse(today());let txt='Resumen de ingresos - Uñas de Valeria\n';let ti=0,tc=0;
      for(let i=11;i>=0;i--){const d=new Date(t.getFullYear(),t.getMonth()-i,1),e=new Date(d.getFullYear(),d.getMonth()+1,0);const s=sumas(ymd(d),ymd(e));ti+=s.ing;tc+=s.at;
        txt+=cap(MESES[d.getMonth()])+' '+d.getFullYear()+': '+s.at+' citas, '+money(s.ing)+'\n'}
      return txt+'Total 12 meses: '+tc+' citas, '+money(ti)+'\nPromedio mensual: '+money(ti/12)}
    
    // renderAjustes(): horario, recordatorios, servicios y copia de seguridad.
    function renderAjustes(){
      $('cab').value=S.cfg.ab;$('cci').value=S.cfg.ci;$('crec').value=String(S.cfg.rec);
      $('slist').innerHTML=S.sv.map(s=>'<div class="sv'+(s.off?' off':'')+'"><div class="nm"><label for="n-'+s.id+'">Servicio'+(s.off?' (oculto)':'')+'</label><input id="n-'+s.id+'" data-sn="'+s.id+'" value="'+esc(s.n)+'"></div>'+
        '<div><label for="p-'+s.id+'">Precio</label><input id="p-'+s.id+'" data-sp="'+s.id+'" inputmode="numeric" value="'+s.p+'"></div>'+
        '<div><label for="d-'+s.id+'">Minutos</label><input id="d-'+s.id+'" data-sd="'+s.id+'" inputmode="numeric" value="'+s.d+'"></div>'+
        '<button type="button" data-sx="'+s.id+'">'+(s.off?'Mostrar':(S.ci.some(a=>a.s===s.id)?'Ocultar':'Quitar'))+'</button></div>').join('');
      const days=S.bk?Math.floor((Date.now()-S.bk)/864e5):null;
      $('bkinfo').textContent=S.bk?'Última copia: hace '+(days===0?'menos de un día':days+(days===1?' día':' días'))+'.':'Todavía no has hecho ninguna copia.';
      $('bkwarn').classList.toggle('hide',S.bk!==null&&days<7);
    }
    
    // render(): muestra la pestaña activa y llama a su render...().
    function render(){
      for(const v of ['hoy','semana','clientas','caja','ajustes'])$('v-'+v).classList.toggle('hide',v!==view);
      document.querySelectorAll('nav button').forEach(b=>b.dataset.v===view?b.setAttribute('aria-current','page'):b.removeAttribute('aria-current'));
      ({hoy:renderHoy,semana:renderSemana,clientas:renderClientas,caja:renderCaja,ajustes:renderAjustes})[view]();
    }
    // go(pestaña): cambia de pestaña.
    function go(v){view=v;render();document.querySelector('main').scrollTop=0}
    

    // ---------- 8. EVENTOS: qué pasa al tocar cada botón ----------
    // Menú de abajo: cambia de pestaña.
    document.querySelector('nav').addEventListener('click',e=>{const b=e.target.closest('button');if(b)go(b.dataset.v)});
    // Flechas para moverse entre días y semanas.
    $('prev').onclick=()=>{sel=addDays(sel,-1);renderHoy()};
    $('next').onclick=()=>{sel=addDays(sel,1);renderHoy()};
    $('hoyBtn').onclick=()=>{sel=today();renderHoy()};
    $('wprev').onclick=()=>{wk=addDays(wk,-7);renderSemana()};
    $('wnext').onclick=()=>{wk=addDays(wk,7);renderSemana()};
    // Al tocar una cita del tablero, abre ese día en Hoy.
    $('board').addEventListener('click',e=>{const b=e.target.closest('[data-day]');if(b){sel=b.dataset.day;go('hoy')}});
    $('board').addEventListener('keydown',e=>{if(e.key==='ArrowRight'||e.key==='ArrowLeft'){$('board').scrollBy({left:(e.key==='ArrowRight'?1:-1)*240,behavior:'smooth'})}});
    // Buscador de clientas: filtra mientras se escribe.
    $('q').addEventListener('input',renderClientas);
    
    // accion(): maneja los botones de cada cita (Confirmó, Cobrar, +30 min,
    // No llegó, Liberar, Borrar) y el botón de recordar por WhatsApp.
    function accion(e){
      const rec=e.target.closest('[data-rec]');
      if(rec){const a=S.ci.find(x=>x.id===rec.dataset.rec);if(a&&!a.rec){a.rec=Date.now();save();setTimeout(render,300)}return}
      const b=e.target.closest('button[data-a]');if(!b)return;
      const a=S.ci.find(x=>x.id===b.dataset.id);if(!a)return;const prev=snap();const k=b.dataset.a;
      if(k==='cobrar'){payId=a.id;$('pinfo').textContent=cli(a.c).n+' · '+svc(a.s).n+' · '+durTxt(dur(a));$('pval').value=valor(a);$('pmed').value=a.medio||'Efectivo';$('dlgp').showModal();return}
      if(k==='borrar'){S.ci=S.ci.filter(x=>x.id!==a.id);save();render();undoable('Cita borrada',prev);return}
      if(k==='mas'){const fin=toMin(a.h)+dur(a)+30;const c=ocupado(a.f,a.id).find(([s,e2])=>toMin(a.h)<e2&&s<fin);
        if(c){toast('No cabe: a las '+hora12(toH(c[0]))+' tienes a '+cli(c[2].c).n.split(' ')[0]+'. Muévela o avísale.');return}
        a.d=dur(a)+30;save();render();undoable('Ahora termina a las '+hora12(toH(fin)),prev);return}
      if(k==='pendiente'&&!activa(a)){const c=ocupado(a.f,a.id).find(([s0,e0])=>toMin(a.h)<e0&&s0<toMin(a.h)+dur(a));
        if(c){toast('Ese espacio ya se lo diste a '+cli(c[2].c).n.split(' ')[0]+' ('+hora12(c[2].h)+'). Agenda a '+cli(a.c).n.split(' ')[0]+' en otra hora.');return}}
      a.st=k;if(k==='pendiente'){delete a.cobro;delete a.medio;delete a.rec}
      save();render();
      undoable({confirmada:'Cita confirmada',noshow:'Marcada como no llegó',cancelada:'Espacio liberado para otra clienta',pendiente:'Listo: la cita vuelve a «por confirmar»'}[k],prev);
    }
    // Los botones de las citas viven en la lista de Hoy y en el panel de recordatorios.
    $('lista').addEventListener('click',accion);
    $('rems').addEventListener('click',accion);
    // Formulario de cobro: marca la cita como atendida y guarda lo cobrado.
    $('fp').addEventListener('submit',e=>{e.preventDefault();const a=S.ci.find(x=>x.id===payId);if(!a)return;const prev=snap();
      const v=parseInt($('pval').value.replace(/\D/g,''),10)||0;a.st='atendida';a.cobro=v;a.medio=$('pmed').value;save();$('dlgp').close();render();undoable('Cobrado: '+money(v)+' a la caja',prev)});
    $('pcan').onclick=()=>$('dlgp').close();
    
    // Caja: botones de periodo y flechas para ir a periodos anteriores.
    document.querySelector('.tabs').addEventListener('click',e=>{const b=e.target.closest('button');if(b){per=b.dataset.p;poff=0;renderCaja()}});
    $('pprev').onclick=()=>{poff--;renderCaja()};
    $('pnext').onclick=()=>{if(poff<0){poff++;renderCaja()}};
    // Copia el resumen de 12 meses al portapapeles.
    $('copyRes').onclick=async()=>{try{await navigator.clipboard.writeText(resumenTxt());toast('Resumen copiado. Pégalo en WhatsApp o en tus notas.')}catch(e){toast('No se pudo copiar en este navegador')}};
    
    // Ajustes: horario y tiempo del recordatorio.
    $('cab').onchange=()=>{S.cfg.ab=$('cab').value||'08:00';save();toast('Horario guardado')};
    $('cci').onchange=()=>{S.cfg.ci=$('cci').value||'19:00';save();toast('Horario guardado')};
    $('crec').onchange=()=>{S.cfg.rec=+$('crec').value;save();toast('Recordatorio guardado')};
    // Ajustes: ocultar, mostrar, quitar, agregar y editar servicios.
    $('slist').addEventListener('click',e=>{const b=e.target.closest('[data-sx]');if(!b)return;const s=S.sv.find(x=>x.id===b.dataset.sx);if(!s)return;const prev=snap();
      if(s.off){delete s.off;save();renderAjustes();undoable('Servicio visible otra vez',prev);return}
      if(S.sv.filter(x=>!x.off).length<2){toast('Debe quedar al menos un servicio');return}
      if(S.ci.some(a=>a.s===s.id)){s.off=true;save();renderAjustes();undoable('Servicio oculto: ya no sale en citas nuevas, pero tu historial se conserva',prev)}
      else{S.sv=S.sv.filter(x=>x.id!==s.id);save();renderAjustes();undoable('Servicio quitado',prev)}});
    $('nsv').addEventListener('submit',e=>{e.preventDefault();const n=$('nsn').value.trim(),p=parseInt($('nsp').value.replace(/\D/g,''),10),d=parseInt($('nsd').value.replace(/\D/g,''),10);
      if(!n||!p||!d){toast('Escribe nombre, precio y minutos');return}
      if(S.sv.some(x=>x.n.toLowerCase()===n.toLowerCase())){toast('Ya tienes un servicio con ese nombre');return}
      const prev=snap();S.sv.push({id:'s'+Date.now(),n,p,d:Math.min(480,d)});$('nsn').value='';$('nsp').value='';$('nsd').value='';save();renderAjustes();undoable('Servicio agregado: '+n,prev)});
    $('slist').addEventListener('change',e=>{const i=e.target;
      if(i.dataset.sn){const s=S.sv.find(x=>x.id===i.dataset.sn);const n=i.value.trim();if(s&&n){s.n=n;save();toast('Nombre actualizado')}else renderAjustes();return}
      const id=i.dataset.sp||i.dataset.sd;const s=S.sv.find(x=>x.id===id);if(!s)return;
      const v=parseInt(String(i.value).replace(/\D/g,''),10);if(!v){renderAjustes();return}
      if(i.dataset.sp)s.p=v;else s.d=Math.min(480,v);save();toast('Servicio actualizado')});
    // Copia de seguridad: copiar todos los datos y restaurarlos.
    $('bkcopy').onclick=async()=>{try{await navigator.clipboard.writeText(JSON.stringify(S));S.bk=Date.now();save();renderAjustes();toast('Copia lista. Pégala en un chat de WhatsApp contigo misma.')}catch(e){toast('No se pudo copiar en este navegador')}};
    $('bkload').onclick=()=>{let o;try{o=JSON.parse($('bkin').value)}catch(e){o=null}
      if(!o||!o.sv||!o.ci||!o.cl){toast('Ese texto no es una copia válida');return}
      const prev=snap();S=o;S.cfg=S.cfg||{ab:'08:00',ci:'19:00',rec:90};save();$('bkin').value='';render();undoable('Datos restaurados',prev)};
    // Volver a los datos de ejemplo.
    $('reset').onclick=()=>{const prev=snap();S=seed();save();sel=today();wk=lunes(today());go('hoy');undoable('Demo reiniciada',prev)};
    
    // nueva cita

    // ---------- 9. FORMULARIO DE NUEVA CITA ----------
    // DUR: duraciones que se pueden escoger (en minutos).
    const dlg=$('dlg'),fcl=$('fcl'),fsv=$('fsv'),fdu=$('fdu');
    const DUR=[30,45,60,75,90,105,120,150,180];
    // slots(): muestra los botones de horas libres según fecha y duración.
    function slots(){const f=$('ffe').value,d=+fdu.value;if(!f){$('fslots').innerHTML='';return}
      const L=libres(f,d);
      $('fslots').innerHTML='<span class="lab">'+(L.length?'Horas libres para '+durTxt(d)+':':'No hay espacio para '+durTxt(d)+' ese día. Prueba otro día.')+'</span>'+L.slice(0,14).map(m=>'<button type="button" data-h="'+toH(m)+'">'+hora12(toH(m))+'</button>').join('');
      finTxt()}
    // finTxt(): muestra a qué hora terminaría la cita.
    function finTxt(){const h=$('fho').value;$('ffin').textContent=h?'Termina a las '+hora12(toH(toMin(h)+(+fdu.value)))+' y ese tiempo queda bloqueado.':''}
    // setDur(): llena la lista de duraciones con la del servicio seleccionada.
    function setDur(m){fdu.innerHTML=DUR.concat(DUR.includes(m)?[]:[m]).sort((a,b)=>a-b).map(x=>'<option value="'+x+'"'+(x===m?' selected':'')+'>'+durTxt(x)+'</option>').join('')}
    // openCita(): prepara y abre la ventana de Nueva cita.
    function openCita(){
      fcl.innerHTML='<option value="">Escoge una clienta</option><option value="new">+ Clienta nueva</option>'+S.cl.slice().sort((a,b)=>a.n.localeCompare(b.n)).map(c=>'<option value="'+c.id+'">'+esc(c.n)+'</option>').join('');
      fsv.innerHTML=S.sv.filter(s=>!s.off).map(s=>'<option value="'+s.id+'">'+esc(s.n)+' · '+money(s.p)+'</option>').join('');
      setDur((S.sv.find(s=>!s.off)||S.sv[0]).d);
      $('ffe').min=today();
      $('ffe').value=view==='hoy'&&sel>=today()?sel:today();
      if($('ffe').value===today()&&!libres(today(),+fdu.value).length)$('ffe').value=addDays(today(),1);
      $('nuevaCl').classList.add('hide');$('fnom').value='';$('ftel').value='';$('ferr').textContent='';
      const L=libres($('ffe').value,+fdu.value);$('fho').value=L.length?toH(L[0]):'';
      slots();dlg.showModal();
    }
    $('fab').onclick=openCita;
    fcl.onchange=()=>$('nuevaCl').classList.toggle('hide',fcl.value!=='new');
    fsv.onchange=()=>{setDur(svc(fsv.value).d);slots()};
    fdu.onchange=slots;$('ffe').onchange=slots;$('fho').oninput=finTxt;
    $('fslots').addEventListener('click',e=>{const b=e.target.closest('[data-h]');if(b){$('fho').value=b.dataset.h;finTxt()}});
    $('fcan').onclick=()=>dlg.close();
    // Al guardar: valida los datos, revisa cruces y crea la cita.
    $('f').addEventListener('submit',e=>{
      e.preventDefault();const err=$('ferr');
      let c=fcl.value;const f=$('ffe').value,h=$('fho').value,s=fsv.value,d=+fdu.value;
      if(!c){err.textContent='Escoge la clienta.';return}
      if(c==='new'){const n=$('fnom').value.trim(),t=$('ftel').value.replace(/\D/g,'');if(!n||t.length<10){err.textContent='Escribe el nombre y un celular de 10 dígitos.';return}}
      if(!f||!h){err.textContent='Pon fecha y hora.';return}
      if(f<today()){err.textContent='Esa fecha ya pasó. Escoge hoy o un día futuro.';return}
if(f===today()&&toMin(h)<nowMin()){err.textContent='Esa hora de hoy ya pasó. Escoge una hora más tarde.';return}
      const ini=toMin(h),fin=ini+d;
      const cr=ocupado(f).find(([a,b])=>ini<b&&a<fin);
      if(cr){err.textContent='Se cruza con '+cli(cr[2].c).n+' ('+hora12(cr[2].h)+' a '+hora12(toH(cr[1]))+'). Escoge una de las horas libres.';return}
      if(fin>toMin(S.cfg.ci)){err.textContent='Terminaría a las '+hora12(toH(fin))+', después de tu hora de cierre.';return}
      const prev=snap();
      if(c==='new'){c='c'+Date.now();S.cl.push({id:c,n:$('fnom').value.trim(),t:$('ftel').value.replace(/\D/g,'')})}
      S.ci.push({id:'a'+Date.now(),f,h,c,s,d,st:'pendiente'});save();dlg.close();sel=f;go('hoy');
      undoable('Cita agendada '+cuando(f)+' de '+hora12(h)+' a '+hora12(toH(fin)),prev);
    });

    // ---------- 10. NUEVA CLIENTA ----------
    const dlg2=$('dlg2');
    $('addCl').onclick=()=>{$('cnom').value='';$('ctel').value='';$('cerr').textContent='';dlg2.showModal()};
    $('ccan').onclick=()=>dlg2.close();
    $('f2').addEventListener('submit',e=>{e.preventDefault();const n=$('cnom').value.trim(),t=$('ctel').value.replace(/\D/g,'');
      if(!n||t.length<10){$('cerr').textContent='Escribe el nombre y un celular de 10 dígitos.';return}
      S.cl.push({id:'c'+Date.now(),n,t});save();dlg2.close();renderClientas();toast('Clienta guardada')});

    // ---------- 11. ARRANQUE ----------
    // Botón Deshacer del aviso.
    $('tundo').onclick=()=>{if(undoFn)undoFn();$('toast').classList.add('hide')};
    // Cada minuto actualiza los recordatorios (para avisar cuándo es hora de recordar).
    setInterval(()=>{if(view==='hoy'&&!document.querySelector('dialog[open]'))renderRems()},60000);
    // Dibuja la app por primera vez.
    render();
    }