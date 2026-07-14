/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000184-sdGBzt-Fire_Fire_/common.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Common (common) - Fire!Fire! by zguerrero
// https://www.shadertoy.com/view/sdGBzt

// RG 纹理只能存 0 到 1；这里把有方向的力场编码进去。
vec2 EncodeForce(vec2 force)
{
    force = clamp(force, -1.0, 1.0);
    return force * 0.5 + 0.5;
}

// 从反馈纹理读取后立刻还原 [-1, 1] 的有符号向量。
vec2 DecodeForce(vec2 force)
{
    force = force * 2.0 - 1.0;
    return force;
}

const float pi = 3.14159265359;
const float tau = 6.28318530718;

// 二维旋转矩阵：Buffer C 用它把局部力场偏转成视觉湍流。
mat2 rot(float a) 
{
    vec2 s = sin(vec2(a, a + pi/2.0));
    return mat2(s.y,s.x,-s.x,s.y);
}

// 限幅线性插值工具；与 smoothstep 不同，不会引入缓入缓出曲线。
float linearStep(float a, float b, float x)
{
    return clamp((x - a)/(b - a), 0.0, 1.0);
}
