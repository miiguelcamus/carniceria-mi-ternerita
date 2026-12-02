(function(){
  var WA='34609073488', CLAVE='mt-pedido';
  var $=function(s,c){return (c||document).querySelector(s)}, $$=function(s,c){return [].slice.call((c||document).querySelectorAll(s))};

  // menú móvil
  var b=$('.burger'), m=$('#menu');
  if(b) b.addEventListener('click',function(){var a=b.getAttribute('aria-expanded')==='true';b.setAttribute('aria-expanded',String(!a));m.classList.toggle('abierto',!a)});

  // pedido guardado en este navegador
  function leer(){try{return JSON.parse(localStorage.getItem(CLAVE))||[]}catch(e){return memoria}}
  var memoria=[];
  function guardar(l){memoria=l;try{localStorage.setItem(CLAVE,JSON.stringify(l))}catch(e){}pintarCuenta()}
  function pintarCuenta(){var n=leer().length;$$('[data-cuenta]').forEach(function(e){e.textContent=n;e.hidden=!n})}
  function fmtKg(k){return (k%1?String(k).replace('.',','):k)+' kg'}
  function anadir(id,nombre,kg,cant){
    var l=leer(), it=l.find(function(x){return x.id===id});
    if(it){it.cant+=cant}else{l.push({id:id,nombre:nombre,kg:kg,cant:cant})}
    guardar(l);
  }
  pintarCuenta();

  function marcar(btn,txt){var o=btn.textContent;btn.textContent=txt;btn.classList.add('hecho');setTimeout(function(){btn.textContent=o;btn.classList.remove('hecho')},1600)}
  $$('[data-add]').forEach(function(btn){
    btn.addEventListener('click',function(){anadir(btn.dataset.add,btn.dataset.nombre,btn.dataset.kg==='1',1);marcar(btn,'Añadido')});
  });

  // guía de cortes
  if(window.CORTES){
    var actual=null, kg=1, out=$('#kg'), add=$('[data-ficha-add]');
    function ficha(id){
      var c=CORTES[id]; actual=id;
      $('[data-f=cat]').textContent=c.cat; $('[data-f=n]').textContent=c.n;
      $('[data-f=p]').innerHTML=c.p.map(function(x){return '<li>'+x+'</li>'}).join('');
      $('[data-f=u]').innerHTML=c.u.map(function(x){return '<li>'+x+'</li>'}).join('');
      $$('.corte').forEach(function(e){e.setAttribute('aria-selected',String(e.dataset.corte===id))});
      add.disabled=false;
    }
    $$('.corte').forEach(function(e){e.addEventListener('click',function(){ficha(e.dataset.corte);if(innerWidth<900)$('.ficha').scrollIntoView({behavior:'smooth',block:'start'})})});
    $$('.pest').forEach(function(t){t.addEventListener('click',function(){
      $$('.pest').forEach(function(x){x.setAttribute('aria-selected',String(x===t))});
      $$('[data-panel]').forEach(function(p){p.hidden=p.dataset.panel!==t.dataset.cat});
      var primero=$('[data-panel="'+t.dataset.cat+'"] .corte'); if(primero) ficha(primero.dataset.corte);
    })});
    $$('[data-kg]',$('.kg')).forEach(function(k){k.addEventListener('click',function(){
      kg=Math.max(.5,Math.min(20,kg+(k.dataset.kg==='+'?.5:-.5)));out.textContent=fmtKg(kg)})});
    add.addEventListener('click',function(){if(!actual)return;anadir(actual,CORTES[actual].n,true,kg);marcar(add,'Añadido: '+fmtKg(kg))});
    var h=location.hash.slice(1); ficha(CORTES[h]?h:$('.corte').dataset.corte);
  }

  // página de pedido
  var form=$('[data-ped]');
  if(form){
    var items=$$('.it',form), tk=$('[data-tk]'), vacio=$('[data-tkv]'), err=$('[data-err]');
    var est={}; leer().forEach(function(x){est[x.id]=x.cant});
    function fmt(it,c){var u=it.dataset.u;return u==='kg'?fmtKg(c):c+(u==='ud'?' ud':'')}
    function paso(it){return it.dataset.u==='kg'?.5:1}
    function guardarEst(){
      var l=[];items.forEach(function(it){var c=est[it.dataset.id];if(c>0)l.push({id:it.dataset.id,nombre:it.dataset.n,kg:it.dataset.u==='kg',cant:c})});
      leer().forEach(function(x){if(!items.some(function(it){return it.dataset.id===x.id}))l.push(x)});
      guardar(l);
    }
    function eur(x){return x.toFixed(2).replace('.',',')+' €'}
    function pintarTk(nuevoId){
      var html='',tot=0,n=0;
      items.forEach(function(it){
        var c=est[it.dataset.id]||0, o=$('output',it);
        o.textContent=c?fmt(it,c):'—'; it.classList.toggle('activo',c>0);
        if(!c)return; n++;
        var pr=it.dataset.precio?+it.dataset.precio*c:0; tot+=pr;
        html+='<li'+(it.dataset.id===nuevoId?' class="nuevo"':'')+'><span class="q">'+fmt(it,c)+'</span><span>'+it.dataset.n+'</span><span class="p">'+(pr?eur(pr):'')+'</span></li>';
      });
      var otros=form.otros.value.trim();
      if(otros){n++;html+='<li><span class="q">+</span><span>'+otros.replace(/</g,'&lt;')+'</span><span></span></li>'}
      tk.innerHTML=html; vacio.hidden=n>0; $('[data-tot]').textContent=eur(tot);
      $('[data-prep]').textContent=form.prep.value+(form.separado.checked?', envasado por separado':'');
      var d=form.dia.value?new Date(form.dia.value+'T12:00'):null;
      $('[data-rec]').textContent=d?d.toLocaleDateString('es-ES',{weekday:'short',day:'numeric',month:'short'})+(form.hora.value?', '+form.hora.value:''):'Sin elegir';
    }
    items.forEach(function(it){$$('[data-m]',it).forEach(function(bt){bt.addEventListener('click',function(){
      var c=(est[it.dataset.id]||0)+paso(it)*(+bt.dataset.m); est[it.dataset.id]=Math.max(0,Math.round(c*10)/10);
      guardarEst(); pintarTk(+bt.dataset.m>0?it.dataset.id:null);
    })})});
    form.addEventListener('input',function(){pintarTk()}); form.addEventListener('change',function(){pintarTk()});
    var ahora=new Date();
    $('[data-fecha]').textContent=ahora.toLocaleDateString('es-ES')+' · '+ahora.toLocaleTimeString('es-ES',{hour:'2-digit',minute:'2-digit'});
    form.dia.min=ahora.toISOString().slice(0,10);
    form.dia.addEventListener('change',function(){var o=form.hora.options[0];o.textContent=form.dia.value?'Elige la hora':'Elige primero el día'});
    pintarTk();
    $('[data-enviar]').addEventListener('click',function(){
      var f=[]; [form.nombre,form.tel,form.dia,form.hora].forEach(function(i){i.removeAttribute('aria-invalid')});
      var hay=items.some(function(it){return est[it.dataset.id]>0})||form.otros.value.trim();
      if(!hay)f.push('elegir algo');
      var d=form.dia.value?new Date(form.dia.value+'T12:00'):null;
      if(!d){f.push('el día');form.dia.setAttribute('aria-invalid','true')}
      else if(d.getDay()===0){f.push('un día de lunes a sábado');form.dia.setAttribute('aria-invalid','true')}
      if(!form.hora.value){f.push('la hora');form.hora.setAttribute('aria-invalid','true')}
      if(!form.nombre.value.trim()){f.push('tu nombre');form.nombre.setAttribute('aria-invalid','true')}
      if(form.tel.value.replace(/\D/g,'').length<9){f.push('un teléfono válido');form.tel.setAttribute('aria-invalid','true')}
      if(f.length){err.textContent='Falta '+f.join(', ')+'.';err.hidden=false;var q=form.querySelector('[aria-invalid=true]');if(q)q.focus();return}
      err.hidden=true;
      var lin=[];items.forEach(function(it){var c=est[it.dataset.id];if(c>0)lin.push('- '+fmt(it,c)+' · '+it.dataset.n)});
      var txt='Hola, quiero hacer un pedido para recoger en la tienda.\n\n'+lin.join('\n')+
        (form.otros.value.trim()?'\n- Además: '+form.otros.value.trim():'')+
        '\n\nPreparado: '+form.prep.value+(form.separado.checked?', cada cosa envasada por separado':'')+
        '\nRecogida: '+d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'})+' a las '+form.hora.value+
        '\nNombre: '+form.nombre.value.trim()+'\nTeléfono: '+form.tel.value.trim()+'\n\nQuedo a la espera de vuestra confirmación.';
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(txt),'_blank','noopener');
    });
  }

  // horario: estado y día de hoy (hora de Lugo)
  var est2=$('[data-estado]');
  if(est2){
    var t=new Date(new Date().toLocaleString('en-US',{timeZone:'Europe/Madrid'}));
    var dia=t.getDay(), min=t.getHours()*60+t.getMinutes(), abre=570, cierra=870;
    var abierto=dia!==0&&min>=abre&&min<cierra, txt;
    if(abierto) txt='Abierto ahora · cerramos a las 14:30';
    else if(dia!==0&&min<abre) txt='Cerrado · abrimos hoy a las 9:30';
    else txt='Cerrado · abrimos '+((dia===6||dia===0)?'el lunes':'mañana')+' a las 9:30';
    est2.classList.add(abierto?'abierto':'cerrado'); $('b',est2).textContent=txt;
    var li=$('.hor [data-dia="'+dia+'"]'); if(li) li.classList.add('hoy');
    var h=$('[data-hoy]'); if(h) h.textContent=dia===0?'Hoy domingo, cerrado':'Hoy abrimos de 9:30 a 14:30';
  }

  // etiqueta de envío: ciudades
  var ec=$('[data-ciudades]');
  if(ec&&!matchMedia('(prefers-reduced-motion: reduce)').matches){
    var cs=ec.dataset.ciudades.split('|'),ci=3;
    setInterval(function(){ec.classList.add('sale');setTimeout(function(){ci=(ci+1)%cs.length;ec.textContent=cs[ci];ec.classList.remove('sale')},350)},2400);
  }

  // subrayado del lema del pie
  var sub=$('[data-subraya]');
  if(sub){ if('IntersectionObserver' in window){var io=new IntersectionObserver(function(e){if(e[0].isIntersecting){sub.classList.add('visto');io.disconnect()}},{threshold:.6});io.observe(sub)} else sub.classList.add('visto') }

  // mapa bajo petición
  var bm=$('[data-cargar-mapa]');
  if(bm) bm.addEventListener('click',function(){
    var m=$('[data-mapa]'); var f=document.createElement('iframe');
    f.title='Mapa de Mi Ternerita'; f.loading='lazy'; f.referrerPolicy='no-referrer-when-downgrade';
    f.src='https://www.google.com/maps?q=Carnicer%C3%ADa+Mi+Ternerita,+R%C3%BAa+Ourense+73,+Lugo&output=embed'; m.appendChild(f);
  });
})();
