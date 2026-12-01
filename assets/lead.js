/* Спільна логіка заявок Green Rest (форма й квіз).
   Заявки йдуть у UNO Leads (джерело «Green Rest: сайт»): Telegram, Google-таблиця, CRM. Порожній endpoint = тестовий режим (видно в консолі). */
window.GR=(function(){
  var L={
    endpoint:'https://leads.uno-agency.com/webhook/site',   // прийом заявок. Порожньо = тестовий режим
    key:'9dc4f95d6a99ca6e765b1cb00b903ebbe7851e199c3f854b',        // ключ джерела заявок (публічний, як у будь-якої форми)
    pixel:'1410897450973873',      // Meta Pixel Green Rest (ID не секрет); порожньо = не вантажити
    done:'<svg viewBox="0 0 64 64" fill="none" aria-hidden="true"><circle cx="32" cy="32" r="32" fill="#0C2D1C"/><path d="m18 33 9.5 9.5L46 23" stroke="#FFE1CF" stroke-width="5" stroke-linecap="round" stroke-linejoin="round"/></svg><h2>Дякуємо, заявку отримано</h2><p>Менеджер звʼяжеться з вами і надішле презентацію.</p>',
    check:'<svg viewBox="0 0 24 24" fill="none" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="m5 12.5 4.5 4.5L19 7.5"/></svg>'
  };
  var previewHost=/^(localhost|127\.0\.0\.1)$/.test(location.hostname);
  if(L.pixel && (!previewHost || /[?&]px=1\b/.test(location.search))){
    !function(f,b,e,v,n,t,s){if(f.fbq)return;n=f.fbq=function(){n.callMethod?n.callMethod.apply(n,arguments):n.queue.push(arguments)};if(!f._fbq)f._fbq=n;n.push=n;n.loaded=!0;n.version='2.0';n.queue=[];t=b.createElement(e);t.async=!0;t.src=v;s=b.getElementsByTagName(e)[0];s.parentNode.insertBefore(t,s)}(window,document,'script','https://connect.facebook.net/en_US/fbevents.js');
    fbq('init',L.pixel); fbq('track','PageView');
  }
  var ck=function(n){return (document.cookie.split(';').map(function(c){return c.trim()}).find(function(c){return c.indexOf(n+'=')===0})||'').split('=')[1]||''};
  L.esc=function(s){return String(s).replace(/[&<>"]/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]})};
  L.validName=function(v){return /^\p{L}[\p{L}\p{M}'’ʼ\- ]{1,59}$/u.test(v.trim())};
  L.validPhone=function(v){var d=v.replace(/\D/g,'');return /^[0-9+\-() ]+$/.test(v.trim())&&d.length>=7&&d.length<=15};
  /* жодного слова на новому рядку самого: склеюємо два останні слова */
  L.glue=function(root){
    root.querySelectorAll('p,li,h1,h2,h3,b,span,label,legend').forEach(function(el){
      if(el.children.length||el.classList.contains('q-t')) return;
      var t=el.textContent; if(t.trim().split(/\s+/).length<3) return;
      el.textContent=t.replace(/\s+(\S+)\s*$/,' $1');
    });
  };
  L.send=async function(fields){
    var eventId='lead_'+Date.now()+'_'+(Math.random().toString(36)+'000000').slice(2,8);
    /* Lead в піксель лише після успішної відправки; eventID той самий, що йде на сервер (дедуплікація з CAPI) */
    var fire=function(){ try{ if(typeof fbq==='function') fbq('track','Lead',{content_name:'green-rest'},{eventID:eventId}); }catch(e){} };
    var q=new URLSearchParams(location.search), utm={};
    ['utm_source','utm_medium','utm_campaign','utm_content','utm_term','fbclid'].forEach(function(k){ if(q.get(k)) utm[k]=q.get(k) });
    var hp=document.getElementById('hp');
    var payload=Object.assign({key:L.key,event_id:eventId,page:location.href.split('?')[0],ua:navigator.userAgent,fbp:ck('_fbp'),fbc:ck('_fbc'),utm:utm,hp:hp?hp.value:''},fields);
    /* сервер приймає поля experience/amount і варіанти landing/quiz: timing і budget передаємо ними */
    payload.experience=fields.timing||''; payload.amount=fields.budget||'';
    if(payload.variant==='landing-video') payload.variant='landing';
    if(!L.endpoint){ console.info('[green-rest] тестовий режим, заявку не надіслано:',payload); fire(); return true; }
    for(var a=1;a<=3;a++){
      try{
        var c=new AbortController(), t=setTimeout(function(){c.abort()},25000);
        var r=await fetch(L.endpoint,{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload),signal:c.signal}); clearTimeout(t);
        if(r.ok){ fire(); return true; } console.error('lead HTTP',r.status,'спроба',a);
      }catch(e){ console.error('lead',e,'спроба',a) }
      await new Promise(function(res){setTimeout(res,a*1000)});
    }
    return false;
  };
  return L;
})();
