/* Квіз Green Rest: час, бюджет, зручний спосіб звʼязку, контакти. Питання як у їхній лід-формі Facebook. Потребує lead.js. */
(function(){
  var privacy=(document.currentScript&&document.currentScript.dataset.privacy)||'privacy.html';
  var steps=[
    {id:'timing', type:'single', title:'Через який час розглядаєте інвестування?', opts:['до місяця','1-2 місяці','3-4 місяці','4+ місяці']},
    {id:'budget', type:'single', title:'Орієнтований бюджет інвестицій', opts:['До $100 000','$100 000–150 000','$150 000–200 000','Понад $200 000']},
    {id:'contact', type:'single', title:'Як вам зручніше отримати презентацію?', opts:['Телефонний дзвінок','Viber','Telegram','WhatsApp']},
    {id:'contacts', type:'form', title:'Куди надіслати презентацію?', sub:'Залиште контакти, і менеджер звʼяжеться з вами.'}
  ];
  var esc=GR.esc, body=document.getElementById('qbody'), form=document.getElementById('qf'), cur=0, busy=false,
      ans={timing:'',budget:'',contact:'',name:'',phone:'',agree:false};

  function render(){
    var s=steps[cur], total=steps.length, html='';
    html+='<div class="q-top"><span>Крок '+(cur+1)+' з '+total+'</span></div>';
    html+='<div class="bar" aria-hidden="true"><i style="transform:scaleX('+((cur+1)/total)+')"></i></div>';
    html+='<h2 class="q-t">'+esc(s.title)+'</h2>'+(s.sub?'<p class="q-s">'+esc(s.sub)+'</p>':'<p class="q-s" style="margin:0 0 14px"></p>');
    if(s.type==='single'){
      html+='<fieldset class="opts"><legend class="sr">'+esc(s.title)+'</legend>';
      s.opts.forEach(function(o){
        html+='<label class="opt"><input type="radio" name="'+s.id+'" value="'+esc(o)+'"'+(ans[s.id]===o?' checked':'')+'/><span class="mark">'+GR.check+'</span><span>'+esc(o)+'</span></label>';
      });
      html+='</fieldset>';
    } else {
      html+='<label class="lb" for="nm">Ваше імʼя</label><input class="fld" id="nm" type="text" placeholder="Введіть ваше імʼя" autocomplete="name" value="'+esc(ans.name)+'" required/>';
      html+='<label class="lb" for="ph">Номер телефону</label><input class="fld" id="ph" type="tel" placeholder="+380 XX XXX XX XX" autocomplete="tel" inputmode="tel" value="'+esc(ans.phone)+'" required/>';
      html+='<label class="agree"><input type="checkbox" id="ag"'+(ans.agree?' checked':'')+'/><span>Погоджуюсь, щоб зі мною звʼязалися</span></label>';
    }
    html+='<p class="err" id="err" role="alert"></p>';
    html+='<div class="q-nav"><button type="button" class="back" id="back" aria-label="Назад"'+(cur===0?' hidden':'')+'>←</button>'+(s.type==='form'?'<button type="button" class="btn" id="next">Отримати презентацію</button>':'')+'</div>';
    if(s.type==='form') html+='<p class="fine">Натискаючи кнопку, ви погоджуєтесь з <a href="'+esc(privacy)+'" target="_blank" rel="noopener">політикою конфіденційності</a>.</p>';
    body.innerHTML=html; 
    bind(s);
  }

  function bind(s){
    var err=document.getElementById('err');
    document.getElementById('back').addEventListener('click',function(){ if(cur>0){cur--;render()} });
    if(s.type==='single'){
      body.querySelectorAll('input[name="'+s.id+'"]').forEach(function(i){ i.addEventListener('change',function(){ ans[s.id]=i.value; setTimeout(function(){ cur++; render(); },220); }); });
      form.onsubmit=function(e){e.preventDefault()};
    } else {
      var btn=document.getElementById('next');
      btn.addEventListener('click',function(){ submit(err,btn) });
      form.onsubmit=function(e){e.preventDefault(); submit(err,btn)};
      document.getElementById('ag').addEventListener('change',function(e){ if(e.target.checked && err.textContent==='Поставте галочку згоди.') err.textContent='' });
      document.getElementById('nm').focus({preventScroll:true});
    }
  }

  async function submit(err,btn){
    if(busy) return;
    var nm=document.getElementById('nm').value, ph=document.getElementById('ph').value; ans.name=nm; ans.phone=ph; err.textContent='';
    if(!GR.validName(nm)){ err.textContent='Введіть ваше імʼя (мінімум 2 літери).'; document.getElementById('nm').focus(); return }
    if(!GR.validPhone(ph)){ err.textContent='Введіть номер телефону у форматі +380 XX XXX XX XX.'; document.getElementById('ph').focus(); return }
    ans.agree=document.getElementById('ag').checked;
    if(!ans.agree){ err.textContent='Поставте галочку згоди.'; document.getElementById('ag').focus(); return }
    busy=true; btn.disabled=true; btn.textContent='Надсилаємо…';
    var ok=await GR.send({variant:'quiz',name:nm.trim(),phone:ph.trim(),timing:ans.timing,budget:ans.budget,contact:ans.contact});
    busy=false;
    if(ok){ body.innerHTML='<div class="done">'+GR.done+'</div>';  form.onsubmit=function(e){e.preventDefault()}; }
    else { btn.disabled=false; btn.textContent='Отримати презентацію'; err.textContent='Не вдалося надіслати. Спробуйте ще раз або напишіть нам напряму.'; }
  }

  render();
})();
