// Canvas HUD ornaments, drawn in logical pixels and isolated from the caller's state.
const gold = '#ffd281';
function shape(g, points, fill, border) {
  g.beginPath();
  for (let i=0;i<points.length;i+=2) g.lineTo(points[i],points[i+1]);
  g.closePath(); g.fillStyle=fill; g.fill();
  if (border) { g.strokeStyle=border; g.lineWidth=1.25; g.stroke(); }
}

function seal(g, r, accent, timer) {
  g.save(); g.scale(r/24,r/24);
  for (const radius of [24,21,17]) {
    g.fillStyle = radius===24 ? gold : radius===21 ? '#503724' : '#211710';
    g.beginPath(); g.arc(0,0,radius,0,Math.PI*2); g.fill();
  }
  if (timer) {
    g.beginPath(); g.arc(0,0,19,-Math.PI/2,Math.PI*2*timer.fraction-Math.PI/2);
    g.strokeStyle=accent; g.lineWidth=3; g.stroke();
    g.font='800 23px Cinzel,Georgia,serif'; g.fillStyle='#fff3cf'; g.fillText(timer.count,0,1);
  } else {
    for(let i=0;i<8;i++){
      g.rotate(Math.PI/4);
      shape(g,[-3,0,0,i%2?-16:-11,3,0],i%2?gold:accent);
    }
    shape(g,[-5,0,0,-6,5,0,0,6],'#fff6d4');
  }
  g.restore();
}

// The title and subtitle share one width budget even with long player names.
export function ribbon(g,x,y,limit,title,{sub='',accent=gold,timer=null,size=22,scale=1}={}) {
  g.save(); g.translate(x,y);
  g.textAlign='center'; g.textBaseline='middle';
  const font='bold '+size+'px Cinzel,Georgia,serif';
  g.font=font;
  const tw=g.measureText(title).width;
  g.font='600 13px Source,sans-serif';
  const sw=g.measureText(sub).width;
  const h=size+16+(sub?19:0), half=h/2, r=half*.82;
  const w=Math.min(limit-24,Math.max(h*3,Math.max(tw,sw)+2*r+56));
  const d=w/2, tx=r+5, max=w-2*r-38;
  g.scale(scale,scale);
  g.fillStyle='#09131ee8';g.fillRect(-d,-half,w,h);
  g.fillStyle=accent; g.fillRect(-d,-half,2,h);
  g.save(); g.translate(-d+r+10,0);
  if(timer) seal(g,r,accent,timer);
  else {
    g.strokeStyle=accent;g.lineWidth=1.5;
    g.beginPath();g.moveTo(0,-12);g.lineTo(8,0);g.lineTo(0,12);g.lineTo(-8,0);g.closePath();g.stroke();
    shape(g,[0,-6,3,0,0,6,-3,0],accent);
  }
  g.restore();
  g.font=font;
  const ink='#faf3e3';
  const baseline=sub?-8:1;
  g.fillStyle='#130c08'; g.fillText(title,tx,baseline+2,max);
  g.fillStyle=ink; g.fillText(title,tx,baseline,max);
  if(sub){g.font='600 13px Source,sans-serif';g.fillStyle='#efe0c9';g.fillText(sub,tx,size/2+3,max);}
  g.restore();
}

export function strip(g,x,y,w,h,accent) {
  g.save();g.translate(x,y);
  g.fillStyle='#09131edb';g.fillRect(0,0,w,h);
  g.fillStyle=accent; g.fillRect(0,0,2,h);
  g.restore();
}
