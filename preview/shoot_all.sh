#!/bin/bash
# usage: bash preview/shoot_all.sh   (needs preview/out built; run from project root)
export NODE_PATH=../Langvi/node_modules
TOP=("home=r=home" "asset=r=asset:{\"id\":\"a1\"}" "payments=r=payments" "analytics=r=analytics" "cards=r=cards" "profile=r=profile")
rm -f docs/screens/*.png; mkdir -p docs/screens/scroll-end
node preview/shoot.js 'splash=r=splash:{"hold":true}&guest=1' 'welcome=r=welcome&guest=1' 'signup=r=signup&guest=1' 'unavail=r=payments&toast=Requesting%20money%20is%20not%20available%20in%20this%20study%20build.' 'cardpick=r=cardpick&guest=1' 'wallet=r=wallet&guest=1' 'send=r=send:{"c":"c1"}' 'addmoney=r=addmoney' 'exchange=r=exchange' 'ai=r=ai' >/dev/null 2>&1
node preview/shoot.js "${TOP[@]}" >/dev/null 2>&1
for dims in "390 844" "360 640"; do
  set -- $dims
  W=$1 H=$2 SCROLL=1 node preview/shoot.js "${TOP[@]}" >/dev/null 2>&1
  for n in home asset payments analytics cards profile; do mv docs/screens/$n.png docs/screens/scroll-end/$n-$1x$2.png; done
  node preview/shoot.js "${TOP[@]}" >/dev/null 2>&1
done
