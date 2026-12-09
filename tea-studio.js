import * as THREE from 'three';

// A studio with broad white strip lights and dark flags. It is an environment
// light only: no photographic scenery overlays the transparent product view.
function environment(renderer) {
  const width=192,height=96,data=new Float32Array(width*height*4),v=new THREE.Vector3();
  const band=(x,c,a,b)=>{const q=Math.min(1,Math.max(0,(a-Math.abs(x-c))/b));return q*q*(3-2*q);};
  for(let j=0;j<height;j++)for(let i=0;i<width;i++){
    const lat=((j+.5)/height-.5)*Math.PI,yaw=((i+.5)/width-.5)*Math.PI*2;
    v.set(Math.cos(lat)*Math.cos(yaw),Math.sin(lat),Math.cos(lat)*Math.sin(yaw));
    let light=.31+.16*v.y;
    light*=1-.83*band(yaw,1.38,.54,.12)*band(lat,.06,1.1,.13);
    light*=1-.64*band(yaw,-1.45,.64,.15)*band(lat,.02,1.0,.16);
    light+=3.9*band(yaw,.76,.11,.055)*band(lat,.18,.80,.17)
          +2.9*band(yaw,-2.28,.23,.065)*band(lat,.13,.65,.12)
          +1.6*band(yaw,2.64,.52,.10)*band(lat,.77,.24,.05);
    const n=(j*width+i)*4;data.set([light,light*.985,light*.957,1],n);
  }
  const t=new THREE.DataTexture(data,width,height,THREE.RGBAFormat,THREE.FloatType);t.mapping=THREE.EquirectangularReflectionMapping;t.needsUpdate=true;
  const pm=new THREE.PMREMGenerator(renderer),r=pm.fromEquirectangular(t);pm.dispose();t.dispose();return r;
}
// Real shoulder/neck radii (metres). Intersect a refracted ray with the far
// liquid surface, giving a short path near the crown/rim and a long path in the
// body. Native GLB readers fall back to standard glTF volume/transmission.
const lens=/* glsl */`
float teaR(float z){
  if(z < .154) return mix(.0304,.0326,clamp((z-.1511)/.0029,0.,1.));
  if(z < .161) return mix(.0326,.03144,(z-.154)/.007);
  if(z < .167) return mix(.03144,.02902,(z-.161)/.006);
  if(z < .173) return mix(.02902,.02554,(z-.167)/.006);
  if(z < .179) return mix(.02554,.02072,(z-.173)/.006);
  if(z < .184) return mix(.02072,.01509,(z-.179)/.005);
  return mix(.01509,.01212,clamp((z-.184)/.0023,0.,1.));
}
vec3 teaLocalUnit(mat3 basis,vec3 v){return vec3(dot(v,normalize(basis[0])),dot(v,normalize(basis[1])),dot(v,normalize(basis[2])));}
`;
const ray=/* glsl */`
mat3 teaBasis=mat3(modelMatrix);
float ts=length(teaBasis[0]);
vec3 tdir=refract(-v,n,1./ior),ld=teaLocalUnit(teaBasis,tdir);
vec3 lp=teaLocalUnit(teaBasis,position-modelMatrix[3].xyz)/ts;
float lo=0.,hi=.073;
for(int i=0;i<9;i++){float t=(lo+hi)*.5;vec3 q=lp+ld*t;if(q.z<.15112||q.z>.1875||length(q.xy)>teaR(q.z))hi=t;else lo=t;}
vec3 te=lp+ld*(.5*(lo+hi));
vec3 en=(te.z<.1514?vec3(0.,0.,-1.):te.z>.18724?vec3(0.,0.,1.):normalize(vec3(normalize(te.xy),-(teaR(te.z+.0002)-teaR(te.z-.0002))/.0004)));
vec3 wn=normalize(teaBasis*en);vec3 exitDir=refract(tdir,-wn,ior);
if(dot(exitDir,exitDir)<.02)exitDir=reflect(tdir,wn);
vec3 transmissionRay=tdir*(ts*.5*(lo+hi));
`;
const backdrop=/* glsl */`
transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );
#ifdef ENVMAP_TYPE_CUBE_UV
 vec3 studio = textureCubeUV(envMap,envMapRotation*normalize(exitDir),clamp(roughness,.16,.35)).rgb;
 // A refracted studio flag matters even on a transparent product turntable.
 transmittedLight.rgb=mix(transmittedLight.rgb,studio/(1.+.12*studio),.78);
#endif
`;
const studioCache=new WeakMap();
export function stripLighting(renderer) {
  if(!studioCache.has(renderer))studioCache.set(renderer,environment(renderer));
  return studioCache.get(renderer).texture;
}

export function dressCoke(object, renderer) {
  const environmentMap = stripLighting(renderer);
  object.traverse(node => {
    const material = node.material;
    if (!node.isMesh || !material?.isMeshStandardMaterial || material.map) return;
    material.envMap = environmentMap;
    material.envMapIntensity = .93;
    if (!/clear_unfilled_neck|neck_support_rings/.test(material.name)) return;
    // The unfilled PET neck transmits the transparent backdrop. Reflection from
    // its two interfaces grows toward a grazing angle and follows the studio.
    material.onBeforeCompile = shader => {
      shader.fragmentShader = shader.fragmentShader.replace('#include <opaque_fragment>', `
        float cosView = saturate(dot(normal, geometryViewDir));
        float surfaceF = 0.05 + 0.95 * pow(1.0 - cosView, 5.0);
        diffuseColor.a = 1.0 - (1.0 - surfaceF) * (1.0 - surfaceF);
        outgoingLight = getIBLRadiance(geometryViewDir, normal, roughnessFactor)
                      + reflectedLight.directSpecular / surfaceF;
        #include <opaque_fragment>`);
    };
    material.customProgramCacheKey = () => 'blueflow-bottle-pet';
  });
}

export function dressTea(object,renderer,scale) {
  const env=stripLighting(renderer);
  object.traverse(node=>{
    if(!node.isMesh||!node.material?.isMeshStandardMaterial)return;
    const m=node.material.clone();node.material=m;m.envMap=env;
    if(!Number.isFinite(m.attenuationDistance)||!m.name.includes('visible_tea_liquid'))return;
    m.attenuationDistance*=scale;
    m.onBeforeCompile=shader=>{
      const chunk=THREE.ShaderChunk.transmission_pars_fragment
        .replace('vec4 getIBLVolumeRefraction(',lens+'\nvec4 getIBLVolumeRefraction(')
        .replace('vec3 transmissionRay = getVolumeTransmissionRay( n, v, thickness, ior, modelMatrix );',ray)
        .replace('transmittedLight = getTransmissionSample( refractionCoords, roughness, ior );',backdrop);
      shader.fragmentShader=shader.fragmentShader.replace('#include <transmission_pars_fragment>',chunk);
    };
    m.customProgramCacheKey=()=>'blueflow-pet-dome-31';
  });
}
