precision highp float;

#define INV_PI 0.31830988618
#define INV_SQRT_OF_2PI 0.3989422804
#define MAX_RADIUS 10.0   // IMPORTANT: fixed loop bounds

varying vec2 vUv;
uniform sampler2D tInput;
uniform vec2 iResolution;

vec4 smartDeNoise(
    sampler2D tex,
    vec2 uv,
    float sigma,
    float kSigma,
    float threshold
){
    float radius = min(kSigma * sigma, MAX_RADIUS);
    float radQ = radius * radius;

    float invSigmaQx2 = 0.5 / (sigma * sigma);
    float invSigmaQx2PI = INV_PI * invSigmaQx2;

    float invThresholdSqx2 = 0.5 / (threshold * threshold);
    float invThresholdSqrt2PI = INV_SQRT_OF_2PI / threshold;

    vec4 centrPx = texture2D(tex, uv);

    float zBuff = 0.0;
    vec4 aBuff = vec4(0.0);

    vec2 size = iResolution;

    for (float x = -MAX_RADIUS; x <= MAX_RADIUS; x++) {
        for (float y = -MAX_RADIUS; y <= MAX_RADIUS; y++) {

            vec2 d = vec2(x, y);
            if (dot(d, d) > radQ) continue;

            float blurFactor =
                exp(-dot(d, d) * invSigmaQx2) * invSigmaQx2PI;

            vec4 walkPx = texture2D(tex, uv + d / size);

            vec4 dC = walkPx - centrPx;
            float deltaFactor =
                exp(-dot(dC, dC) * invThresholdSqx2) *
                invThresholdSqrt2PI *
                blurFactor;

            zBuff += deltaFactor;
            aBuff += deltaFactor * walkPx;
        }
    }

    return aBuff / max(zBuff, 1e-5);
}

void main(){
    gl_FragColor = smartDeNoise(
        tInput,
        vUv,
        5.0,
        2.0,
        0.1
    );
}
