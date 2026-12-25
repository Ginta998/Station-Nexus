#!/bin/bash
# le vrai front (aucune fausse API), pour le grand test avec le vrai serveur
set -e
A=/home/claude/reel/app; R=/home/claude/station-nexus/frontend; N=/home/claude/prev/app/node_modules
mkdir -p $A; [ -e $A/node_modules ] || ln -s $N $A/node_modules
rm -rf $A/src $A/public; cp -r $R/src $A/src; ln -s $R/public $A/public; cp $R/{package.json,craco.config.js,tailwind.config.js,postcss.config.js,jsconfig.json} $A/ 2>/dev/null || true
cd $A; npx eslint -c /home/claude/prev/undef.config.mjs --quiet "src/**/*.js" || { echo LINT; exit 3; }
GENERATE_SOURCEMAP=false DISABLE_ESLINT_PLUGIN=true PUBLIC_URL= REACT_APP_BACKEND_URL= NODE_OPTIONS=--max-old-space-size=6144 npx craco build > /tmp/reel.log 2>&1 || { tail -30 /tmp/reel.log; exit 1; }
tail -3 /tmp/reel.log; du -sh build
