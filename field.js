(() => {
  const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
  if(!ctx)return;
  const {sin, cos, PI, pow, min, max}=Math;
  let seed=42175;
  const rand=()=>((seed=Math.imul(1664525,seed)+1013904223>>>0)/4294967296);
  const noise=()=>rand()+rand()+rand()-1.5;
  const points=[];
  // A rippled tube, swept along an undulating loop. Vary the density along the sweep.
  for(let i=0;i<236;i++){
    for(let j=0;j<368;j++){
      const u=2*PI*(j+rand()*.58)/368;
      const v=2*PI*(i/236)+u*1.5+.31*sin(3*u);
      const spread=pow((1+cos(u-.5))*.5,3);
      const scatter=.003+pow(rand(),6)*(.17+.72*spread)+spread*.028;
      const r=.39+.105*sin(3*u-.4)+.032*cos(5*v+u)+.023*sin(9*v-u);
      const d=.99+.085*sin(3*u+1)+r*cos(v);
      const x=d*cos(u)+noise()*scatter*1.65;
      const y=d*sin(u)+noise()*scatter;
      const z=.4*sin(u*2+.54)+r*sin(v)+noise()*scatter;
      const size=.54+rand()*.8+(rand()>.985?rand()*1.45:0);
      const opacity=(.26+rand()*.64)*(1-min(.75,scatter*.94))*(.74+.26*cos(3*v+u));
      points.push([x,y,z,size,opacity]);
    }
  }
  const reduce=matchMedia('(prefers-reduced-motion: reduce)');
  let width,height,scale,pixel,rx=0,ry=0,tx=0,ty=0,frame;
  function render(){
    frame=null;
    rx+=(tx-rx)*.18;
    ry+=(ty-ry)*.18;
    const a=.85+ry,b=-.37+rx;
    const A=cos(a),B=sin(a),C=cos(b),D=sin(b);
    ctx.clearRect(0,0,width,height);
    ctx.fillStyle='#252525';
    for(let k=0;k<points.length;k++){
      const [x,y,z,r,alpha]=points[k];
      const h=y*A-z*B,depth=y*B+z*A;
      const px=width*.495+(x*C-h*D)*scale,py=height*.46+(x*D+h*C)*scale;
      const d=r*max(.9,scale/189)*(1+.19*depth);
      ctx.globalAlpha=alpha*(.77+.19*depth);
      ctx.fillRect(px,py,d,d);
    }
    if(Math.abs(rx-tx)+Math.abs(ry-ty)>.002) frame=requestAnimationFrame(render);
  }
  function update(){if(!frame) frame=requestAnimationFrame(render)}
  function resize(){
    if(width===canvas.clientWidth && height===canvas.clientHeight && pixel===min(2,window.devicePixelRatio||1))return;
    width=canvas.clientWidth;height=canvas.clientHeight;
    pixel=min(2,window.devicePixelRatio||1);
    canvas.width=width*pixel;canvas.height=height*pixel;
    ctx.setTransform(pixel,0,0,pixel,0,0);
    scale=min(width/3.50,height/2.84);
    if(frame)cancelAnimationFrame(frame);
    render();
  }
  canvas.onpointermove=e=>{
    if(reduce.matches||e.pointerType==='touch')return;
    tx=(e.offsetX/width-.5)*.48;ty=(e.offsetY/height-.5)*.36;update();
  };
  canvas.onpointerleave=()=>{tx=ty=0;update()};
  new ResizeObserver(resize).observe(canvas);
  resize();
})();
