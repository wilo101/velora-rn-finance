#!/bin/bash
# usage: bash preview/measure_all.sh  (needs preview/out built). Writes /tmp/tx-* and prints per-state text contrast.
export NODE_PATH=../Langvi/node_modules
for w in ${WS:-390x844 360x640}; do for f in ${FS:-0 0.5 1}; do
  d=/tmp/tx-$w-$f; mkdir -p $d
  W=${w%x*} H=${w#*x} SCROLL=$f TEXTS=$d timeout 40 node preview/shoot.js "home=r=home" "asset=r=asset:{\"id\":\"a1\"}" "payments=r=payments" "analytics=r=analytics" "cards=r=cards" "profile=r=profile" >/dev/null 2>&1
  mkdir -p $d/img; cp docs/screens/{home,asset,payments,analytics,cards,profile}.png $d/img/
  echo "== $w scroll=$f"; python3 tools/measure_text.py $d $d/img home asset payments analytics cards profile
done; done
