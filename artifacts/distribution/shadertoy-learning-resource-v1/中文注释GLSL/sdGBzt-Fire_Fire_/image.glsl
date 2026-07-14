/*
 * 中文注释教学版。原始可执行源码位于：
 * assets/love-top-1000/000184-sdGBzt-Fire_Fire_/image.glsl
 * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。
 */
// Image (image) - Fire!Fire! by zguerrero
// https://www.shadertoy.com/view/sdGBzt

const vec3 color1 = vec3(0.0, 0.05, 0.2);
const vec3 color2 = vec3(0.1, 0.0, 0.1);
const vec3 color3 = vec3(0.5, 0.15, 0.25);
const vec3 color4 = vec3(2.0, 1.25, 0.7);
const vec3 color5 = vec3(2.0, 2.0, 2.0);

const vec3 glowColor1 = vec3(1.5, 0.5, 0.0);
const vec3 glowColor2 = vec3(1.5, 1.5, 0.5);

const vec3 lightColor = vec3(1.0, 1.5, 0.75);
const vec3 lightDirection = normalize(vec3(0.0, -1.0, 0.0));

const float a = 0.125;
const float b = 0.35;
const float c = 0.5;

// 把 force 长度映射到从冷暗到白热的分段火焰颜色。
vec3 gradient(float value)
{
    vec4 start = vec4(0.0, a, b, c);
    vec4 end = vec4(a, b, c, 1.0);
    vec4 mixValue = smoothstep(start, end, vec4(value));
    
    vec3 color = mix(color1, color2, mixValue.x);
    color = mix(color, color3, mixValue.y);
    color = mix(color, color4, mixValue.z);
    color = mix(color, color5, mixValue.w);
    
    return color;
}

// 显示 Pass：不再更新状态，只把 force 与 source mask 着色为火焰。
void mainImage( out vec4 fragColor, in vec2 fragCoord )
{
    vec2 uv = fragCoord / iResolution.xy;
    
    vec4 source = texture(iChannel0, uv);
    
    vec2 force = texture(iChannel1, uv).xy;
    force = DecodeForce(force);
    
    // 力的大小是本例唯一的火焰强度代理，并非温度或真实密度。
    float value = length(force);
    
    // A/B 通道的发射器遮罩补出火口附近的辉光，防止只剩细碎流线。
    float glow = source.w + source.z * 0.75;
    glow /= 2.0;
    
    vec3 color = gradient(value);
    color += mix(glowColor1, glowColor2, glow) * glow;
    
    // 把二维运动向量伪装成法线，只为给平面图案增加方向性明暗。
    vec3 normal = vec3(force.x, force.y, 1.0) * 0.5;
    normal = normalize(normal);
    
    float NdotL = smoothstep(-0.5, 0.5, dot(normal, lightDirection));
    color += color * NdotL * lightColor;
    
    fragColor = vec4(color, 1.0);
}
