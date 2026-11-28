import * as T from 'three';

const noise = `
float vrHash(vec3 p){p=fract(p*.3183099+vec3(.13,.71,.37))*17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float vrNoise(vec3 p){
  vec3 i=floor(p), f=fract(p); f=f*f*(3.-2.*f);
  return mix(mix(mix(vrHash(i),vrHash(i+vec3(1,0,0)),f.x),mix(vrHash(i+vec3(0,1,0)),vrHash(i+vec3(1,1,0)),f.x),f.y),
    mix(mix(vrHash(i+vec3(0,0,1)),vrHash(i+vec3(1,0,1)),f.x),mix(vrHash(i+vec3(0,1,1)),vrHash(i+vec3(1,1,1)),f.x),f.y),f.z);
}
float vrFbm(vec3 p){return vrNoise(p)*.58+vrNoise(p*2.27+11.)*.27+vrNoise(p*5.21-3.)*.15;}
vec3 vrBump(vec3 n, vec3 p, float h) {
  vec3 dx=dFdx(p),dy=dFdy(p), a=cross(dy,n), b=cross(n,dx);
  float d=dot(dx,a);
  return normalize(abs(d)*n-sign(d)*(dFdx(h)*a+dFdy(h)*b)+vec3(0.,0.,1.e-8));
}
`;

export function patch(material, hooks) {
  material.customProgramCacheKey = () => hooks.key;
  material.onBeforeCompile = shader => {
    Object.assign(shader.uniforms, hooks.uniforms);
    shader.vertexShader = 'varying vec3 vrWorld; varying vec2 vrUV;\n' + (hooks.vertexHeader || '') + shader.vertexShader;
    shader.vertexShader = shader.vertexShader.replace('#include <begin_vertex>',
      '#include <begin_vertex>\nvrUV=uv;\n' + (hooks.vertex || ''));
    shader.vertexShader = shader.vertexShader.replace('#include <project_vertex>', `
      vec4 vrP=vec4(transformed,1.);
      #ifdef USE_INSTANCING
        vrP=instanceMatrix*vrP;
      #endif
      vrWorld=(modelMatrix*vrP).xyz;
      #include <project_vertex>`);
    shader.fragmentShader = 'varying vec3 vrWorld; varying vec2 vrUV;\n' + noise + (hooks.header || '') + '\n' + shader.fragmentShader;
    for (const [chunk, body] of Object.entries(hooks.after)) {
      const marker = '#include <' + chunk + '>';
      if (!shader.fragmentShader.includes(marker)) throw new Error('Missing Three.js shader chunk ' + chunk);
      shader.fragmentShader = shader.fragmentShader.replace(marker, marker + '\n' + body);
    }
  };
  return material;
}

function stone(name, color, tint, roughness, moss, relief, metalness = 0, grain = 1, stratified = false) {
  return patch(new T.MeshStandardMaterial({ name, color, roughness, metalness }), {
    key: 'mineral-' + Number(stratified),
    uniforms: {
      vrTint: {value: new T.Color(tint)}, vrMoss: {value: moss},
      vrRelief: {value: relief}, vrGrain: {value: grain}
    },
    header: 'uniform vec3 vrTint; uniform float vrMoss,vrRelief,vrGrain;',
    after: {
      color_fragment: `
        vec3 p=vrWorld*vec3(1.,${stratified ? '4.8' : '1.'},1.)*vrGrain;
        float chips=vrFbm(p*1.85), fine=vrNoise(p*29.), coarse=vrFbm(p*.64);
        float moss=vrMoss*smoothstep(.46,.70,coarse+.13*chips);
        float seep=smoothstep(.38,.65,vrNoise(p*vec3(1.3,.12,1.3)+5.));
        float wet=clamp(.36*seep+.38*moss+.43*exp(-abs(vrWorld.y+.56)*1.3),0.,1.);
        diffuseColor.rgb=mix(diffuseColor.rgb*(.51+.92*chips+.22*fine),vrTint*(.55+.85*fine),moss);
        diffuseColor.rgb*=1.-wet*.29;
      `,
      roughnessmap_fragment: 'roughnessFactor=clamp(roughnessFactor+.14*chips-.36*wet,.14,1.);',
      normal_fragment_maps: 'normal=vrBump(normal,-vViewPosition,(.64*chips+.20*fine)*vrRelief);'
    }
  });
}

function leaf(name, color, time, flower = false, wind = false) {
  return patch(new T.MeshStandardMaterial({
    name, color, roughness: flower ? .73 : .56, side: T.DoubleSide,
    emissive: color, emissiveIntensity: flower ? .14 : .055
  }), {
    key: 'leaf-' + flower + '-' + wind,
    uniforms: {vrTime: time},
    vertexHeader: 'uniform float vrTime;\n',
    vertex: wind ? 'transformed.x+=sin(vrTime*1.43+position.z*2.4)*uv.y*uv.y*.037;' : '',
    after: {
      color_fragment: `
        float u=vrUV.y, spine=1.-smoothstep(.006,.038,abs(vrUV.x-.5));
        float veins=pow(.5+.5*cos((u+abs(vrUV.x-.5)*.55)*118.),16.)*.24;
        float mottling=vrNoise(vrWorld*6.);
        diffuseColor.rgb*=.60+.35*u+.28*mottling+spine*.34+veins;
        diffuseColor.rgb=mix(diffuseColor.rgb, diffuseColor.rgb*vec3(1.18,1.24,.63),spine*.48);
      `,
      roughnessmap_fragment: 'roughnessFactor-=.16*spine+.06*mottling;'
    }
  });
}

export function makeMaterials(time) {
  return {
    basalt: stone('Water-worn basalt', '#555e56', '#4d612e', .83, .56, .040),
    dark: stone('Recess basalt', '#262d29', '#3b542d', .87, .25, .021),
    limestone: stone('Chalk limestone', '#a7a28a', '#616b34', .86, .56, .032, 0, 1, true),
    moss: stone('Cushion moss', '#637738', '#253911', .98, .76, .024, 0, 2),
    wet: stone('Submerged basalt', '#52665c', '#344e31', .49, .64, .035),
    copper: stone('Patinated copper', '#526963', '#3e8e78', .5, .83, .014, .48, 2),
    bronze: stone('Tarnished bronze', '#ab7542', '#4f927b', .38, .37, .012, .65, 2),
    root: stone('Root bark', '#534235', '#516329', .86, .44, .055, 0, 1.8),
    bark: stone('Rainforest bark', '#655340', '#526b31', .9, .5, .062, 0, 1.3),
    algae: stone('Algal film', '#526634', '#263d1c', .65, .9, .02, 0, 3),
    earth: stone('Silt and leaf litter', '#5d5940', '#526b2e', .95, .79, .065),
    carved: stone('Engraved limestone', '#929278', '#5f7443', .8, .46, .023, 0, 1.5),
    leaf: leaf('Canopy leaf', '#577637', time, false, true),
    broad: leaf('Glossy understory', '#518344', time),
    fern: leaf('Fern pinna', '#64964b', time),
    petal: leaf('Orchid tepals', '#dec1db', time, true),
    lip: leaf('Orchid labellum', '#a44688', time, true),
    amber: new T.MeshStandardMaterial({color: '#ffd092', emissive: '#ff9638', emissiveIntensity: 4.9}),
    cyan: new T.MeshStandardMaterial({color: '#65b5ac', emissive: '#56cbbb', emissiveIntensity: 2.1})
  };
}

export function waterMaterial(time, reflection, height) {
  const material = new T.MeshPhysicalMaterial({
    name: 'Flowing water', color: '#345c4f', roughness: .22, metalness: .12, ior: 1.333,
    clearcoat: .7, clearcoatRoughness: .17, transparent: true, opacity: .7, depthWrite: false,
    side: T.DoubleSide
  });
  return patch(material, {
    key: 'flowing-water',
    uniforms: {
      vrTime: time, vrReflect: reflection.texture, vrReflectMatrix: reflection.matrix,
      vrReflectOn: reflection.active, vrLevel: {value: height}
    },
    header: 'uniform float vrTime,vrReflectOn,vrLevel; uniform sampler2D vrReflect; uniform mat4 vrReflectMatrix;',
    after: {
      color_fragment: `
        vec2 q=vrWorld.xz;
        float w0=sin(q.x*3.1+q.y*2.6-vrTime*2.2);
        float w1=sin(q.x*5.8-q.y*4.2+vrTime*1.5);
        float w2=vrNoise(vec3(q*1.6,vrTime*.75));
        float ripple=w0*.0035+w1*.0016+w2*.009;
        float graz=pow(1.-clamp(abs(normalize(cameraPosition-vrWorld).y),0.,1.),3.);
        diffuseColor.rgb*=.73+1.3*w2;
        diffuseColor.a=mix(.41,.92,graz)*smoothstep(0.,.095,min(vrUV.x,1.-vrUV.x));
      `,
      normal_fragment_maps: 'normal=vrBump(normal,-vViewPosition,ripple);',
      opaque_fragment: `
        vec4 refl=vrReflectMatrix*vec4(vrWorld.x,vrLevel,vrWorld.z,1.);
        vec2 at=refl.xy/refl.w*.5+.5+vec2(w0,w1)*.0025;
        float inside=step(0.,refl.w)*step(0.,at.x)*step(0.,at.y)*step(at.x,1.)*step(at.y,1.);
        vec3 reflected=texture2D(vrReflect,clamp(at,0.,1.)).rgb;
        gl_FragColor.rgb=mix(gl_FragColor.rgb,reflected,vrReflectOn*inside*(.16+.70*graz));
      `
    }
  });
}
