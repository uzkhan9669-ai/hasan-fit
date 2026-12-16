#!/bin/sh
# Rebuild www/index.html (app mode) from the design page ../hasan-fit/index.html
SRC=../hasan-fit/index.html
{
printf '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#050605">\n'
printf '<script src="https://telegram.org/js/telegram-web-app.js"></script>\n<script>(function(){try{var w=window.Telegram&&Telegram.WebApp;if(!w||!w.initData)return;w.ready();w.expand();w.disableVerticalSwipes&&w.disableVerticalSwipes();w.setHeaderColor&&w.setHeaderColor("#050605");w.setBackgroundColor&&w.setBackgroundColor("#050605");w.onEvent&&w.onEvent("viewportChanged",function(){if(!w.isExpanded)w.expand()});setTimeout(function(){w.expand()},300)}catch(e){}})()</script>\n'
sed -n '1,/<\/style>/p' $SRC | sed 's#</style>#body.app .wrap{display:block;padding:0;max-width:none}.app .intro{display:none}.app .phone{border:0;border-radius:0;padding:0;box-shadow:none;background:var(--bg)}.app .scr{border-radius:0;height:100vh;height:100dvh}.app .tg{padding-top:calc(14px + env(safe-area-inset-top,0px))}.app nav{padding-bottom:env(safe-area-inset-bottom,0px)}</style>#'
printf '</head><body class="app">\n'
sed -n '/<\/style>/,$p' $SRC | tail -n +2
cat pay.js | sed '1s/^/<script>/;$s/$/<\/script>/'
printf '<script>if("serviceWorker" in navigator&&location.protocol==="https:")navigator.serviceWorker.register("sw.js").catch(function(){})</script></body></html>\n'
} > www/index.html
