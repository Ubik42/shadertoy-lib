/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000179-3tfcRS-Liquid_in_glass/image.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Image (image) - Liquid in glass by tmst
// https://www.shadertoy.com/view/3tfcRS

// Image 只呈现 Buffer A；所有状态和透明计算都在 Buffer A 完成。
void mainImage(out vec4 fragColor, in vec2 fragCoord) {
    vec2 uv = fragCoord / iResolution.xy;
    fragColor = textureLod(iChannel0, uv, 0.0);
}
