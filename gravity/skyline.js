// Reuse a single WebGL context between rounds. Project onto the same ground plane as game physics.
let skyline
function cityRenderer(){
 if(skyline)return skyline
 const T=window.THREE
 if(!T)return null
 const surface=document.createElement('canvas')
 const gl=surface.getContext('webgl2',{antialias:true,alpha:false})
 if(!gl)return null
 const renderer=new T.WebGLRenderer({canvas:surface,context:gl})
 renderer.setSize(600,750,false)
 const scene=new T.Scene(),camera=new T.OrthographicCamera(-200,200,250,-250,1,2400)
 scene.background=new T.Color(0x24466c)
 const sun=new T.DirectionalLight(0xfff6de,2.2)
 sun.position.set(-5,10,3)
 scene.add(sun,new T.HemisphereLight(0xe5f6ff,0x9482bf,1.8))
 const unit=new T.BoxGeometry(),temp=new T.Object3D(),color=new T.Color()
 const city=new T.InstancedMesh(unit,new T.MeshLambertMaterial(),3000)
 city.frustumCulled=false
 scene.add(city)
 let index
 function block(x,y,z,w,h,d,col){
  temp.position.set(x,y,z);temp.scale.set(w,h,d);temp.updateMatrix()
  city.setMatrixAt(index,temp.matrix);city.setColorAt(index++,color.set(col))
 }
 const disks=['#78fbff','#14132f','#ff6590','#361532'].map(col=>{
  const mesh=new T.Mesh(new T.CircleGeometry(1,64),new T.MeshBasicMaterial({color:col}))
  mesh.rotation.x=-Math.PI/2;scene.add(mesh);return mesh
 })
 skyline={surface,draw(q,s,p,r,rival,map,particles,theme){
  if(gl.isContextLost())return false
  index=0
  camera.zoom=s;camera.updateProjectionMatrix()
  camera.position.set(q.x,800,q.y+600);camera.lookAt(q.x,0,q.y)
  block(400,-4,400,800,6,800,'#343f56')
  for(let a=0;a<8;a++)for(let b=0;b<8;b++){
   const x=a*100+50,z=b*100+50
   block(x,-1,z,86,2,86,['#90aca8','#d8ad8d','#8b8bb9'][theme])
   block(x,-.3,z-50,22,.2,1,'#ffebb6');block(x-50,-.3,z,1,.2,22,'#ffebb6')
  }
  disks.forEach((d,i)=>{
   const v=i<2?p:rival
   d.scale.setScalar((i<2?r:rival.r)*(i%2?.86:1));d.position.set(v.x,.35+i*.1,v.y)
  })
  for(const m of map){
   if(m.dead||Math.abs(m.x-q.x)*s>240||Math.abs(m.y-q.y)*s>425)continue
   const {x,y:z,w,h,col}=m
   block(x,h/2,z,w,h,w,col)
   block(x,h+.7,z,w+1,1.5,w+1,w>r?'#364362':'#ffedca')
   if(w>10)block(x,h+2,z,w*.43,3,w*.44,col)
   for(let j=5;j<h-2;j+=7){
    block(x,j,z+w/2,w*.73,2,.45,theme===2?'#ffdf8e':'#364868')
    block(x+w/2,j,z,.45,2,w*.72,'#45527a')
   }
  }
  for(const f of particles)block(f.x,40*f.life,f.y,3,3,3,'#fff4aa')
  city.count=index;city.instanceMatrix.needsUpdate=true;city.instanceColor.needsUpdate=true
  renderer.render(scene,camera)
  c.drawImage(surface,0,0,400,500)
  return true
 }}
 return skyline
}
