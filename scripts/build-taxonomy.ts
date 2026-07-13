import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { dirname, resolve } from 'node:path';
import type { KnowledgeRecord } from '../src/knowledge/search.js';

interface TaxonomyNode {
  id: string;
  label: string;
  children?: TaxonomyNode[];
}

interface TaxonomyFile {
  schema_version: number;
  name: string;
  description: string;
  roots: TaxonomyNode[];
}

interface FlatNode {
  id: string;
  path: string;
  label: string;
  label_path: string;
  depth: number;
  parent_path?: string;
  children: string[];
}

interface MatchSignal {
  pattern: RegExp;
  label: string;
  weight?: number;
}

interface Rule {
  path: string;
  signals: MatchSignal[];
  topicBoosts?: string[];
  inputBoosts?: string[];
  passBoosts?: string[];
}

interface RuleResult {
  path: string;
  score: number;
  matched_terms: string[];
}

interface ClassifiedShader {
  id: string;
  name: string;
  zh_subtitle?: string;
  author: string;
  likes: number | null;
  sequence: number;
  source_url: string;
  document_path: string;
  primary_visual_path: string;
  primary_visual_label_path: string;
  secondary_paths: string[];
  secondary_label_paths: string[];
  all_paths: string[];
  confidence: number;
  evidence: {
    visual_score: number;
    matched_terms: string[];
    topics: string[];
    shadertoy_tags: string[];
    pass_types: Record<string, number>;
    input_types: Record<string, number>;
    preview_capability?: string;
    deep_status?: string;
  };
}

const repoRoot = resolve(process.cwd());
const taxonomyFile = resolve(repoRoot, 'curation/02-知识系统/taxonomy-v2.json');
const shaderIndexFile = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-index.json');
const taxonomyOutFile = resolve(repoRoot, 'curation/02-知识系统/机器索引/shader-taxonomy.json');
const treeOutFile = resolve(repoRoot, 'curation/02-知识系统/机器索引/taxonomy-tree.json');
const markdownOutFile = resolve(repoRoot, 'curation/02-知识系统/分类地图.md');

const visualRules: Rule[] = [
  { path: 'visual.nature.water.ocean-sea', topicBoosts: ['water-terrain-nature'], signals: terms([['Rough Seas Porthole|船舱舷窗风暴海面|舷窗粗暴海况|storm ocean porthole|rough seas through porthole', 124], ['Wind Waker Ocean|卡通化海面|程序泡沫 tile|stylized toon ocean|Wind Waker style water', 124], ['Sea the Night|夜色近景海浪|低机位夜海景深|night sea waves|near-field ocean DOF', 124], ['Storm in a teacup|茶杯里的微缩风暴海面|杯中海面体积云|teacup storm sea|miniature ocean in cup', 124], ['Cross-Galactic Ocean|Voronoi 网格海|复古科幻海面|synthwave ocean|retro grid ocean', 124], ['Castaway|海滩与浅海完整场景|岸线泡沫|透明浅水|coastal beach scene|shallow ocean shore', 124], ['Enscape Cube|漂浮立方体|海面体积云与漂浮立方体|ocean scene with a floating logo', 118], ['anime water splash FX|water splash|splash FX|动漫水花|风格化水花|水花|溅射|泡沫环|冲击环', 76], ['海面|海浪|海洋|大海|\\bsea\\b|ocean|waves?|seascape', 26]]) },
  { path: 'visual.nature.water.river-lake', topicBoosts: ['water-terrain-nature'], signals: terms([['Spout|透明水柱|管口喷流|水柱|water spout|transparent water column', 124], ['河流|湖泊|湖水|river|lake|stream', 28]]) },
  { path: 'visual.nature.water.underwater', signals: terms([['Kelp Forest|水下海带森林|程序化水下生态|underwater kelp forest|procedural underwater ecosystem', 124], ['水下|潜水|underwater|submerge|submerged', 18]]) },
  { path: 'visual.nature.water.rain-droplets', signals: terms([['The Drive Home|雨夜驾驶镜头|挡风玻璃雨滴|rain windshield bokeh|windshield raindrops', 124], ['Rainier mood|哈希网格生成雨滴涟漪|雨滴涟漪|雨天玻璃|hash ripple|ripple normal', 124], ['雨滴|水珠|玻璃水|raindrop|rain drop|droplet|wet glass', 18]]) },
  { path: 'visual.nature.water.caustics', signals: terms([['Tileable Water Caustic|可平铺水下焦散|水下焦散纹理|tileable water caustic', 124], ['焦散|水光|caustic|caustics', 18]]) },
  { path: 'visual.nature.terrain.mountain-canyon', topicBoosts: ['water-terrain-nature'], signals: terms([['Sphere FBM Terrain|真实体积 SDF 地形|随机球体 SDF fBm 岩石地貌|sphere SDF terrain|true SDF terrain', 124], ['Terrian|程序雪山峡谷与水面场景|height-field 雪山峡谷|snow mountain canyon water terrain|heightfield landscape', 124], ['Volcanic|外星火山地貌|火山地形飞行|volcanic terrain|alien volcanic flythrough', 124], ['Mouse-Paint Eroded Mountains|鼠标绘制侵蚀山地|交互式侵蚀山脉|painted eroded mountains|interactive eroded terrain', 124], ['Triangulated Heightfield Trick 2|低多边形山地|三角网格高度场|等边三角网格高度场|low-poly terrain|triangulated heightfield', 118], ['体素地形|voxel terrain|程序地形|地形|山脉|山地|峡谷|岩壁|mountain|canyon|gorge|valley|rocky|terrain', 32]]) },
  { path: 'visual.nature.terrain.desert-wasteland', signals: terms([['Sirenian Dawn|程序化外星黎明地形|红色荒原|行星地表|alien dawn terrain|red planetary wasteland', 124], ['Tribute - Journey!|Journey 风格的程序化沙漠场景|沙丘|金色逆光沙漠|stylized desert scene', 124], ['沙漠|荒原|desert|wasteland|dune', 18]]) },
  { path: 'visual.nature.terrain.snow-ice', signals: terms([['Neptune Racing|外星冰蓝山地竞速|冰蓝外星山地|icy alien terrain flight|terrain racing short', 124], ['Frozen Barrens|科幻冰原|外星冰原|雪地冰板荒原|icy alien terrain|frozen barrens', 124], ['Frozen wasteland|frozenwasteland|寒冷荒原|冰原|冻原|雪原|冰脊|雪地|冰面|冰雪|frozen|snow|snowy|ice surface|icy terrain|\\bicy\\b', 50]]) },
  { path: 'visual.nature.terrain.cave-rock-wall', signals: terms([['CLUB-CAVE-09|live-coded feedback path tracing cave|俱乐部块状洞穴|红白黑 VJ 洞穴|cell subdivision cave', 124], ['The Cave|岩洞穿行|三平面纹理岩洞|raymarched cave fly-through|triplanar cave material', 124], ['Underground Passageway|地下岩石通道|潮湿岩洞通道|underground rock passageway|precomputed rock tunnel', 124], ['Precalculated Voronoi Heightmap|Voronoi heightmap 石材|多尺度 Voronoi 岩石表面|矿物 heightfield|tileable Voronoi heightfield', 124], ['Wet stone|湿润石头|湿石|程序湿石|wet stone|湿润高光石块', 124], ['洞穴|岩壁|石壁|cave|rock wall|paroi|cliff', 16]]) },
  { path: 'visual.nature.sky-atmosphere.cloud-sea', topicBoosts: ['volumetric-clouds'], signals: terms([['2D Clouds|轻量 2D 程序云|屏幕空间云遮罩|2D noise cloud mask|2D procedural clouds', 124], ['Toon Cloud|2D 卡通云层|平面插画云带|toon cloud parallax layers', 124], ['Cloudy spikeball|云状 spikeball 体积球|spike envelope density cloud ball|cloudy volume sphere', 124], ['Tiny Clouds|极短体积云海|code golf tiny clouds|noise texture volumetric clouds', 124], ['Cheap Cloud Flythrough|低成本云层穿飞|噪声密度云内飞行|cheap cloud flythrough|non-SDF cloud density accumulation', 124], ['enlightened dark cloud|解析薄层云透射实验|薄层散射云壳诊断|thin shell cloud transmittance|perturbed cloud sphere', 124], ['textured ellipsoids|椭球假体积云团|Gardner textured ellipsoid cloud|fake hypertexture ellipsoid cloud', 124], ['Cloudy Shapes|形状驱动体积云|云环体积雕塑|shape driven volumetric cloud|torus cloud sculpture', 124], ['Photoreal Clouds|云体多次散射|随机路径追踪云层|photoreal volumetric clouds|cloud multiple scattering', 124], ['Cloud raymarching|教学型体积云团|体积云 marcher|beginner cloud raymarching|density cloud sample', 124], ['Volume raycasting|基础体积云烟|米黄色体积云团|basic volume raycasting cloud|fixed-step volume cloud', 124], ['Structured Vol Sampling|黄昏云海结构化采样|体积内云层采样稳定性|structured volume cloud sampling|camera in volume cloud sea', 124], ['Horizon Clouds|地平线体积云|大气球壳云层|horizon volumetric clouds|atmosphere sphere clouds', 124], ['^Clouds$|Cloud Ten|^Storm\\n|Volumetric clouds|VOLUMETRIC CLOUD|Volumetric cloud|写实体积云|有限高度云层|体积 raymarch 云|云海飞行镜头|体积风暴云|风暴云墙|单体体积云|球形包围体体积云|完整体积云 atlas 管线', 118], ['月光星空体积云|月光云层|moonlit clouds?|starry night sky with moonlit clouds', 74], ['云层|云海|云雾|cloud|clouds|cloudy', 24]]) },
  { path: 'visual.nature.sky-atmosphere.fog-mist', topicBoosts: ['volumetric-clouds'], signals: terms([['Chill Smoke Orb|短小的单 pass 体积烟雾球|程序密度场烟雾 orb|procedural smoke orb|compact volumetric smoke', 124], ['Mist by Ohno|4KB demo 暗色雾状隧道|phantom mode mist raymarch|demoscene mist tunnel', 124], ['Another Cloudy Tunnel 2|蓝白云雾隧道|噪声密度云洞|cloudy tunnel fog passage|density tunnel cloud', 124], ['Xyptonjtroz|外星尘雾地表|低采样体积尘雾|alien dust fog landscape|volumetric dust storm', 124], ['smoke columns|体积烟柱|procedural smoke columns|domain distortion smoke|白灰烟柱', 124], ['Dry ice 2|dry ice|干冰雾|贴地体积雾|ground fog|low fog|Chimera.s Breath|2D fluid smoke|smoke plume|彩色烟雾|烟雾流体|流体烟雾|plume', 96], ['雾|烟霾|薄雾|fog|mist|haze|smoke', 16]]) },
  { path: 'visual.nature.sky-atmosphere.sunset', signals: terms([['Sunset \\[280\\]|极短代码的日落云带|抽象夕阳|code-golf sunset|sine turbulence sunset band', 124], ['日出|日落|夕阳|sunset|sunrise|dawn|dusk', 18]]) },
  { path: 'visual.nature.sky-atmosphere.aurora', signals: terms([['Auroras|Aurora Explorer \\[re\\]|全程序极光|极光薄帘幕|北极光夜景|aurora shader|aurora curtain', 124], ['极光|aurora', 28]]) },
  { path: 'visual.nature.sky-atmosphere.atmospheric-scattering', topicBoosts: ['volumetric-clouds'], signals: terms([['生产天空|天空 LUT|大气 LUT|大气散射|Hillaire|SkyAtmosphere|sky-view LUT|transmittance LUT|multiple-scattering LUT|Rayleigh|Mie|ozone|atmosphere rendering|atmosphere|atmospheric|sky rendering', 82]]) },
  { path: 'visual.nature.fire-smoke', topicBoosts: ['space-energy'], signals: terms([['Campfire at night|campfire|篝火|火堆|夜间篝火|火坑|木柴火焰|体积火焰|volumetric fire', 118], ['火焰|烟火|fire|flame|sparks?', 34]]) },
  { path: 'visual.nature.vegetation.forest', signals: terms([['Rainforest|程序化山地雨林渲染器|山地雨林|远景树冠|rainforest landscape|distant tree canopy', 124], ['fractal trees gif|绿色有机分形树|分形植物体积|fractal vegetation volume|organic fractal trees', 124], ['森林|树林|forest|tree|trees', 18]]) },
  { path: 'visual.nature.vegetation.grass', signals: terms([['English Lane|英式乡间小路|绿篱草地乡村场景|English country lane|hedgerow rural lane', 124], ['Green Field Diorama|绿色地块 diorama|stylized SDF diorama|玩具草地地块|SDF 小场景草地', 124], ['Rolling hills|低机位草坡|绿色草坡|草叶体积|rolling grass hills|grass blades', 124], ['草地|草|grass|blade', 18]]) },
  { path: 'visual.nature.vegetation.plants-flowers', signals: terms([['Echeveria II|程序多肉|多肉莲座花|phyllotaxis SDF|succulent rosette|叶序', 124], ['植物|花|花朵|plant|flower|flora', 18]]) },
  { path: 'visual.cosmic-sci-fi.stars-galaxy', topicBoosts: ['space-energy'], signals: terms([['Cosmic \\[256 Chars\\]|256 字符级别的彩色宇宙轨道|彩色宇宙轨道盘|code-golf orbital disc|orbital arcs', 124], ['Dying Universe|黑暗宇宙点光舞台|弹跳星点反射地面|analytical star point reflective ground', 124], ['Cartoon Galaxy|交互式体积卡通星系|螺旋臂星系盘|cartoon spiral galaxy|interactive volume galaxy', 124], ['Interstellar|廉价星场穿越|网格步进星点隧道|warp speed starfield|grid stepped star tunnel', 124], ['galaxy3|Rotating galaxy|M51|logarithmic spiral|density wave|星系密度波|对数螺旋星系|二维旋涡星系', 120], ['galaxy spirals|density wave|tilted bounding ellipses|ellipmod|星系旋臂|银河旋臂|星系密度波|椭圆密度场', 78], ['星空|星系|银河|starfield|stars?|galax|cosmic', 24]]) },
  { path: 'visual.cosmic-sci-fi.nebula', topicBoosts: ['space-energy'], signals: terms([['Simplicity Galaxy|音乐响应的分形星云|简单分形星云|fractal nebula background|music reactive galaxy nebula', 124], ['星云|nebula', 28]]) },
  { path: 'visual.cosmic-sci-fi.planet-moon', topicBoosts: ['space-energy'], signals: terms([['小地球|玩具星球|程序行星|行星|地球|星球|卫星|月亮|tiny planet|earth-like|planet|earth|moon|saturn', 54]]) },
  { path: 'visual.cosmic-sci-fi.black-hole-gravity', signals: terms([['Singularity \\[381\\]|381 字符 code-golf 黑洞|公式黑洞意象|log-polar blackhole formula|formula blackhole', 124], ['Kerr Newman Black Hole|Kerr-Newman 黑洞|广义相对论黑洞渲染器|Kerr Newman spacetime renderer|relativistic accretion disk', 124], ['Gargantua With HDR Bloom|Gargantua 黑洞|引力透镜黑洞|吸积盘 HDR bloom|Interstellar black hole', 124], ['黑洞|引力|black.?hole|gravity|gravitational', 20]]) },
  { path: 'visual.cosmic-sci-fi.spacecraft-structure', signals: terms([['飞船残骸|飞船坠毁|坠毁飞船|太空飞船|飞船|太空结构|crashed spaceship|spacecraft wreck|spaceship|spacecraft|starship|space station', 72]]) },
  { path: 'visual.cosmic-sci-fi.energy-laser-plasma', topicBoosts: ['space-energy'], signals: terms([['Outline #1: Voxel tunnel|体素隧道|高速穿越彩色体素隧道|voxel tunnel DDA|colored voxel tunnel', 124], ['Dark Transit|暗蓝色低科技隧道|低步数隧道 raymarch|dark transit tunnel|code-golf tunnel orb glow', 124], ['Hex marching|霓虹六边形隧道|多层透明平面蜂窝通道|neon hex layered plane tunnel', 124], ['Full Spectrum Cyber|赛博蜂巢通道|粉紫六边形科幻隧道|cyber hex tunnel|single bounce reflection cyber tunnel', 124], ['HellCarting|地狱矿车红橙隧道|压缩 raymarch 地狱通道|hell cart tunnel|red demoscene tunnel', 124], ['Magic Particles Multi-Pass|魔法粒子彩色拖尾|反馈粒子星芒光迹|magic particles feedback trail|sparkle particle VFX', 124], ['Magnetismic|磁场感体积等离子|扭曲磁场能量团|inverted volume plasma|magnetic field plasma volume', 124], ['Flying into digital tunnel|数字隧道|高速飞入数字隧道|repeated box digital tunnel|digital tunnel|科技穿梭通道', 124], ['Dynamical Flame|flaming dynamical system|Lightsaber Duel|lightsaber|light saber|光剑|动态火焰|火焰动力系统|Type 2 Supernova|supernova|remnant|Lava blaster|Volumetric 3D fluid|熔岩|岩浆|体积爆炸|超新星|超新星残骸|体积流体|volumetric 3D fluid', 90], ['爆炸|火焰|volumetric explosion|explosion|能量|激光|等离子|闪电|energy|laser|plasma|lightning|electric|fire|flame|lava', 36]]) },
  { path: 'visual.material-object.glass-crystal-gem', signals: terms([['Playing marble|玻璃弹珠|大理石球 shader|封闭透明球体里的体积纹理|transparent marble sphere|internal volume marble', 124], ['Perspex Web Lattice|红蓝透明塑料晶格|二阶 Voronoi perspex 高度场|reflective perspex web lattice', 124], ['Let.s self reflect|多面体镜盒|透明自反射多面体|polyhedral mirror box|closed SDF internal reflection', 124], ['Saturday weirdness|旋转透明超二次体|霓虹玻璃圆角方块|superquadric glass block|reflective rounded cube', 124], ['Ray Marching Experiment n°35|贴图位移折射球|半透明凝胶位移球|displaced refractive SDF sphere|glossy translucent sphere', 124], ['Cosmic Marble|透明宇宙弹珠|折射 marble blob|transparent marble blob|refraction cosmic marble', 124], ['Transparent Lattice|半透明晶格|玻璃迷宫|transparent lattice|point lit transparent lattice|透明方管晶格', 124], ['Shuffle box|透明盒体色散|玻璃盒折射|multi-bounce refraction box|SDF glass dispersion', 124], ['Refraction \\+ post proc|透明玻璃环|实时 SDF 折射|Beer 吸收玻璃|refractive torus sphere', 124], ['2015/12/12|透明二十面体外壳|单次折射多面体|refractive icosahedron shell|发光网格折射参照', 124], ['Fast Thin-Film Interference|薄膜干涉泡泡|彩虹薄膜球泡|肥皂泡式彩虹干涉|thin-film interference', 124], ['Traced Tunnel|反射方形隧道|玻璃砖隧道|粗糙反射隧道|reflective tunnel', 124], ['假玻璃|玻璃状|玻璃材质|透明介质|玻璃球|色散折射|酒液|反射折射|glassy|glassy field|glass|crystal|gem|diamond|jewel|chromatic dispersion', 68]]) },
  { path: 'visual.material-object.metal-pbr', topicBoosts: ['lighting-materials'], signals: terms([['Old watch \\(IBL\\)|PBR 怀表静物|金属怀表 IBL|old watch IBL|metallic pocket watch', 124], ['Fake glints|伪微闪材质|珠光亮片材质|noisy anisotropic highlights|fake glints material', 124], ['PBR材质|材质球|Disney BRDF|\\bPBR\\b|\\bBRDF\\b|\\bGGX\\b|roughness|metallic|金属|金属感|metal|\\bgold\\b|\\bsilver\\b', 38]]) },
  { path: 'visual.material-object.wax-skin-sss', signals: terms([['Subsurface lattice|subsurface lattice|fake subsurface scattering|pseudo-organic|有机 lattice|有机网格|半透明网格|次表面网格|伪有机材质|\\bsss\\b', 74], ['蜡质|皮肤|次表面|skin|wax', 30]]) },
  { path: 'visual.material-object.liquid-slime-gel', signals: terms([['MetaHexaBalls|粉紫 glossy metaball 团块|hexa ball 隐式体融合|metaball-like glossy blobs', 124], ['Metaballs - Quintic|quintic metaballs|融合软球|软球融合|bounded metaballs|implicit field', 124], ['Goo|\\bgoo\\b|半透明黏液|黏液材质|soft goo|slime material', 118], ['水元素|水体角色|透明水体|水构成|水人|假流体高度场|液体高度场|反馈高度场|油膜|油墨|高黏度|凝胶|黏液|液体|water elemental|water humanoid|\\bslime\\b|\\bgel\\b|\\bliquid\\b|liquid toy', 82]]) },
  { path: 'visual.material-object.fabric-cloth', signals: terms([['curtain and ball|cloth simulation|cloth GPGPU|fabric|curtain|布料|织物|布帘|帘布|软体布料|弹簧布料', 116]]) },
  { path: 'visual.material-object.mechanical-device', signals: terms([['Fidget Cube|折叠玩具方块|SDF fidget cube|多部件折叠玩具|cubemap 光照玩具', 124], ['Piano|室内钢琴|立式钢琴|SDF hard-surface piano|procedural piano interior', 124], ['超音速车|车辆|赛车|汽车|跑车|LED屏|LED 屏|像素屏|音频驱动 LED|pixelScreen|pixel screen|机械|齿轮|活塞|装置|电视|显示器|Thrust SSC|supersonic car|race car|vehicle|\\bcar\\b|crt television|crt monitor|monitor|display device|gear|mechanical|piston|machine|device', 54]]) },
  { path: 'visual.material-object.cables-tubes', signals: terms([['cables2|极坐标多股线束|多股电缆|多管线束|polar cable bundle|cable bundle|many-tube minimum distance', 124], ['线缆|管束|电缆|cables?|tube bundle', 34]]) },
  { path: 'visual.material-object.geometric-sculpture', signals: terms([['Just another cube|蓝色发光圆角立方体|superquadric cube distance glow|compact glowing rounded cube', 124]]) },
  { path: 'visual.material-object.voxel-block-world', signals: terms([['Voxel Edges|体素边缘检测 shader|体素方块世界|橙色体素轮廓|voxel edges|voxel block terrain', 124]]) },
  { path: 'visual.material-object.props-still-life', signals: terms([['AsciiArt Teapot|Utah teapot SDF|红色茶壶 SDF|code-golf teapot model|compressed SDF still life prop', 124], ['茶壶|杯子|花瓶|奖杯|静物|器物|道具|teapot|cup|vase|trophy|still life|prop object', 34]]) },
  { path: 'visual.material-object.architecture-city-interior', signals: terms([['Ancient Temple|分形古代神庙长廊|无限寺庙走廊|fractal temple corridor|ancient temple hallway', 124], ['Glow City|程序城市夜景|网格 DDA 发光城市|grid DDA city|glowing procedural city', 124], ['建筑|城市|室内|走廊|房间|拱门|柱子|architecture|\\bcity\\b|building|\\broom\\b|corridor|temple|castle|\\barch(?:es)?\\b|pillar', 38]]) },
  { path: 'visual.organic-character.human-face', signals: terms([['Selfie Girl|复杂的程序化角色 SDF shader|自拍女孩|SDF 肖像|programmatic character portrait|procedural selfie girl', 124], ['Ishigami Kouko|程序漫画角色|黑白漫画半身像|programmatic anime portrait|manga character portrait', 124], ['Terminator|终结者半脸|红眼半脸肖像|Terminator portrait|compressed portrait', 124], ['人物|人脸|人头|\\bhuman\\b|\\bperson\\b|\\bface\\b|\\bhead\\b|portrait|\\bgirl\\b|\\bboy\\b', 26]]) },
  { path: 'visual.organic-character.eye-iris', signals: terms([['Beautypi|程序化虹膜|2D procedural iris|procedural iris shader|极坐标虹膜|虹膜 logo|iris layering', 124], ['\\[SH18\\] The Eye|程序化眼部特写|procedural eye close-up|eye close-up shader', 118]]) },
  { path: 'visual.organic-character.creature-animal', signals: terms([['Happy Jumping|软体卡通角色动画|跳跃软体角色|squishy cartoon SDF character|happy jumping character', 124], ['Snail|程序化微距自然场景|蜗牛身体|螺旋壳体|procedural snail|snail macro scene', 124], ['Fur Distance Field|毛绒球距离场|SDF 表面毛发壳|furry distance field sphere|fur shell density', 124], ['Volumetric Stanford Bunny|体积 Stanford Bunny|半透明兔子体积|volumetric bunny|voxel bunny', 124], ['tardigrade|水熊虫|程序化水熊虫|ellipsoid tardigrade|soft-body micro animal', 124], ['Puffy|SDF 河豚角色|卡通河豚|pufferfish creature|underwater pufferfish', 124], ['Mike|单眼绿色怪物|SDF 卡通怪物角色|Mike Wazowski-like character|one-eyed monster SDF', 124], ['Ladybug|瓢虫|程序瓢虫|SDF ladybug|macro ladybug', 124], ['Robin|知更鸟|SDF 小鸟|程序化知更鸟|procedural robin', 124], ['Kirby Jump|SDF 卡通角色|卡通角色静帧|Kirby 跳跃|cartoon character SDF', 124], ['Insect|程序化昆虫|昆虫动画|无状态生物动画|六足|六条腿|two-segment IK|Monster|活物动画', 120], ['Elephant|procedural elephant|象群|大象|小象', 76], ['动物|怪物|生物角色|猫|蜗牛|creature|animal|dragon|fish|rabbit|fox|kitty|kitties|furball|snail|monster|insect', 26]]) },
  { path: 'visual.organic-character.cell-biological', signals: terms([['Mycorrhizae \\[294\\]|菌丝隧道|菌丝根网|mycorrhizae density tunnel|fungal root web', 124], ['Tissue|粉色组织管道|纹理切片伪体积组织|texture-driven pseudo volume tissue tunnel', 124], ['hypertexture - trabeculum 2|骨小梁体积纹理|多孔材料 hypertexture|trabeculum hypertexture|porous organic volume', 124], ['^Cell\\n|音乐反应细胞管线|音频驱动有机细胞管线|music reactive cell tubes|audio driven organic tube network', 124], ['Bacterium|显微镜细菌|胶囊状细菌阵列|SDF bacterium|organic capsule microbes', 124], ['Entangled Vines|纠缠藤蔓管网|有机管网隧道|entangled vine structure|mutated lattice vines', 124], ['Radiolarian #3|放射虫多孔骨架|radiolarian shell|icosahedron folded organism shell|硅质生物壳', 124], ['Root Sanctum|根系圣所|分形根系洞穴|root cave tunnel|organic root sanctum', 124], ['Quadratic Bezier - distance|有机藤蔓|软管|曲线软管|Bezier 软管|三维有机曲线', 118], ['细胞|血管|有机结构|\\bcell\\b|biological|organic|organism|vessel|vein', 42]]) },
  { path: 'visual.organic-character.skeleton-motion', signals: terms([['On the salt lake|SDF 人物步行动画|关键帧骨架徒步角色|procedural walking character|SDF hiker walk cycle', 124], ['骨骼|动作|舞蹈|mocap|skeleton|bone|animation|humanimation|dance', 30]]) },
  { path: 'visual.abstract-pattern.fractal', topicBoosts: ['fractal-folding'], signals: terms([['Remnant X|Mandelbox 分形飞行|分形机械飞行场景|分形残骸峡谷|Mandelbox remnant canyon', 124], ['fractal pyramid|短小空间折叠分形|紫蓝分形拱门|folded fractal pyramid|glowing fractal arch', 124], ['Fractal Audio 01|麦克风驱动的三次 Julia 分形|audio reactive Julia fractal|mic Julia fractal', 124], ['Simplicity|极简分形场 shader|反演折叠分形场|inversion fractal field|formula texture energy cloud', 124], ['fractal pulse|灰度有机 KIFS 分形团块|AO-only organic fractal morphology|KIFS Julia fractal pulse', 124], ['Path to the colorful infinity|彩色分形层叠飞行|4D inversion fold layer stack|colorful fractal pseudo flight', 124], ['mandelbrot orbit trap periods|Mandelbrot orbit trap 周期可视化|orbit trap period visualization|Mandelbrot trajectory history encoding', 124], ['Mandelbrot Pattern Decoration|Mandelbrot 分形装饰纹样|escape fractal pattern UV|decorative Mandelbrot lace pattern', 124], ['Inside the mandelbulb II|玻璃 Mandelbulb 内外壳|Mandelbulb inside shell|transparent Mandelbulb distance estimator', 124], ['Mandelbulb - derivative|Mandelbulb 分形雕塑|解析导数 Mandelbulb|Mandelbulb analytic distance estimator|orbit trap Mandelbulb', 124], ['Mandelbrot - distance|Mandelbrot distance estimation|黑白 Mandelbrot 距离场|复导数距离估计|continuous Mandelbrot distance', 124], ['Mandelbrot - smooth|Mandelbrot 平滑迭代|smooth iteration count|escape-time Mandelbrot|蓝色 Mandelbrot 外场', 124], ['Angels|雾中折叠羽翼|IFS 折叠群体|folded wing swarm|abstract angels', 124], ['Alexander horned sphere zoom|Alexander 角球体|递归角球体缩放|recursive horned sphere|bit stack topology', 124], ['Julia - Quaternion 3|四元数 Julia 分形|quaternion Julia sculpture|orbit trap Julia|受限授权分形雕塑', 124], ['Menger Journey|Menger 海绵建筑|Menger/KIFS 分形飞行|分形城市旅程|Menger sponge journey', 124], ['Fractal Land|Fractal Cartoon|DE edge detection|Amazing Surface|卡通化分形飞行|分形卡通隧道', 118], ['Fractal Explorer|fractalexplorer|可漫游分形世界|交互式分形空间|Kleinian|Apollonian', 96], ['分形|fractal|mandel|julia|menger|apollonian|kleinian', 20]]) },
  { path: 'visual.abstract-pattern.kaleidoscope-mirror', signals: terms([['Creation by Silexars|极简 demoscene 风格的抽象光学|中心彩虹环|镜像光斑|RGB 色散|demoscene optical symmetry', 124], ['Truchet \\+ Kaleidoscope FTW|Truchet 万花筒曼陀罗|多层 Truchet 镜像图案|Truchet kaleidoscope mandala', 124], ['万花筒|镜像|kaleidoscope|mirror|symmetry', 18]]) },
  { path: 'visual.abstract-pattern.tiling-voronoi', topicBoosts: ['patterns-geometry'], signals: terms([['Weird Truchet|log-polar Truchet 螺旋图案|彩色 Truchet 拼块隧道|decorative Truchet tile grammar', 124], ['Raymarched Hexagonal Truchet|六边形 Truchet 浮雕|hex Truchet relief|2D pattern height map relief', 124], ['Poincare Disc Animation|Poincare disc|Poincare 圆盘|双曲平铺|圆反演平铺|反演群|Tilings|Coxeter triangle group tiling|triangle group tilings|Coxeter|非欧 tiling|GCLH \\[Commented\\]|SDF 地砖|红黑地砖', 124], ['UV Mapping Truchet Tiles|Truchet 管段|曲面上的图案映射|Truchet Tube UV|truchet tube|truchet tiles', 118], ['平铺|truchet|voronoi|tiling|tiles?|cellular|hex', 18]]) },
  { path: 'visual.abstract-pattern.spherical-geodesic', topicBoosts: ['patterns-geometry'], signals: terms([['Geodesic tiling|基于二十面体折叠的球面测地线铺砖|球面测地线铺砖|二十面体对称域折叠|geodesic sphere tiling|icosahedron folding sphere', 124]]) },
  { path: 'visual.abstract-pattern.gradient-field', signals: terms([['Glossy Gradients|极简迭代余弦渐变|公式渐变|余弦调色背景|procedural gradient field|iterative cosine glossy gradient', 124]]) },
  { path: 'visual.abstract-pattern.particle-sprites', signals: terms([['^Bubbles\\b|^Soap bubbles 2D\\b|极简二维气泡动画|无状态 2D 程序粒子|彩色半透明圆形气泡|bubble particles|2D bubble sprites|stateless bubble particles', 124]]) },
  { path: 'visual.abstract-pattern.grid-rhythm', topicBoosts: ['patterns-geometry'], signals: terms([['tiles, interesting patterns|旋转 tile pattern|动态 checker tile pattern|grid tile coordinate experiment|fract floor tile wave', 124], ['Pretty Hip|极简 2D 菱形方格动效|菱形方格|网格节拍图案|rotated cell distance|fract grid rhythm|minimal 2D grid rhythm', 124]]) },
  { path: 'visual.abstract-pattern.layered-paper', signals: terms([['Origami \\[318\\]|软阴影纸片 shader|圆角彩色方片|layered rounded-square shading|compact 2D paper cards|soft paper shading', 124]]) },
  { path: 'visual.abstract-pattern.polar-spiral-ribbon', topicBoosts: ['patterns-geometry'], signals: terms([['rosace 3c|短代码极坐标花结|极坐标公式族|polar formula ribbon|rosace pattern', 124], ['Segmented spiral whirlpool|极坐标分段 SDF 漩涡|发光点阵螺旋|polar segmented rounded-box whirlpool|segmented spiral SDF', 124]]) },
  { path: 'visual.abstract-pattern.density-field', signals: terms([['Topologica|低频噪声密度场可视化|噪声零交叉发光体积|noise zero-crossing amplification|emissive density-field visualization', 124]]) },
  { path: 'visual.abstract-pattern.iterative-warp-field', signals: terms([['70s Melt|正弦迭代 warp 的迷幻色场|迭代屏幕空间坐标 warp|psychedelic iterative warp color field|sine iterative warp', 124], ['Iterations - inversion 2|纯 2D 螺旋反演迭代|2D 螺旋反演纹理|spiral inversion iteration texture|iterative coordinate inversion', 124]]) },
  { path: 'visual.abstract-pattern.plane-slices', signals: terms([['Starry planes|星形平面隧道|平面切片隧道|半透明星形片|plane marching alpha slices|star SDF tunnel', 124]]) },
  { path: 'visual.abstract-pattern.geometry-array', topicBoosts: ['patterns-geometry'], signals: terms([['A Spiral of Circles|白色圆点螺旋阵列|phase offset circle spiral|minimal spiral circle SDF animation', 124], ['Spiraled Layers|螺旋层片阵列|参数化 SDF 卷层|spiral SDF layered array|paper roll geometry field', 124], ['Circle pattern|双层 superellipse 网格|交错圆角方形程序图案|superellipse staggered grid pattern', 124], ['Octagrams|八角星发光晶格|周期 SDF box 纹样|octagram arabesque SDF glow grid', 124], ['Inside the torus|torus 内壁 gyroid 管腔|粉紫抽象环管内壁|inside torus gyroid tube|abstract torus interior', 124], ['Ring Twister|2D 极坐标扭转环带|伪 3D 分段圆环|polar ring twister|pseudo 3D twisted ring', 124], ['[4k] The vanishing of Ashlar|The vanishing of Ashlar|Ashlar 几何重构|PC 4k intro 几何演出|demoscene path traced intro|八面体盒体几何演出', 124], ['Repelling|解析球体排斥|纹理球体堆叠|repelling spheres|pairwise separation spheres', 124], ['Shaderdough|彩色二十面体面团|icosahedron folding dough|拓扑扭转多面体|soft polyhedron sculpture', 124], ['More spheres|解析 path tracer 彩球|大量彩色球体|random sphere field|colored spheres path tracer', 124], ['Shiny sphere lights|3x3x3 高光球阵列|解析球面光阵列|sphere light array|27 spheres lighting demo', 124], ['Maze Lattice|三维迷宫晶格|随机方管 lattice|maze lattice tunnel|hex Truchet lattice', 124], ['A lot of spheres|大量球体 DDA|规则网格球场|grid-accelerated sphere field|moving sphere lights', 124], ['Icosahedron twist|二十面体局部 twist|多顶点旋涡多面体|icosahedron vertex twist|spidroball polyhedron', 124], ['My First Shader Sound|环形音序器|节拍驱动的几何脉冲|BPM 驱动重复 hex 几何|重复 hex 几何的呼吸动画', 118], ['2D SDF Quadtree Prisms|quadtree 方格棱柱|方形棱柱迷宫|quadtree prism|quadtree prisms|程序建筑/抽象结构', 118], ['几何阵列|几何|geometry|lattice|grid|array|polyhedron|primitive', 14]]) },
  { path: 'visual.abstract-pattern.topology-4d', topicBoosts: ['patterns-geometry'], signals: terms([['Trippy Triangle|彩色不可能三角|Penrose triangle fixed camera illusion|impossible triangle SDF poster', 124], ['tm gyroid 2|双 gyroid 周期曲面|TPMS 管状空间|gyroid periodic surface|TPMS tunnel', 124], ['Impossible Ring|不可能环|左右反向分段圆环错觉|impossible ring illusion|split screen ring paradox', 124], ['Bubble rings|Clifford torus|inverseStereographic|stereographic projection|4D torus|4D Clifford|高维几何|拓扑泡泡|反立体投影|克利福德环面', 116]]) },
  { path: 'visual.abstract-pattern.flow-field-lines', topicBoosts: ['simulation-fluid'], signals: terms([['The Universe Within|音乐响应的抽象网络飞行|cell hash 节点网络|多层视差线网|music reactive node network|abstract line network flythrough', 124], ['Discoteq 2|极简发光线条 shader|smoothstep 发光曲线|舞池灯光轨迹|minimal smoothstep glow curve', 124], ['Glowing Fibers|黑白发光纤维束|plane-intersection fiber raycasting|livecoding glowing fiber field', 124], ['Colored lines|2D IFS 空间彩色线束|fold count colored line bundle|IFS raymarched colored lines', 124], ['Neuron proximitors|音频驱动神经点线网络|最近邻发光关系图|audio reactive neuron graph|nearest neighbor line network', 124], ['Sinuous|fake fluid particle flow|noise angle field|粒子拖尾|丝状流线|流线|场线|轨迹丝线|流体丝线', 118]]) },
  { path: 'visual.abstract-pattern.simulation-field', topicBoosts: ['simulation-fluid'], signals: terms([['Multistep Fluid Simulation|二维不可压流体|压力投影流体|条纹密度尾流|fluid solver test', 124], ['Sand Rain|反馈 buffer 粒子雨|稀疏沙粒雨|video-modulated sand rain|gather-based particle transport', 124], ['expansive reaction-diffusion|反应扩散|Turing Pattern|形态扩张|细胞泡沫|reaction.?diffusion simulation', 120], ['Lattice Boltzmann|LBM|四方向分布|格子 Boltzmann|坐标场 advection|抽象流体|流体场可视化|数值场可视化|被流体扭曲的图像', 118]]) },
  { path: 'visual.abstract-pattern.noise-texture', topicBoosts: ['procedural-noise'], signals: terms([['Taste of Noise 7|有机噪声形态实验|抽象有机噪声形态|organic SDF noise morphology|folded organic texture', 124], ['Sphere FBM|多尺度球场多孔 SDF 块体|合法 SDF 多孔材质|sphere-field fBM porous SDF block', 124], ['Vorocracks marble|Voronoi 裂纹 marble 纹理|FBM 扭曲裂纹材质|Voronoi crack marble texture', 124], ['Warping - procedural 2|domain warping texture|液态纸纹|流体大理石纹理|噪声驱动噪声', 124], ['Analytic Normals 3D|3D value noise 解析法线|噪声体|程序噪声切出来的 3D 云石|noise derivatives|analytic noise normals', 118], ['Satin Flow|single pass CFD|FFT Fluid|曲率驱动流动|流动纹理|流体纹理|数值纹理|颜料场|染料场|自平流颜色场|频域流体|FFT 频域|烟雾流场|纤维状流场|CFD|curvature-driven advection|fluid texture|dye field|self-advection|spectral fluid|frequency-domain fluid', 60], ['噪声纹理|程序纹理|noise texture|procedural texture|fbm|domain warp', 16], ['反应扩散|reaction.?diffusion', 22]]) },
  { path: 'visual.abstract-pattern.glow-neon-abstract', topicBoosts: ['space-energy'], signals: terms([['Stormy Torus|透明环面风暴体积|code golf volumetric storm torus|storm in a torus glow', 124], ['Synthwave song|完整 GPU synthwave 音画|紫粉透视网格太阳|synthwave grid sun audiovisual', 124], ['Ribbons|音乐驱动霓虹 ribbon|霓虹色曲线轨迹|music ribbons|frequency driven glowing ribbons', 124], ['[SIG2014] - Total Noob|Total Noob|极坐标色相环|彩色光环|polar hue ring|beginner glow ring', 124], ['NEON LOVE|霓虹心形|Bezier 霓虹|粉蓝心形笔划|neon heart', 124], ['发光抽象|霓虹|glow|neon|abstract|orb|vortex', 15]]) },
  { path: 'visual.postprocess-media.blur-dof-bokeh', signals: terms([['Bokeh Paralax|Bokeh Parallax|程序化 2D bokeh 背景|cell-random glow circles|faux-parallax bokeh background', 124], ['Bokeh blur|解析几何散景景深|投影立方体 bokeh 积分|analytic polygon bokeh depth of field', 124], ['Camera Obsession #1|相机散景星芒粒子|薄透镜 circle of confusion|bokeh diffraction particle camera|circle of confusion starburst', 124], ['post: bokeh blur, octagon 4pass|八边形 bokeh blur|四 pass 八边形散景|octagon bokeh blur|multipass octagon aperture', 124], ['Unstable Universe|电影化多 pass 后处理|SDF 场景景深径向模糊色差|cinematic multipass DOF radial blur', 124], ['Blurry Spheres|六边形球阵景深|cone tracing 景深|hex grid blurry spheres|single pass cone tracing DOF', 124], ['Motion Blur Visualization|六列运动模糊教学|shutter integration demo|红圆时间积分|temporal sampling visualization', 124], ['Full Scene Radial Blur|全场景径向模糊|god rays 后处理|screen-space radial blur|径向采样拖影', 124], ['Three Pass DOF Example|三 pass 景深|defocus alpha|multi-pass DOF blur|反射球景深测试场', 124], ['One Sample Blur|一次采样 blur|硬件双线性 2x2 box blur|self-feedback blur|采样坐标 blur 教学', 124], ['Analytical Motionblur 3D|解析 3D 运动模糊|moving sphere coverage|shutter-time intersection|时空求交运动模糊', 124], ['Gaussian Blur|视频高斯模糊|11x11 Gaussian blur|single-pass convolution|separable blur 教学', 124], ['Analytic Motionblur 2D|解析 2D 运动模糊|swept disk motion blur|时间覆盖率拖影', 124], ['Bokeh disc|黄金角圆盘散景|圆盘 bokeh|golden-angle bokeh|bokeh gather blur', 124], ['模糊|景深|散景|blur|gaussian|bokeh|dof|depth of field', 20]]) },
  { path: 'visual.postprocess-media.bloom-glow', signals: terms([['edge glow|视频 Sobel 边缘辉光|luma Sobel edge glow|single-pass video edge glow', 124], ['Light rays|2D 屏幕空间光束|蓝绿色 god rays 函数|screen-space light rays|2D godray overlay', 124], ['Simpler dither godrays|屏幕空间 god rays|径向采样光束|bufferless god rays|dithered radial light shafts', 124], ['Buffer pass bloom|buffer atlas bloom|多尺度 bloom 管线|HDR 源图 bloom atlas|后处理 bloom pipeline', 124], ['bloom|glow|辉光|光晕', 18]]) },
  { path: 'visual.postprocess-media.crt-vhs-glitch', signals: terms([['Hex Glitch|六边形故障干扰 shader|hex tiling glitch|screen-space hex glitch|video interference bloom', 124], ['Glitch transform|对象感知 glitch|SDF 多面体 morph glitch|object-aware glitch|screen-space block swap', 124], ['mpeg artifacts|MPEG 坏块视频故障|block-level video glitch|RGB offset compression artifacts', 124], ['CRT|VHS|VCR|故障|glitch|scanline|old screen|rgb shift', 20]]) },
  { path: 'visual.postprocess-media.watercolor-sketch-stylization', signals: terms([['Umbrellar|2D SDF 雨伞插画|扁平雨伞图层插画|umbrella SDF illustration|flat umbrella drawing', 124], ['Lover|纸面曲线|情人节心形线条|paper curve drawing|heart force line', 124], ['Brush Experiment 3|书法笔刷|水墨笔刷|ink brush|brush stroke|paper bleed|宣纸|笔触', 124], ['视频输入后处理|手绘|素描|线稿|方格纸|铅笔|炭笔|水彩|风格化|watercolor|sketch|stylization|paint|ink|drawing|drawings', 46]]) },
  { path: 'visual.postprocess-media.pixel-ascii-lofi', signals: terms([['Ascii Art|视频 ASCII 后处理|5x5 bitmask 字符|bitmap-to-ASCII|字符化视频滤镜', 124], ['像素|ASCII|低保真|pixel|ascii|lofi|8bit|8-bit', 18]]) },
  { path: 'visual.postprocess-media.color-tonemapping', signals: terms([['色彩校正|调色|tone.?map|tonemap|color grading|ACES|gamma', 16]]) },
  { path: 'visual.ui-game-education.font-text', topicBoosts: ['interaction-game-ui'], signals: terms([['字体|文字|\\bfont\\b|\\btext\\b|alphabet|\\bstring\\b|matrix rain|digital rain|代码雨|字符雨', 32]]) },
  { path: 'visual.ui-game-education.icon-interface', topicBoosts: ['interaction-game-ui'], signals: terms([['音频响应的抽象 I/O 可视化|I/O 方块雨|音乐频谱方块 UI|audio reactive I/O falling blocks|music driven UI blocks', 124], ['Heart - 2D|极坐标心形图标|heartbeat heart icon|2D heart formula shape', 124], ['Procedural Swords|像素剑生成器|像素风武器|程序化像素武器|pixel sword|procedural pixel art weapon|DawnBringer pixel palette', 124], ['Super Shader GUI 98|Win98 风格 GUI|shader 内 UI|窗口系统|HSV 色盘|shader-resident GUI', 124], ['Techno Song|唱盘合成器 UI|GPU techno 可视化界面|turntable synth UI|彩色 pad 与波形', 124], ['sound - acid jam|acid jam 合成器面板|GLSL Sound pass 合成器|电子乐合成器面板|synth control panel', 124], ['图标|界面|\\bUI\\b|\\bGUI\\b|\\binterface\\b|\\bmenu\\b|\\bbutton\\b|\\bpicker\\b', 18]]) },
  { path: 'visual.ui-game-education.game', topicBoosts: ['interaction-game-ui'], signals: terms([['Quake|第一人称|FPS|HUD|gameplay|小游戏|游戏|game|pac.?man|battle|chess|pong', 50]]) },
  { path: 'visual.ui-game-education.interaction-demo', topicBoosts: ['interaction-game-ui'], signals: terms([['Curved Surface Reflection|交互式 2D 曲面反射|2D 光线反射实验台|interactive curve reflection|2D ray simulator control points', 124], ['Input - Keyboard|Shadertoy 键盘输入纹理|键盘状态纹理|keyboard texture demo|direction key state visualizer', 124], ['The Chaos Factory|Box2D-lite|GPU 2D 刚体物理|rigidbody|rigid body|physics engine|interactive physics|冲量求解|刚体求解器', 120], ['交互探索器|几何探索器|交互工具|interactive explorer|explorer|tool|可交互几何|Wythoff explorer', 48], ['交互演示|interactive|keyboard|mouse|input', 15]]) },
  { path: 'visual.ui-game-education.perception-experiment', signals: terms([['Fovea detector|中央凹视觉范围|视觉感知实验|fovea detector|rotating-cross-field|perception test|peripheral vision', 124]]) },
  { path: 'visual.ui-game-education.tutorial-reference', signals: terms([['Da Rasterizer|手写极简 rasterizer|透明线框立方体教学|software rasterizer wireframe|screen-space line rasterization', 124], ['Tileable Perlin-Worley 3D|Perlin-Worley 噪声诊断面板|体积云密度资产通道图|Perlin Worley diagnostic panel|RGBA cloud shape texture viewer', 124], ['3d simplex noise|Simplex 噪声教学对照图|灰度噪声算法参考|3D simplex noise reference|simplex fBM comparison panel', 124], ['Input - Sound|Shadertoy 声音输入纹理|512x2 音频纹理契约|audio input contract|FFT waveform texture tutorial', 124], ['Fourier - interpolation|DFT 曲线插值|Fourier 曲线重建|Fourier curve reconstruction|离散点路径插值', 124], ['Cheap curvature|SDF 曲率可视化|曲率等值线|SDF Laplacian curvature|curvature-driven material mask', 124], ['2D SDF Toy|2D SDF 调试工具|距离场等值线|signed distance toy|2D sphere tracing visualizer', 124], ['Reservoir sampling|Reservoir AO|储层采样环境遮蔽|ReSTIR reservoir sample reuse|temporal spatial reservoir AO', 124], ['Raymarched Surface Displacement|纹理位移表面|raymarched texture displacement|triplanar distance displacement|纹理高度进入距离函数', 124], ['CoordSys - intersection|射线局部坐标系相交|disk 局部坐标|ray local coordinate intersection|intersectCoordSys', 124], ['Smoothsteps|smoothstep 家族函数|函数曲线与导数|smoothstep family|inverse smoothstep', 124], ['A faster triangle noise|triangle noise|随机分布可视化|直方图噪声分布|random distribution histogram', 124], ['SH - visualizer|球谐函数阵列|spherical harmonics visualizer|SH lobes|数学函数可视化', 124], ['Sphere - occlusion|解析球体环境遮蔽|半球可见性 AO|analytic sphere ambient occlusion|Monte Carlo vs analytic AO', 124], ['Linear To Hilbert|Hilbert 曲线重排|空间填充曲线教学|buffer reorder visualization|raster Hilbert 对照', 124], ['Fractal Texturing|fractal texturing LOD|多尺度纹理采样|textureGrad 三尺度混合|纹理 LOD 教学', 124], ['Fast edge detection|raymarch 内部描边|SDF toon edge|最小距离 edge detection|快速描边教学', 124], ['Photoshop blends|Photoshop 混合模式表|blend mode formula grid|图层混合公式库|25 种混合模式', 124], ['Sphere - projection|球体屏幕投影|解析投影椭圆|projectSphere LOD|屏幕覆盖面积教学', 124], ['Annotated Ray Tracing|注释版 ray tracing|三球一地面教学|deterministic ray tracer|shadow ray reflection 教学', 124], ['Pseudo Realtime Path Tracing|伪实时路径追踪|emissive tile room|narrow-cone path tracing|少样本 GI 教学', 124], ['2D Vector Field Flow|二维矢量场可视化|velocity buffer arrows|flow map debug|quiver plot 教学', 124], ['Light Propagation Volume|LPV 体素 GI|Cornell box GI|32\\^3 LPV|体素全局光照', 124], ['dithering: Color Banding Removal|色带消除诊断|dithering diagnostic panel|8-bit quantization banding|抖动对比板', 124], ['Texture Repetition V|纹理去平铺|texture de-tiling|random offset textureGrad|去重复贴图', 124], ['Bezier - Signed Distance|二次 Bezier SDF|Bezier signed distance|曲线等距线教学|closest point cubic roots', 124], ['Filtered grid \\(box, 2D\\)|程序网格过滤|box filtered grid|ray differentials grid|解析抗锯齿网格', 124], ['SDF Tracing Visualization|SDF tracing 教学图|sphere tracing 教学白板|安全半径与等值线|distance circle visualization', 124], ['Filtering procedurals|程序纹理过滤|ray differentials|footprint 过滤|procedural filtering lab', 124], ['Smooth HSV|平滑 HSV|HSV 转 RGB|颜色函数工具卡|smooth HSV-to-RGB', 124], ['Bandlimited Synthesis 1|程序函数解析带限|box-filtered cosine|带限余弦调色|bandlimited synthesis lab', 124], ['1D, 2D & 3D Value Noise|Value Noise 教学|1D 2D 3D value noise|维度递进噪声教材|hash-grid inspector', 124], ['Copper / Flesh|cubemap 体数据材质管线|volume-SDF cache|cubemap-as-3D-texture|体位移材质实验', 124], ['Hash without Sine|无 sine hash|hash11|hash44|算法验证图|左右分屏 hash 对比', 124], ['noise distributions|随机分布教学|uniform triangular Gaussian noise|直方图噪声分布|random-PDF inspector', 124], ['Palettes|cosine palette|余弦调色板|pal\\(t,a,b,c,d\\)|七条横向颜色带', 124], ['Path traced GI|path traced GI 黑屏预览|hit reprojection GI|GI-only temporal accumulation|Buffer B/C/D 分阶段', 124], ['Raymarching in Raymarching|sphere tracing 教学可视化|raymarching process visualization|步进圆球|debug gizmo', 124], ['Radiance Cascades 3D|3D Radiance Cascades|probe cubemap cache|radiance-cascade atlas debugger|黑白切片非目标视觉', 124], ['Screen Space Horizon GI|GI 算法验证房间|暗室内测试场景|彩色发光面测试房间|screen-space GI room|horizon bitmask visualizer', 124], ['Soft Shadow Variation|软阴影公式实验台|raymarch soft shadow|h/ph/y/d 三角修正|shadow algorithm lab', 124], ['Texture - Better Filtering|改进纹理滤波|textureNice|单次纹理采样滤波|texel fractional remapping', 124], ['Will it blend|颜色插值实验台|RGB HSV Lch 对比|color-space blending|gradient quality lab', 124], ['Sphere - antialias|解析球体抗锯齿|analytic antialiasing|coverage estimate|sort12|单 ray 高质量 AA', 124], ['Shader Art Coding Introduction|kishimisu|first youtube tutorial|第一支 shader art|入门型发光图案|坐标重复与发光线条', 120], ['GLSL smallpt|smallpt path tracer|Cornell box path tracing|Direct Light using MIS|Veach 1997 Fig 9\\.4|direct light MIS|MIS 教学实验|直接光 MIS|采样估计器|采样策略实验台', 120], ['Jump Flooding|Jump Flooding Algorithm|distance transform|SDF ground truth|彩虹距离场|最近种子场|图像 distance transform', 120], ['Volumetric Raymarching Sample|Single Scattering|Equi-Angular Sampling|equi-angular sampling|equiangular sampling|participating media importance sampling|参与介质|均匀介质单次散射|体积 raymarch 教学|体积采样算法', 120], ['Veach|MIS 教学|Multiple Importance Sampling|multiple importance sampling|PBRT|采样策略|教程|课件|技法图鉴|函数(?:图鉴|库|参考|教程)|tutorial|introduction|basic|primitives|reference|lesson|presentation|learn|hash functions|function library', 46]]) },
];

const techniqueRules: Rule[] = [
  { path: 'technique.geometry.sdf-raymarching', topicBoosts: ['raymarching-sdf'], signals: terms([['raymarch|sphere.?trac|\\bsdf\\b|distance.?field|距离场|map\\s*\\(', 12]]) },
  { path: 'technique.geometry.heightfield', signals: terms([['height.?field|height.?map|Heightmap|mapHeight|terrainMap|sea_octave|高度场|地形追踪', 32]]) },
  { path: 'technique.geometry.analytic-intersection', signals: terms([['ray.?trac|intersect|analytic|解析求交|sphere intersection|plane intersection', 14]]) },
  { path: 'technique.geometry.voxel-grid', signals: terms([['voxel|\\bDDA\\b|grid traversal|体素|网格遍历', 18]]) },
  { path: 'technique.geometry.curve-segment', signals: terms([['segment|bezier|curve|line distance|线段距离|曲线', 16]]) },
  { path: 'technique.geometry.two-d-sdf', signals: terms([['2D SDF|二维 SDF|sdCircle|sdBox|shape function|glyph', 16]]) },
  { path: 'technique.procedural-signal.hash-random', topicBoosts: ['procedural-noise'], signals: terms([['hash|random|rand\\s*\\(|随机', 12]]) },
  { path: 'technique.procedural-signal.noise', topicBoosts: ['procedural-noise'], signals: terms([['noise|simplex|perlin|value noise|噪声', 12]]) },
  { path: 'technique.procedural-signal.fbm', topicBoosts: ['procedural-noise'], signals: terms([['\\bfbm\\b|多层噪声|octave', 16]]) },
  { path: 'technique.procedural-signal.domain-warp', topicBoosts: ['procedural-noise'], signals: terms([['domain warp|warping|warp|域扭曲', 18]]) },
  { path: 'technique.procedural-signal.voronoi-cellular', signals: terms([['voronoi|cellular|worley|iqnoise', 18]]) },
  { path: 'technique.procedural-signal.fractal-folding', topicBoosts: ['fractal-folding'], signals: terms([['fractal|fold|folding|mandel|julia|menger|kali|ifs|分形|折叠', 18]]) },
  { path: 'technique.rendering-material.normal-shadow-ao', topicBoosts: ['lighting-materials'], signals: terms([['normal|shadow|AO|ambient.?occlusion|法线|阴影|遮蔽', 12]]) },
  { path: 'technique.rendering-material.reflection-refraction-fresnel', topicBoosts: ['lighting-materials'], signals: terms([['reflection|refraction|fresnel|reflect|refract|反射|折射', 16]]) },
  { path: 'technique.rendering-material.pbr-brdf', topicBoosts: ['lighting-materials'], signals: terms([['PBR|BRDF|GGX|microfacet|roughness|metallic', 18]]) },
  { path: 'technique.rendering-material.subsurface-scattering', signals: terms([['subsurface|\\bSSS\\b|translucency|次表面|半透明材质|蜡质透光|皮肤透光|thickness', 18]]) },
  { path: 'technique.rendering-material.volumetric-rendering', topicBoosts: ['volumetric-clouds'], signals: terms([['volumetric|volume|density|scattering|fog|smoke|体积|密度场|散射', 16]]) },
  { path: 'technique.rendering-material.path-tracing', topicBoosts: ['path-tracing'], signals: terms([['path.?trac|ray.?tracer|monte.?carlo|importance.?sampl|global illumination|路径追踪', 20]]) },
  { path: 'technique.postprocess.blur-gaussian-bokeh', topicBoosts: ['postprocessing'], signals: terms([['motion blur|gaussian blur|blur pass|post.?process[^。；\\n]{0,40}blur|bokeh|dof|depth of field|运动模糊|高斯模糊|后处理[^。；\\n]{0,30}模糊|散景|景深', 18]]) },
  { path: 'technique.postprocess.bloom-glow', topicBoosts: ['postprocessing'], signals: terms([['bloom|glow|辉光|光晕', 16]]) },
  { path: 'technique.postprocess.tonemapping', topicBoosts: ['postprocessing'], signals: terms([['tonemap|tone.?map|ACES|gamma|色调映射', 16]]) },
  { path: 'technique.postprocess.antialiasing', topicBoosts: ['postprocessing'], signals: terms([['anti.?alias|AA|FXAA|抗锯齿', 16]]) },
  { path: 'technique.postprocess.chromatic-rgb-shift', topicBoosts: ['postprocessing'], signals: terms([['RGB shift|chromatic|色散|色差', 18]]) },
  { path: 'technique.postprocess.crt-glitch-scanline', topicBoosts: ['postprocessing'], signals: terms([['CRT|glitch|scanline|VHS|VCR|故障|扫描线', 18]]) },
  { path: 'technique.state-simulation.multi-pass', topicBoosts: ['multi-pass-feedback'], passBoosts: ['buffer'], signals: terms([['buffer [a-d]|multi.?pass|多 pass', 14]]) },
  { path: 'technique.state-simulation.feedback-buffer', topicBoosts: ['multi-pass-feedback'], signals: terms([['feedback|previous frame|self buffer|上一帧|反馈|texelFetch\\s*\\(\\s*iChannel0', 18]]) },
  { path: 'technique.state-simulation.temporal-accumulation', topicBoosts: ['multi-pass-feedback'], signals: terms([['temporal|accumulat|reproject|history buffer|时间累积|历史缓冲', 16]]) },
  { path: 'technique.state-simulation.fluid', topicBoosts: ['simulation-fluid'], signals: terms([['fluid|advection|velocity|pressure|navier|流体|速度场|压力场', 18]]) },
  { path: 'technique.state-simulation.cloth-softbody', topicBoosts: ['simulation-fluid'], signals: terms([['cloth|fabric|curtain|spring cloth|softbody|soft body|布料|织物|布帘|弹簧布料|软体', 24]]) },
  { path: 'technique.state-simulation.particles', topicBoosts: ['simulation-fluid'], signals: terms([['particle|particles|粒子', 16]]) },
  { path: 'technique.state-simulation.reaction-diffusion', topicBoosts: ['simulation-fluid'], signals: terms([['reaction.?diffusion|反应扩散', 20]]) },
  { path: 'technique.state-simulation.cellular-automata', topicBoosts: ['simulation-fluid'], signals: terms([['cellular automata|game of life|元胞自动机|life board', 20]]) },
  { path: 'technique.media-input.texture-sampling', topicBoosts: ['texture-media'], inputBoosts: ['texture'], signals: terms([['texture\\s*\\(|textureLod|texelFetch\\s*\\(|纹理采样|贴图采样', 10]]) },
  { path: 'technique.media-input.cubemap', inputBoosts: ['cubemap'], signals: terms([['cubemap|环境贴图', 18]]) },
  { path: 'technique.media-input.video', inputBoosts: ['video'], signals: terms([['video|视频', 18]]) },
  { path: 'technique.media-input.music-fft', topicBoosts: ['audio-sound'], inputBoosts: ['music', 'musicstream'], signals: terms([['music|FFT|spectrum|音频|频谱', 18]]) },
  { path: 'technique.media-input.sound-pass', topicBoosts: ['audio-sound'], passBoosts: ['sound'], signals: terms([['sound pass|mainSound|合成声音', 20]]) },
  { path: 'technique.media-input.mic-webcam', inputBoosts: ['mic', 'webcam'], signals: terms([['\\bmic\\b|webcam|麦克风|摄像头', 20]]) },
  { path: 'technique.media-input.keyboard', inputBoosts: ['keyboard'], signals: terms([['keyboard|键盘', 18]]) },
  { path: 'technique.media-input.mouse', topicBoosts: ['interaction-game-ui'], signals: terms([['mouse|iMouse|鼠标', 14]]) },
];

function terms(items: Array<[string, number?]>): MatchSignal[] {
  return items.map(([source, weight]) => ({
    pattern: new RegExp(source, 'i'),
    label: signalLabel(source),
    weight,
  }));
}

function signalLabel(source: string): string {
  return source
    .replace(/\\b/g, '')
    .replace(/\\s\*/g, ' ')
    .replace(/\\s\+/g, ' ')
    .replace(/\\s/g, ' ')
    .replace(/\\\(/g, '(')
    .replace(/\\\)/g, ')')
    .replace(/\(\?:/g, '(')
    .replace(/\)\?/g, ')')
    .replace(/\.\?/g, '')
    .replace(/[?*]/g, '')
    .replace(/\\/g, '')
    .replace(/\s+/g, ' ')
    .trim();
}

function cleanText(value: unknown): string {
  return String(value ?? '').replace(/\r/g, '').replace(/\s+/g, ' ').trim();
}

function hasMusicLikeInput(inputTypes: Record<string, number>): boolean {
  return (inputTypes.music ?? 0) > 0 || (inputTypes.musicstream ?? 0) > 0;
}

function audioInputMarkedMetadataOnly(text: string): boolean {
  return [
    /(?:musicstream|music|音频|SoundCloud|配乐|海浪声)[^。；\n]{0,120}(?:未|没有|不)(?:实际)?(?:被)?(?:采样|读取|参与|依赖|驱动)/i,
    /(?:未|没有|不)(?:实际)?(?:采样|读取|依赖|驱动)[^。；\n]{0,120}(?:musicstream|music|音频|SoundCloud|配乐|该通道)/i,
    /musicstream_metadata/i,
    /(?:musicstream|music|音频|SoundCloud|配乐)[^。；\n]{0,120}没有明显依赖/i,
    /本地\s*GLSL[^。；\n]{0,80}未采样音频/i,
    /不是音频响应/i,
    /不作为画面生成主分类/i,
    /画面(?:核心)?不依赖音频/i,
  ].some((pattern) => pattern.test(text));
}

function hasActiveMusicInput(record: KnowledgeRecord, haystack: string): boolean {
  if (!hasMusicLikeInput(record.input_types ?? {})) return false;
  return !audioInputMarkedMetadataOnly(haystack);
}

function hasActiveAudioInput(record: KnowledgeRecord, haystack: string): boolean {
  if ((record.pass_types?.sound ?? 0) > 0) return true;
  return hasActiveMusicInput(record, haystack);
}

function pathTracingMarkedNegative(text: string): boolean {
  return [
    /screen[-\s]?space[^。；\n]{0,100}(?:GI|global illumination|horizon)/i,
    /(?:不是|并非|非|not)\s*(?:path[-\s]?tracing|ray[-\s]?tracing|路径追踪|光线追踪)/i,
    /(?:path[-\s]?tracing|ray[-\s]?tracing|路径追踪|光线追踪)[^。；\n]{0,80}(?:不是|并非|非|not)/i,
    /(?:移除|误判)[^。；\n]{0,100}(?:path[-\s]?tracing|ray[-\s]?tracing|路径追踪|光线追踪)/i,
  ].some((pattern) => pattern.test(text));
}

function volumetricMarkedNegative(text: string): boolean {
  return [
    /(?:不是|并非|非|不归入|不属于|不应归入|不要归入|not)[^。；\n]{0,30}(?:volumetric|clouds?|fog|mist|云|云雾|体积(?:渲染|液体|云|雾|场|密度|散射))/i,
    /(?:不是|并非|非|不归入|不属于|不应归入|不要归入|not)\s*(?:volumetric|volume\s+rendering|体积(?:渲染|液体|云|雾|场|密度|散射))/i,
    /(?:volumetric|volume\s+rendering|体积(?:渲染|液体|云|雾|场|密度|散射))[^。；\n]{0,80}(?:不是|并非|非|不归入|不属于|不应归入|不要归入|not|误判)/i,
  ].some((pattern) => pattern.test(text));
}

function proceduralNoiseMarkedNegative(text: string): boolean {
  return [
    /(?:不是|并非|非|不归入|不属于|不应归入|不要归入|not)[^。；\n]{0,50}(?:procedural noise|value noise|perlin noise|simplex noise|程序噪声|噪声纹理)/i,
    /(?:procedural noise|value noise|perlin noise|simplex noise|程序噪声|噪声纹理)[^。；\n]{0,80}(?:不是|并非|非|不归入|不属于|不应归入|不要归入|not|误判)/i,
    /(?:path tracing|路径追踪|Monte Carlo|蒙特卡洛)[^。；\n]{0,80}(?:采样)?噪声[^。；\n]{0,80}(?:不是|并非|非)[^。；\n]{0,40}(?:procedural noise|程序噪声|value noise|Perlin noise)/i,
  ].some((pattern) => pattern.test(text));
}

function fractalFoldingMarkedNegative(text: string): boolean {
  return [
    /(?:不是|并非|非|不归入|不属于|不应归入|不要归入|not)[^。；\n]{0,50}(?:fractal folding|分形折叠|分形几何)/i,
    /(?:FractalNoise|fractal noise|多 octave 噪声)[^。；\n]{0,120}(?:不是|并非|非)[^。；\n]{0,50}(?:fractal folding|分形折叠|分形几何)/i,
  ].some((pattern) => pattern.test(text));
}

function fluidMarkedNegative(text: string): boolean {
  return [
    /(?:不是|并非|不归入|不属于|不应归入|不要归入|not)\s*(?:fluid|流体|液体模拟|流体模拟)(?:模拟|材质|案例|shader)?/i,
    /(?:移除|误判)[^。；\n]{0,100}(?:fluid|流体|液体模拟|流体模拟|速度场|压力场)/i,
  ].some((pattern) => pattern.test(text));
}

function particleMarkedNegative(text: string): boolean {
  return [
    /(?:不是|并非|不归入|不属于|不应归入|不要归入|not)\s*(?:particle|particles|粒子|粒子系统)/i,
    /(?:particle|particles|粒子|粒子系统)[^。；\n]{0,80}(?:不是|并非|非|not|误判)/i,
    /(?:移除|误判)[^。；\n]{0,100}(?:particle|particles|粒子|粒子系统)/i,
  ].some((pattern) => pattern.test(text));
}

function subsurfaceMarkedNegative(text: string): boolean {
  return [
    /(?:不是|并非|不归入|不属于|不应归入|不要归入|not)\s*(?:subsurface|SSS|次表面|透光)/i,
    /(?:subsurface|SSS|次表面|透光)[^。；\n]{0,80}(?:不是|并非|非|not|误判)/i,
    /(?:移除|误判)[^。；\n]{0,100}(?:subsurface|SSS|次表面|透光)/i,
  ].some((pattern) => pattern.test(text));
}

function architectureMarkedNegative(text: string): boolean {
  if (/Ancient Temple|分形古代神庙长廊|无限寺庙走廊|fractal temple corridor|ancient temple hallway|Glow City|程序城市|城市夜景|城市规模|楼群|街区|grid DDA city|procedural city/i.test(text)) {
    return false;
  }
  return [
    /(?:没有|无|不是|并非|非|not|no)[^。；\n]{0,40}(?:建筑|城市|室内|房间|building|city|architecture|interior|room)/i,
    /(?:建筑|城市|室内|房间|building|city|architecture|interior|room)[^。；\n]{0,80}(?:不是|并非|非|not|误判|不作为)/i,
  ].some((pattern) => pattern.test(text));
}

function feedbackMarkedNegative(text: string): boolean {
  return [
    /(?:不需要|不使用|不依赖|无需|not\s+using|no)\s*(?:buffer\s*)?feedback/i,
    /(?:buffer\s*)?feedback[^。；\n]{0,50}(?:不需要|不使用|不依赖|无需|否定|误判)/i,
  ].some((pattern) => pattern.test(text));
}

function keyboardMarkedNegative(text: string): boolean {
  return [
    /(?:没有|无|不依赖|不使用|无需|without|no)[^。；\n]{0,80}(?:keyboard|键盘)/i,
    /(?:keyboard|键盘)[^。；\n]{0,80}(?:没有|无|不依赖|不使用|无需)/i,
  ].some((pattern) => pattern.test(text));
}

function mouseMarkedNegative(text: string): boolean {
  return [
    /(?:没有|无|不依赖|不使用|无需|without|no)[^。；\n]{0,80}(?:mouse|iMouse|鼠标)/i,
    /(?:mouse|iMouse|鼠标)[^。；\n]{0,80}(?:没有|无|不依赖|不使用|无需)/i,
  ].some((pattern) => pattern.test(text));
}

function labelFor(nodeByPath: Map<string, FlatNode>, path: string): string {
  return nodeByPath.get(path)?.label_path ?? path;
}

function flattenTaxonomy(taxonomy: TaxonomyFile): Map<string, FlatNode> {
  const out = new Map<string, FlatNode>();

  function visit(node: TaxonomyNode, parents: TaxonomyNode[]): void {
    const path = [...parents.map((item) => item.id), node.id].join('.');
    const labelPath = [...parents.map((item) => item.label), node.label].join('/');
    out.set(path, {
      id: node.id,
      path,
      label: node.label,
      label_path: labelPath,
      depth: parents.length,
      parent_path: parents.length ? parents.map((item) => item.id).join('.') : undefined,
      children: (node.children ?? []).map((child) => `${path}.${child.id}`),
    });
    for (const child of node.children ?? []) visit(child, [...parents, node]);
  }

  for (const root of taxonomy.roots) visit(root, []);
  return out;
}

function recordHaystack(record: KnowledgeRecord): string {
  return [
    record.name,
    record.zh_subtitle ?? '',
    record.author,
    record.original_description,
    ...(record.shadertoy_tags ?? []),
    record.visual_summary,
    record.code_understanding,
    record.rewritten_summary,
    ...(record.reusable_tips ?? []),
    ...(record.limitations ?? []),
    record.second_pass_review ?? '',
    record.quality_audit ?? '',
    record.deep_status ?? '',
    ...(record.rights_flags ?? []),
    Object.keys(record.pass_types ?? {}).join(' '),
    Object.keys(record.input_types ?? {}).join(' '),
  ].join('\n');
}

function visualHaystack(record: KnowledgeRecord): string {
  return [
    record.name,
    record.zh_subtitle ?? '',
    ...(record.shadertoy_tags ?? []),
    record.visual_summary,
    record.rewritten_summary,
  ].join('\n');
}

function scoreRule(rule: Rule, record: KnowledgeRecord, haystack: string, includeBoosts = true): RuleResult {
  if (rule.path === 'technique.media-input.music-fft' && !hasActiveMusicInput(record, haystack)) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.rendering-material.path-tracing'
    && !(record.topics ?? []).includes('path-tracing')
    && pathTracingMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.rendering-material.volumetric-rendering'
    && !(record.topics ?? []).includes('volumetric-clouds')
    && volumetricMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path.startsWith('visual.nature.sky-atmosphere')
    && !(record.topics ?? []).includes('volumetric-clouds')
    && volumetricMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.procedural-signal.noise'
    && !(record.topics ?? []).includes('procedural-noise')
    && proceduralNoiseMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.procedural-signal.fractal-folding'
    && !(record.topics ?? []).includes('fractal-folding')
    && fractalFoldingMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (rule.path === 'technique.media-input.video' && (record.input_types?.video ?? 0) === 0) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.media-input.keyboard'
    && (record.input_types?.keyboard ?? 0) === 0
    && keyboardMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.media-input.mouse'
    && mouseMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.state-simulation.feedback-buffer'
    && !(record.topics ?? []).includes('multi-pass-feedback')
    && feedbackMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.state-simulation.fluid'
    && fluidMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.state-simulation.particles'
    && particleMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.rendering-material.subsurface-scattering'
    && subsurfaceMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'visual.material-object.architecture-city-interior'
    && architectureMarkedNegative(haystack)
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  if (
    rule.path === 'technique.media-input.mic-webcam'
    && (record.input_types?.mic ?? 0) === 0
    && (record.input_types?.webcam ?? 0) === 0
  ) {
    return { path: rule.path, score: 0, matched_terms: [] };
  }
  let score = 0;
  const matched = new Set<string>();

  for (const signal of rule.signals) {
    if (!signal.pattern.test(haystack)) continue;
    score += signal.weight ?? 10;
    matched.add(signal.label);
  }

  if (includeBoosts) {
    for (const topic of rule.topicBoosts ?? []) {
      if ((record.topics ?? []).includes(topic)) {
        score += 8;
        matched.add(`topic:${topic}`);
      }
    }

    for (const inputType of rule.inputBoosts ?? []) {
      if ((record.input_types?.[inputType] ?? 0) > 0) {
        score += 12;
        matched.add(`input:${inputType}`);
      }
    }

    for (const passType of rule.passBoosts ?? []) {
      if ((record.pass_types?.[passType] ?? 0) > 0) {
        score += 12;
        matched.add(`pass:${passType}`);
      }
    }
  }

  return { path: rule.path, score, matched_terms: [...matched].sort() };
}

function scoreRules(
  rules: Rule[],
  record: KnowledgeRecord,
  haystack: string,
  minScore: number,
  includeBoosts = true,
): RuleResult[] {
  return rules
    .map((rule) => scoreRule(rule, record, haystack, includeBoosts))
    .filter((result) => result.score >= minScore)
    .sort((a, b) => b.score - a.score || a.path.localeCompare(b.path));
}

function runtimePaths(record: KnowledgeRecord, haystack: string): string[] {
  const paths = new Set<string>();
  const inputTypes = record.input_types ?? {};
  const passTypes = record.pass_types ?? {};
  const preview = record.preview_capability ?? '';
  const hasKeyboard = (inputTypes.keyboard ?? 0) > 0 || (/keyboard|键盘/i.test(haystack) && !keyboardMarkedNegative(haystack));
  const hasMouse = /iMouse|mouse|鼠标/i.test(haystack) && !mouseMarkedNegative(haystack);

  if (preview === 'complete') paths.add('technique.runtime.complete-preview');
  if (preview === 'visual-only') paths.add('technique.runtime.visual-only');
  if (preview === 'missing-media') paths.add('technique.runtime.missing-media');
  if (/preview.*(?:issue|failed)|local_preview_issue|code_preview_failed|黑屏|白屏|预览异常/i.test(haystack)) paths.add('technique.runtime.preview-issue');

  const externalMediaTypes = ['texture', 'cubemap', 'volume', 'video', 'music', 'musicstream', 'mic', 'webcam'];
  if (externalMediaTypes.some((type) => (inputTypes[type] ?? 0) > 0)) paths.add('technique.runtime.external-media');
  if (hasActiveAudioInput(record, haystack)) {
    paths.add('technique.runtime.audio-dependent');
  }
  if ((inputTypes.mic ?? 0) > 0 || (inputTypes.webcam ?? 0) > 0) paths.add('technique.runtime.permission-input');
  if (hasKeyboard || hasMouse) paths.add('technique.runtime.keyboard-mouse');
  if ((inputTypes.volume ?? 0) > 0 || /sampler3D|体积资源/i.test(haystack)) paths.add('technique.runtime.volume-resource');

  return [...paths].sort();
}

function classify(record: KnowledgeRecord, nodeByPath: Map<string, FlatNode>): ClassifiedShader {
  const haystack = recordHaystack(record);
  const visualText = visualHaystack(record);
  const visualMatches = scoreRules(visualRules, record, visualText, 10, false);
  const bestVisual = visualMatches[0] ?? {
    path: 'visual.abstract-pattern.geometry-array',
    score: 0,
    matched_terms: ['fallback:default-visual'],
  };
  const techniqueMatches = scoreRules(techniqueRules, record, haystack, 12).slice(0, 12);
  const techniquePaths = techniqueMatches.map((match) => match.path);
  const secondaryPaths = [
      ...new Set([
        ...techniquePaths,
        ...runtimePaths(record, haystack),
      ]),
  ].filter((path) => nodeByPath.has(path)).sort();

  const allPaths = [...new Set([bestVisual.path, ...secondaryPaths])].sort();
  const confidence = Math.max(0.35, Math.min(0.95, 0.45 + bestVisual.score / 70));

  return {
    id: record.id,
    name: record.name,
    zh_subtitle: record.zh_subtitle,
    author: record.author,
    likes: record.likes,
    sequence: record.sequence,
    source_url: record.source_url,
    document_path: record.document_path,
    primary_visual_path: bestVisual.path,
    primary_visual_label_path: labelFor(nodeByPath, bestVisual.path),
    secondary_paths: secondaryPaths,
    secondary_label_paths: secondaryPaths.map((path) => labelFor(nodeByPath, path)),
    all_paths: allPaths,
    confidence: Number(confidence.toFixed(2)),
    evidence: {
      visual_score: bestVisual.score,
      matched_terms: [
        ...new Set([
          ...bestVisual.matched_terms,
          ...techniqueMatches.flatMap((match) => match.matched_terms.slice(0, 2)),
        ]),
      ].slice(0, 16),
      topics: record.topics ?? [],
      shadertoy_tags: record.shadertoy_tags ?? [],
      pass_types: record.pass_types ?? {},
      input_types: record.input_types ?? {},
      preview_capability: record.preview_capability,
      deep_status: record.deep_status,
    },
  };
}

function ancestors(path: string): string[] {
  const parts = path.split('.');
  const out: string[] = [];
  for (let index = 1; index <= parts.length; index += 1) out.push(parts.slice(0, index).join('.'));
  return out;
}

function increment(map: Record<string, number>, path: string, value = 1): void {
  map[path] = (map[path] ?? 0) + value;
}

function buildCounts(records: ClassifiedShader[]): {
  primary_visual: Record<string, number>;
  all_paths: Record<string, number>;
} {
  const primaryVisual: Record<string, number> = {};
  const allPaths: Record<string, number> = {};
  for (const record of records) {
    for (const path of ancestors(record.primary_visual_path)) increment(primaryVisual, path);
    for (const path of record.all_paths) {
      for (const ancestor of ancestors(path)) increment(allPaths, ancestor);
    }
  }
  return { primary_visual: sortObject(primaryVisual), all_paths: sortObject(allPaths) };
}

function sortObject<T>(input: Record<string, T>): Record<string, T> {
  return Object.fromEntries(Object.entries(input).sort(([a], [b]) => a.localeCompare(b)));
}

function renderNodeMarkdown(
  node: TaxonomyNode,
  path: string,
  counts: Record<string, number>,
  depth = 0,
): string[] {
  const current = path ? `${path}.${node.id}` : node.id;
  const prefix = '  '.repeat(depth);
  const count = counts[current] ?? 0;
  const lines = [`${prefix}- ${node.label} (${count})`];
  for (const child of node.children ?? []) lines.push(...renderNodeMarkdown(child, current, counts, depth + 1));
  return lines;
}

function topSamplesByPath(records: ClassifiedShader[], path: string, limit: number): ClassifiedShader[] {
  const sorted = records
    .filter((record) => record.primary_visual_path === path || record.primary_visual_path.startsWith(`${path}.`))
    .sort((a, b) => b.confidence - a.confidence || (b.likes ?? 0) - (a.likes ?? 0) || a.sequence - b.sequence);

  const selected: ClassifiedShader[] = [];
  const seenBranches = new Set<string>();
  const parentDepth = path.split('.').length;
  for (const record of sorted) {
    const branch = record.primary_visual_path.split('.').slice(0, parentDepth + 1).join('.');
    if (seenBranches.has(branch)) continue;
    selected.push(record);
    seenBranches.add(branch);
    if (selected.length >= limit) return selected;
  }

  for (const record of sorted) {
    if (selected.some((item) => item.id === record.id)) continue;
    selected.push(record);
    if (selected.length >= limit) break;
  }

  return selected;
}

function markdownDocPath(path: string): string {
  if (path.startsWith('curation/')) return `../${path.slice('curation/'.length)}`;
  return path;
}

function renderMarkdown(taxonomy: TaxonomyFile, records: ClassifiedShader[], counts: ReturnType<typeof buildCounts>): string {
  const visualRoot = taxonomy.roots.find((root) => root.id === 'visual');
  const techniqueRoot = taxonomy.roots.find((root) => root.id === 'technique');
  const mainVisualRows = (visualRoot?.children ?? []).map((node) => {
    const path = `visual.${node.id}`;
    return `| ${node.label} | ${counts.primary_visual[path] ?? 0} |`;
  });

  const sampleRows = [...(visualRoot?.children ?? [])].flatMap((node) => {
    const path = `visual.${node.id}`;
    const samples = topSamplesByPath(records, path, 5);
    return [
      `### ${node.label}`,
      '',
      '| Shader | ID | Likes | 主分类 | 置信度 |',
      '|---|---|---:|---|---:|',
      ...samples.map((sample) => `| [${sample.name}](${markdownDocPath(sample.document_path)}) | ${sample.id} | ${sample.likes ?? ''} | ${sample.primary_visual_label_path} | ${sample.confidence} |`),
      '',
    ];
  });

  return [
    '# Shadertoy 中文树形分类 v2',
    '',
    '这份文件由 `npm run taxonomy:build` 生成，用于给 1000 个 shader 提供树形分类浏览入口。',
    '',
    '## 原则',
    '',
    '- 主分类只放一个路径，回答“人看到的主要是什么”。',
    '- `技术实现` 是多选辅助路径，运行能力归入技术实现下，用于筛选和 AI 检索。',
    '- 主分类主要来自标题、中文副标题、Shadertoy tags 和视觉摘要；辅助路径会结合原始描述、pass/input 结构和 preview 状态。',
    '- 现有 `topics` 继续保留；本分类树用于更适合人类学习的层级浏览。',
    '',
    '## 总览',
    '',
    `- Shader 总数：${records.length}`,
    `- 有主分类：${records.filter((record) => record.primary_visual_path).length}`,
    `- 平均辅助路径数：${(records.reduce((sum, record) => sum + record.secondary_paths.length, 0) / records.length).toFixed(1)}`,
    '',
    '## 主分类一级分类',
    '',
    '| 分类 | 数量 |',
    '|---|---:|',
    ...mainVisualRows,
    '',
    '## 分类树计数',
    '',
    '### 主分类',
    '',
    ...(visualRoot ? renderNodeMarkdown(visualRoot, '', counts.primary_visual) : []),
    '',
    '### 技术实现',
    '',
    ...(techniqueRoot ? renderNodeMarkdown(techniqueRoot, '', counts.all_paths) : []),
    '',
    '## 一级主分类代表样本',
    '',
    ...sampleRows,
    '## 机器可读文件',
    '',
    '- `机器索引/shader-taxonomy.json`: 每个 shader 的主分类路径、辅助路径、置信度和 evidence。',
    '- `机器索引/taxonomy-tree.json`: 带计数的分类树，适合前端树形导航。',
    '- `taxonomy-v2.json`: 分类树源定义。',
    '',
  ].join('\n');
}

async function readJson<T>(file: string): Promise<T> {
  return JSON.parse(await readFile(file, 'utf8')) as T;
}

async function writeJson(file: string, value: unknown): Promise<void> {
  await mkdir(dirname(file), { recursive: true });
  await writeFile(file, `${JSON.stringify(value, null, 2)}\n`, 'utf8');
}

async function main(): Promise<void> {
  const taxonomy = await readJson<TaxonomyFile>(taxonomyFile);
  const records = await readJson<KnowledgeRecord[]>(shaderIndexFile);
  const nodeByPath = flattenTaxonomy(taxonomy);
  const classified = records.map((record) => classify(record, nodeByPath));
  const counts = buildCounts(classified);
  const generatedAt = new Date().toISOString();

  const tree = {
    schema_version: 1,
    generated_at: generatedAt,
    taxonomy_source: 'curation/02-知识系统/taxonomy-v2.json',
    node_count: nodeByPath.size,
    counts,
    nodes: [...nodeByPath.values()].map((node) => ({
      ...node,
      primary_visual_count: counts.primary_visual[node.path] ?? 0,
      all_path_count: counts.all_paths[node.path] ?? 0,
    })),
  };

  await writeJson(taxonomyOutFile, {
    schema_version: 1,
    generated_at: generatedAt,
    taxonomy_source: 'curation/02-知识系统/taxonomy-v2.json',
    shader_index_source: 'curation/02-知识系统/机器索引/shader-index.json',
    total: classified.length,
    counts,
    records: classified,
  });
  await writeJson(treeOutFile, tree);
  await writeFile(markdownOutFile, renderMarkdown(taxonomy, classified, counts), 'utf8');

  console.log(`[taxonomy:build] classified=${classified.length}`);
  console.log(`[taxonomy:build] wrote ${taxonomyOutFile.replace(`${repoRoot}\\`, '')}`);
  console.log(`[taxonomy:build] wrote ${treeOutFile.replace(`${repoRoot}\\`, '')}`);
  console.log(`[taxonomy:build] wrote ${markdownOutFile.replace(`${repoRoot}\\`, '')}`);
}

main().catch((error) => {
  console.error(error);
  process.exitCode = 1;
});
