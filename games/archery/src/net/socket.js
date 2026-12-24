export const onlineServer = typeof document!=='undefined' && !!document.querySelector('meta[name="archery-server"]');

export function createSocketTransport(origin=location.origin) {
  let socket=null, name=null, host=false;
  const listeners={tick:new Set(),roster:new Set(),close:new Set()};
  const listen=key=>fn=>{listeners[key].add(fn);return ()=>listeners[key].delete(fn);};
  function emit(key,m){for(const fn of listeners[key])fn(m);}
  function send(m){
    if(socket?.readyState!==1 || socket.bufferedAmount>65536)return false;
    socket.send(JSON.stringify(m));return true;
  }
  function leave(){
    if(!socket)return;
    const old=socket;
    send({k:'bye'});socket=null;old.close();host=false;
    emit('close',{reason:'left'});
  }
  function open(request){
    const resuming=request.k==='resume';
    if(!resuming)leave();
    return new Promise((resolve,reject)=>{
      const url=new URL('/play',origin);
      url.protocol=url.protocol==='https:'?'wss:':'ws:';
      const ws=socket=new WebSocket(url);
      let joined=false, ticket;
      const fail=reason=>reject(Object.assign(new Error(reason==='BUSY'?'The server is busy. Try again shortly.':'Could not connect to the game server.'),{reason}));
      const timeout=setTimeout(()=>{fail('TIMEOUT');ws.close();},resuming?3500:12000);
      ws.onopen=()=>ws.send(JSON.stringify({...request,name}));
      ws.onmessage=e=>{
        if(ws!==socket)return;
        const m=JSON.parse(e.data);
        if(m.k==='welcome'){
          joined=true;host=m.host;clearTimeout(timeout);
          const {cid,...welcome}=m;
          ticket={k:'resume',code:m.code,cid};
          resolve({...welcome,link:m.link || new URL('/?room='+encodeURIComponent(m.code),origin).href});
        }else if(m.k==='refuse'){fail(m.reason);ws.close();}
        else if(m.k==='close'){socket=null;host=false;ws.close();emit('close',m);}
        else if(m.k==='roster'||m.k==='tick')emit(m.k,m);
      };
      ws.onclose=e=>{
        clearTimeout(timeout);
        if(!joined)fail('ROOM_UNREACHABLE');
        if(ws!==socket)return;
        if(joined && ticket.cid && e.code===1006){
          // Keep the existing listeners, match and seat. Switching rooms or
          // leaving during the delay cancels this attempt.
          setTimeout(()=>{
            if(socket===ws)open(ticket).catch(()=>{ /* onclose handles failure */ });
          },300);
          return;
        }
        socket=null;host=false;
        if(joined||resuming)emit('close',{reason:'closed'});
      };
    });
  }
  return {
    kind:'online',leave,setName(n){name=n;},
    create({seats=2,resources={}}={}){return open({k:'create',seats,mode:resources.mode,difficulty:resources.difficulty});},
    join(code){return open({k:'join',code:String(code).trim().toLowerCase()});},
    enter(n){name=n;return open({k:'town'});},
    send(input){return send({k:'in',input});},
    startNow(){return host && send({k:'start'});},
    onTick:listen('tick'),onRoster:listen('roster'),onClose:listen('close')
  };
}
