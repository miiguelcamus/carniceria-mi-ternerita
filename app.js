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
  var lista=$('[data-lista]');
  if(lista){
    function pintar(){
      var l=leer(); $('[data-vacio]').hidden=l.length>0;
      lista.innerHTML=l.map(function(x,i){
        var c=x.kg?fmtKg(x.cant):(x.cant>1?x.cant+' × ':'');
        return '<li><span>'+(x.kg?x.nombre+' · '+c:c+x.nombre)+'</span><button type="button" data-quitar="'+i+'" aria-label="Quitar '+x.nombre+'">✕</button></li>'}).join('');
    }
    lista.addEventListener('click',function(e){var q=e.target.closest('[data-quitar]');if(!q)return;var l=leer();l.splice(+q.dataset.quitar,1);guardar(l);pintar()});
    pintar();

    var f=$('[data-form]'), err=$('[data-error]'), dia=f.dia;
    var hoy=new Date(); dia.min=hoy.toISOString().slice(0,10);
    f.addEventListener('submit',function(e){
      e.preventDefault(); var fallos=[];
      [f.nombre,f.tel,f.dia].forEach(function(i){i.removeAttribute('aria-invalid')});
      if(!f.nombre.value.trim()){fallos.push('tu nombre');f.nombre.setAttribute('aria-invalid','true')}
      var tel=f.tel.value.replace(/\D/g,'');
      if(tel.length<9){fallos.push('un teléfono de 9 cifras');f.tel.setAttribute('aria-invalid','true')}
      var d=dia.value?new Date(dia.value+'T12:00'):null;
      if(!d){fallos.push('el día de recogida');dia.setAttribute('aria-invalid','true')}
      else if(d.getDay()===0){fallos.push('un día de lunes a sábado (el domingo cerramos)');dia.setAttribute('aria-invalid','true')}
      var l=leer();
      if(!l.length&&!f.notas.value.trim()) fallos.push('algo en el pedido (añádelo desde Cortes o Combos, o escríbelo en las notas)');
      if(fallos.length){err.textContent='Falta '+fallos.join(', ')+'.';err.hidden=false;var p=f.querySelector('[aria-invalid=true]');if(p)p.focus();return}
      err.hidden=true;
      var dd=d.toLocaleDateString('es-ES',{weekday:'long',day:'numeric',month:'long'});
      var txt='Hola, quiero hacer un pedido para recoger en la tienda.\n\n'+
        l.map(function(x){return '- '+(x.kg?x.nombre+': '+fmtKg(x.cant):(x.cant>1?x.cant+' x ':'')+x.nombre)}).join('\n')+
        (f.notas.value.trim()?'\n\nNotas: '+f.notas.value.trim():'')+
        '\n\nRecogida: '+dd+', '+f.hora.value+'\nNombre: '+f.nombre.value.trim()+'\nTeléfono: '+f.tel.value.trim()+
        '\n\nQuedo a la espera de vuestra confirmación.';
      window.open('https://wa.me/'+WA+'?text='+encodeURIComponent(txt),'_blank','noopener');
    });
  }

  // mapa bajo petición
  var bm=$('[data-cargar-mapa]');
  if(bm) bm.addEventListener('click',function(){
    $('[data-mapa]').innerHTML='<iframe title="Mapa de Mi Ternerita" loading="lazy" referrerpolicy="no-referrer-when-downgrade" src="https://www.google.com/maps?q=Carnicer%C3%ADa+Mi+Ternerita,+R%C3%BAa+Ourense+73,+Lugo&output=embed"></iframe>';
  });
})();
