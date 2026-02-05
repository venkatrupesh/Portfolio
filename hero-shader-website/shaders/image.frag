#ifdef GL_ES
precision highp float;
#endif

varying vec2 vUv;
uniform sampler2D tFinal;

void main(){
    gl_FragColor = texture2D(tFinal, vUv);
}



