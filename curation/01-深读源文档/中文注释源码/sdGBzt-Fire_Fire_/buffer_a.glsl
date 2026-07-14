/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000184-sdGBzt-Fire_Fire_/buffer_a.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Buffer A (buffer) - Fire!Fire! by zguerrero
// https://www.shadertoy.com/view/sdGBzt

//Init Fluid

const vec3 noiseSpeed1 = vec3(-0.05, 0.0, 0.2);
const float noiseSize1 = 3.3;
const vec3 noiseSpeed2 = vec3(0.05, 0.0, -0.2);
const float noiseSize2 = 0.8;
const float circleForceAmount = 15.0;
const vec2 randomForceAmount = vec2(0.5, 0.75);
const vec2 upForce = vec2(0.0, 0.8);
const vec2 moveSpeed = vec2(1.0, 2.0);

// 两组相反方向移动的 3D 噪声相加，打破规则圆形火口。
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

// 发射器 Pass：每帧重新写 source mask 与初始 force，不读取历史反馈。
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    float ratio = iResolution.x / iResolution.y;
    vec2 uv = fragCoord / iResolution.xy;
    
    vec2 circleCoord = uv;   
    vec2 mousePos = vec2(0.0);
    vec2 circleVelocity = vec2(0.0);
    
    // 鼠标按下时火口跟随鼠标；否则按正弦轨迹自动移动，便于无人交互时观察。
    if(iMouse.z > 0.5)
    {     
        circleCoord -= iMouse.xy/iResolution.xy;
    }
    else
    {
        circleCoord -= 0.5;
        circleCoord.xy += sin(iTime * moveSpeed) * vec2(0.35, 0.25);
    }
    
    circleCoord.x *= ratio;
    
    float circle = length(circleCoord);
    float bottom = uv.y;
    
    // XY 是圆形火口内外半径，ZW 是底部发射带的上下边界。
    vec4 masksIN = vec4(0.08, 0.35, 0.05, 0.2);
    vec4 masksOUT = vec4(0.06, 0.0, 0.0, 0.0);
    vec4 masksValue = vec4(circle, circle, bottom, bottom);
    vec4 masks = smoothstep(masksIN, masksOUT, masksValue);

    vec2 mask = masks.xy + masks.zw;
    
    vec4 noise = GetNoise(uv, ratio);
        
    // 径向推力 + 随机扰动 + 向上浮力，共同定义新注入的运动趋势。
    vec2 force = circleCoord * noise.xy * circleForceAmount * masks.x;
    force += (noise.xy - 0.5) * (masks.x * randomForceAmount.x + masks.z * randomForceAmount.y);
    force.y += (0.25 + 0.75 * noise.z) * (masks.x * upForce.x + masks.z * upForce.y);
    force = EncodeForce(force);
    
    // RG：编码后的 force；B：可覆盖历史的 source；A：Image pass 的 glow mask。
    fragColor = vec4(force.x, force.y, mask.x, mask.y);
}
