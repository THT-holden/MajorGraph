/* 未来之城 · 原型档案馆数据（蓝图三视图技术绘风 · v1.3 全量铺图） */
/* 资源根：置于「未来之城」子目录时用 ".."，桌面独立包指向 startup_textgame */
const ASSET_ROOT = ".";
const CAST_ASSET_VER = "202606210040";

const ART = {
  gameRuntime: ASSET_ROOT + "/game/assets/",
  pre: ASSET_ROOT + "/game/assets/pre/",
  scene: ASSET_ROOT + "/reference/visual-development/ht_world&scenes/",
  master: ASSET_ROOT + "/reference/visual-development/ht_world&scenes/00_城市母版/",
  cityview: ASSET_ROOT + "/reference/visual-development/ht_world&scenes/01_城市不同视角/",
  design: ASSET_ROOT + "/reference/visual-development/ht_world&scenes/02_营造美学_design/",
  tech: ASSET_ROOT + "/reference/visual-development/ht_world&scenes/03_智核枢纽_tech/",
  letters: ASSET_ROOT + "/reference/visual-development/ht_world&scenes/04_文心原野_letters/",
  img2world: ASSET_ROOT + "/game/assets/art-reference/image2_first_volume/1_world_concept/",
  img2story: ASSET_ROOT + "/game/assets/art-reference/image2_first_volume/3_story_overview_wide/",
  img2slevel: ASSET_ROOT + "/game/assets/art-reference/image2_first_volume/2_s_level_scenes/",
  charT: ASSET_ROOT + "/game/assets/characters/final-alpha/",
  charR: ASSET_ROOT + "/showcase/assets/characters/keyart/",
  charFinal: "./showcase/assets/characters/keyart/",
  charFinalWhite: "./showcase/assets/characters/final/white/",
  charSpirit: "./showcase/assets/characters/spirit/",
  charSpiritNorm: "./showcase/assets/characters/keyart/",
  charSpiritNormWhite: "./showcase/assets/characters/spirit-normalized/white/",
  memento: ASSET_ROOT + "/reference/visual-development/ht_mementos/01_伙伴纪念物/",
  mementoEv: ASSET_ROOT + "/reference/visual-development/ht_mementos/02_主角证物_P0/",
};

const GAME_URL = ASSET_ROOT + "/game/index.html";

/* ===== 首页混剪视频 + 海报 ===== */
const MONTAGE_VIDEO = "";
const MONTAGE_POSTER = ART.img2world + "fcfm_map_five_district_mood_candidate_v003.webp";

/* ===== 母版四联：俯瞰 / 立面 / 剖透视 / 平面 ===== */
const MASTER_PLATE = {
  bird: ART.master + "fcfm_map_overview_futuristic_v006.webp",
  elev: ART.master + "fcfm_map_elevation_skyline_v001.webp",
  section: ART.master + "fcfm_map_section_perspective_v001.webp",
  site: ART.master + "fcfm_map_site_plan_v002.webp",
};

/* ===== 首页混剪（暖色串联，俯瞰主底） ===== */
const MONTAGE = [
  { src: MASTER_PLATE.bird, cap: "未来之城 · 俯瞰图纸", code: "FCFM-MAP-BIRD · v006", dur: 1900, kb: "in" },
  { src: MASTER_PLATE.elev, cap: "城市立面 · 天际线", code: "FCFM-MAP-ELEV · v001", dur: 1500, kb: "panL" },
  { src: MASTER_PLATE.section, cap: "剖透视 · 五区切片", code: "FCFM-MAP-SEC · v001", dur: 1500, kb: "panR" },
  { src: MASTER_PLATE.site, cap: "总平面 · 街区肌理", code: "FCFM-MAP-PLAN · v002", dur: 1500, kb: "out" },
  { src: "./showcase/assets/fcfm_cine_classroom_warm_rift_v001.webp", cap: "志愿表还摊在桌上", code: "FCFM-CINE-001", dur: 1300, kb: "panL" },
  { src: ART.cityview + "fcfm_scene_plaza_spark_center_golden_hour_v001.webp", cap: "火种广场 · 暮色", code: "FCFM-PLAZA-002", dur: 1500, kb: "in" },
  { src: ART.design + "fcfm_scene_design_maker_workshop_interior_v002.webp", cap: "造物工坊 · 顾砚舟", code: "FCFM-DSGN-WS · v002", dur: 1400, kb: "in" },
  { src: ART.design + "fcfm_scene_design_sketch_studio_interior_v001.webp", cap: "夜间模型教室 · 沈知遥", code: "FCFM-DSGN-SK · v001", dur: 1400, kb: "in" },
  { src: ART.tech + "fcfm_scene_tech_data_corridor_v003.webp", cap: "智核连廊 · 程野", code: "FCFM-TECH-CR · v003", dur: 1300, kb: "panR" },
  { src: ART.cityview + "fcfm_scene_wall_grey_tide_traveler_lamp_v001.webp", cap: "旧灯与灰潮", code: "FCFM-WALL-LT · v001", dur: 1500, kb: "panL" },
  { src: ART.memento + "fcfm_memento_palm_lamp_sheet_v001.webp", cap: "纪念物三视图 · 掌心灯", code: "FCFM-MEM-LAMP · v001", dur: 1700, kb: "in" },
  { src: MASTER_PLATE.bird, cap: "你想成为什么样的人？", code: "FCFM-MAP-BIRD · v006", dur: 2000, kb: "out" },
];

/* ===== 五区地图：底图 = 俯瞰 + 节点透视 ===== */
const MAP_ZONES = [
  {
    id: "tech", name: "智核枢纽", lamp: "序列灯塔", color: "#5a9fd4",
    desc: "数据塔、调试连廊与售货机。逻辑与概率的街区。",
    abilities: "逻辑 · 记忆 · 实践",
    code: "FCFM-NODE-TECH · v001",
    poly: [[25,13],[49,12],[53,28],[34,37],[20,30],[18,19]],
    label: [34, 22],
    node: ART.master + "fcfm_scene_node_tech_perspective_v001.webp",
    interior: ART.tech + "fcfm_scene_tech_data_corridor_v003.webp",
  },
  {
    id: "design", name: "营造美学", lamp: "造物灯塔", color: "#c9a063",
    desc: "造物工坊、评图室、模型教室。空间与审美的街区。",
    abilities: "空间 · 审美 · 实践",
    code: "FCFM-NODE-DSGN · v001",
    poly: [[60,12],[91,15],[92,33],[70,36],[58,26],[57,17]],
    label: [74, 23],
    node: ART.master + "fcfm_scene_node_design_perspective_v001.webp",
    interior: ART.design + "fcfm_scene_design_maker_workshop_interior_v002.webp",
  },
  {
    id: "letters", name: "文心原野", lamp: "叙事灯塔", color: "#b87fd4",
    desc: "表达、共情与人文叙事。（第一卷预留）",
    abilities: "表达 · 共情 · 审美",
    code: "FCFM-NODE-LET · v001",
    poly: [[7,31],[26,33],[29,53],[16,64],[6,48]],
    label: [16, 46],
    node: ART.master + "fcfm_scene_node_letters_perspective_v001.webp",
    interior: ART.letters + "fcfm_scene_letters_old_library_v001.webp",
    locked: true,
  },
  {
    id: "life", name: "杏林方舟", lamp: "杏林灯塔", color: "#6fcf97",
    desc: "生命照护与疗愈温度。（第一卷预留）",
    abilities: "共情 · 体魄 · 记忆",
    code: "FCFM-NODE-LIFE · v001",
    poly: [[63,40],[91,40],[92,63],[72,66],[60,52]],
    label: [76, 52],
    node: ART.master + "fcfm_scene_node_life_perspective_v001.webp",
    interior: ART.cityview + "fcfm_scene_plaza_spark_center_day_v001.webp",
    locked: true,
  },
  {
    id: "civic", name: "商政议事厅", lamp: "契约灯塔", color: "#e8b84a",
    desc: "规则、谈判与城邦运转。（第一卷预留）",
    abilities: "表达 · 逻辑 · 共情",
    code: "FCFM-NODE-CIV · v001",
    poly: [[31,53],[56,53],[58,79],[42,84],[29,71]],
    label: [43, 66],
    node: ART.master + "fcfm_scene_node_civic_perspective_v001.webp",
    interior: ART.cityview + "fcfm_scene_city_boulevard_approach_v001.webp",
    locked: true,
  },
];

/* ===== 城市图鉴（首页 + 地图 Tab 副位铺 11 张视角图） ===== */
const CITY_GALLERY = [
  { src: ART.cityview + "fcfm_scene_city_aerial_topdown_v001.webp", cap: "城市鸟瞰 · top-down", code: "FCFM-VIEW-TOP · v001" },
  { src: ART.cityview + "fcfm_scene_city_overview_aerial_misty_v001.webp", cap: "薄雾鸟瞰", code: "FCFM-VIEW-MISTY · v001" },
  { src: ART.cityview + "fcfm_scene_arrival_gate_bridge_v001.webp", cap: "入城门桥", code: "FCFM-VIEW-GATE · v001" },
  { src: ART.cityview + "fcfm_scene_city_boulevard_approach_v001.webp", cap: "主街进城", code: "FCFM-VIEW-BLVD · v001" },
  { src: ART.cityview + "fcfm_scene_city_distant_godrays_v001.webp", cap: "远景神光", code: "FCFM-VIEW-GOD · v001" },
  { src: ART.cityview + "fcfm_scene_plaza_spark_center_day_v001.webp", cap: "火种广场 · 日", code: "FCFM-PLAZA-DAY · v001" },
  { src: ART.cityview + "fcfm_scene_plaza_spark_center_golden_hour_v001.webp", cap: "火种广场 · 暮色", code: "FCFM-PLAZA-GH · v001" },
  { src: ART.cityview + "fcfm_scene_plaza_spark_center_misty_v001.webp", cap: "火种广场 · 薄雾", code: "FCFM-PLAZA-MIST · v001" },
  { src: ART.cityview + "fcfm_scene_plaza_spark_center_night_v001.webp", cap: "火种广场 · 夜", code: "FCFM-PLAZA-NT · v001" },
  { src: ART.cityview + "fcfm_scene_plaza_spark_symmetric_dusk_v001.webp", cap: "广场对称构图", code: "FCFM-PLAZA-SYM · v001" },
  { src: ART.cityview + "fcfm_scene_wall_grey_tide_promenade_v001.webp", cap: "灰潮长廊", code: "FCFM-WALL-PR · v001" },
  { src: ART.cityview + "fcfm_scene_wall_grey_tide_traveler_lamp_v001.webp", cap: "旧灯 · 旅人", code: "FCFM-WALL-LT · v001" },
];

/* ===== 街区内景：营造 4 张 + 智核 6 张 ===== */
const DISTRICT_INTERIORS = {
  design: [
    { src: ART.design + "fcfm_scene_design_maker_workshop_interior_v002.webp", cap: "造物工坊 · 顾砚舟", code: "FCFM-DSGN-WS · v002" },
    { src: ART.design + "fcfm_scene_design_review_room_interior_v002.webp", cap: "评图室 · 答辩", code: "FCFM-DSGN-RV · v002" },
    { src: ART.design + "fcfm_scene_design_sketch_studio_interior_v001.webp", cap: "夜间模型教室 · 沈知遥", code: "FCFM-DSGN-SK · v001" },
    { src: ART.design + "fcfm_scene_design_garden_dusk_v001.webp", cap: "白塔花园 · 暮色", code: "FCFM-DSGN-GD · v001" },
  ],
  tech: [
    { src: ART.tech + "fcfm_scene_tech_circuit_lab_v003.webp", cap: "电路实验室", code: "FCFM-TECH-CL · v003" },
    { src: ART.tech + "fcfm_scene_tech_data_corridor_v003.webp", cap: "数据连廊", code: "FCFM-TECH-CR · v003" },
    { src: ART.tech + "fcfm_scene_tech_data_tower_server_room_v001.webp", cap: "数据塔机房", code: "FCFM-TECH-SR · v001" },
    { src: ART.tech + "fcfm_scene_tech_debug_workstation_bay_v003.webp", cap: "调试工位区", code: "FCFM-TECH-DB · v003" },
    { src: ART.tech + "fcfm_scene_tech_model_observation_room_v001.webp", cap: "模型观察室 · A", code: "FCFM-TECH-MO · v001" },
    { src: ART.tech + "fcfm_scene_tech_model_observation_room_v003.webp", cap: "模型观察室 · B", code: "FCFM-TECH-MO · v003" },
  ],
  letters: [
    { src: ART.letters + "fcfm_scene_letters_old_library_v001.webp", cap: "人文图书塔 · 旧书馆", code: "FCFM-LET-LIB · v001" },
    { src: ART.letters + "fcfm_scene_letters_narrative_theater_v001.webp", cap: "叙事剧场 · 朗读厅", code: "FCFM-LET-THR · v001" },
    { src: ART.letters + "fcfm_scene_letters_manuscript_studio_v001.webp", cap: "写作工作室 · 手稿", code: "FCFM-LET-STU · v001" },
    { src: ART.letters + "fcfm_scene_letters_reading_garden_v001.webp", cap: "阅读花园 · 暮色", code: "FCFM-LET-GDN · v001" },
  ],
};

/* ===== 人物：11 + 燧 + 魁。每个角色都带：portrait（立绘）/ qIcon（Q 版方框头像）/ qLarge（左下放大 Q 版）/ lore（设定文段） ===== */
const CHARACTERS = [
  {
    id: "sui", name: "燧", title: "城魂 · 火种引导", district: "spirit", districtName: "灵体 · 未来之城",
    skills: ["引导", "真容揭示"], code: "FCFM-CHAR-SUI",
    portrait: ART.charSpiritNorm + "11-standee.webp",
    qIcon:    ART.charSpiritNorm + "11-q.webp",
    qLarge:   ART.charSpiritNorm + "11-q.webp",
    sparkIcon:ART.charSpirit + "11-spark.webp",
    desc: "前期以火苗形态出现，剧情后期揭示真容。",
    lore:
      "未来之城的城魂，第一次在火种广场以一簇低温的橘色小火苗出现，刻意把存在感压到几乎要被忽略。"
      + "他不指路、不许愿，只在你愿意继续往前的瞬间稳稳地烧亮一下。"
      + "驻城三十日的尽头，他会以真身现形——那是被一整座城共同记住的样子。",
  },
  {
    id: "kui", name: "魁", title: "序列 · 概率捷径", district: "spirit", districtName: "灵体 · 灰潮序列",
    skills: ["跳过", "代答", "序列刻痕"], code: "FCFM-CHAR-KUI",
    portrait: ART.charSpiritNorm + "12-standee.webp",
    qIcon:    ART.charSpiritNorm + "12-q.webp",
    qLarge:   ART.charSpiritNorm + "12-q.webp",
    sparkIcon:ART.charSpirit + "12-spark.webp",
    desc: "蓝火问号登场，每次跳过都会留下序列刻痕。",
    lore:
      "魁不是反派，他只是先你一步看见了所有最优解。"
      + "一束冷蓝色的火、一个永远悬停的问号——他乐意替你完成那些不舒服的环节。"
      + "代价是序列刻痕缓慢爬升，那是你逐渐被概率世界托管的痕迹。",
  },
  {
    id: "cheng_ye", name: "程野", title: "智核枢纽 · 调试组",
    district: "tech", districtName: "智核枢纽",
    skills: ["逻辑", "记忆", "实践"], code: "FCFM-CHAR-01",
    portrait: ART.charFinal + "01-standee.webp",
    qIcon:    ART.charFinal + "01-q.webp",
    qLarge:   ART.charFinal + "01-q.webp",
    desc: "售货机的红灯与草莓味营养乳。逻辑主导。",
    lore:
      "智核枢纽的调试值班生，工位旁的售货机因为他常年走电压不稳。"
      + "调试到第三个清晨，他会把没喝完的草莓味营养乳留在你桌上当『签到回执』。"
      + "他不太擅长讲安慰人的话，但能把任何 bug 抽成一棵决策树。",
  },
  {
    id: "lin_che", name: "林澈", title: "智核枢纽 · 算法组",
    district: "tech", districtName: "智核枢纽",
    skills: ["逻辑", "记忆", "表达"], code: "FCFM-CHAR-02",
    portrait: ART.charFinal + "02-standee.webp",
    qIcon:    ART.charFinal + "02-q.webp",
    qLarge:   ART.charFinal + "02-q.webp",
    desc: "在白板上把概率讲成故事的人。",
    lore:
      "把抽象的概率讲成可以听懂的故事，是林澈最被需要的能力。"
      + "他会先在白板上画一条河，再在两岸放上你的选择，让数字回到具体生活里。"
      + "评图、答辩、面试——他擅长替不擅长说话的同伴顶住第一句。",
  },
  {
    id: "shen_zhiyao", name: "沈知遥", title: "营造美学 · 模型教室",
    district: "design", districtName: "营造美学",
    skills: ["空间", "审美", "记忆"], code: "FCFM-CHAR-03",
    portrait: ART.charFinal + "03-standee.webp",
    qIcon:    ART.charFinal + "03-q.webp",
    qLarge:   ART.charFinal + "03-q.webp",
    desc: "白塔模型与冷光下的纸刀，结构先行。",
    lore:
      "夜间模型教室的灯总是从她那张桌子开始亮。"
      + "纸刀划过卡纸的声音、白塔模型小窗里那一粒不肯熄的暖光，是营造美学最准确的注脚。"
      + "「先立结构，再谈温度」——这是她写在桌沿的座右铭。",
  },
  {
    id: "gu_yanzhou", name: "顾砚舟", title: "营造美学 · 造物工坊",
    district: "design", districtName: "营造美学",
    skills: ["实践", "空间", "审美"], code: "FCFM-CHAR-04",
    portrait: ART.charFinal + "04-standee.webp",
    qIcon:    ART.charFinal + "04-q.webp",
    qLarge:   ART.charFinal + "04-q.webp",
    desc: "工序、体量、掌心灯。让光『站得住』的人。",
    lore:
      "造物工坊的门牌写着『进门先看脚下』，顾砚舟自己写的。"
      + "他相信每件能被握在手心里的东西都得对手温负责——掌心灯、模型、写给评图室的辩护词都一样。"
      + "他不会夸『好看』，他会在你的方案上点点头：『站得住。』",
  },
  {
    id: "xu_linan", name: "许临安", title: "杏林方舟 · 生命工程",
    district: "life", districtName: "杏林方舟",
    skills: ["体魄", "记忆", "实践"], code: "FCFM-CHAR-05",
    portrait: ART.charFinal + "05-standee.webp",
    qIcon:    ART.charFinal + "05-q.webp",
    qLarge:   ART.charFinal + "05-q.webp",
    desc: "把指标背后的人重新看清楚。",
    lore:
      "许临安习惯把每一项体征数据旁边都写上当时的天气、饭量和一句短评。"
      + "他相信治疗不是只追数字变好，而是确认数字背后的那个人还愿意继续往前。"
      + "在杏林方舟，他负责把冷静的观察变成可以落地的照护方案。",
  },
  {
    id: "yu_huaijin", name: "余怀瑾", title: "文心原野 · 旧书馆",
    district: "letters", districtName: "文心原野",
    skills: ["表达", "记忆", "共情"], code: "FCFM-CHAR-09",
    portrait: ART.charFinal + "09-standee.webp",
    qIcon:    ART.charFinal + "09-q.webp",
    qLarge:   ART.charFinal + "09-q.webp",
    desc: "传递书页的人。Q 版与立绘都已交付。",
    lore:
      "旧书馆的灯永远先于他亮一秒——他熟到知道每盏灯接触不良的具体角度。"
      + "他不写『新』的句子，但他会找到一段被遗忘的旧话，正好接住你今天没说出口的情绪。"
      + "他那把铜书签尺，量过很多段被读出来的句子。",
  },
  {
    id: "bai_zhi", name: "白栀", title: "杏林方舟 · 病房",
    district: "life", districtName: "杏林方舟",
    skills: ["共情", "体魄", "记忆"], code: "FCFM-CHAR-06",
    portrait: ART.charFinal + "06-standee.webp",
    qIcon:    ART.charFinal + "06-q.webp",
    qLarge:   ART.charFinal + "06-q.webp",
    desc: "听诊器与一行很轻的姓名牌。",
    lore:
      "病房里她说话的音量永远只比心电图高一点，刚好能让所有人听到。"
      + "她相信温度有它自己的剂量：太热会烫伤、太冷会刺痛，正好那一格才让人愿意活下去。"
      + "她那枚银色姓名牌，是写给每一位还没准备好被叫到全名的人的。",
  },
  {
    id: "xia_yuan", name: "夏予安", title: "文心原野 · 叙事疗愈",
    district: "letters", districtName: "文心原野",
    skills: ["共情", "表达", "审美"], code: "FCFM-CHAR-10",
    portrait: ART.charFinal + "10-standee.webp",
    qIcon:    ART.charFinal + "10-q.webp",
    qLarge:   ART.charFinal + "10-q.webp",
    desc: "听比说更重要，也让故事慢慢长出来。",
    lore:
      "夏予安会在文心原野的角落里多放一把椅子，留给那些临时想讲故事的人。"
      + "她相信『慢』是一种被低估的表达工具：愿意压着语速走完一句话，比任何技巧都接近真心。"
      + "她收集压花书签，也收集每个人第一次愿意说出口的那句话。",
  },
  {
    id: "qin_heng", name: "秦衡", title: "商政议事厅 · 谈判桌",
    district: "civic", districtName: "商政议事厅",
    skills: ["表达", "逻辑", "共情"], code: "FCFM-CHAR-07",
    portrait: ART.charFinal + "07-standee.webp",
    qIcon:    ART.charFinal + "07-q.webp",
    qLarge:   ART.charFinal + "07-q.webp",
    desc: "条款与人情之间的称重员。",
    lore:
      "议事厅最沉的那张桌子归他。条款摊开后，他用一支细笔在两条规则之间画一道斜线，然后写上人名。"
      + "他相信谈判不是赢——是『让所有人都还能继续坐在同一张桌子上』。"
      + "在第一卷只能远远见到他半个侧影，作为其他街区伙伴口中的『那个会处理事的学长』。",
  },
  {
    id: "ji_nanxing", name: "纪南星", title: "商政议事厅 · 公共表达",
    district: "civic", districtName: "商政议事厅",
    skills: ["表达", "逻辑", "审美"], code: "FCFM-CHAR-08",
    portrait: ART.charFinal + "08-standee.webp",
    qIcon:    ART.charFinal + "08-q.webp",
    qLarge:   ART.charFinal + "08-q.webp",
    desc: "把议案讲成人人能听懂的星图。",
    lore:
      "纪南星常把最复杂的规则带到人群面前，拆成一张能被所有人看懂的图。"
      + "她相信公共表达不是把声音放大，而是把利害、证据与选择都摆到光下。"
      + "在商政议事厅里，她负责让冰冷条款重新长出人的语气。",
  },
];

/* ===== 人物 Tab 街区分组（顺序 = 副导航顺序） ===== */
const DISTRICT_GROUPS = [
  { id: "spirit",  name: "灵体",     subtitle: "GHOST",     color: "#e8884a" },
  { id: "tech",    name: "智核枢纽", subtitle: "TECH",      color: "#5a9fd4" },
  { id: "design",  name: "营造美学", subtitle: "DESIGN",    color: "#c9a063" },
  { id: "life",    name: "杏林方舟", subtitle: "LIFE",      color: "#6fcf97" },
  { id: "letters", name: "文心原野", subtitle: "LETTERS",   color: "#b87fd4" },
  { id: "civic",   name: "商政议事厅", subtitle: "CIVIC",   color: "#e8b84a" },
];

/* ===== 纪念物：10 张三视图 + 主角证物缩略 ===== */
const MEMENTOS = [
  { id: "lamp", name: "掌心灯", owner: "顾砚舟", district: "营造美学", code: "FCFM-MEM-LAMP · v001",
    sheet: ART.memento + "fcfm_memento_palm_lamp_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_palm_lamp_evidence_thumb_v001.webp",
    desc: "黄铜掌中灯：小、暖、可携带。工业设计关注人体尺度与安全感。" },
  { id: "tower", name: "白塔小模型", owner: "沈知遥", district: "营造美学", code: "FCFM-MEM-TOWER · v001",
    sheet: ART.memento + "fcfm_memento_white_tower_model_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_white_tower_model_evidence_thumb_v001.webp",
    desc: "新哥特塔模暖窗光：先立结构，再谈温度。" },
  { id: "chip", name: "黑金筹码", owner: "纪南星", district: "商政纵横", code: "FCFM-MEM-CHIP · v001",
    sheet: ART.memento + "fcfm_memento_black_gold_chip_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_black_gold_chip_evidence_thumb_v001.webp",
    desc: "沉甸甸的黑金筹码，象征商政纵横里的判断、影响力与托付。" },
  { id: "enter", name: "裂纹回车键", owner: "程野", district: "智核枢纽", code: "FCFM-MEM-ENTR · v001",
    sheet: ART.memento + "fcfm_memento_cracked_enter_key_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_cracked_enter_key_evidence_thumb_v001.webp",
    desc: "通宵后被拍裂的 Enter 键。提交那一下要很重。" },
  { id: "errsheet", name: "空误差片", owner: "林澈", district: "智核枢纽", code: "FCFM-MEM-ERR · v001",
    sheet: ART.memento + "fcfm_memento_empty_error_sheet_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_empty_error_sheet_evidence_thumb_v001.webp",
    desc: "透明的空白误差片，记录被重新校准前的推演与偏差。" },
  { id: "chalk", name: "粉笔星星", owner: "夏予安", district: "文心育人", code: "FCFM-MEM-CHK · v001",
    sheet: ART.memento + "fcfm_memento_chalk_star_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_chalk_star_evidence_thumb_v001.webp",
    desc: "黑板边角小小的一颗粉笔星星，留给愿意把话说出来的人。" },
  { id: "journal", name: "空白页手账", owner: "余怀瑾", district: "文心育人", code: "FCFM-MEM-JNL · v001",
    sheet: ART.memento + "fcfm_memento_blank_journal_page_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_blank_journal_page_evidence_thumb_v001.webp",
    desc: "还没有落笔的手账页，等下一行字把心事接住。" },
  { id: "ruler", name: "书签尺", owner: "秦衡", district: "商政纵横", code: "FCFM-MEM-RLR · v001",
    sheet: ART.memento + "fcfm_memento_bookmark_ruler_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_bookmark_ruler_evidence_thumb_v001.webp",
    desc: "夹在文件与条款之间的薄铜尺，量过边界、尺度与责任。" },
  { id: "stetho", name: "听诊器铭牌", owner: "许临安", district: "杏林方舟", code: "FCFM-MEM-STH · v001",
    sheet: ART.memento + "fcfm_memento_stethoscope_nameplate_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_stethoscope_nameplate_evidence_thumb_v001.webp",
    desc: "刻着名字的听诊器铭牌，把冷静指标重新系回具体的人。" },
  { id: "pressed", name: "压花书签", owner: "白栀", district: "杏林方舟", code: "FCFM-MEM-PRS · v001",
    sheet: ART.memento + "fcfm_memento_pressed_flower_bookmark_sheet_v001.webp",
    evidence: ART.mementoEv + "fcfm_memento_pressed_flower_bookmark_evidence_thumb_v001.webp",
    desc: "夹着黄色小花的书签，把疗愈的耐心留在这一页。" },
];

/* ===== 薪火知识卡：卡面与小说清单由 archive-gen.js 注入（SPARK_GROUPS / NOVEL_VOLUMES） ===== */
