(function(){
  // Subscription gate. The paid part of the app is not on this page: the bot server sends it
  // only to someone it has checked (Telegram initData, or a login token in the browser / APK).
  // On an error or a timeout nothing opens for free: the gate shows "checking" and tries again.
  var API='https://hasan-fit-bot.onrender.com';
  var w=window.Telegram&&Telegram.WebApp, init=(w&&w.initData)||'';
  var native=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
  var st='idle', perr='', info=null, tries=0, timer=0, busy=false, slow=false, expired=false, paidAt=0, pollT=0;
  var TX={
    ru:{chk:'Проверяем подписку…',t:'Hasan Fit Premium',p:'Бесплатный период закончился. Чтобы продолжить, оформи подписку: 30 дней — ',b:'Оформить подписку',r:'После оплаты приложение откроется само.',
        slow:'Сервер просыпается, это может занять до минуты…',err:'Не получилось связаться с сервером. Пробуем ещё раз…',again:'Повторить',
        lt:'Вход через Telegram',lp:'Чтобы открыть тренировки, питание и добавки, войди через Telegram. Пароль не нужен.',lb:'Войти через Telegram',
        wt:'Подтверди вход в Telegram',wp:'В боте нажми «Подтвердить вход» и вернись сюда. Приложение откроется само.',wb:'Открыть Telegram ещё раз',
        ex:'Ссылка для входа устарела. Нажми ещё раз.',old:'Сессия устарела. Закрой приложение и открой его снова из бота.',pe:'После оплаты вернись сюда, приложение проверит подписку.',pc:'Есть промокод?',pi:'Промокод',pa:'Активировать',pbad:'Такого промокода нет. Проверь и попробуй ещё раз.',pused:'Этот промокод уже использован на другом аккаунте.',pslow:'Слишком много попыток. Попробуй через 10 минут.'},
    uz:{chk:'Obuna tekshirilmoqda…',t:'Hasan Fit Premium',p:'Bepul davr tugadi. Davom etish uchun obuna bo‘ling: 30 kun — ',b:'Obuna bo‘lish',r:'To‘lovdan keyin ilova o‘zi ochiladi.',
        slow:'Server uyg‘onmoqda, bu bir daqiqagacha vaqt olishi mumkin…',err:'Server bilan bog‘lanib bo‘lmadi. Qayta urinib ko‘ramiz…',again:'Qayta urinish',
        lt:'Telegram orqali kirish',lp:'Mashg‘ulot, ovqatlanish va qo‘shimchalarni ochish uchun Telegram orqali kiring. Parol kerak emas.',lb:'Telegram orqali kirish',
        wt:'Telegramda kirishni tasdiqlang',wp:'Botda «Kirishni tasdiqlash» tugmasini bosing va bu yerga qayting. Ilova o‘zi ochiladi.',wb:'Telegramni qayta ochish',
        ex:'Kirish havolasi eskirdi. Yana bir bor bosing.',old:'Sessiya eskirdi. Ilovani yoping va botdan qayta oching.',pe:'To‘lovdan keyin bu yerga qayting, ilova obunani tekshiradi.',pc:'Promokod bormi?',pi:'Promokod',pa:'Faollashtirish',pbad:'Bunday promokod yo‘q. Tekshirib, qayta urinib ko‘ring.',pused:'Bu promokod allaqachon boshqa akkauntda ishlatilgan.',pslow:'Urinishlar juda ko‘p. 10 daqiqadan keyin urinib ko‘ring.'}
  };
  var L=function(){return TX[HF.lang()==='ru'?'ru':'uz']};
  var get=function(k){try{return localStorage.getItem(k)}catch(e){return null}};
  var set=function(k,v){try{v==null?localStorage.removeItem(k):localStorage.setItem(k,v)}catch(e){}};
  var pending=function(){try{var p=JSON.parse(get('hf-login')||'null');if(p&&Date.now()-p.t<600000)return p}catch(e){}set('hf-login',null);return null};
  var post=function(path,body,ms){
    var ctl=window.AbortController?new AbortController():null, tm=setTimeout(function(){ctl&&ctl.abort()},ms);
    return fetch(API+path,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify(body),signal:ctl&&ctl.signal})
      .then(function(r){clearTimeout(tm);if(!r.ok&&r.status>=500)throw new Error('http '+r.status);return r.json()},function(e){clearTimeout(tm);throw e});
  };
  var open=function(u){if(native||init)location.href=u;else if(!window.open(u,'_blank'))location.href=u};
  var savePass=function(p){set('hf-pass',p);try{w&&w.CloudStorage&&w.CloudStorage.setItem('hf-pass',p)}catch(e){}};
  try{var hm=/[#&]pass=([\w.-]+)/.exec(location.hash);if(hm){savePass(hm[1]);history.replaceState(null,'',location.pathname+location.search)}}catch(e){}
  var redraw=function(){if(HF.view()==='result')HF.render()};

  function check(){
    if(busy||st==='ok')return; clearTimeout(timer);
    var body=init?{initData:init}:(get('hf-token')?{token:get('hf-token')}:null);
    if(body&&get('hf-pass'))body.pass=get('hf-pass');
    if(!body){st=pending()?'wait':'login';redraw();if(st==='wait')poll();return}
    busy=true;st='checking';slow=false;redraw();
    var slowT=setTimeout(function(){if(st==='checking'){slow=true;redraw()}},5000);
    post('/access',body,70000).then(function(d){
      busy=false;clearTimeout(slowT);
      if(d.access&&d.code){st='ok';tries=0;try{HF.run(d.code)}catch(e){st='retry';redraw();timer=setTimeout(function(){st='idle';check()},5000)}return}
      if(d.error==='stale'||d.error==='bad_init'){st='stale'}
      else if(d.error==='token'||d.need_login){set('hf-token',null);st='login'}
      else if(d.invoice){
        info=d;
        if(Date.now()-paidAt<90000){st='checking';timer=setTimeout(check,3000);return} // payment is still being recorded
        st='pay'}
      else throw new Error('bad answer');
      tries=0;redraw();
    }).catch(function(){
      busy=false;clearTimeout(slowT);tries++;st='retry';redraw();
      timer=setTimeout(check,Math.min(30000,2000*Math.pow(2,tries-1)));
    });
  }
  function login(){
    expired=false;st='checking';redraw();
    post('/login/start',{},70000).then(function(d){
      if(!d.id||!d.url)throw new Error('bad answer');
      set('hf-login',JSON.stringify({id:d.id,url:d.url,t:Date.now()}));st='wait';redraw();open(d.url);poll();
    }).catch(function(){st='retry';redraw();timer=setTimeout(function(){st='login';redraw()},4000)});
  }
  function poll(){
    clearTimeout(pollT);var p=pending();if(!p){if(st==='wait'){st='login';redraw()}return}
    if(document.hidden){pollT=setTimeout(poll,3000);return}
    post('/login/poll',{id:p.id},20000).then(function(d){
      if(d.token){set('hf-token',d.token);set('hf-login',null);st='idle';check();return}
      if(d.error){set('hf-login',null);expired=true;st='login';redraw();return}
      pollT=setTimeout(poll,2500);
    }).catch(function(){pollT=setTimeout(poll,4000)});
  }

  var logo='<div style="width:84px;height:84px;border-radius:50%;background:#39ff14;color:#000;font:800 30px system-ui;display:grid;place-items:center;margin:0 auto 18px;box-shadow:0 0 24px #39ff14">HF</div>';
  var btn=function(id,txt,alt){return '<button id="'+id+'" style="background:'+(alt?'transparent':'#39ff14')+';color:'+(alt?'#39ff14':'#000')+';border:'+(alt?'1px solid #39ff14':'0')+';border-radius:16px;padding:15px 24px;font:800 16px system-ui;width:100%;max-width:320px;margin-top:10px">'+txt+'</button>'};
  var muted=function(s){return '<p style="color:#8d9a8d;margin:0 0 18px">'+s+'</p>'};
  var cloudDone=!(w&&w.CloudStorage)||!!get('hf-pass');
  var start=function(){if(cloudDone)return check();var fin=function(){if(cloudDone)return;cloudDone=true;check()};
    setTimeout(fin,1500);try{w.CloudStorage.getItem('hf-pass',function(e,v){if(!e&&v&&!get('hf-pass'))set('hf-pass',v);fin()})}catch(e){fin()}};
  window.HFgate=function(t){
    if(st==='idle'){st='checking';setTimeout(start,0)}
    var x=L(),h=logo;
    if(st==='pay'&&info){
      h+='<h2 style="margin:0 0 8px">'+x.t+'</h2>'+muted(x.p+info.price+' ⭐')+btn('hf-pay',x.b)+'<p style="color:#8d9a8d;font-size:13px;margin-top:14px">'+(init?x.r:x.pe)+'</p>'+'<div style="margin:26px auto 0;max-width:320px"><p style="color:#8d9a8d;margin:0 0 8px">'+x.pc+'</p>'+'<input id="hf-code" placeholder="'+x.pi+'" autocapitalize="characters" autocomplete="off" style="width:100%;box-sizing:border-box;background:#0d110d;color:#eef5ee;border:1px solid #2a332a;border-radius:14px;padding:14px;font:700 16px system-ui;text-align:center;letter-spacing:1px">'+(perr?'<p style="color:#ff6b6b;font-size:13px;margin:8px 0 0">'+perr+'</p>':'')+btn('hf-promo',x.pa,1)+'</div>';
    }else if(st==='login'){
      h+='<h2 style="margin:0 0 8px">'+x.lt+'</h2>'+muted(expired?x.ex:x.lp)+btn('hf-login',x.lb);
    }else if(st==='wait'){
      h+='<h2 style="margin:0 0 8px">'+x.wt+'</h2>'+muted(x.wp)+btn('hf-open',x.wb,1);
    }else if(st==='stale'){
      h+=muted(x.old);
    }else if(st==='retry'){
      h+=muted(x.err)+btn('hf-retry',x.again);
    }else{
      h+='<p>'+x.chk+'</p>'+(slow?muted(x.slow):'');
    }
    return '<div style="text-align:center;padding:36px 6px 10px">'+h+'<p style="margin-top:22px"><button id="back" style="background:none;border:0;color:#8d9a8d;font:600 14px system-ui">'+t.back+'</button></p></div>';
  };
  document.addEventListener('click',function(e){
    var b=e.target.closest&&e.target.closest('button');if(!b)return;
    if(b.id==='hf-retry'){tries=0;st='idle';check()}
    else if(b.id==='hf-login')login();
    else if(b.id==='hf-promo'){
      var inp=document.getElementById('hf-code'),code=inp&&inp.value.trim();if(!code)return;
      var bd=init?{initData:init}:{token:get('hf-token')||''};bd.code=code;b.disabled=true;
      post('/promo',bd,70000).then(function(d){
        if(d.pass){savePass(d.pass);perr='';st='idle';check();return}
        var x=L();perr=d.error==='used'?x.pused:d.error==='slow'?x.pslow:d.error==='bad_code'?x.pbad:x.err;
        if(d.error==='token'||d.error==='need_login'){set('hf-token',null);st='login';perr=''}
        else if(d.error==='stale'||d.error==='bad_init'){st='stale';perr=''}
        redraw();
      }).catch(function(){perr=L().err;redraw()});
    }
    else if(b.id==='hf-open'){var p=pending();if(p)open(p.url);else{st='login';redraw()}}
    else if(b.id==='hf-pay'&&info){
      if(init&&w.openInvoice)w.openInvoice(info.invoice,function(s){if(s==='paid'){paidAt=Date.now();st='checking';redraw();setTimeout(check,1500)}});
      else{paidAt=Date.now()-60000;open(info.invoice)} // back from Telegram, the visibility handler checks again
    }
  });
  document.addEventListener('visibilitychange',function(){
    if(document.hidden||HF.view()!=='result')return;
    if(st==='wait')poll(); else if(st==='pay'||st==='retry'){tries=0;st='idle';check()}
  });
  redraw();
})();
