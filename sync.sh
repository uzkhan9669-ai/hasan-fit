#!/bin/sh
# Rebuild the app from the design page ../hasan-fit/index.html:
#   src/app.html     - full app page (kept in the repo, not published)
#   www/index.html   - public page: free part + subscription gate (gate.js)
#   server/premium.js - paid part, sent by the bot server only to users with access
# The 3D figures always come from fig3.js.
set -e
SRC=../hasan-fit/index.html
{
printf '<!doctype html><html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1,viewport-fit=cover"><meta name="theme-color" content="#050605">\n'
printf '<script src="https://telegram.org/js/telegram-web-app.js"></script>\n<script>(function(){try{var w=window.Telegram&&Telegram.WebApp;if(!w||!w.initData)return;w.ready();w.expand();w.disableVerticalSwipes&&w.disableVerticalSwipes();w.setHeaderColor&&w.setHeaderColor("#050605");w.setBackgroundColor&&w.setBackgroundColor("#050605");w.onEvent&&w.onEvent("viewportChanged",function(){if(!w.isExpanded)w.expand()});setTimeout(function(){w.expand()},300)}catch(e){}})()</script>\n'
sed -n '1,/<\/style>/p' $SRC | sed 's#</style>#body.app .wrap{display:block;padding:0;max-width:none}.app .intro{display:none}.app .phone{border:0;border-radius:0;padding:0;box-shadow:none;background:var(--bg)}.app .scr{border-radius:0;height:100vh;height:100dvh}.app .tg{padding-top:calc(14px + env(safe-area-inset-top,0px))}.app nav{padding-bottom:env(safe-area-inset-bottom,0px)}</style>#'
printf '</head><body class="app">\n'
sed -n '/<\/style>/,$p' $SRC | tail -n +2 | sed '/<\/script>/q'
} > src/app.html
node tools/split.js
