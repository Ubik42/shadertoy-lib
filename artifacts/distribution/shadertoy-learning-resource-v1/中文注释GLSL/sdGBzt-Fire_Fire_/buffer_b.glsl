/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000184-sdGBzt-Fire_Fire_/buffer_b.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Buffer B (buffer) - Fire!Fire! by zguerrero
// https://www.shadertoy.com/view/sdGBzt

//Move Fluid

const float flow1 = 0.5;
const float flow2 = 0.75;
const float speed = 0.02;
const float gravity = -0.15;

// 平流 Pass：从上一帧反向采样力场，把已有运动搬到当前位置。
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    float ratio = iResolution.x / iResolution.y;
    vec2 uv = fragCoord / iResolution.xy;

    // Channel 0 是 Buffer A 的新发射器数据，Channel 1 是上一轮已更新的力场。
    vec4 source = texture(iChannel0, uv);
 
    vec2 force = texture(iChannel1, uv).xy;
    force = DecodeForce(force);
    // gravity 为负，所以这行实际给 y 增加向上的漂浮偏置。
    force.y -= gravity;
    
    vec2 s = vec2(speed);
    s.x /= ratio;
    force *= s;
    
    source.z = smoothstep(flow1, flow2, source.z);
    
    // 反向追踪：查询上一帧中会流入当前像素的位置，避免正向写入留下空洞。
    vec2 movedForce = texture(iChannel1, uv - force).xy;
    // 火口区域直接覆盖历史场，持续供给能量而不是被平流彻底带走。
    movedForce = mix(movedForce, source.xy, source.z);
    
    fragColor = vec4(movedForce.x, movedForce.y, 0.0, 1.0);
}
