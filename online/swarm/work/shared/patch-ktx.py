import re
p='/home/games/online/shared/assets.js'
s=open(p,encoding='utf8').read()
old_parse=s[s.index("function parseKTX2(loader, data) {"):s.index("/**\n * Enable KTX2/Basis textures.")]
new_parse='''function parseKTX2(loader, data) {
  // The transcoder takes ownership of its buffer.
  return Promise.race([loader.broken, new Promise((resolve, reject) => loader.parse(data.slice(0), resolve, reject))]);
}

// The Basis transcoder writes its bindings as source text and runs it with `new Function`, which ONVO's player refuses.
// These closures do the same work without generated code.
const PLAIN_BINDINGS = [
  [
    'var invokerFn=newFunc(Function,args)(...closureArgs);',
    `var invokerFn=function(...given){
      if(given.length!==argCount-2)throwBindingError('function '+humanName+' called with '+given.length+' arguments, expected '+(argCount-2));
      var stack=needsDestructorStack?[]:null;
      var self=isClassMethodFunc?argTypes[1]['toWireType'](stack,this):undefined;
      var wired=given.map((value,n)=>argTypes[n+2]['toWireType'](stack,value));
      var result=isClassMethodFunc?cppInvokerFunc(cppTargetFunc,self,...wired):cppInvokerFunc(cppTargetFunc,...wired);
      if(needsDestructorStack)runDestructors(stack);
      else for(var n=isClassMethodFunc?1:2;n<argCount;++n)if(argTypes[n].destructorFunction!==null)argTypes[n].destructorFunction(n===1?self:wired[n-2]);
      if(returns)return argTypes[0]['fromWireType'](result);
    };`,
  ],
  [
    'var invokerFunction=newFunc(Function,params)(...args);',
    `var invokerFunction=function(obj,func,destructorsRef,packed){
      var values=[];
      for(var n=0,at=0;n<argCount;at+=types[n]['argPackAdvance'],++n)values.push(types[n].readValueFromPointer(packed+at));
      var result=kind===1?new func(...values):kind===0?func.call(obj,...values):func.call(...values);
      if(!retType.isVoid)return emval_returnValue(retType,destructorsRef,result);
    };`,
  ],
];

'''
s=s.replace(old_parse,new_parse)
s=s.replace('''  const loader = new KTX2Loader();
  // Hand the files over directly. The loader itself would ask for them with a Request.
  loader.detectSupport(renderer);
  const worker = KTX2Loader.BasisWorker.toString();
''','''  const loader = new KTX2Loader();
  // Hand the files over directly. The loader itself would ask for them with a Request.
  loader.detectSupport(renderer);
  const worker = KTX2Loader.BasisWorker.toString();
  const transcoder = PLAIN_BINDINGS.reduce((text, [from, to]) => text.replace(from, () => to), new TextDecoder().decode(script));
  // A worker that cannot start never answers. Without this, loading would wait forever.
  let fail;
  loader.broken = new Promise((_, reject) => (fail = reject));
  loader.broken.catch(() => {});
''')
s=s.replace('''    new TextDecoder().decode(script),
    worker.substring(''','''    transcoder,
    "addEventListener('unhandledrejection', (event) => setTimeout(() => { throw event.reason; }));",
    worker.substring(''')
s=s.replace('''    const thread = new Worker(loader.workerSourceURL);
    const transcoderBinary = wasm.slice(0);
''','''    const thread = new Worker(loader.workerSourceURL);
    thread.onerror = (event) => fail(Error('the KTX2 transcoder did not start (' + (event.message || 'worker refused') + ')'));
    const transcoderBinary = wasm.slice(0);
''')
open(p,'w',encoding='utf8').write(s)
