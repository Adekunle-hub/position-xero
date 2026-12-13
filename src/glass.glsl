// Both materials sample the same cylindrical light field. The solid refracts
// the field at different offsets for the three colour channels.
uniform vec2 resolution;
uniform vec2 pointer;
uniform float progress;
uniform float seconds;
uniform float phone;
uniform float opening;
uniform float magnification;
uniform float landing;
uniform float portfolio;
uniform vec3 accent;
uniform sampler2D signMap;
uniform sampler2D wallMap;
uniform sampler2D noiseMap;
uniform sampler2D screenMap;
varying vec3 vPosition;
varying vec3 vNormal;
varying vec3 vEye;

float noise(vec2 uv) { return texture2D(noiseMap,uv).r-.5; }
float sat(float v) { return clamp(v, 0., 1.); }
float box(vec2 p, vec2 size, float aa) {
  vec2 d=abs(p)-size;
  return 1.-smoothstep(-aa,aa,max(d.x,d.y));
}
float lattice(vec2 uv) {
  vec2 d=abs(fract(uv+.5)-.5)/max(fwidth(uv),vec2(.0005));
  return 1.-smoothstep(.05,1.,min(d.x,d.y));
}
float registration(vec2 uv) {
  vec2 d=abs(fract(uv+.5)-.5);
  return (1.-smoothstep(.002,.007,min(d.x,d.y)))*(1.-smoothstep(.022,.032,max(d.x,d.y)));
}
vec2 roomUV(vec2 p) {
  float c=mix(1.13,3.05,phone);
  return vec2(atan(p.x*c)/c,p.y*inversesqrt(1.+c*c*p.x*p.x));
}
float letters(vec2 p) {
  return texture2D(signMap,p+.5).r*box(p,vec2(.501),.001);
}
vec3 wallLight(vec2 uv,float time) {
  // Long banks of lights, interspersed with dark breaks in the room.
  float phase=uv.x*4.1+sin(uv.y*4.-time*.48)*.75 + time*.49;
  float sweep=.5+.5*cos(phase);
  float panel=pow(sweep,3.);
  vec3 light=mix(vec3(.015,.17,.48),vec3(.014,.41,.28),.5+.5*sin(time*.78+uv.y*3.8+uv.x));
  light=mix(light,vec3(.22,.084,.46),.5+.5*cos(phase*.68+time*.7));
  float white=smoothstep(.35,.92,cos(.84*time+uv.x*1.3+uv.y*3.));
  light=mix(light,vec3(.92),white);
  float sweep2=.5+.5*cos(uv.x*11.+uv.y*4.-time*.9+1.25*sin(uv.y*5.-time*.24));
  return light * (.068+panel*.72+pow(sweep2,6.)*white*.55);
}
vec3 screen(vec2 uv) {
  return texture2D(screenMap,uv+.5).rgb*box(uv,vec2(.5),.04);
}
vec3 room(vec2 uv,float time,float port) {
  vec2 panel=uv*vec2(3.55,3.55);
  float joins=box(fract(panel)-.5,vec2(.484),.009);
  vec2 pixel=fract(panel*40.)-.5;
  float leds=mix(.56,1.,1.-smoothstep(.32,.52,length(pixel)));
  vec2 labelUV=vec2(uv.x*.68+time*.022+progress*.055,uv.y*.8+.53);
  float label=texture2D(wallMap,labelUV).r;
  vec3 s=wallLight(uv,time);
  float detail=smoothstep(.12,1.45,progress)*(1.-smoothstep(3.,4.6,progress));
  s*=mix(1.,.22,detail);
  s*=mix(.48,.85,landing);
  s+=vec3(label)*(.12+1.06*detail);
  vec3 echo=screen(vec2(uv.x*.61,uv.y*1.12));
  s=mix(s,echo*.45 + accent*(.3+.45*label)*exp(-3.4*dot(uv,uv)),port);
  return s*joins*leds;
}

void main() {
  float t = seconds;
  float aspect=resolution.x/resolution.y;
  vec2 p=(gl_FragCoord.xy-resolution*.5)/resolution.y;
  float grit=noise(gl_FragCoord.xy/256.);
  float coarse=noise(p*vec2(.29,.77)+t*.002);
  vec2 q=p-pointer*.035;
  float service=smoothstep(18.6,19.3,progress);
  float wipe=smoothstep(9.20,10.42,progress);
  float track=progress*.065+pointer.x*.06;
  vec2 bent=roomUV(q);
  vec2 uv=mix(bent,q,wipe*(1.-service));
  vec2 cells=uv*mix(43.,60.,phone)+vec2(track*12.,0.);
  float grid=lattice(cells);
  float marks=registration(cells/7.);
  vec3 background=room(uv+vec2(track,0.),t,portfolio);
  background*=mix(.58,.91,landing)*(1.-.55*portfolio);
  float bank=pow(.5+.5*cos(15.*uv.x+9.*uv.y+t*.75),4.);
  background*=mix(1.,.13+.67*bank,service);
  background+=vec3(.09,.1,.115)*service*bank*exp(-18.*dot(uv-vec2(.015,.415),uv-vec2(.015,.415)));
  background*=1.-smoothstep(.34,.79,abs(uv.x));
  vec2 typeUV=vec2(fract(bent.x*.54+progress*.18),fract(bent.y*2.3+.5));
  float type=texture2D(signMap,typeUV).r;
  float wallTitle=smoothstep(19.,19.66,progress)*(1.-smoothstep(20.25,21.8,progress));
  background+=vec3(.29)*type*wallTitle;
  background+=(.047+service*.016)*grid+.19*marks;
  background*=1.-smoothstep(.53,.66,abs(uv.y));
  vec3 color=background;
  float radius=length(q);
  vec2 word=q;
  word.y-=mix(.068,.029,phone);
  vec2 wordSize=mix(vec2(1.075,.238),vec2(.315,.074),phone);
  wordSize*=min(1.,aspect/(wordSize.x*1.17));
  wordSize*=magnification;
  word/=wordSize;
  word.y*=1.-.27*opening*abs(word.x);
  word.x+=.035*opening*sin(6.*q.x);

#ifdef GLASS
  vec3 view=normalize(vEye);
  vec3 normal=normalize(vNormal);
  float grazing=1.-abs(dot(view,normal));
  vec2 local=abs(vPosition.xy);
  float distanceToEdge=min(1.01-max(local.x,local.y),.69-abs(local.x-local.y));
  float face=smoothstep(.249,.272,abs(vPosition.z));
  float bevel=exp(-135.*abs(distanceToEdge))*(.045+.955*face);
  vec2 scratch=vec2(noise(p*vec2(.81,1.6)),noise(p*vec2(.27,2.9)));
  vec2 grain=scratch*.48+vec2(grit,coarse)*.68;
  vec3 direction=refract(-view,normal,.69);
  vec3 reflection=reflect(-view,normal);
  float moving=sin(6.*q.x+3.*q.y+t*.61);
  vec2 refraction=direction.xy*(.32+grazing*.2)+.022*vec2(moving,cos(q.y*9.-t*.53));
  vec2 inside=roomUV(q-refraction+grain*.011)+vec2(track*.42,0.);
  vec2 dispersion=normalize(direction.xy+vec2(.001))*(.006+.018*grazing+.007*grit);
  vec3 transmitted=room(inside,t,portfolio);
  vec2 reflected=vec2(atan(reflection.x,reflection.z)*.39,reflection.y*.8);
  reflected+=grain*.012+vec2(track*.8,.015*moving);
  vec3 bounce=vec3(wallLight(reflected+dispersion,t).r,wallLight(reflected,t).g,wallLight(reflected-dispersion,t).b);
  vec2 strip=reflected*vec2(5.,3.2);
  float gap=box(fract(strip)-.5,vec2(.48),.021);
  float hot=pow(.5+.5*cos(16.*reflected.x-4.*reflected.y+t*1.1+sin(reflected.y*8.-t*.7)),7.);
  vec3 prism=vec3(.5)+.5*cos(hot+reflected.x*37.+reflected.y*12.+vec3(0.,2.1,4.2)+coarse*.3+t);
  float sparkle=smoothstep(.06,.42,progress)*(1.-smoothstep(2.82,3.73,progress));
  vec3 reflectionColor=bounce*gap*(.18+.53*hot)+sparkle*hot*prism*.11;
  float metallic=.65+.33*cos(t*1.2+reflected.y*9.);
  float refractedGrid=lattice(inside*38.);
  color=transmitted*(.62+.22*coarse) + reflectionColor*metallic + .035*refractedGrid;
  color+=vec3(.017+grit*.044+coarse*.026)+background*.13;
  // Slatted lights reflect across the face and break up over its bevels.
  float angle=33.*reflected.x+14.*reflected.y+t*.75+1.75*sin(7.*reflection.y+t*.5);
  vec3 slats=.5+.5*cos(angle+vec3(-.32,0.,.32));
  float flare=pow(.5+.5*cos(13.*p.x-5.*p.y+t*.83+moving),3.);
  vec3 glints=pow(slats,vec3(3.))*(.15+.84*flare);
  vec2 tiles=mat2(.81,.59,-.59,.81)*reflected*15.;
  float pane=box(fract(tiles)-.5,vec2(.42),.075);
  float checkers=smoothstep(1.33,2.17,progress)*(1.-smoothstep(2.7,3.28,progress));
  color+=sparkle*(.036+glints*gap*(.81-.59*checkers)+checkers*vec3(.16,.19,.23)*pane);
  color+=landing*(1.-opening)*gap*flare*(glints*.77+bounce*.33);
  color+=prism*(.32*bevel + .066*pow(grazing,3.));
  color+=wipe*(.085+.31*grid)*vec3(.20,.37,.74)*(1.-service);
  color+=vec3(.24*bevel*hot)+.065*accent*portfolio;
  color*=1.-.56*portfolio;
  color*=.86+.14*gap;
  // The lettering is behind the glass and distorted only inside its silhouette.
  word+=vec2(.019,.073)*grain*(.7+opening);
  word.x+=.013*opening*sin(word.y*7.+q.x*8.);
  word.y+=.028*opening*sin(5.*q.x+2.*q.y+t);
  word+=normal.xy*.022;
#endif
  if(landing>.001){
    vec2 blur=vec2(.006,.024);
    float edgeGlow=(letters(word+blur)+letters(word-blur)+letters(word+vec2(-blur.x,blur.y))+letters(word+vec2(blur.x,-blur.y)))*.25;
    color+=(vec3(1.55*letters(word)+.18*edgeGlow))*landing;
    color+=vec3(.05,.056,.075)*exp(-2.8*dot(word,word))*landing;
  }
  // A chrome lens folds the room in on itself at the start, then uncoils.
  if(opening>.59) {
    float lens=smoothstep(.59,.99,opening);
    float r=radius/max(.01,min(.355,aspect*.44));
    float theta=atan(q.y,q.x)+.20*sin(r*8.)+opening*2.4+t*.6;
    float caustic=sin(theta*2.+sin(theta+r*6.)*.25+r*r*4.);
    float silver=smoothstep(.46,.96,caustic)*smoothstep(.08,.44,r)*(1.-smoothstep(.84,1.1,r));
    float rings=pow(1.-sat(abs(r-.75)*5.),3.)+pow(1.-sat(abs(r-.99)*14.),4.);
    float chrome=smoothstep(.42,.56,cos(14.*r+1.1*sin(theta*3.)-.38*caustic));
    float rim=smoothstep(.75,.92,r)*(1.-smoothstep(.94,1.13,r));
    float sheen=pow(1.-sat(abs(r-.68+.03*sin(5.*theta))*.9),12.);
    vec3 lensLight=vec3(.12*pow(abs(caustic),6.)+.27*rings+silver*chrome*1.94
      +.58*sheen*(.45+.55*caustic)+rim*(.46+.56*cos(theta*6.)))* (1.-smoothstep(.98,1.32,r));
    float arc=cos(atan(q.y,-q.x)-.35*sin(r*5.+t*.8));
    float core=smoothstep(.15,.40,arc)*smoothstep(.025,.20,r)*(1.-smoothstep(.49,.62,r));
    lensLight+=vec3(core*1.24+rim*pow(sat(sin(8.*theta+cos(r*14.))),2.)*.56);
    color=mix(color,background*.115+lensLight,lens);
  }
  float vignette=1.-smoothstep(.27,.85,length(p/vec2(aspect,1.)));
  gl_FragColor=vec4(max(color,vec3(0.))*mix(.45,1.,vignette),1.);
}
