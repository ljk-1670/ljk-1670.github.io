import * as T from 'three';

export function start(canvas, state, fail) {
  const renderer = new T.WebGLRenderer({canvas, alpha:true, antialias:true});
  const scene = new T.Scene(), system = new T.Group(), globe = new T.Group();
  const camera = new T.OrthographicCamera(-3,3,2.55,-2.55,.1,30);
  camera.position.z = 10;
  scene.add(system);
  system.add(globe);
  system.rotation.z = .38;
  const mint = 0x56ffda, gold = 0xff8538;
  const resources = new Set();
  function draw(parent, type, geo, mat) {
    resources.add(geo); resources.add(mat);
    const mesh = new type(geo,mat);
    parent.add(mesh);
    return mesh;
  }
  // A dark sphere masks the back half of the orbital paths.
  const sphere = new T.SphereGeometry(1.52,80,60);
  const core=draw(globe,T.Mesh,sphere,new T.MeshBasicMaterial({color:0x021514}));
  const rim=draw(globe,T.Mesh,sphere,new T.ShaderMaterial({
    transparent:true, depthWrite:false, blending:T.AdditiveBlending,
    vertexShader:'varying vec3 n; void main(){n=normalMatrix*normal; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader:'varying vec3 n; void main(){float f=pow(1.-abs(normalize(n).z),3.);gl_FragColor=vec4(.18,1.,.84,f);}'
  }));
  const vertices=[], colors=[], ring=[];
  for(let j=1;j<94;j++){
    const phi=j*Math.PI/94, count=Math.round(192*Math.sin(phi));
    for(let i=0;i<count;i++){
      const a=i*2*Math.PI/count;
      const v=new T.Vector3().setFromSphericalCoords(1.54,phi,a);
      const wave=Math.sin(v.x*4+Math.cos(v.y*5))+Math.sin(v.z*6+v.y*3)+Math.cos(v.x*7-v.z*4);
      vertices.push(...v.toArray());
      const b=phi*2, radius=1.34+.48*Math.cos(b);
      ring.push(radius*Math.cos(a),.48*Math.sin(b),radius*Math.sin(a));
      colors.push(...new T.Color(mint).multiplyScalar(wave>.25 ? .85 : .045).toArray());
    }
  }
  function cloud(parent,points,material){
    const g=new T.BufferGeometry();
    g.setAttribute('position',new T.Float32BufferAttribute(points,3));
    return draw(parent,T.Points,g,new T.PointsMaterial(material));
  }
  const dots=cloud(globe,vertices,{vertexColors:true,size:2});
  dots.geometry.morphAttributes.position=[new T.Float32BufferAttribute(ring,3)];
  dots.updateMorphTargets();
  dots.frustumCulled=false;
  dots.geometry.setAttribute('color',new T.Float32BufferAttribute(colors,3));
  cloud(scene,Array.from({length:2100},()=>Math.random()*6-3),{size:1.4,color:mint,transparent:true,opacity:.5});
  const textureCanvas=document.createElement('canvas');
  textureCanvas.width=textureCanvas.height=128;
  const ctx=textureCanvas.getContext('2d'), gradient=ctx.createRadialGradient(64,64,0,64,64,64);
  ['#fff','#ffffff60','#ffffff11','#ffffff00'].forEach((c,i)=>gradient.addColorStop([0,.14,.56,1][i],c));
  ctx.fillStyle=gradient;ctx.fillRect(0,0,128,128);
  const glow=new T.CanvasTexture(textureCanvas);
  resources.add(glow);
  const orbits=[];
  for(let i=0;i<9;i++){
    const group=new T.Group();
    system.add(group);
    group.rotation.x=1.23+i*.038;
    group.rotation.y=i<6?0:(i-5)*.68;
    const r=[1.85,1.92,2.04,2.23,2.29,2.74,1.76,1.93,2.1][i];
    const color=[1,3,7].includes(i)?gold:mint;
    const path=new T.EllipseCurve(0,0,r,r).getPoints(192);
    draw(group,T.Line,new T.BufferGeometry().setFromPoints(path),new T.LineBasicMaterial({color,transparent:true,opacity:i<5?.65:.28}));
    const bead=draw(group,T.Mesh,new T.SphereGeometry(i===3?.068:.036,16,12),new T.MeshBasicMaterial({color}));
    const halo=new T.Sprite(new T.SpriteMaterial({map:glow,color,transparent:true,depthWrite:false,blending:T.AdditiveBlending}));
    resources.add(halo.material);
    halo.scale.setScalar(.58);
    bead.add(halo);
    orbits.push({bead,r,group});
  }
  let morph=0, frame, last=0, time=0, visible=false, dragging=false, x=0, y=0, yaw=0, pitch=0;
  function paint(now){
    frame=0;
    if(!visible || document.hidden) return;
    const paused=state.paused();
    if(!paused) time+=Math.min(.05,(now-last)/1000);
    last=now;
    const target=state.ring()?1:0;
    morph=paused || Math.abs(target-morph)<.001 ? target : morph+(target-morph)*.085;
    dots.morphTargetInfluences[0]=morph;
    core.scale.setScalar(1-.999*morph);
    rim.scale.setScalar(1.003-morph);
    globe.rotation.x=morph*.65;
    globe.rotation.y=yaw+time*.15;
    system.rotation.x=pitch+.14*Math.sin(time*.5);
    orbits.forEach(({bead,r,group},i)=>{
      const a=i*2.4+time*(.33+i*.065);
      bead.position.set(r*Math.cos(a),r*Math.sin(a),0);
      group.rotation.z=yaw;
    });
    renderer.render(scene,camera);
    if(!paused) schedule();
  }
  function schedule(){ if(!frame) frame=requestAnimationFrame(paint); }
  const size=new ResizeObserver(()=>{
    const px=Math.min(1.75,devicePixelRatio);
    renderer.setPixelRatio(px);
    renderer.setSize(canvas.clientWidth,canvas.clientHeight,false);
    dots.material.size=Math.max(1,canvas.clientWidth/245);
    schedule();
  });
  size.observe(canvas);
  const view=new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;schedule()});
  view.observe(canvas);
  canvas.onpointerdown=e=>{dragging=true;x=e.clientX;y=e.clientY;canvas.setPointerCapture(e.pointerId)};
  canvas.onlostpointercapture=()=>dragging=false;
  canvas.onpointermove=e=>{
    if(!dragging)return;
    yaw+=(e.clientX-x)*.011;
    pitch=Math.max(-1,Math.min(1,pitch+(e.clientY-y)*.007));
    x=e.clientX;y=e.clientY;schedule();
  };
  canvas.addEventListener('webglcontextlost',fail);
  document.addEventListener('visibilitychange',schedule);
  return {schedule,rotate:delta=>{yaw+=delta;schedule()},dispose(){
    cancelAnimationFrame(frame);
    size.disconnect();view.disconnect();
    document.removeEventListener('visibilitychange',schedule);
    canvas.removeEventListener('webglcontextlost',fail);
    resources.forEach(r=>r.dispose());
    renderer.dispose();
  }};
}
