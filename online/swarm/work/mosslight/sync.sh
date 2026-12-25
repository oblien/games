#!/bin/bash
# sync.sh        : take my own files into the snapshot
# sync.sh all    : also everybody else's src/{core,rules,sim,play} and the harness, but only when that state loads
W=/tmp/claude-0/s/473610495019/scratchpad/work/mosslight; G=/home/games/online/games/mosslight; S=$W/snap/online/games/mosslight
if [ "$1" = all ]; then
  T=$W/snap-new/online/games/mosslight; rm -rf $W/snap-new; mkdir -p $T/test; ln -sfn /home/games/online/shared $W/snap-new/online/shared; ln -sfn /home/games/online/testkit $W/snap-new/online/testkit
  cp -r $G/src $T/src; cp $G/test/*.mjs $T/test/; cp -r $G/test/demo $T/test/demo
  if (cd $W && node --input-type=module -e "const {arena}=await import('$T/test/demo/events-kit.js'); const a=arena({event:'hotduck',bodies:4}); a.start(); a.run(3); console.log('state loads, defs', Object.keys((await import('$T/src/events/index.js')).DEFS).join())"); then rm -rf $W/snap; mv $W/snap-new $W/snap; echo synced; else echo 'colleagues are in the middle of an edit, old snapshot kept'; fi
fi
mkdir -p $S/src/events $S/test/demo; cp $G/src/events/*.js $S/src/events/; cp $G/test/demo/events*.js $S/test/demo/; cp $G/test/events-*.mjs $S/test/ 2>/dev/null; true
