/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000144-4syGWK-Jump_Flooding/buffer_b.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Buf B (buffer) - Jump Flooding by paniq
// https://www.shadertoy.com/view/4syGWK

// channel 2: take snapshot of stage

vec4 load0(ivec2 p) {
    vec2 uv = (vec2(p)-0.5) / iChannelResolution[0].xy;
    return texture(iChannel0, uv);
}

vec4 load1(ivec2 p) {
    vec2 uv = (vec2(p)-0.5) / iChannelResolution[1].xy;
    return texture(iChannel1, uv);
}

void store(out vec4 t, vec4 v) {
    t = v;
}

// 教学快照 Pass：按时间冻结 Buffer A 的某轮传播，否则保持上一张快照，算法本身不依赖它。
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    ivec2 tc = ivec2(fragCoord + 0.5);
    int iter = int(mod(float(iFrame),13.0));
    int frame = int(mod(iTime,15.0));
    // 仅在目标迭代抵达时复制 Buffer A；这让 Image 能稳定展示中间传播阶段。
    if ((iter == frame) || ((frame > 12) && (iter == 12))) {
        // snapshot
        store(fragColor,load0(tc));
    } else {
        // copy
        store(fragColor,load1(tc));
    }
}
