// Orthographic oblique projection, in world units. Paint back to front.
function prism(x,y,w,d,h,top,front='#344762',side='#213552',lift=0){
 const dx=h*.32,dy=-h*.76
 x+=lift*.32;y-=lift*.76
 function face(col,...coords){
  c.beginPath()
  for(let i=0;i<coords.length;i+=2)c.lineTo(coords[i],coords[i+1])
  c.closePath();c.fillStyle=col;c.fill()
 }
 face(front,x,y,x+w,y,x+w+dx,y+dy,x+dx,y+dy)
 face(side,x,y,x,y-d,x+dx,y-d+dy,x+dx,y+dy)
 box(x+dx,y-d+dy,w,d,0,top)
}
