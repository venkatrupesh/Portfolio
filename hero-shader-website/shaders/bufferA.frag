#ifdef GL_ES
precision highp float;
#endif

varying vec2 vUv;
uniform vec2 iResolution;
uniform float iTime;
uniform float uIntro;

float hash(vec3 p){
    return fract(sin(dot(p, vec3(127.1,311.7,74.7))) * 43758.5453);
}

float noise(vec3 p){
    vec3 i=floor(p), f=fract(p);
    f=f*f*(3.-2.*f);
    return mix(
        mix(mix(hash(i),hash(i+vec3(1,0,0)),f.x),
            mix(hash(i+vec3(0,1,0)),hash(i+vec3(1,1,0)),f.x),f.y),
        mix(mix(hash(i+vec3(0,0,1)),hash(i+vec3(1,0,1)),f.x),
            mix(hash(i+vec3(0,1,1)),hash(i+vec3(1,1,1)),f.x),f.y),
        f.z);
}

// 🎨 Professional medium-intensity gold – subtle and elegant
vec3 palette(float t){
    return vec3(
        t * 0.75,   // reduced red to avoid bright yellow
        t * 0.45,   // reduced green for medium gold
        t * 0.10    // slight blue reduction
    );
}

void main(){
    vec2 uv = vUv * 2.0 - 1.0;
    uv.x *= iResolution.x / iResolution.y;

    vec3 ro = vec3(0.0,0.0,-3.0);
    vec3 rd = normalize(vec3(uv,1.5));

    vec3 col = vec3(0.0);
    float time = iTime * 0.35;

    for(int i=0;i<90;i++){
        float t = float(i)*0.045;
        vec3 p = ro + rd*t;

        float n = noise(p*1.3 + time);
        float wave = smoothstep(0.65, 0.85, n);  // adjusted to reduce dark yellow highlights
        float fade = exp(-t*1.3);

        col += palette(wave) * fade * 0.09;  // slightly increased intensity
    }

    col = col * col * 1.25;   // increased brightness for better visibility
    gl_FragColor = vec4(col, 1.0);
}





