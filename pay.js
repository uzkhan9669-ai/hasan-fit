(function(){
  var API='https://hasan-fit-bot.onrender.com/access', FREE_UNTIL=Date.parse('2026-12-31T19:00:00Z');
  var w=window.Telegram&&Telegram.WebApp; if(!w||!w.initData||Date.now()<FREE_UNTIL) return;
  var uz; try{uz=localStorage.getItem('hf-lang')==='uz'}catch(e){}
  var L=uz?{chk:'Obuna tekshirilmoqda…',t:'Hasan Fit Premium',p:'Bepul davr tugadi. Davom etish uchun obuna bo‘ling: 30 kun — ',b:'Obuna bo‘lish',r:'To‘lovdan keyin ilova o‘zi ochiladi.'}
               :{chk:'Проверяем подписку…',t:'Hasan Fit Premium',p:'Бесплатный период закончился. Чтобы продолжить, оформи подписку: 30 дней — ',b:'Оформить подписку',r:'После оплаты приложение откроется само.'};
  var o=document.createElement('div');
  o.style.cssText='position:fixed;inset:0;z-index:99;background:#050605;color:#eef5ee;display:grid;place-items:center;text-align:center;padding:24px;font:16px/1.5 Manrope,system-ui,sans-serif';
  o.innerHTML='<div><div style="width:84px;height:84px;border-radius:50%;background:#39ff14;color:#000;font:800 30px system-ui;display:grid;place-items:center;margin:0 auto 18px;box-shadow:0 0 24px #39ff14">HF</div><p id="pw-m">'+L.chk+'</p></div>';
  document.body.appendChild(o);
  var done=function(){o.remove()};
  var ctl=new AbortController(); var tm=setTimeout(function(){ctl.abort()},40000);
  fetch(API,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({initData:w.initData}),signal:ctl.signal})
   .then(function(r){return r.json()}).then(function(d){
     clearTimeout(tm);
     if(d.access||!d.invoice) return done();
     o.firstChild.innerHTML='<div style="width:84px;height:84px;border-radius:50%;background:#39ff14;color:#000;font:800 30px system-ui;display:grid;place-items:center;margin:0 auto 18px;box-shadow:0 0 24px #39ff14">HF</div><h2 style="margin:0 0 8px">'+L.t+'</h2><p style="color:#8d9a8d;margin:0 0 20px">'+L.p+d.price+' ⭐</p><button id="pw-b" style="background:#39ff14;color:#000;border:0;border-radius:16px;padding:16px 28px;font:800 16px system-ui;width:100%;max-width:320px">'+L.b+'</button><p style="color:#8d9a8d;font-size:13px;margin-top:14px">'+L.r+'</p>';
     document.getElementById('pw-b').onclick=function(){w.openInvoice(d.invoice,function(s){if(s==='paid')setTimeout(function(){location.reload()},1500)})};
   }).catch(function(){clearTimeout(tm);done()});
})();
