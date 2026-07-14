/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000184-sdGBzt-Fire_Fire_/buffer_c.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Buffer C (buffer) - Fire!Fire! by zguerrero
// https://www.shadertoy.com/view/sdGBzt

//Update Fluid

const int Xiterations = 2;
const int Yiterations = 2;

const float sampleDistance1 = 0.006;
const float sampleDistance2 = 0.0001;

const float forceDamping = 0.01;

const vec3 noiseSpeed1 = vec3(0.0, 0.1, 0.2);
const float noiseSize1 = 2.7;
const vec3 noiseSpeed2 = vec3(0.0, -0.1, -0.2);
const float noiseSize2 = 0.8;

const float turbulenceAmount = 2.0;

// 这组时间噪声不再生成新火口，而是提供每个位置的旋转角。
vec4 GetNoise(vec2 uv, float ratio)
{
    vec3 noiseCoord1;
    noiseCoord1.xy = uv;
    noiseCoord1.x *= ratio;
    noiseCoord1 += iTime * noiseSpeed1;
    noiseCoord1 *= noiseSize1;
    
    vec3 noiseCoord2;
    noiseCoord2.xy = uv;
    noiseCoord2.x *= ratio;
    noiseCoord2 += iTime * noiseSpeed2;
    noiseCoord2 *= noiseSize2;
    
    vec4 noise1 = texture(iChannel2, noiseCoord1);
    vec4 noise2 = texture(iChannel2, noiseCoord2);
    
    vec4 noise = (noise1 + noise2) / 2.0;
    
    return noise;
}

// 更新 Pass：平滑已平流的 force，并以局部噪声做非物理旋转。
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    float ratio = iResolution.x / iResolution.y;
    vec2 uv = fragCoord / iResolution.xy;
    
    vec4 source = texture(iChannel0, uv);    
    
    // 当前 force magnitude 决定邻域采样半径和后续湍流强度。
    vec2 currentForce = DecodeForce(texture(iChannel1, uv).xy);
    float currentForceMagnitude = length(currentForce);
       
    vec3 sampleDistance; 
    sampleDistance.xy = vec2(mix(sampleDistance1, sampleDistance2, smoothstep(-0.25, 0.65, currentForceMagnitude)));
    sampleDistance.z = 0.0;
    
    vec2 totalForce = vec2(0.0);
    float iterations = 0.0;
    
    // 5 x 5 邻域过滤：强邻居贡献更大，弱场保留更细的局部变化。
    for(int x = -Xiterations; x <= Xiterations; x++)
    {
        for(int y = -Yiterations; y <= Yiterations; y++)
        {
            vec3 dir = vec3(float(x), float(y), 0.0);
            vec4 sampledValue = texture(iChannel1, uv + dir.xy * sampleDistance.xy);
            
            vec2 force = DecodeForce(sampledValue.xy); 
            float forceValue = length(force);
            // 按向量长度加权平均，因此火焰主体不会被零向量背景迅速稀释。
            totalForce += force * forceValue;
            iterations += forceValue;
        }
    }
    
    // 归一化后再施加阻尼，避免反馈场无限累积能量。
    totalForce /= iterations;  
    totalForce -= totalForce * forceDamping;
    
    float turbulence = GetNoise(uv, ratio).z - 0.5;
    turbulence *= mix(0.0, turbulenceAmount, smoothstep(0.0, 1.0, currentForceMagnitude));
    
    // 旋转而非求解涡量：这是产生卷曲外观的艺术控制，不是 Navier-Stokes 步骤。
    totalForce *= rot(turbulence);
    totalForce = EncodeForce(totalForce);
    
    fragColor = vec4(totalForce.x, totalForce.y, 0.0, 1.0);
}
