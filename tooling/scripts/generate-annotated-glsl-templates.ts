import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, join, resolve } from 'node:path';

const repoRoot = resolve(import.meta.dirname, '..', '..');
const assetRoot = join(repoRoot, 'assets', 'love-top-1000');
const outputRoot = join(repoRoot, 'curation', '01-深读源文档', '中文注释源码');

type Target = {
  shader: string;
  sourceFolder: string;
  file: string;
  notes: Array<[string, string]>;
};

const targets: Target[] = [
  {
    shader: 'sdGBzt-Fire_Fire_',
    sourceFolder: '000184-sdGBzt-Fire_Fire_',
    file: 'common.glsl',
    notes: [
      ['vec2 EncodeForce(vec2 force)\n{', '// RG 纹理只能存 0 到 1；这里把有方向的力场编码进去。\nvec2 EncodeForce(vec2 force)\n{'],
      ['vec2 DecodeForce(vec2 force)\n{', '// 从反馈纹理读取后立刻还原 [-1, 1] 的有符号向量。\nvec2 DecodeForce(vec2 force)\n{'],
      ['mat2 rot(float a)', '// 二维旋转矩阵：Buffer C 用它把局部力场偏转成视觉湍流。\nmat2 rot(float a)'],
      ['float linearStep(float a, float b, float x)', '// 限幅线性插值工具；与 smoothstep 不同，不会引入缓入缓出曲线。\nfloat linearStep(float a, float b, float x)'],
    ],
  },
  {
    shader: 'sdGBzt-Fire_Fire_',
    sourceFolder: '000184-sdGBzt-Fire_Fire_',
    file: 'buffer_a.glsl',
    notes: [
      ['vec4 GetNoise(vec2 uv, float ratio)\n{', '// 两组相反方向移动的 3D 噪声相加，打破规则圆形火口。\nvec4 GetNoise(vec2 uv, float ratio)\n{'],
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )\n{', '// 发射器 Pass：每帧重新写 source mask 与初始 force，不读取历史反馈。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )\n{'],
      ['if(iMouse.z > 0.5)\n    {', '// 鼠标按下时火口跟随鼠标；否则按正弦轨迹自动移动，便于无人交互时观察。\n    if(iMouse.z > 0.5)\n    {'],
      ['vec4 masksIN = vec4(0.08, 0.35, 0.05, 0.2);', '// XY 是圆形火口内外半径，ZW 是底部发射带的上下边界。\n    vec4 masksIN = vec4(0.08, 0.35, 0.05, 0.2);'],
      ['vec2 force = circleCoord * noise.xy * circleForceAmount * masks.x;', '// 径向推力 + 随机扰动 + 向上浮力，共同定义新注入的运动趋势。\n    vec2 force = circleCoord * noise.xy * circleForceAmount * masks.x;'],
      ['fragColor = vec4(force.x, force.y, mask.x, mask.y);', '// RG：编码后的 force；B：可覆盖历史的 source；A：Image pass 的 glow mask。\n    fragColor = vec4(force.x, force.y, mask.x, mask.y);'],
    ],
  },
  {
    shader: 'sdGBzt-Fire_Fire_',
    sourceFolder: '000184-sdGBzt-Fire_Fire_',
    file: 'buffer_b.glsl',
    notes: [
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )\n{', '// 平流 Pass：从上一帧反向采样力场，把已有运动搬到当前位置。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )\n{'],
      ['vec4 source = texture(iChannel0, uv);', '// Channel 0 是 Buffer A 的新发射器数据，Channel 1 是上一轮已更新的力场。\n    vec4 source = texture(iChannel0, uv);'],
      ['force.y -= gravity;', '// gravity 为负，所以这行实际给 y 增加向上的漂浮偏置。\n    force.y -= gravity;'],
      ['vec2 movedForce = texture(iChannel1, uv - force).xy;', '// 反向追踪：查询上一帧中会流入当前像素的位置，避免正向写入留下空洞。\n    vec2 movedForce = texture(iChannel1, uv - force).xy;'],
      ['movedForce = mix(movedForce, source.xy, source.z);', '// 火口区域直接覆盖历史场，持续供给能量而不是被平流彻底带走。\n    movedForce = mix(movedForce, source.xy, source.z);'],
    ],
  },
  {
    shader: 'sdGBzt-Fire_Fire_',
    sourceFolder: '000184-sdGBzt-Fire_Fire_',
    file: 'buffer_c.glsl',
    notes: [
      ['vec4 GetNoise(vec2 uv, float ratio)\n{', '// 这组时间噪声不再生成新火口，而是提供每个位置的旋转角。\nvec4 GetNoise(vec2 uv, float ratio)\n{'],
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )\n{', '// 更新 Pass：平滑已平流的 force，并以局部噪声做非物理旋转。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )\n{'],
      ['vec2 currentForce = DecodeForce(texture(iChannel1, uv).xy);', '// 当前 force magnitude 决定邻域采样半径和后续湍流强度。\n    vec2 currentForce = DecodeForce(texture(iChannel1, uv).xy);'],
      ['for(int x = -Xiterations; x <= Xiterations; x++)', '// 5 x 5 邻域过滤：强邻居贡献更大，弱场保留更细的局部变化。\n    for(int x = -Xiterations; x <= Xiterations; x++)'],
      ['totalForce += force * forceValue;', '// 按向量长度加权平均，因此火焰主体不会被零向量背景迅速稀释。\n            totalForce += force * forceValue;'],
      ['totalForce /= iterations;', '// 归一化后再施加阻尼，避免反馈场无限累积能量。\n    totalForce /= iterations;'],
      ['totalForce *= rot(turbulence);', '// 旋转而非求解涡量：这是产生卷曲外观的艺术控制，不是 Navier-Stokes 步骤。\n    totalForce *= rot(turbulence);'],
    ],
  },
  {
    shader: 'sdGBzt-Fire_Fire_',
    sourceFolder: '000184-sdGBzt-Fire_Fire_',
    file: 'image.glsl',
    notes: [
      ['vec3 gradient(float value)\n{', '// 把 force 长度映射到从冷暗到白热的分段火焰颜色。\nvec3 gradient(float value)\n{'],
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )\n{', '// 显示 Pass：不再更新状态，只把 force 与 source mask 着色为火焰。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )\n{'],
      ['float value = length(force);', '// 力的大小是本例唯一的火焰强度代理，并非温度或真实密度。\n    float value = length(force);'],
      ['float glow = source.w + source.z * 0.75;', '// A/B 通道的发射器遮罩补出火口附近的辉光，防止只剩细碎流线。\n    float glow = source.w + source.z * 0.75;'],
      ['vec3 normal = vec3(force.x, force.y, 1.0) * 0.5;', '// 把二维运动向量伪装成法线，只为给平面图案增加方向性明暗。\n    vec3 normal = vec3(force.x, force.y, 1.0) * 0.5;'],
    ],
  },
  {
    shader: 'WscyWB-LIGHTNING',
    sourceFolder: '000162-WscyWB-LIGHTNING',
    file: 'buffer_a.glsl',
    notes: [
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord ) {', '// 状态 Pass：只有左下角连续四个 texel 有效，其他像素不承载画面。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord ) {'],
      ['if((fragCoord.x == 0.5) && (fragCoord.y < 4.0)){', '// 将整张 Buffer 当作极小跨帧状态表，坐标必须保持整数 texel 中心。\n    if((fragCoord.x == 0.5) && (fragCoord.y < 4.0)){'],
      ['vec4 oldMouse = texelFetch(iChannel0, ivec2(0.5), 0).xyzw;', '// Channel 0 是上一帧 Buffer A，用于恢复上次鼠标方向和按键状态。\n        vec4 oldMouse = texelFetch(iChannel0, ivec2(0.5), 0).xyzw;'],
      ['vec2 mouseMove = mouse.xy-oldMouse.zw;', '// 两帧鼠标差值累积成经纬相机角度，拖动才改变观察方向。\n            vec2 mouseMove = mouse.xy-oldMouse.zw;'],
      ['if(fragCoord == vec2(0.5, 1.5)){', '// texel (0,1)：由球坐标直接计算 Image pass 使用的相机位置。\n        if(fragCoord == vec2(0.5, 1.5)){'],
      ['if(fragCoord == vec2(0.5, 2.5)){', '// texel (0,2)：记录本帧分辨率变化，供需要清历史的渲染器判断。\n        if(fragCoord == vec2(0.5, 2.5)){'],
    ],
  },
  {
    shader: 'WscyWB-LIGHTNING',
    sourceFolder: '000162-WscyWB-LIGHTNING',
    file: 'image.glsl',
    notes: [
      ['vec3 rayDirection(float fieldOfView, vec2 fragCoord) {', '// 从像素坐标构造相机局部空间的单位观察 ray。\nvec3 rayDirection(float fieldOfView, vec2 fragCoord) {'],
      ['mat3 lookAt(vec3 camera, vec3 targetDir, vec3 up){', '// 以相机位置、目标方向和上向量建立正交观察基。\nmat3 lookAt(vec3 camera, vec3 targetDir, vec3 up){'],
      ['float getGlow(float dist, float radius, float intensity){', '// 距离越接近电弧中心，发光按幂次迅速增强；它是沿 ray 累积的视觉 glow。\nfloat getGlow(float dist, float radius, float intensity){'],
      ['float perlinNoise1D(float p){', '// 1D Perlin 噪声沿闪电高度扰动 x/z，保持主干整体向下延伸。\nfloat perlinNoise1D(float p){'],
      ['float perlinNoise3D(vec3 p){', '// 3D Perlin 噪声塑造云体的粗细密度，不与闪电曲线复用同一维度。\nfloat perlinNoise3D(vec3 p){'],
      ['float sdCappedCylinder( vec3 p, float h, float r ){', '// 闪电最初是带端盖圆柱；随后由 getSDF 的高度相关噪声把它弯折。\nfloat sdCappedCylinder( vec3 p, float h, float r ){'],
      ['float fbm(float pos, int octaves){', '// 少量 1D 噪声层叠加出从云底到地面的分叉式横向偏移。\nfloat fbm(float pos, int octaves){'],
      ['float getSDF(vec3 p) {', '// 每次调用都重建本时间片的三条 bolt，并写出云内局部光要用的落点。\nfloat getSDF(vec3 p) {'],
      ['for(int i = 0; i < 3; i++){', '// 三个独立时间偏移的雷击槽；每槽按 hash 决定当前周期是否真正出现。\n    for(int i = 0; i < 3; i++){'],
      ['progress = clamp(fract(time)/descentDuration, 0.0, 1.0);', '// progress 控制电弧从云向下生长，达到 1 后短暂保持完整形态。\n        progress = clamp(fract(time)/descentDuration, 0.0, 1.0);'],
      ['float distanceToScene(vec3 cameraPos, vec3 rayDir, float start, float end, out vec3 glow) {', '// SDF marcher 同时返回命中深度并沿 ray 累积 glow，二者在后续合成中分开使用。\nfloat distanceToScene(vec3 cameraPos, vec3 rayDir, float start, float end, out vec3 glow) {'],
      ['dist = 0.5*getSDF(p);', '// 噪声扭曲后的圆柱不再满足严格 SDF，步长减半避免跳过细电弧。\n        dist = 0.5*getSDF(p);'],
      ['vec2 intersectAABB(vec3 rayOrigin, vec3 rayDir, vec3 boxMin, vec3 boxMax) {', '// slab 相交只给出云盒内的采样区间，主循环不在空天空中浪费体积步数。\nvec2 intersectAABB(vec3 rayOrigin, vec3 rayDir, vec3 boxMin, vec3 boxMax) {'],
      ['float clouds(vec3 p, out float cloudHeight){', '// anvil cloud：上下两个圆润体积轮廓分别减去粗、细两层噪声。\nfloat clouds(vec3 p, out float cloudHeight){'],
      ['float HenyeyGreenstein(float g, float costh){', '// 相函数近似把前向与后向散射混合，为云层保留方向性亮边。\nfloat HenyeyGreenstein(float g, float costh){'],
      ['float lightRay(vec3 org, vec3 p, float mu, vec3 sunDirection){', '// 从当前云样本朝太阳再采样 6 步，估计直射光被云遮掉多少。\nfloat lightRay(vec3 org, vec3 p, float mu, vec3 sunDirection){'],
      ['vec3 mainRay(vec3 org, vec3 dir, vec3 sunDirection,', '// 主体积积分：在云盒内累积散射、闪电局部光与 Beer-Lambert 透射。\nvec3 mainRay(vec3 org, vec3 dir, vec3 sunDirection,'],
      ['distToStart += stepS * offset;', '// 蓝噪声和帧序列只改变第一步相位，降低固定采样层造成的条带。\n    distToStart += stepS * offset;'],
      ['if(density > 0.0 ){', '// 只有非零密度样本才更新云首个距离、局部照明和累计透射。\n        if(density > 0.0 ){'],
      ['vec3 source = vec3(0, CLOUD_START + CLOUD_HEIGHT * 0.5, 0) +', '// 随时间跳变的云心蓝白光，模拟云内短暂放电，不是另一条可见 bolt。\n            vec3 source = vec3(0, CLOUD_START + CLOUD_HEIGHT * 0.5, 0) +'],
      ['float transmittance = exp(-sampleSigmaE * stepS);', '// 当前小段的 Beer-Lambert 透射；累计值越小，云后内容越不应贡献。\n            float transmittance = exp(-sampleSigmaE * stepS);'],
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord ){', '// 合成入口：恢复 Buffer A 相机，分别计算闪电、雷云和天空，再按深度顺序叠放。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord ){'],
      ['float blueNoise = texture(iChannel1, fragCoord / 1024.0).r;', '// Channel 1 的蓝噪声让相邻像素从不同云层相位开始积分。\n        float blueNoise = texture(iChannel1, fragCoord / 1024.0).r;'],
      ['if(t >= d){', '// glow 没有自己的深度缓冲，使用云底平面与最近云样本距离确定它在云前还是云后。\n    if(t >= d){'],
      ['colour = ACESFilm(colour);', '// 强电光先压缩 HDR 动态范围，再做 gamma，避免直接输出过曝白色。\n    colour = ACESFilm(colour);'],
    ],
  },
  {
    shader: 'XtGGRt-Auroras',
    sourceFolder: '000723-XtGGRt-Auroras',
    file: 'image.glsl',
    notes: [
      ['mat2 mm2(in float a)', '// 二维旋转矩阵：以时间和鼠标角度旋转噪声与观察 ray。\nmat2 mm2(in float a)'],
      ['float tri(in float x)', '// 三角波把连续输入折成尖锐条带，是极光光丝区别于平滑云噪声的起点。\nfloat tri(in float x)'],
      ['vec2 tri2(in vec2 p)', '// 交叉三角波让 x/y 相互干扰，避免平行而整齐的条纹。\nvec2 tri2(in vec2 p)'],
      ['float triNoise2d(in vec2 p, float spd)\n{', '// 五层三角波域扭曲：返回受限的薄帘密度，而不是厚云体密度。\nfloat triNoise2d(in vec2 p, float spd)\n{'],
      ['for (float i=0.; i<5.; i++ )', '// 每层都扭转、缩放并反馈坐标，逐渐形成断裂且竖向延展的光丝。\n\tfor (float i=0.; i<5.; i++ )'],
      ['p -= dg/z2;', '// 当前三角波导数反向扭曲采样坐标，制造长条状 domain warp。\n        p -= dg/z2;'],
      ['return clamp(1./pow(rz*29., 1.3),0.,.55);', '// 累积越强反而用倒数压缩，并限制最大密度，确保帘幕保持半透明。\n    return clamp(1./pow(rz*29., 1.3),0.,.55);'],
      ['vec4 aurora(vec3 ro, vec3 rd)\n{', '// 沿观察 ray 堆叠 50 个稀薄发光层；输出 RGBA 既含颜色也含遮罩强度。\nvec4 aurora(vec3 ro, vec3 rd)\n{'],
      ['for(float i=0.;i<50.;i++)', '// 非等距步进：远处层的间距加大，用有限采样覆盖很高的大气帘幕。\n    for(float i=0.;i<50.;i++)'],
      ['float of = 0.006*hash21(gl_FragCoord.xy)*smoothstep(0.,15., i);', '// 逐像素的小偏移打散固定层边界，降低低采样下的可见条带。\n        float of = 0.006*hash21(gl_FragCoord.xy)*smoothstep(0.,15., i);'],
      ['avgCol =  mix(avgCol, col2, .5);', '// 相邻层颜色先平滑，再按指数衰减累计，使不同高度的光带能互相透出。\n        avgCol =  mix(avgCol, col2, .5);'],
      ['vec3 stars(in vec3 p)\n{', '// 四个尺度的稀疏 hash 星点，为光幕提供夜空尺度参照。\nvec3 stars(in vec3 p)\n{'],
      ['vec3 bg(in vec3 rd)\n{', '// 简洁夜空渐变；它是极光的环境承接，不参与体积密度计算。\nvec3 bg(in vec3 rd)\n{'],
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )\n{', '// 主路径：上半屏画天空极光，下半屏翻转 y 再以廉价镜像构造水面倒影。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )\n{'],
      ['if (rd.y > 0.){', '// 地平线以上：夜空 + 星点 + 薄层极光 alpha 合成。\n    if (rd.y > 0.){'],
      ['else //Reflections', '// 地平线以下：仅翻转观察方向并加扰动，不是严格平面反射光路。\n    else //Reflections'],
      ['rd.y = abs(rd.y);', '// 复用同一个 aurora()，让倒影颜色和位置与天空保持对应。\n        rd.y = abs(rd.y);'],
    ],
  },
  {
    shader: '3tfcRS-Liquid_in_glass',
    sourceFolder: '000179-3tfcRS-Liquid_in_glass',
    file: 'buffer_a.glsl',
    notes: [
      ['// Generic Helpers/Constants', '// 通用常量：键盘、天空盒、折射和 alpha 合成。'],
      ['// Quaternion helpers', '// 容器旋转：四元数在世界空间与容器局部空间之间转换。'],
      ['// Reading/writing state', '// 反馈状态表：Buffer A 前五个 texel 保存交互与液面状态。'],
      ['// Camera setup', '// 相机：从裁剪坐标生成世界空间观察 ray。'],
      ['// Physics, reading/writing state', '// 简化晃动：鼠标目标 -> 加速度/扭矩 -> 液面法线。'],
      ['// Geometry definitions', '// 几何：容器外壳、玻璃厚度和液面裁切各自独立。'],
      ['// Marching, lighting/materials', '// 透明 marcher：维护 air / glass / water 介质状态并处理出入界面。'],
      ['// Main render', '// 主渲染：读状态，march，再更新并写回状态 texel。'],
    ],
  },
  {
    shader: '3tfcRS-Liquid_in_glass',
    sourceFolder: '000179-3tfcRS-Liquid_in_glass',
    file: 'image.glsl',
    notes: [['void mainImage', '// Image 只呈现 Buffer A；所有状态和透明计算都在 Buffer A 完成。\nvoid mainImage']],
  },
  {
    shader: 'flGyDd-Refraction_post_proc',
    sourceFolder: '000166-flGyDd-Refraction_post_proc',
    file: 'buffer_a.glsl',
    notes: [
      ['float df(vec3 p)', '// 几何与材质：距离查询同时更新 g_mat 和 g_beer。\nfloat df(vec3 p)'],
      ['float rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii)', '// 出口追踪：dfactor 为 -1 时，从透明体内部寻找出射面。\nfloat rayMarch(vec3 ro, vec3 rd, float dfactor, out int ii)'],
      ['vec3 render(vec3 ro, vec3 rd)', '// 光线路径：有限 bounce 中维护 inside/outside、Fresnel、折射和 Beer 吸收。\nvec3 render(vec3 ro, vec3 rd)'],
    ],
  },
  {
    shader: 'flGyDd-Refraction_post_proc',
    sourceFolder: '000166-flGyDd-Refraction_post_proc',
    file: 'buffer_b.glsl',
    notes: [['vec3 dblur', '// 后处理：从 Buffer A 读取 HDR 颜色并以旋转采样扩散高亮。\nvec3 dblur']],
  },
  {
    shader: 'flGyDd-Refraction_post_proc',
    sourceFolder: '000166-flGyDd-Refraction_post_proc',
    file: 'image.glsl',
    notes: [['vec3 aces_approx', '// 显示变换：ACES 压缩 HDR，再转到 sRGB。\nvec3 aces_approx']],
  },
  {
    shader: '4d3GW7-2015_12_12',
    sourceFolder: '000152-4d3GW7-2015_12_12',
    file: 'image.glsl',
    notes: [
      ['vec2 mapRefract', '// 外壳 SDF：透明 icosahedron 只负责首次折射。\nvec2 mapRefract'],
      ['vec2 mapSolid', '// 内部 SDF：折射 ray 命中旋转球/盒后才计算实体着色。\nvec2 mapSolid'],
      ['void mainImage', '// 单次折射主路径：相机 -> 外壳 -> refract -> 内部实体或背景。\nvoid mainImage'],
    ],
  },
  {
    shader: '4tyXDR-Reflect_Refract_TIR_Fresnel_RayT',
    sourceFolder: '000116-4tyXDR-Reflect_Refract_TIR_Fresnel_RayT',
    file: 'image.glsl',
    notes: [
      ['float FresnelReflectAmount (float n1, float n2, vec3 normal, vec3 incident)', '// Schlick Fresnel 之外还检查高 IOR -> 低 IOR 的全内反射；返回值同时分配反射与透射能量。\nfloat FresnelReflectAmount (float n1, float n2, vec3 normal, vec3 incident)'],
      ['vec3 GetObjectInternalRayColor (in vec3 rayPos, in vec3 rayDir)', '// 玻璃内部 loop：累计真实路径长度做 Beer 吸收；每次边界命中都可能折出或继续内部反射。\nvec3 GetObjectInternalRayColor (in vec3 rayPos, in vec3 rayDir)'],
      ['vec3 RayTracePixelColor (in vec3 rayPos, in vec3 rayDir)', '// 首次外部命中：反射 ray 立即看环境，折射 ray 进入内部函数；checkerboard/cubemap 是折射参照。\nvec3 RayTracePixelColor (in vec3 rayPos, in vec3 rayDir)'],
    ],
  },
  {
    shader: 'MscXzn-IcePrimitives',
    sourceFolder: '000224-MscXzn-IcePrimitives',
    file: 'buffer_a.glsl',
    notes: [
      ['void mainImage(out vec4 fragColor, in vec2 fragCoord)', '// 参数状态 Pass：将四个 slider 值反馈到固定 texel，Image 再把它们映射为冰材质与 IOR。\nvoid mainImage(out vec4 fragColor, in vec2 fragCoord)'],
    ],
  },
  {
    shader: 'MscXzn-IcePrimitives',
    sourceFolder: '000224-MscXzn-IcePrimitives',
    file: 'image.glsl',
    notes: [
      ['IceTracingData renderIce(TraceData iceSurface, vec3 ptIce, vec3 dir)', '// 冰材质主路径：外表面法线 -> 入射折射 -> 内部出口追踪 -> 出射折射或全内反射。\nIceTracingData renderIce(TraceData iceSurface, vec3 ptIce, vec3 dir)'],
      ['vec2 sphereTracing( const vec3 o, const vec3 d, const float tmin, const float eps, const bool bInternal)', '// 同一 SDF marcher 由 bInternal 切换距离语义：false 找入口，true 从冰内找出口。\nvec2 sphereTracing( const vec3 o, const vec3 d, const float tmin, const float eps, const bool bInternal)'],
      ['TraceData TRACE_translucentDensity(vec3 o, vec3 d)', '// 只在冰体内部追踪到出口，返回路径长度与出口法线，供厚度、吸收和二次折射使用。\nTraceData TRACE_translucentDensity(vec3 o, vec3 d)'],
    ],
  },
  {
    shader: 'XtyGWD-Multiple_Transparency',
    sourceFolder: '000152-XtyGWD-Multiple_Transparency',
    file: 'buffer_a.glsl',
    notes: [
      ['struct RayInfo', '// 每个栈元素保存一条尚待合成的 ray：介质 IOR、inside object、能量和两个 child 索引缺一不可。\nstruct RayInfo'],
      ['vec4 Scene_GetColorAndDepth( const in vec3 vInRayOrigin, const in vec3 vInRayDir )', '// GLSL 无递归的透明主调度：先前向展开反射/折射 child，再从栈尾反向合成颜色。\nvec4 Scene_GetColorAndDepth( const in vec3 vInRayOrigin, const in vec3 vInRayDir )'],
      ['for ( int iStackPos = stackEnd - 1; iStackPos >= 0; --iStackPos )', '// 反向折叠 child ray：子 ray 已先完成，父 ray 才能按 vAmount 累加反射和透射贡献。\nfor ( int iStackPos = stackEnd - 1; iStackPos >= 0; --iStackPos )'],
    ],
  },
  {
    shader: 'XtyGWD-Multiple_Transparency',
    sourceFolder: '000152-XtyGWD-Multiple_Transparency',
    file: 'image.glsl',
    notes: [
      ['void mainImage', '// Image 只消费 Buffer A 的颜色与 CoC；景深/色调是摄影层，不参与 ray tree 展开。\nvoid mainImage'],
    ],
  },
  {
    shader: '4ldGRf-Volumetric_cloud',
    sourceFolder: '000121-4ldGRf-Volumetric_cloud',
    file: 'image.glsl',
    notes: [
      ['float VolumetricCloud(vec3 p)', '// 密度函数：球形包围体内叠 spiral/ridged 噪声，决定云团的可见边界。\nfloat VolumetricCloud(vec3 p)'],
      ['bool RaySphereIntersect(vec3 org, vec3 dir, out float near, out float far)', '// 先求 ray 在云包围球内的 near/far，空天空不进入 64 步体积循环。\nbool RaySphereIntersect(vec3 org, vec3 dir, out float near, out float far)'],
      ['float HGPhase( float cosAngle, float g)', '// Henyey-Greenstein 相函数：以太阳和视线夹角近似前向/后向散射。\nfloat HGPhase( float cosAngle, float g)'],
      ['float BeerLaw(float DenSample, float DenCoef)', '// Beer-Lambert 吸收：密度或光路越厚，能够穿过当前云样本的光越少。\nfloat BeerLaw(float DenSample, float DenCoef)'],
      ['for (int i=0; i<64; i++)', '// front-to-back 体积积分：每步采密度/光照，alpha 足够高或走出 near/far 时提前结束。\n    for (int i=0; i<64; i++)'],
    ],
  },
  {
    shader: '3l23Rh-Protean_clouds',
    sourceFolder: '001578-3l23Rh-Protean_clouds',
    file: 'image.glsl',
    notes: [
      ['vec2 map(vec3 p)', '// 双通道体积场：一个值负责可见密度，另一个辅助值用于自适应步长。\nvec2 map(vec3 p)'],
      ['vec4 render( in vec3 ro, in vec3 rd, float time )', '// 自适应体积主循环：变形周期网格、可见颜色、fog 积分差与动态步长在这里汇合。\nvec4 render( in vec3 ro, in vec3 rd, float time )'],
      ['float fogT = 0.;', '// 保存上一积分值；非均匀步长时通过 fogC - fogT 取差，避免按循环次数累加导致亮度漂移。\n\tfloat fogT = 0.;'],
      ['t += clamp(0.5 - dn*dn*.05, 0.09, 0.3);', '// 辅助密度越关键步子越小，空区步子越大；改它时必须与 fog/opacity 的积分误差一起检查。\n\t\tt += clamp(0.5 - dn*dn*.05, 0.09, 0.3);'],
    ],
  },
  {
    shader: '4syGWK-Jump_Flooding',
    sourceFolder: '000144-4syGWK-Jump_Flooding',
    file: 'buffer_a.glsl',
    notes: [
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )', '// JFA 主状态 Pass：RG 始终保存“最近种子像素坐标”，不是距离或最终颜色。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )'],
      ['if (iter < 0.5) {', '// 第 0 轮初始化：输入 mask 的种子像素写自己的 fragCoord，其他像素写零。\n    if (iter < 0.5) {'],
      ['int stepwidth = int(exp2(11.0 - level)+0.5);', '// 步长按 2 的幂从大到小缩短；12 轮即可在大分辨率上近似传播最近种子。\n        int stepwidth = int(exp2(11.0 - level)+0.5);'],
      ['for (int y = -1; y <= 1; ++y) {', '// 3x3 候选窗口：从上一帧读取相隔 stepwidth 的 nearest seed，选择到当前像素距离最小者。\n        for (int y = -1; y <= 1; ++y) {'],
    ],
  },
  {
    shader: '4syGWK-Jump_Flooding',
    sourceFolder: '000144-4syGWK-Jump_Flooding',
    file: 'buffer_b.glsl',
    notes: [
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )', '// 教学快照 Pass：按时间冻结 Buffer A 的某轮传播，否则保持上一张快照，算法本身不依赖它。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )'],
      ['if ((iter == frame) || ((frame > 12) && (iter == 12))) {', '// 仅在目标迭代抵达时复制 Buffer A；这让 Image 能稳定展示中间传播阶段。\n    if ((iter == frame) || ((frame > 12) && (iter == 12))) {'],
    ],
  },
  {
    shader: '4syGWK-Jump_Flooding',
    sourceFolder: '000144-4syGWK-Jump_Flooding',
    file: 'image.glsl',
    notes: [
      ['void mainImage( out vec4 fragColor, in vec2 fragCoord )', '// 展示 Pass：从最近 seed 坐标派生方向、距离环和边界；不再改变 JFA 状态。\nvoid mainImage( out vec4 fragColor, in vec2 fragCoord )'],
      ['vec2 nearest = load1(ivec2(fragCoord + 0.5)).xy / iResolution.xy;', '// Buffer B 的 RG 是最近种子坐标；除以分辨率后才得到可用于距离和方向的 UV。\n    vec2 nearest = load1(ivec2(fragCoord + 0.5)).xy / iResolution.xy;'],
    ],
  },
];

async function main(): Promise<void> {
  const shaderFiles = new Map<string, string[]>();
  for (const target of targets) {
    const sourcePath = join(assetRoot, target.sourceFolder, target.file);
    let source = await readFile(sourcePath, 'utf8');
    for (const [needle, replacement] of target.notes) source = source.replace(needle, replacement);
    const header = [
      '/*',
      ' * 中文注释教学版。原始可执行源码位于：',
      ` * assets/love-top-1000/${target.sourceFolder}/${target.file}`,
      ' * 保留原始函数、常量与执行顺序；中文注释只解释 Pass 职责、数据流和关键状态。',
      ' */',
      '',
    ].join('\n');
    const outputPath = join(outputRoot, target.shader, target.file);
    await mkdir(dirname(outputPath), { recursive: true });
    await writeFile(outputPath, `${header}${source.trimEnd()}\n`, 'utf8');
    shaderFiles.set(target.shader, [...(shaderFiles.get(target.shader) ?? []), target.file]);
    console.log(`generated ${outputPath}`);
  }

  const manifest = {
    schema_version: 1,
    generated_at: new Date().toISOString(),
    source_root: 'curation/01-深读源文档/中文注释源码',
    shaders: [...shaderFiles].map(([folder, files]) => ({
      id: folder.split('-', 1)[0],
      folder,
      files,
    })),
  };
  await writeFile(join(outputRoot, 'manifest.json'), `${JSON.stringify(manifest, null, 2)}\n`, 'utf8');
}

main().catch((error: unknown) => {
  console.error(error);
  process.exitCode = 1;
});
