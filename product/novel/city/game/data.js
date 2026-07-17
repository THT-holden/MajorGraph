/* 未来之城4 最终版游戏 — 数据层（资产/角色/纪念物/结局） */
const GAME = {
  version: 5,
  dayMs: 10 * 60 * 1000,
  maxDays: 30,
  allocTotal: 40,
  allocMax: 16,
  allocMin: 0,
  shiftPerTempt: 9,
  kuiShiftMin: 8,
  kuiShiftMax: 10,
  endingShiftThreshold: 50,
  saveSlots: 3,
  saveKey: "fcfm_final_game_slot_",
  typewriterSpeed: 35,   // ms per character
  sceneFadeMs: 600,
};

const ALLOC_TEMPLATES = [
  { id: "balanced", name: "均衡全能", desc: "八维平稳，三城区都能接住", alloc: { LOG: 5, MEM: 5, SPA: 5, EXP: 5, AES: 5, EMP: 5, PHY: 5, PRA: 5 } },
  { id: "humanist", name: "人文感知", desc: "表达 · 共情 · 记忆", alloc: { EXP: 9, EMP: 8, MEM: 7, AES: 6, LOG: 4, SPA: 3, PRA: 2, PHY: 1 } },
  { id: "maker", name: "热爱实践", desc: "动手 · 空间 · 审美", alloc: { PRA: 10, SPA: 7, AES: 6, LOG: 5, PHY: 4, EXP: 3, MEM: 3, EMP: 2 } },
  { id: "analyst", name: "冷静推演", desc: "逻辑 · 记忆 · 实践", alloc: { LOG: 11, MEM: 7, PRA: 5, SPA: 5, EXP: 4, AES: 3, EMP: 3, PHY: 2 } },
  { id: "spark", name: "火种行动", desc: "体魄 · 实践 · 共情", alloc: { PHY: 9, PRA: 8, EMP: 6, SPA: 5, LOG: 4, MEM: 3, EXP: 3, AES: 2 } },
];

const ABILITIES = ["LOG", "MEM", "SPA", "EXP", "AES", "EMP", "PHY", "PRA"];
const ABILITY_NAME = {
  LOG: "逻辑", MEM: "记忆", SPA: "空间", EXP: "表达",
  AES: "审美", EMP: "共情", PHY: "体魄", PRA: "实践",
};
const SPEAKER_NAME = { sui: "燧", player: "我", narrator: "旁白", sequence: "魁", partner: "同学" };
const SHIFT_LABEL = "序列刻痕";

/* ===== 图片路径（最终版主页从项目根读取）===== */
const ASSET_ROOT = ".";

const ART = {
  char:      ASSET_ROOT + "/assets/characters/final-alpha/",
  charRaw:   ASSET_ROOT + "/assets/characters/final-alpha/",
  charKeyart: ASSET_ROOT + "/../showcase/assets/characters/keyart/",
  scene:     ASSET_ROOT + "/assets/world/ht_world_scenes/",
  img2world: ASSET_ROOT + "/assets/art-reference/image2_first_volume/1_world_concept/",
  img2story: ASSET_ROOT + "/assets/art-reference/image2_first_volume/3_story_overview_wide/",
  img2slevel: ASSET_ROOT + "/assets/art-reference/image2_first_volume/2_s_level_scenes/",
  img2pv:    ASSET_ROOT + "/assets/art-reference/image2_first_volume/6_pv_backgrounds/",
  memento:   "../reference/visual-development/ht_mementos/01_伙伴纪念物/",
  memento3d: ASSET_ROOT + "/assets/mementos/transparent-3d/",
  mementoThumb: ASSET_ROOT + "/assets/mementos/02_主角证物_P0/",
  sparkCards: ASSET_ROOT + "/assets/archive/spark-cards/cards/",
  sparkDesignCrops: ASSET_ROOT + "/assets/archive/spark-cards/cards/营造美学裁剪版 2/",
  sparkTechCrops: ASSET_ROOT + "/assets/archive/spark-cards/cards/智核枢纽裁剪版/",
  sparkCultureCrops: ASSET_ROOT + "/assets/archive/spark-cards/cards/文心原野裁剪版/",
  endingImages: ASSET_ROOT + "/assets/endings/letters/images/",
  showcaseChar: ASSET_ROOT + "/assets/archive/characters/keyart/",
  showcaseFinalChar: ASSET_ROOT + "/assets/archive/characters/final/transparent/",
  pre: ASSET_ROOT + "/assets/pre/",
  game: ASSET_ROOT + "/assets/game/",
};

const TECH_VENDING_ASSETS = {
  root: ASSET_ROOT + "/assets/minigames/tech-vending/v1/",
  scene: ASSET_ROOT + "/assets/minigames/tech-vending/v1/vending-machine-scene.webp",
  machine: ASSET_ROOT + "/assets/minigames/tech-vending/v1/vending-machine-close.webp",
  strawberry: ASSET_ROOT + "/assets/minigames/tech-vending/v1/strawberry-nutrition-milk.webp",
  mint: ASSET_ROOT + "/assets/minigames/tech-vending/v1/mint-nutrition-milk.webp",
  expiredLabel: ASSET_ROOT + "/assets/minigames/tech-vending/v1/expired-label.webp",
  enterFragment: ASSET_ROOT + "/assets/minigames/tech-vending/v1/cracked-enter-fragment.webp",
  redLamp: ASSET_ROOT + "/assets/minigames/tech-vending/v1/red-lamp-icon.webp",
  paperTape: ASSET_ROOT + "/assets/minigames/tech-vending/v1/vending_folded_paper_tape_log.webp",
  queueScreen: ASSET_ROOT + "/assets/minigames/tech-vending/v1/vending_low_priority_queue_screen.webp",
};

const TECH_LOG_REVIEW_ASSETS = {
  root: ASSET_ROOT + "/assets/minigames/tech-log-review/v1/",
  ohm: ASSET_ROOT + "/assets/minigames/tech-log-review/v1/log_evidence_ohm_motor_power.webp",
  latency: ASSET_ROOT + "/assets/minigames/tech-log-review/v1/log_evidence_latency_queue.webp",
  binary: ASSET_ROOT + "/assets/minigames/tech-log-review/v1/log_evidence_binary_timeline.webp",
  checksum: ASSET_ROOT + "/assets/minigames/tech-log-review/v1/log_evidence_checksum_mismatch.webp",
  filter: ASSET_ROOT + "/assets/minigames/tech-log-review/v1/log_evidence_moving_average_waveform.webp",
};

const TECH_RED_LIGHT_ASSETS = {
  root: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/",
  scene: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/fcfm_scene_tech_data_tower_first_yellow_light_v001.webp",
  lowfreq: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/log_evidence_low_frequency_help_index.webp",
  spikes: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/log_evidence_moving_average_lowfreq_spikes.webp",
  towerLayers: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/data_tower_status_layers_transparent.webp",
  kuiPanel: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/ui_kui_auto_repair_panel_v001.webp",
  evidence: {
    lowfreq: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/evidence_lowfreq_index.webp",
    spikes: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/evidence_smoothed_spikes.webp",
    vending: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/evidence_vending_low_priority_queue.webp",
    oldlamp: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/evidence_old_lamp_manual_intervention.webp",
    archive: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/evidence_auto_protocol_archive.webp",
    kui: ASSET_ROOT + "/assets/minigames/tech-red-light-review/v1/evidence_kui_auto_fix.webp",
  },
};

const CHAR = {
  cheng_ye:    "01_程野_基础立绘_final_alpha.webp",
  cheng_ye_q:  "01_程野_Q版形象_final_alpha.webp",
  lin_che:     "02_林澈_基础立绘_final_alpha.webp",
  shen_zhiyao: "03_沈知遥_基础立绘_final_alpha.webp",
  shen_zhiyao_q: "03_沈知遥_Q版形象_final_alpha.webp",
  gu_yanzhou:  "04_顾砚舟_基础立绘_final_alpha.webp",
  gu_yanzhou_q: "04_顾砚舟_Q版形象_final_alpha.webp",
  xu_linan:    "05-standee.webp",
  bai_zhi:     "06-standee.webp",
  qin_heng:    "07-standee.webp",
  ji_nanxing:  "08-standee.webp",
  yu_huaijin:  "09_余怀瑾_基础立绘_final_alpha.webp",
  yu_huaijin_q: "09_余怀瑾_Q版形象_final_alpha.webp",
  xia_yuan:    "10-standee.webp",
  sui:         "11_燧_基础立绘_final_alpha.webp",
  kui:         "12_魁_基础立绘_final_alpha.webp",
  sui_reveal:  "11_燧_显真身_standee.webp",
  kui_reveal:  "12_魁_显真身_standee.webp",
  sui_q:       "11_燧_Q版形象_final_alpha.webp",
  kui_q:       "12_魁_Q版形象_final_alpha.webp",
};

const BG = {
  map: ART.scene + "00_城市母版/fcfm_map_overview_futuristic_v006.webp",
  "title-hero": ART.img2world + "fcfm_map_five_district_mood_candidate_v003.webp",
  "elevator-cabin": ART.img2story + "fcfm_story_overview_city_first_sight_wide_candidate_v002.webp",
  "title-splash": ART.game + "fcfm_title_splash_golden_plaza_v001.webp",
  "title-apoc": ART.pre + "cine-apoc-world.webp",
  "title-wall": ART.pre + "wall-overlook.webp",
  "title-arrival": ART.pre + "arrival-gate.webp",
  "cine-classroom": ART.game + "fcfm_cine_classroom_warm_rift_v001.webp",
  "cine-classroom-pre": ART.pre + "cine-classroom-rift.webp",
  plaza: ART.scene + "01_城市不同视角/fcfm_scene_plaza_spark_center_day_v001.webp",
  "grey-pull": ART.scene + "01_城市不同视角/fcfm_scene_wall_grey_tide_traveler_lamp_v001.webp",
  wall: ART.scene + "01_城市不同视角/fcfm_scene_wall_grey_tide_promenade_v001.webp",
  sequence: ART.scene + "03_智核枢纽_tech/fcfm_scene_tech_data_tower_server_room_v001.webp",
  arrival: ART.scene + "01_城市不同视角/fcfm_scene_arrival_gate_bridge_v001.webp",
  "dorm-morning": ART.scene + "04_书屋/fcfm_scene_base_dorm_desk_empty_v002.webp",
  "dorm-full": ART.scene + "04_书屋/fcfm_scene_base_dorm_desk_full_v002.webp",
  corridor: ART.img2story + "fcfm_story_overview_city_first_sight_wide_candidate_v001.webp",
  "phone-chat-dark": ART.scene + "03_智核枢纽_tech/fcfm_scene_tech_data_corridor_v003.webp",
  "sketch-studio": ART.scene + "02_营造美学_design/fcfm_scene_design_sketch_studio_interior_v001.webp",
  workshop: ART.scene + "02_营造美学_design/fcfm_scene_design_maker_workshop_interior_v002.webp",
  "review-room": ART.scene + "02_营造美学_design/fcfm_scene_design_review_room_interior_v002.webp",
  "culture-library": ART.img2pv + "fcfm_pv_background_yuhuaijin_lantern_library_candidate_v001.webp",
  "culture-letters": ART.img2pv + "fcfm_pv_background_yuhuaijin_old_letters_candidate_v001.webp",
  "culture-journal": ART.img2pv + "fcfm_pv_background_yuhuaijin_blank_journal_candidate_v001.webp",
  garden: ART.scene + "02_营造美学_design/fcfm_scene_design_garden_dusk_v001.webp",
  "garden-dusk": ART.scene + "02_营造美学_design/fcfm_scene_design_garden_dusk_v001.webp",
  "district-design": ART.scene + "00_城市母版/fcfm_scene_node_design_perspective_v001.webp",
  courtyard: ART.img2slevel + "fcfm_scene_future_city_overview_candidate_v002.webp",
  "night-model": ART.scene + "02_营造美学_design/fcfm_scene_design_sketch_studio_interior_v001.webp",
  vending: TECH_VENDING_ASSETS.scene,
  "first-yellow": TECH_RED_LIGHT_ASSETS.scene,
  "map-hub": ART.img2world + "fcfm_map_five_district_mood_candidate_v003.webp",
  "data-tower": ART.img2slevel + "fcfm_scene_data_tower_core_candidate_v002.webp",
  elevator: ART.img2story + "fcfm_story_overview_city_first_sight_wide_candidate_v002.webp",
  classroom: ART.img2story + "fcfm_story_overview_classroom_choice_pressure_wide_candidate_v001.webp",
  "classroom-rift": ART.img2story + "fcfm_story_overview_classroom_choice_pressure_wide_candidate_v002.webp",
  "city-sight": ART.img2story + "fcfm_story_overview_city_first_sight_wide_candidate_v002.webp",
  boulevard: ART.scene + "01_城市不同视角/fcfm_scene_city_boulevard_approach_v001.webp",
  "plaza-golden": ART.scene + "01_城市不同视角/fcfm_scene_plaza_spark_center_golden_hour_v001.webp",
  "plaza-night": ART.scene + "01_城市不同视角/fcfm_scene_plaza_spark_center_night_v001.webp",
  "pv-plaza-night": ART.img2pv + "fcfm_pv_background_general_gray_plaza_citynight_candidate_v002.webp",
  godrays: ART.scene + "01_城市不同视角/fcfm_scene_city_distant_godrays_v001.webp",
};

/* 登录界面固定主图（与地图枢纽一致） */
const TITLE_BG = "map-hub";
const SHOWCASE_URL = "#";

/* 开场分镜兜底（当前镜头全挂时依次尝试） */
const CINE_FALLBACK = [
  "title-splash", "cine-classroom-pre", "title-apoc", "plaza-golden", "arrival",
];

const AVATAR = {
  sui_ghost: ART.pre + "av-sui-ghost-lg.webp",
  sui_q_locked: ASSET_ROOT + "/assets/ui/dialogue/portraits/sui-q-locked.webp",
  sui_q: ART.char + CHAR.sui_q,
  sui_true: ART.char + CHAR.sui,
  sui_reveal: ART.char + CHAR.sui_reveal,
  kui_ghost: ART.pre + "av-kui-ghost-lg.webp",
  kui_q_locked: ASSET_ROOT + "/assets/ui/dialogue/portraits/kui-q-locked.webp",
  kui_q: ART.char + CHAR.kui_q,
  kui: ART.pre + "av-kui-true.webp",
  kui_true: ART.char + CHAR.kui,
  kui_reveal: ART.char + CHAR.kui_reveal,
};

/* 五大街区（地图枢纽） */
const DISTRICTS = {
  design: {
    id: "design", name: "营造美学", lamp: "造物灯塔", theme: "design",
    color: "#d4a574", abilities: "空间 · 审美 · 实践",
    desc: "造物工坊、评图室、模型教室——用手把想法站住。",
    sceneImg: ART.scene + "02_营造美学_design/fcfm_scene_design_maker_workshop_interior_v002.webp",
    hotspot: { left: "56%", top: "16%", width: "24%", height: "26%" },
    partners: ["gu_yanzhou", "shen_zhiyao"],
    storyEntry: "ch05_path", unlockFlag: null,
  },
  tech: {
    id: "tech", name: "智核枢纽", lamp: "序列灯塔", theme: "tech",
    color: "#7eb8ff", abilities: "逻辑 · 记忆 · 实践",
    desc: "数据塔与调试连廊——在噪声里找到那一行真正的错误。",
    sceneImg: ART.scene + "03_智核枢纽_tech/fcfm_scene_tech_data_corridor_v003.webp",
    hotspot: { left: "6%", top: "18%", width: "24%", height: "26%" },
    partners: ["cheng_ye", "lin_che"],
    storyEntry: "ch03_go", unlockFlag: "design_done",
  },
  culture: {
    id: "culture", name: "文心原野", lamp: "叙事灯塔", theme: "culture",
    color: "#c8a0d8", abilities: "表达 · 共情 · 审美",
    desc: "灯笼书库与空白页手账——把被系统写好的报告，改回有人亲自听过的故事。",
    sceneImg: ART.scene + "00_城市母版/fcfm_scene_node_letters_perspective_v001.webp",
    hotspot: { left: "10%", top: "58%", width: "22%", height: "24%" },
    partners: ["yu_huaijin"], storyEntry: "ch04_go", unlockFlag: "tech_done",
  },
  med: {
    id: "med", name: "杏林方舟", lamp: "疗愈灯塔", theme: "med",
    color: "#6fcf97", abilities: "共情 · 记忆 · 体魄",
    desc: "第一卷尚未开放。",
    sceneImg: ART.scene + "01_城市不同视角/fcfm_scene_plaza_spark_center_day_v001.webp",
    hotspot: { left: "68%", top: "58%", width: "22%", height: "24%" },
    partners: [], storyEntry: null, unlockFlag: "vol2", locked: true,
  },
  biz: {
    id: "biz", name: "商政议事厅", lamp: "契约灯塔", theme: "biz",
    color: "#e8c878", abilities: "表达 · 逻辑 · 共情",
    desc: "第一卷尚未开放。",
    sceneImg: ART.scene + "01_城市不同视角/fcfm_scene_city_boulevard_approach_v001.webp",
    hotspot: { left: "36%", top: "62%", width: "24%", height: "22%" },
    partners: [], storyEntry: null, unlockFlag: "vol2", locked: true,
  },
};

const KUI_HELP = {
  skip: "寻求魁的建议 · 让他代为完成",
  hint: "魁的冷蓝界面一闪而过：「这段我来。能力不变，火种会黯一分，胸口会多一道序列刻痕。」",
  answer: "寻求魁的建议 · 代为作答",
  reflect: "寻求魁的建议 · 略过今夜反思",
  game: "寻求魁的建议 · 代为完成",
};

const PARTNERS = {
  gu_yanzhou: {
    id: "gu_yanzhou", name: "顾砚舟", major: "造物工坊", district: "design", burn: ["PRA", 6],
    portrait: ART.char + CHAR.gu_yanzhou,
    qPortrait: ART.char + CHAR.gu_yanzhou_q,
    keyart: ART.showcaseChar + "04-standee.webp",
    cardBg: BG.workshop,
    skills: "实践 · 空间 · 审美",
    side: "right",
    quips: ["别背词，讲你到底改了哪里。", "先说人怎么用，再说图好不好看。"],
    onPick: { good: "这句能用。", mid: "方向对，再说具体点。", bad: "这句会被追问。" },
    drill: [
      { q: "掌心灯为什么要做成掌中尺寸？", opts: [
        { t: "随身、可控的暖光，给人不确定前路时一点安全感", s: 3 },
        { t: "因为手比脸小", s: 0 },
        { t: "规范要求统一尺寸", s: 1 },
      ]},
      { q: "拼装掌心灯，最先要固定什么？", opts: [
        { t: "灯壳与握柄的受力关系，让整体站得住", s: 3 },
        { t: "外观好不好看", s: 0 },
        { t: "柔光罩的颜色", s: 1 },
      ]},
    ],
  },
  shen_zhiyao: {
    id: "shen_zhiyao", name: "沈知遥", major: "夜间模型教室", district: "design", burn: ["SPA", 6],
    portrait: ART.char + CHAR.shen_zhiyao,
    qPortrait: ART.char + CHAR.shen_zhiyao_q,
    keyart: ART.showcaseChar + "03-standee.webp",
    cardBg: BG["night-model"],
    skills: "空间 · 审美 · 记忆",
    side: "left",
    quips: ["不要靠左。", "站在门口可以。"],
    onPick: { good: "……还行。", mid: "别只看好不好看。", bad: "这不像你愿意停下来的地方。" },
    drill: [
      { q: "白塔模型窗内暖光象征什么？", opts: [
        { t: "信仰与秩序——空间先立住，才谈得上温度", s: 3 },
        { t: "越亮越费电", s: 0 },
        { t: "只是装饰灯", s: 0 },
      ]},
      { q: "评价一个空间，沈知遥最看重？", opts: [
        { t: "能不能让人停下、走回来", s: 3 },
        { t: "拍照出不出片", s: 0 },
        { t: "面积够不够大", s: 1 },
      ]},
    ],
  },
  cheng_ye: {
    id: "cheng_ye", name: "程野", major: "智核枢纽", district: "tech", burn: ["LOG", 6],
    portrait: ART.char + CHAR.cheng_ye,
    qPortrait: ART.char + CHAR.cheng_ye_q,
    keyart: ART.showcaseChar + "01-standee.webp",
    cardBg: BG.vending,
    skills: "逻辑 · 记忆 · 实践",
    side: "right",
    quips: ["污蔑。", "人类文明不能只靠宏大命题运转。"],
    onPick: { good: "还行，没学坏。", mid: "再想想售货机为什么坏。", bad: "这答案智核枢纽不认。" },
  },
  lin_che: {
    id: "lin_che", name: "林澈", major: "复核模型室", district: "tech", burn: ["MEM", 6],
    portrait: ART.char + CHAR.lin_che,
    qPortrait: ART.showcaseFinalChar + "02-q.webp",
    keyart: ART.showcaseChar + "02-standee.webp",
    cardBg: BG["data-tower"],
    skills: "记忆 · 逻辑 · 表达",
    side: "left",
    quips: ["先记录差异，不急着定性。", "误差不是错误，但必须说明它从哪里来。"],
    onPick: { good: "证据链成立。", mid: "还差一个可复核来源。", bad: "这不是结论，是情绪。" },
  },
  yu_huaijin: {
    id: "yu_huaijin", name: "余怀瑾", major: "灯笼书库", district: "culture", burn: ["MEM", 6],
    portrait: ART.char + CHAR.yu_huaijin,
    qPortrait: ART.char + CHAR.yu_huaijin_q,
    keyart: ART.showcaseChar + "09-standee.webp",
    cardBg: BG["culture-library"],
    skills: "记忆 · 表达 · 共情",
    side: "left",
    quips: ["先别急着总结。把来源、时间和说话的人留下。", "能写得漂亮，不等于已经听懂。"],
    onPick: { good: "这一句有来源，也有人。", mid: "方向对，但还要补一个证据位置。", bad: "这像结论，不像记录。" },
  },
};

const MEMENTOS = {
  "memento-lamp": {
    id: "palm_lamp", name: "掌心灯", owner: "顾砚舟",
    desk: { left: "29%", top: "48%", width: "18%" },
    thumb: ART.mementoThumb + "fcfm_memento_palm_lamp_evidence_thumb_v001.webp",
    model: ART.memento3d + "fcfm_memento_palm_lamp_3d_transparent_v001.webp",
    modelFocus: "center",
    card: {
      title: "营造美学 · 掌心灯",
      hook: "黄铜掌心灯：小、暖、可携带——造物温度的缩影。",
      points: ["工业设计关注真实场景与人体尺度。", "暖光核心=安全感，不是亮度竞赛。"],
    },
  },
  "memento-tower": {
    id: "white_tower_model", name: "白塔小模型", owner: "沈知遥",
    desk: { left: "47%", top: "35%", width: "18%" },
    thumb: ART.mementoThumb + "fcfm_memento_white_tower_model_evidence_thumb_v001.webp",
    model: ART.memento3d + "fcfm_memento_white_tower_model_3d_transparent_v001.webp",
    modelFocus: "center",
    card: {
      title: "营造美学 · 白塔与秩序",
      hook: "新哥特塔模的暖窗光，象征『先立结构、再谈温度』的营造逻辑。",
      points: ["模型是思想的物化：体量关系先于装饰。", "窗内光=使用者的存在，建筑为人而立。"],
    },
  },
  "memento-enter": {
    id: "cracked_enter_key", name: "裂纹回车键", owner: "程野",
    desk: { left: "64%", top: "53%", width: "14%" },
    thumb: ART.mementoThumb + "fcfm_memento_cracked_enter_key_evidence_thumb_v001.webp",
    model: ART.memento3d + "fcfm_memento_cracked_enter_key_3d_transparent_v001.webp",
    modelFocus: "55% 50%",
    card: {
      title: "智核枢纽 · 裂纹回车键",
      hook: "不是每一次 Enter 都意味着执行正确；按下之前，要知道自己提交了什么。",
      points: ["结果正确不代表过程可信。", "手动复盘不是低效，是让系统错误有机会被人看见。"],
    },
  },
  "memento-chip": {
    id: "empty_error_sheet", name: "空误差片", owner: "林澈",
    desk: { left: "77%", top: "42%", width: "13%" },
    thumb: ART.mementoThumb + "fcfm_memento_empty_error_sheet_evidence_thumb_v001.webp",
    model: ART.memento3d + "fcfm_memento_empty_error_sheet_3d_transparent_v001.webp",
    modelFocus: "50% 50%",
    card: {
      title: "智核枢纽 · 空误差片",
      hook: "林澈留下的透明误差片：它不装答案，只保留系统暂时解释不了的差异。",
      points: ["误差不是错误，有时是模型还没学会看见的人。", "不要急着清洗异常；先记录来源、时间和现场差异。"],
    },
  },
  "memento-blank-journal": {
    id: "blank_journal_page", name: "空白页手账", owner: "余怀瑾",
    desk: { left: "18%", top: "35%", width: "15%" },
    thumb: ART.mementoThumb + "fcfm_memento_blank_journal_page_evidence_thumb_v001.webp",
    model: ART.memento3d + "fcfm_memento_blank_journal_page_3d_transparent_v001.webp",
    modelFocus: "50% 50%",
    card: {
      title: "文心原野 · 空白页手账",
      hook: "余怀瑾留下的半本空白页：不是没写完，而是还相信有人值得被认真写下。",
      points: ["记录不是替人下结论，而是保留他亲自说过的话。", "来源、差异和沉默，都是故事的一部分。"],
    },
  },
};

const GAMES = {
  "palm-lamp": { name: "掌心灯 · 拼装", main: "PRA", sub: "AES", sPass: 55, kind: "assemble" },
  "pitch-defense": { name: "评图室 · 方案答辩", main: "EXP", sub: "LOG", sPass: 58, kind: "quiz" },
  "white-tower-sightline": { name: "白塔 · 三次看见", main: "SPA", sub: "AES", sPass: 60, kind: "sightline" },
  "white-tower-v2": { name: "白塔 · 影窗校准", main: "SPA", sub: "AES", sPass: 62, kind: "tower-v2" },
  "gray-tide-defense": { name: "灰潮侵袭 · 第一线", main: "PRA", sub: "EMP", sPass: 60, kind: "graywall" },
  "vending-slot": { name: "坏掉的售货机 · 草莓校准", main: "LOG", sub: "PRA", sPass: 58, kind: "slot" },
  "log-defense": { name: "复盘室 · 日志质询", main: "EXP", sub: "LOG", sPass: 58, kind: "logquiz" },
  "red-light-trace": { name: "第一盏黄灯 · 追源复核", main: "LOG", sub: "MEM", sPass: 62, kind: "trace" },
  "culture-memory-review": { name: "文心原野 · 记忆互证", main: "MEM", sub: "EXP", sPass: 58, kind: "quiz" },
  "tower-structure": { name: "夜间模型 · 结构要点", main: "SPA", sub: "AES", sPass: 55, kind: "pick" },
};

const GAME_MEMENTOS = {
  "palm-lamp": "memento-lamp",
  "white-tower-sightline": "memento-tower",
  "white-tower-v2": "memento-tower",
  "log-defense": "memento-enter",
  "red-light-trace": "memento-chip",
};

const LAMP_ASSET = ASSET_ROOT + "/assets/minigames/palm-lamp/generated-v1/";

const LAMP_PARTS = [
  {
    id: "shell", label: "黄铜骨架", slot: "base", step: "01",
    cue: "先固定骨架，光才有能站住的地方。", learn: "结构先立住",
    asset: LAMP_ASSET + "palm-lamp-base-frame.webp",
    target: { x: 50, y: 69, radius: 28 },
    wrong: "别急着点亮。光没有骨架，只会摔碎。",
  },
  {
    id: "wick", label: "暖光核心", slot: "core", step: "02",
    cue: "灯芯要居中，光源才不会偏。", learn: "核心要稳定",
    asset: LAMP_ASSET + "palm-lamp-light-core.webp",
    target: { x: 50, y: 56, radius: 20 },
    wrong: "灯芯先别悬着，它得有地方站。",
  },
  {
    id: "handle", label: "提梁握柄", slot: "handle", step: "03",
    cue: "握柄贴合掌心，工具才真正属于使用者。", learn: "尺度贴近人",
    asset: LAMP_ASSET + "palm-lamp-handle-grip.webp",
    target: { x: 50, y: 34, radius: 27 },
    wrong: "提梁不是装饰，手要先相信它。",
  },
  {
    id: "shade", label: "亚麻柔光罩", slot: "shade", step: "04",
    cue: "最后盖上柔光罩，让光不刺眼也不散掉。", learn: "温度来自收束",
    asset: LAMP_ASSET + "palm-lamp-diffuser-shade.webp",
    target: { x: 50, y: 57, radius: 24 },
    wrong: "最后再柔光。太早盖住，你连问题在哪都看不见。",
  },
];

const LAMP_TUNING = {
  handleAngle: {
    label: "提梁角度", min: 40, max: 86, value: 63, good: [58, 74],
    low: "提不起来的灯，只能留在桌上。",
    high: "手会累。工具不能只顾自己好看。",
  },
  brightness: {
    label: "灯芯亮度", min: 30, max: 100, value: 70, good: [62, 78],
    low: "它不是摆件。人要靠它看见下一步。",
    high: "你这是照明，不是审讯。",
  },
  diffuserOpen: {
    label: "柔光展开", min: 25, max: 92, value: 56, good: [48, 68],
    low: "太硬。它会刺到第一个相信它的人。",
    high: "光散了。像一句没落点的话。",
  },
};

const LAMP_COMPLETE_ASSET = LAMP_ASSET + "palm-lamp-complete.webp";

const TOWER_ASSET = ASSET_ROOT + "/assets/minigames/white-tower/sightline-v1/";

const TOWER_ASSETS = {
  base: TOWER_ASSET + "base.webp",
  bench: TOWER_ASSET + "bench.webp",
  glow: TOWER_ASSET + "glow.webp",
  lower: TOWER_ASSET + "lower.webp",
  middle: TOWER_ASSET + "middle.webp",
  pin: TOWER_ASSET + "pin.webp",
  spire: TOWER_ASSET + "spire.webp",
  viewfinder: TOWER_ASSET + "viewfinder.webp",
  wall: TOWER_ASSET + "wall.webp",
};

const TOWER_SPACE = [
  {
    id: "steps", label: "入口石阶", step: "01", asset: TOWER_ASSETS.base,
    target: { x: 20, y: 82, radius: 17 },
    cue: "入口别贴到塔脚。人得先知道自己从哪儿来。",
    wrong: "沈知遥：「石阶先放门口。你现在像是从塔里倒着走出来。」",
  },
  {
    id: "wall", label: "半高低墙", step: "02", asset: TOWER_ASSETS.wall,
    target: { x: 40, y: 63, radius: 18 },
    cue: "低墙挡一下视线，人才会在转角多看一眼。",
    wrong: "沈知遥：「墙不是拿来堵人的。往转角挪。」",
  },
  {
    id: "bench", label: "停留长椅", step: "03", asset: TOWER_ASSETS.bench,
    target: { x: 60, y: 77, radius: 16 },
    cue: "长椅留在塔下前一点。不是每个人都一口气走到终点。",
    wrong: "沈知遥：「椅子放这里，坐下的人只能研究墙。」",
  },
];

const TOWER_VIEWS = [
  {
    id: "entry", label: "门口初见点", step: "04",
    target: { x: 20, y: 86, radius: 14 },
    cue: "门口只能先看见塔尖，不用一开始把话说完。",
    wrong: "沈知遥：「门口点太靠里了。你已经进场了，不叫初见。」",
  },
  {
    id: "turn", label: "转角回头点", step: "05",
    target: { x: 43, y: 64, radius: 14 },
    cue: "转角要能看见塔身和窗，人会在这里慢下来。",
    wrong: "沈知遥：「你站这儿只能看见墙。除非你主要想研究墙。」",
  },
  {
    id: "near", label: "塔下停留点", step: "06",
    target: { x: 63, y: 77, radius: 14 },
    cue: "塔下点别贴太死。留半步，人会自己补上。",
    wrong: "沈知遥：「太近了。你这是要撞上去。」",
  },
];

const TOWER_LIGHT = {
  id: "light", label: "导光片", step: "07", asset: TOWER_ASSETS.glow,
  target: { x: 62, y: 41, radius: 18 },
  angles: ["偏向门口", "穿过转角", "照进塔窗"],
  cue: "把导光片拖到半空，再旋到能照进塔窗。",
  wrong: "沈知遥：「光片不是贴纸。放到转角上方。」",
};

const TOWER_V2_ASSET = ASSET_ROOT + "/assets/minigames/white-tower/shadow-v1/";

const TOWER_V2_ASSETS = {
  tower: TOWER_V2_ASSET + "white-tower-model-crop.webp",
  lamp: TOWER_V2_ASSET + "desk-lamp-crop.webp",
};

const TOWER_V2_ROUNDS = [
  {
    id: "spire", label: "塔尖", step: "01",
    targetName: "塔尖轮廓",
    angle: -18, lamp: 34, shade: 78,
    tolerance: { angle: 8, lamp: 10, shade: 22 },
    cue: "先找塔尖。入口只要让人抬一下头，不用把整座塔都讲完。",
    success: "塔尖进框。沈知遥：「停，这个角度能用。」",
    hint: "塔尖偏了。先转底座，再把灯往左收一点。",
  },
  {
    id: "window", label: "拱窗", step: "02",
    targetName: "拱窗轮廓",
    angle: 2, lamp: 53, shade: 42,
    tolerance: { angle: 7, lamp: 9, shade: 12 },
    cue: "第二面找窗。遮掉多余墙影，让那点光自己露出来。",
    success: "窗影亮了。沈知遥：「人会在这里慢下来。」",
    hint: "窗被影子糊住了。遮光片别太开，也别把窗盖没。",
  },
  {
    id: "whole", label: "整塔", step: "03",
    targetName: "整塔轮廓",
    angle: 16, lamp: 68, shade: 26,
    tolerance: { angle: 8, lamp: 10, shade: 12 },
    cue: "最后找整塔。塔尖、窗、底座都要在影子里站住。",
    success: "整塔落进框里。沈知遥：「好了，别动。」",
    hint: "整塔还散。灯拉远一点，遮光片别抢底座。",
  },
];

const GRAY_TIDE_ASSET = ASSET_ROOT + "/assets/minigames/architecture-lab/gray-wall/";

const GRAY_TIDE_ASSETS = {
  anchor: GRAY_TIDE_ASSET + "anchor.webp",
  gate: GRAY_TIDE_ASSET + "gate.webp",
  lamp: GRAY_TIDE_ASSET + "lamp.webp",
  platform: GRAY_TIDE_ASSET + "platform.webp",
  repairLine: GRAY_TIDE_ASSET + "repair-line.webp",
  survivor: GRAY_TIDE_ASSET + "survivor.webp",
  tide: GRAY_TIDE_ASSET + "tide.webp",
  wallCorner: GRAY_TIDE_ASSET + "wall-corner.webp",
  wallStraight: GRAY_TIDE_ASSET + "wall-straight.webp",
};

const GRAY_TIDE_STEPS = [
  {
    id: "wall", label: "立起折角灰墙", asset: GRAY_TIDE_ASSETS.wallCorner,
    cue: "先让灰潮有东西可以撞上，不要让人直接站在浪前。",
    wrong: "先挡住灰潮。灯和锚点都不能替墙承受第一下。",
  },
  {
    id: "anchor", label: "打下地锚", asset: GRAY_TIDE_ASSETS.anchor,
    cue: "墙站住以后，要把它钉回地面。结构不能只靠愿望。",
    wrong: "墙还没被固定住。没有锚点，下一阵风会把它带走。",
  },
  {
    id: "repair", label: "接上修复线", asset: GRAY_TIDE_ASSETS.repairLine,
    cue: "修复线把裂口缝住。能量先走线，再走人。",
    wrong: "修复线要接在锚点之后，不然它只会悬在半空。",
  },
  {
    id: "lamp", label: "点亮掌心灯", asset: GRAY_TIDE_ASSETS.lamp,
    cue: "最后点灯。不是驱散一切，只是让身边的人看见下一步。",
    wrong: "灯不能第一个冲出去。先让空间能护住人。",
  },
];

const PICK_Q = {
  "tower-structure": {
    q: "白塔模型没倒，靠的是哪组结构逻辑？",
    img: BG["garden-dusk"],
    cap: "曾经，我们靠低重心、宽基座和多斜撑，让塔在风里仍然站住。",
    opts: [
      { t: "低重心 · 宽基座 · 多斜撑 · 连成一体落地", s: 3 },
      { t: "塔越高越稳", s: 0 },
      { t: "靠胶水粘牢就行", s: 1 },
      { t: "好看比重更重要", s: 0 },
    ],
  },
};

const QUIZ = [
  {
    q: "评委：凭什么说方案解决了通风？",
    img: BG["review-room"],
    cap: "曾经，我们把楼栋错开、底层架空，让穿堂风自己穿过小区。",
    opts: [
      { t: "朝向不错，户型也方正，应该没问题。", s: 1, hint: "太泛了。评委会继续问：风到底从哪儿进、从哪儿出？" },
      { t: "按夏季主导风向把楼栋错位 15°，底层架空形成风廊。", s: 3, hint: "可以。把风向、错位和底层架空说清楚就行。" },
      { t: "加了不少可开启外窗，自然通风肯定够。", s: 2, hint: "有窗不等于有风。还得说清楚风路。" },
      { t: "规范没强制要求逐户算通风，验收能过。", s: 0, hint: "别这么答。验收能过，不代表方案真的解决了问题。" },
    ],
  },
  {
    q: "评委：日照与间距如何平衡密度？",
    img: BG.workshop,
    cap: "曾经，每户人家都该分到一段冬日的阳光——楼与楼之间的距离，是替光留的路。",
    opts: [
      { t: "按大寒日 2h 日照标准反推间距，南向退台保证底层住户。", s: 3, hint: "这句够实。标准、间距、底层住户都说到了。" },
      { t: "把楼都压矮，间距自然够。", s: 1, hint: "太粗了。压矮不是唯一办法，面积也会掉。" },
      { t: "尽量排满，日照差的做成商业。", s: 1, hint: "听起来像绕题。人住的地方不能被你顺手牺牲掉。" },
      { t: "参考隔壁楼盘的间距照抄。", s: 0, hint: "别抄。评委问一句数据从哪来，你就卡住了。" },
    ],
  },
  {
    q: "评委：这个设计回应了什么真实问题？",
    img: BG["garden-dusk"],
    cap: "曾经，黄昏的小公园里老人闲坐、孩子奔跑——一个好设计，是让邻里重新照面的地方。",
    opts: [
      { t: "主要是让立面更有标志性、更好看。", s: 1, hint: "只说好看不够。评委问居民得到什么，你就没话了。" },
      { t: "老人下楼难、孩子没处玩——用连廊与口袋公园缝合社区。", s: 3, hint: "这个贴近。对象、问题、做法都能落地。" },
      { t: "提升了容积率和去化速度。", s: 1, hint: "这是销售话术，不是设计答辩。" },
      { t: "满足了任务书的全部硬指标。", s: 2, hint: "硬指标是底线。再补一句它解决了谁的麻烦。" },
    ],
  },
];

const KCARDS = {
  "palm-lamp": {
    title: "营造美学 · 掌心灯拼装",
    img: ART.mementoThumb + "fcfm_memento_palm_lamp_evidence_thumb_v001.webp",
    hook: "掌心灯要小、暖、可携带——零件对了，光才站得住。",
    points: ["灯壳承力，灯芯居中，握柄贴合掌心。", "柔光罩最后上，先保证结构再谈温度。"],
  },
  "pitch-defense": {
    title: "评图室 · 通风·日照·社区",
    img: BG["review-room"],
    hook: "答辩争的通风、日照、邻里，背后都有硬规范撑着。",
    points: ["主导风向 + 底层架空 = 风廊。", "日照间距按大寒/冬至反推。", "社区缝合：连廊、口袋公园。"],
  },
  "white-tower-sightline": {
    title: "营造美学 · 动线与视线",
    img: ART.mementoThumb + "fcfm_memento_white_tower_model_evidence_thumb_v001.webp",
    hook: "白塔不是一次看完的摆件。入口、转角、塔下，各自给人一段理由。",
    points: ["动线不是最短路线，而是人愿意继续走的路线。", "观察点决定建筑被怎样看见。", "光线可以引导停留，而不只是照亮物体。"],
  },
  "white-tower-v2": {
    title: "营造美学 · 光影与视角",
    img: TOWER_V2_ASSETS.tower,
    hook: "白塔不是被说明白的，是被一次次看见的。塔尖、拱窗、整塔，各自需要不同的角度和光。",
    points: ["旋转模型会改变人最先看见的形体。", "遮光不是挡住空间，而是把重点从噪声里取出来。", "光线能让入口、转角和停留点形成节奏。"],
  },
  "gray-tide-defense": {
    title: "营造美学 · 灰潮第一线",
    img: GRAY_TIDE_ASSETS.gate,
    hook: "第一次抵御灰潮，不是一个人冲上去，而是让墙、锚点、修复线和灯依次承担。",
    points: ["空间先护住人，勇气才有落脚处。", "修复不是消灭灰潮，而是在裂口边留下可返回的路。"],
  },
  "vending-slot": {
    title: "智核枢纽 · 过度优化售货机",
    img: BG.vending,
    hook: "售货机没有坏得很壮烈。它只是先扣钱、再查库存，还把草莓味排进了“稍后”。",
    points: ["先确认有没有货，再扣钱，这是人类文明底线。", "低优先级不是无优先级。排到最后的小事，也可能是红灯亮起前的第一声提示。"],
  },
  "log-defense": {
    title: "智核枢纽 · 日志可信度",
    img: ART.mementoThumb + "fcfm_memento_cracked_enter_key_evidence_thumb_v001.webp",
    hook: "旧灯明明参与了灰潮防线，系统却把它写成了自动协议成功。",
    points: ["证据链要能互相指认：时间戳、现场痕迹、人工操作。", "系统结论和现场经历冲突时，先不要急着删除过程。"],
  },
  "red-light-trace": {
    title: "智核枢纽 · 第一盏黄灯",
    img: BG["data-tower"],
    hook: "真正危险的不是报警以后，而是报警之前那些被平滑、延后、归档为正常的信号。",
    points: ["按时间追源，不按响度追红灯。", "误差不是错误；保留误差，才可能保留被模型暂时解释不了的人。"],
  },
  "tower-structure": {
    title: "白塔模型 · 结构为什么没倒",
    img: BG["garden-dusk"],
    hook: "沈知遥的白塔靠低重心、宽基座、多斜撑、连成一体落地。",
    points: ["三角与斜撑：侧向力得导到地面。", "空间不是好不好看，是能不能让人停下。"],
  },
};

const sparkOpts = (items) => items.map(([key, text]) => ({ key, text }));

const SPARK_KNOWLEDGE_CARDS = {
  "design-01": { no: "01", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "人体测量百分位", title: "人体测量百分位", img: ART.sparkCards + "营造美学/01_顾砚舟_人体测量百分位.webp", desc: "人体测量百分位表示某项身体尺寸在人群分布中的位置。公共产品常用第 5 至第 95 百分位校核，以覆盖大多数使用者。", points: ["可达距离通常要照顾身体尺寸较小者。", "净空尺寸通常要容纳身体尺寸较大者。", "平均值不能代表全部使用者。"], q: "设计公共设备的操作按钮，希望大多数人都能够到，优先应校核什么？", correct: "B", opts: [{ key: "A", text: "身材最高者的肩宽" }, { key: "B", text: "身材较小者的可达范围" }, { key: "C", text: "所有人身体尺寸的平均值" }, { key: "D", text: "设备制造者的身高" }], explain: "可达性由较短的手臂和较小的身体尺度限制，因此应优先校核低百分位人群的可达范围。" },
  "design-02": { no: "02", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "握持直径", title: "握持直径", img: ART.sparkCards + "营造美学/02_顾砚舟_握持直径.webp", desc: "握持直径决定手指环抱程度与手腕姿态。合适的直径能在力量、控制精度和持续使用疲劳之间取得平衡。", points: ["过细会增加局部压强与手指负担。", "过粗会降低抓握力量与控制能力。", "表面摩擦和腕部中立姿态同样重要。"], q: "掌心灯握柄怎样设计更符合手部工效？", correct: "C", opts: [{ key: "A", text: "越细越省材料" }, { key: "B", text: "越粗越显得结实" }, { key: "C", text: "让手指自然环抱，并使手腕保持接近中立" }, { key: "D", text: "只按外观比例决定尺寸" }], explain: "自然环抱和中立腕姿能减少局部压迫及肌肉负担，同时保留稳定的操控能力。" },
  "design-03": { no: "03", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "重心与力矩", title: "重心与力矩", img: ART.sparkCards + "营造美学/03_顾砚舟_重心与力矩.webp", desc: "重心是物体重力合力的作用点。重力作用线偏离握持点或支撑区域时，会产生使物体旋转的力矩。", points: ["重物越远离握持点，产生的力矩越大。", "重心靠近手掌可降低腕部负担。", "静置时重心投影应落在支撑范围内。"], q: "为了让掌心灯长时间握持更省力，电池模块应优先放在哪里？", correct: "A", opts: [{ key: "A", text: "靠近手掌和握持轴线" }, { key: "B", text: "尽量伸到灯体最前端" }, { key: "C", text: "放在最高处增加存在感" }, { key: "D", text: "位置无关，只看总重量" }], explain: "电池靠近握持轴线可缩短重力力臂，从而减小手腕需要抵抗的力矩。" },
  "design-04": { no: "04", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "可供性", title: "可供性", img: ART.sparkCards + "营造美学/04_顾砚舟_可供性.webp", desc: "可供性是物体通过形态、位置和反馈，向使用者暗示它可以怎样被操作的设计特征。", points: ["把手暗示拉动，凸起按钮暗示按压。", "操作线索应与真实功能一致。", "好的可供性能减少额外说明。"], q: "哪种设计最能让使用者不看说明也知道“这里可以按”？", correct: "D", opts: [{ key: "A", text: "完全隐藏操作区域" }, { key: "B", text: "在平面上印一段很长的说明文字" }, { key: "C", text: "把开关做得与装饰纹理完全相同" }, { key: "D", text: "使用带行程和按压反馈的凸起按钮" }], explain: "可见的凸起、可按压形态和操作反馈共同提供了明确的按压暗示。" },
  "design-05": { no: "05", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "防错设计", title: "防错设计", img: ART.sparkCards + "营造美学/05_顾砚舟_防错设计.webp", desc: "防错设计通过形状、接口或操作顺序约束，使错误难以发生，或在造成损害前被立即发现。", points: ["不兼容的部件应无法错误装入。", "预防错误优于事后警告。", "错误反馈应及时且明确。"], q: "哪种掌心灯接口最符合防错设计？", correct: "B", opts: [{ key: "A", text: "正反方向都能插入，但插错会烧坏灯芯" }, { key: "B", text: "使用非对称卡口，只允许正确方向装入" }, { key: "C", text: "接口完全相同，靠使用者记忆位置" }, { key: "D", text: "去掉所有定位结构以方便生产" }], explain: "非对称卡口直接排除了错误方向，使装配错误在结构层面无法发生。" },
  "design-06": { no: "06", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "模块化装配", title: "模块化装配", img: ART.sparkCards + "营造美学/06_顾砚舟_模块化装配.webp", desc: "模块化装配把产品拆分为接口标准化、功能相对独立的单元，使部件能够组合、替换和升级。", points: ["模块之间需要稳定统一的接口。", "损坏部件可以单独更换。", "模块化有利于维护与产品升级。"], q: "掌心灯采用模块化设计后，哪种维护方式最合理？", correct: "C", opts: [{ key: "A", text: "灯芯损坏后整灯报废" }, { key: "B", text: "所有零件永久胶合在一起" }, { key: "C", text: "单独拆下并更换标准灯芯模块" }, { key: "D", text: "每次维修都重新设计接口" }], explain: "标准化接口使故障模块可以独立替换，而不必废弃仍能正常工作的其他部件。" },
  "design-07": { no: "07", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "材料—工艺匹配", title: "材料—工艺匹配", img: ART.sparkCards + "营造美学/07_顾砚舟_材料工艺匹配.webp", desc: "材料—工艺匹配要求产品形态、壁厚和精度符合材料特性及制造方法，避免只画出无法稳定生产的外形。", points: ["注塑件需要合理壁厚与脱模斜度。", "钣金件需要考虑折弯半径。", "原型工艺不能直接代表量产工艺。"], q: "塑料灯壳准备采用注塑成型，设计时最应补充哪项考虑？", correct: "A", opts: [{ key: "A", text: "合理壁厚与脱模斜度" }, { key: "B", text: "任意倒扣越多越牢固" }, { key: "C", text: "所有区域都做成实心" }, { key: "D", text: "完全照搬手工雕刻形态" }], explain: "稳定的壁厚与脱模斜度能减少缩水、翘曲和脱模困难，是注塑结构的基础要求。" },
  "design-08": { no: "08", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "CMF 设计", title: "CMF 设计", img: ART.sparkCards + "营造美学/08_顾砚舟_CMF设计.webp", desc: "CMF 设计通过色彩、材料与表面处理共同塑造产品的视觉层级、触觉感受、耐用性和情绪印象。", points: ["色彩可区分功能与操作层级。", "材料影响温度感、重量感和触感。", "表面处理影响防滑、耐磨与反光。"], q: "掌心灯握柄采用细腻哑光纹理，最直接改善了什么？", correct: "D", opts: [{ key: "A", text: "电池容量" }, { key: "B", text: "灯芯发光效率" }, { key: "C", text: "产品内部电路" }, { key: "D", text: "握持防滑与触觉感受" }], explain: "哑光纹理属于表面处理，可增加接触摩擦并改变触觉及视觉反光。" },
  "design-09": { no: "09", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "快速原型", title: "快速原型", img: ART.sparkCards + "营造美学/09_顾砚舟_快速原型.webp", desc: "快速原型用低成本、适当精度的模型尽早验证关键假设，并依据真实测试结果迭代方案。", points: ["原型精度应匹配要验证的问题。", "一轮测试尽量聚焦关键变量。", "失败结果也是有效设计信息。"], q: "正式开模前只想验证掌心灯握柄是否舒适，最合适的做法是什么？", correct: "B", opts: [{ key: "A", text: "直接投入金属量产" }, { key: "B", text: "制作一比一泡沫或 3D 打印握持原型" }, { key: "C", text: "只看电脑渲染图" }, { key: "D", text: "先设计包装盒" }], explain: "一比一低成本原型足以测试握持尺寸与动作，不必提前承担正式模具成本。" },
  "design-10": { no: "10", owner: "gu_yanzhou", district: "design", speaker: "顾砚舟", knowledge: "可维修性", title: "可维修性", img: ART.sparkCards + "营造美学/10_顾砚舟_可维修性.webp", desc: "可维修性设计让产品能够被安全拆解、检查和更换易损件，从而延长使用寿命并减少资源浪费。", points: ["紧固件应可接近且可重复拆装。", "电池、灯芯等易损件应能独立更换。", "材料标识有利于回收处理。"], q: "哪种掌心灯方案最有利于后期维修？", correct: "C", opts: [{ key: "A", text: "外壳永久焊死" }, { key: "B", text: "电池与灯芯全部灌胶封装" }, { key: "C", text: "使用标准螺钉，并预留独立电池仓" }, { key: "D", text: "故障后只能更换整灯" }], explain: "可重复拆卸的标准紧固件和独立电池仓，使检查与部件更换成为可能。" },
  "design-11": { no: "11", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "模型比例尺", title: "模型比例尺", img: ART.sparkCards + "营造美学/11_沈知遥_模型比例尺.webp", desc: "模型比例尺表示模型尺寸与真实尺寸的固定比例，用于在缩小尺度中准确表达建筑体量、构件和空间关系。", points: ["同一模型必须使用一致比例。", "实际尺寸要按比例换算。", "过薄构件在模型中可能需要适度抽象。"], q: "在 1:100 的建筑模型中，现实高度 3 米的墙应做多高？", correct: "A", opts: [{ key: "A", text: "3 厘米" }, { key: "B", text: "30 厘米" }, { key: "C", text: "1 米" }, { key: "D", text: "3 米" }], explain: "1:100 表示模型尺寸为真实尺寸的一百分之一，3 米换算后是 3 厘米。" },
  "design-12": { no: "12", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "模数与轴网", title: "模数与轴网", img: ART.sparkCards + "营造美学/12_沈知遥_模数与轴网.webp", desc: "轴网是定位柱、墙和开间的坐标系统；模数用统一尺寸单位协调构件，使设计、施工与调整保持秩序。", points: ["轴线是构件定位的共同参照。", "模数协调可减少尺寸冲突。", "方案修改应沿坐标关系追踪影响。"], q: "模型中的柱列与墙体连续错位，首先应该检查什么？", correct: "B", opts: [{ key: "A", text: "渲染颜色" }, { key: "B", text: "轴网定位与模数尺寸" }, { key: "C", text: "模型底板材质" }, { key: "D", text: "展示灯光亮度" }], explain: "柱、墙和开间都依赖轴网定位，连续错位通常说明坐标或模数关系出现问题。" },
  "design-13": { no: "13", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "空间序列", title: "空间序列", img: ART.sparkCards + "营造美学/13_沈知遥_空间序列.webp", desc: "空间序列通过入口、门槛、转折及明暗高低的连续变化，组织人在移动中的感知节奏与场所体验。", points: ["空间体验具有先后顺序。", "压缩与释放能够形成对比。", "视线和路径共同引导预期。"], q: "先经过低矮狭窄入口，再进入高大明亮大厅，主要形成了什么空间效果？", correct: "D", opts: [{ key: "A", text: "功能完全相同" }, { key: "B", text: "取消空间层次" }, { key: "C", text: "缩短结构跨度" }, { key: "D", text: "压缩之后的释放感" }], explain: "入口的低暗与大厅的高亮形成连续对比，使进入大厅时的开敞感被显著强化。" },
  "design-14": { no: "14", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "空间围合度", title: "空间围合度", img: ART.sparkCards + "营造美学/14_沈知遥_空间围合度.webp", desc: "空间围合度由边界连续性、界面高度和彼此距离共同形成，会影响人对安全、开敞和停留意愿的判断。", points: ["围合过弱容易成为单纯通道。", "围合过强可能产生压迫感。", "适度边界与可坐边缘有利于停留。"], q: "哪种小广场更可能让人愿意停下来？", correct: "C", opts: [{ key: "A", text: "四周完全暴露且没有可坐边缘" }, { key: "B", text: "被高墙严密封闭且没有出口" }, { key: "C", text: "有适度建筑围合、清晰出入口和可坐边缘" }, { key: "D", text: "只保留一条快速穿行道路" }], explain: "适度围合既提供安全和场所感，又保留可见出口与开放性，更有利于停留。" },
  "design-15": { no: "15", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "功能分区", title: "功能分区", img: ART.sparkCards + "营造美学/15_沈知遥_功能分区.webp", desc: "功能分区依据活动需求、相互联系和干扰程度组织空间，把需要联系的功能靠近，并分隔彼此冲突的活动。", points: ["高频联系的空间应缩短距离。", "动静、洁污等冲突关系需要分隔。", "共享服务可形成公共核心。"], q: "图书阅览区与模型切割工坊如何布置更合理？", correct: "A", opts: [{ key: "A", text: "分区布置，并用过渡空间控制噪声干扰" }, { key: "B", text: "完全混在同一个开放房间" }, { key: "C", text: "只按外立面是否对称决定" }, { key: "D", text: "将切割设备放在阅览桌之间" }], explain: "阅览需要安静，切割工坊产生噪声与粉尘，应通过分区和过渡空间减少冲突。" },
  "design-16": { no: "16", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "人流流线", title: "人流流线", img: ART.sparkCards + "营造美学/16_沈知遥_人流流线.webp", desc: "人流流线是人在建筑中到达、转换和离开的路径组织；清晰流线能减少交叉冲突并帮助首次到访者辨认方向。", points: ["主次路径应具有清楚层级。", "入口、楼梯和核心节点应易于识别。", "不同人流应避免不必要的交叉。"], q: "怎样最能帮助第一次进入建筑的人找到楼梯？", correct: "B", opts: [{ key: "A", text: "把楼梯藏在连续的封闭墙后" }, { key: "B", text: "从入口建立可见视线，并用节点和标识连续引导" }, { key: "C", text: "让所有走廊看起来完全相同" }, { key: "D", text: "只在出口处放一张总平面图" }], explain: "可见目标、连续节点与清晰标识共同形成可理解的寻路线索。" },
  "design-17": { no: "17", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "安全疏散", title: "安全疏散", img: ART.sparkCards + "营造美学/17_沈知遥_安全疏散.webp", desc: "安全疏散通过控制出口数量与间距、路径长度和通行宽度，使人员在紧急情况下能够迅速到达安全区域。", points: ["多个出口应尽量分散布置。", "通道宽度需要匹配使用人数。", "疏散路径必须连续且保持畅通。"], q: "大型房间设置两个安全出口时，哪种布置更可靠？", correct: "D", opts: [{ key: "A", text: "两个出口紧挨在同一角落" }, { key: "B", text: "一个出口被家具长期遮挡" }, { key: "C", text: "两个出口最终汇入同一条狭窄死路" }, { key: "D", text: "两个出口相互分散，并接入独立畅通的疏散方向" }], explain: "出口分散可降低同一火灾或烟气同时阻断全部逃生路径的风险。" },
  "design-18": { no: "18", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "构造节点", title: "构造节点", img: ART.sparkCards + "营造美学/18_沈知遥_构造节点.webp", desc: "构造节点是不同建筑构件交接的位置，需要同时处理连接、变形、排水和材料收口，使设计能够被实际建造。", points: ["节点要说明构件如何连接。", "防水层和排水路径必须连续。", "不同材料的变形需要被容纳。"], q: "屋面与外墙交接节点最不能忽略什么？", correct: "C", opts: [{ key: "A", text: "展板字体" }, { key: "B", text: "模型拍摄角度" }, { key: "C", text: "连续的防水与排水路径" }, { key: "D", text: "室内家具颜色" }], explain: "屋墙交接处是渗漏高风险位置，连续防水层和明确排水方向是节点成立的基础。" },
  "design-19": { no: "19", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "热桥", title: "热桥", img: ART.sparkCards + "营造美学/19_沈知遥_热桥.webp", desc: "热桥是建筑围护结构中传热能力明显高于周边的局部路径，会增加热损失，并可能造成内表面低温与结露。", points: ["保温层应尽量连续。", "阳台、梁柱和连接件是常见热桥位置。", "内表面温度过低可能引发结露。"], q: "哪种构造最容易形成明显热桥？", correct: "A", opts: [{ key: "A", text: "混凝土阳台板直接穿过外墙保温层" }, { key: "B", text: "连续完整的外保温层" }, { key: "C", text: "双层玻璃之间的密闭空气层" }, { key: "D", text: "室内可移动隔断" }], explain: "连续混凝土板绕过保温层形成高导热通道，使室内热量更容易向外传递。" },
  "design-20": { no: "20", owner: "shen_zhiyao", district: "design", speaker: "沈知遥", knowledge: "适应性再利用", title: "适应性再利用", img: ART.sparkCards + "营造美学/20_沈知遥_适应性再利用.webp", desc: "适应性再利用在保留既有建筑重要结构与历史价值的基础上，通过必要改造使其承担新的使用功能。", points: ["改造前应评估原有结构与价值。", "新介入应尽量清晰、可逆。", "新功能必须满足安全和使用需求。"], q: "把旧厂房改成图书馆，哪种策略更符合适应性再利用？", correct: "B", opts: [{ key: "A", text: "不做调查就拆除全部原结构" }, { key: "B", text: "保留有价值的主体结构，插入可识别、可维护的新服务核心" }, { key: "C", text: "完全封存建筑，禁止任何新使用" }, { key: "D", text: "只复制旧外观，不解决安全与功能问题" }], explain: "适应性再利用同时尊重既有价值和新需求，新介入应建立在调查、加固与清晰表达之上。" },
  "design-21": { no: "21", owner: "main", district: "design", speaker: "主线·掌心灯", knowledge: "漫反射与眩光控制", title: "漫反射与眩光控制", img: ART.sparkCards + "营造美学/21_主线_漫反射与眩光控制.webp", desc: "柔光罩通过漫反射和散射扩大表观发光面积、降低局部亮度对比，从而减轻直视光源产生的眩光。", points: ["发光面积增大可降低刺眼感。", "应遮挡对高亮灯芯的直接视线。", "舒适照明不等于简单降低总亮度。"], q: "掌心灯怎样处理最能减少直视灯芯产生的刺眼感？", correct: "C", opts: [{ key: "A", text: "去掉灯罩，让灯芯完全裸露" }, { key: "B", text: "只提高灯芯功率" }, { key: "C", text: "加入半透明柔光罩，扩大并均匀发光面" }, { key: "D", text: "把灯壳外部涂成更亮的颜色" }], explain: "半透明柔光罩把集中光线扩散到更大面积，降低局部高亮与周围环境之间的亮度反差。" },
  "design-22": { no: "22", owner: "main", district: "design", speaker: "主线·评图室", knowledge: "风压通风", title: "风压通风", img: ART.sparkCards + "营造美学/22_主线_风压通风.webp", desc: "风压通风利用迎风面与背风面的压力差，推动空气沿连续进风口、室内路径和排风口流动。", points: ["开口应结合主导风向布置。", "楼栋错位和底层架空可形成风廊。", "进排风口过近会造成气流短路。"], q: "评图时，哪项证据最能说明方案形成了有效风压通风？", correct: "B", opts: [{ key: "A", text: "建筑立面设置了很多固定玻璃" }, { key: "B", text: "按夏季主导风向组织迎风进风、背风排风和连续风廊" }, { key: "C", text: "所有房间只在同一侧开窗" }, { key: "D", text: "仅说明户型看起来方正" }], explain: "有效风压通风需要压力差和连续气流路径，开窗数量本身不能证明空气能够穿过空间。" },
  "design-23": { no: "23", owner: "main", district: "design", speaker: "主线·评图室", knowledge: "太阳高度角与建筑间距", title: "太阳高度角与建筑间距", img: ART.sparkCards + "营造美学/23_主线_太阳高度角与建筑间距.webp", desc: "太阳高度角与遮挡物高度共同决定阴影长度。冬季太阳高度角较低，建筑通常需要更大间距才能保障底层日照。", points: ["太阳越低，阴影通常越长。", "日照校核需要明确日期与时段。", "退台和间距可改善低层日照。"], q: "同一栋楼在冬季更容易遮挡后排住宅，主要原因是什么？", correct: "D", opts: [{ key: "A", text: "冬季建筑高度自动增加" }, { key: "B", text: "冬季窗户面积变小" }, { key: "C", text: "冬季地面颜色更深" }, { key: "D", text: "冬季太阳高度角较低，投射阴影更长" }], explain: "遮挡物高度不变时，太阳高度角降低会延长阴影，因此冬季往往是日照间距校核的关键时段。" },
  "design-24": { no: "24", owner: "main", district: "design", speaker: "主线·评图室", knowledge: "全龄友好公共空间", title: "全龄友好公共空间", img: ART.sparkCards + "营造美学/24_主线_全龄友好公共空间.webp", desc: "全龄友好公共空间通过连续可达路径、休息设施、可见照护与多样活动，使儿童、老人及不同能力者能够共同使用。", points: ["步行路径应连续且无障碍。", "休息与活动空间要保持适当可见性。", "小尺度口袋空间可嵌入日常生活路径。"], q: "哪种设计最能回应老人下楼不便、孩子缺少活动空间的问题？", correct: "A", opts: [{ key: "A", text: "用无障碍连廊串联入口、座椅和可被照看的口袋公园" }, { key: "B", text: "把全部空地改成停车位" }, { key: "C", text: "将儿童活动区放在机动车出入口旁" }, { key: "D", text: "只增加一座不可进入的景观雕塑" }], explain: "连续可达、可休息和可照护的日常空间，能够同时回应不同年龄使用者的真实需求。" },
  "design-25": { no: "25", owner: "main", district: "design", speaker: "主线·白塔", knowledge: "三角斜撑传力", title: "三角斜撑传力", img: ART.sparkCards + "营造美学/25_主线_三角斜撑传力.webp", desc: "三角斜撑把容易侧向变形的框架划分为稳定三角形，并通过杆件拉压作用把水平荷载传递至基础。", points: ["矩形框架受侧力时容易剪切变形。", "斜撑主要通过轴向拉压传力。", "传力路径必须连续到达基础。"], q: "白塔模型受到侧向风力时，哪种做法最能提高框架稳定性？", correct: "C", opts: [{ key: "A", text: "只增加塔顶装饰" }, { key: "B", text: "去掉底部连接" }, { key: "C", text: "设置连续三角斜撑，把侧向力传至基础" }, { key: "D", text: "只在表面增加更多胶水" }], explain: "三角斜撑限制框架侧移，并形成从上部构件到基础的连续拉压传力路径。" },
};

const TECH_SPARK_KNOWLEDGE_CARDS = {
  "tech-01": { no: "01", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "二进制编码", title: "二进制编码", img: ART.sparkCards + "智核枢纽/01_程野_二进制编码.webp", desc: "二进制编码用 0 与 1 的组合表示信息；每一位称为比特，位数增加会扩大可表示状态的数量。", points: ["n 个比特可表示 2^n 种状态", "同一位权由位置决定", "字符、图像与声音最终都可编码为比特"], q: "4 个比特最多可以表示多少种不同状态？", correct: "B", opts: sparkOpts([["A", "4 种"], ["B", "16 种"], ["C", "8 种"], ["D", "32 种"]]), explain: "n 个比特共有 2^n 种组合，因此 4 个比特可表示 16 种状态。" },
  "tech-02": { no: "02", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "布尔逻辑", title: "布尔逻辑", img: ART.sparkCards + "智核枢纽/02_程野_布尔逻辑.webp", desc: "布尔逻辑用真与假以及 AND、OR、NOT 等运算组合条件，是程序分支和数字电路判断的基础。", points: ["AND 要求条件同时成立", "OR 只需至少一个成立", "NOT 会反转真假"], q: "门禁要求“刷卡成功并且权限有效”才开门，应使用哪种逻辑？", correct: "C", opts: sparkOpts([["A", "NOT"], ["B", "OR"], ["C", "AND"], ["D", "XOR"]]), explain: "两个条件必须同时为真，符合 AND 运算。" },
  "tech-03": { no: "03", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "变量与数据类型", title: "变量与数据类型", img: ART.sparkCards + "智核枢纽/03_程野_变量与数据类型.webp", desc: "变量是程序中存放数据的命名位置，数据类型规定数据的表示方式、允许操作及占用空间。", points: ["数值、文本和布尔值用途不同", "类型影响可执行操作", "类型检查能提前发现错误"], q: "记录“售货机是否在线”最合适的数据类型是什么？", correct: "A", opts: sparkOpts([["A", "布尔值"], ["B", "长篇文本"], ["C", "浮点坐标"], ["D", "图像数组"]]), explain: "在线状态只有真或假两个取值，最适合使用布尔类型。" },
  "tech-04": { no: "04", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "栈与队列", title: "栈与队列", img: ART.sparkCards + "智核枢纽/04_程野_栈与队列.webp", desc: "栈遵循后进先出，队列遵循先进先出；两者用不同顺序管理等待处理的数据。", points: ["栈像叠盘子", "队列像排队", "顺序选择应匹配任务语义"], q: "按到达顺序处理打印任务，最适合使用什么结构？", correct: "D", opts: sparkOpts([["A", "栈"], ["B", "集合"], ["C", "随机表"], ["D", "队列"]]), explain: "先提交的任务应先处理，符合队列的先进先出规则。" },
  "tech-05": { no: "05", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "哈希表", title: "哈希表", img: ART.sparkCards + "智核枢纽/05_程野_哈希表.webp", desc: "哈希表通过哈希函数把键映射到存储位置，使按键查找、插入和删除通常能够快速完成。", points: ["键经哈希函数定位", "不同键可能发生冲突", "冲突需要链表或开放寻址处理"], q: "用学号快速查找学生记录，最适合把学号作为哈希表中的什么？", correct: "B", opts: sparkOpts([["A", "排队顺序"], ["B", "键"], ["C", "递归出口"], ["D", "栈顶指针"]]), explain: "哈希表根据键计算位置，学号具有唯一性，适合作为查找键。" },
  "tech-06": { no: "06", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "递归出口", title: "递归出口", img: ART.sparkCards + "智核枢纽/06_程野_递归出口.webp", desc: "递归让函数调用规模更小的自身；递归出口规定何时停止，是避免无限调用的必要条件。", points: ["问题规模必须缩小", "出口处理最小情况", "缺少出口会导致调用栈溢出"], q: "递归函数不断调用自身却从不停止，最可能缺少什么？", correct: "C", opts: sparkOpts([["A", "哈希冲突"], ["B", "图像缓存"], ["C", "递归出口"], ["D", "网络端口"]]), explain: "没有满足后直接返回的基础情况，递归会持续压入调用栈。" },
  "tech-07": { no: "07", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "时间复杂度", title: "时间复杂度", img: ART.sparkCards + "智核枢纽/07_程野_时间复杂度.webp", desc: "时间复杂度描述输入规模增长时算法基本操作次数的增长趋势，通常使用大 O 记号表达。", points: ["关注增长趋势而非具体秒数", "忽略常数与低阶项", "O(n) 通常随规模线性增长"], q: "输入规模扩大为两倍时，O(n) 算法的步骤数通常怎样变化？", correct: "A", opts: sparkOpts([["A", "约变为两倍"], ["B", "完全不变"], ["C", "约变为四倍"], ["D", "一定减少一半"]]), explain: "线性复杂度意味着操作数量与输入规模近似成正比。" },
  "tech-08": { no: "08", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "最小可复现示例", title: "最小可复现示例", img: ART.sparkCards + "智核枢纽/08_程野_最小可复现示例.webp", desc: "最小可复现示例是在保留故障的前提下删去无关代码与数据，用最小场景稳定重现问题。", points: ["必须能够重复触发", "逐步移除无关因素", "记录环境、输入与实际输出"], q: "定位一个庞大程序中的界面闪退，第一步怎样更利于协作排查？", correct: "D", opts: sparkOpts([["A", "只说“偶尔会坏”"], ["B", "把所有日志全部删除"], ["C", "同时修改多个模块"], ["D", "提取能稳定触发闪退的最小代码和步骤"]]), explain: "最小可复现示例减少干扰，让其他人能够快速验证并定位根因。" },
  "tech-09": { no: "09", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "单元测试", title: "单元测试", img: ART.sparkCards + "智核枢纽/09_程野_单元测试.webp", desc: "单元测试以自动化方式验证最小可测试代码单元在给定输入下是否产生预期结果。", points: ["测试应独立且可重复", "同时覆盖正常与边界输入", "失败应明确指出行为差异"], q: "测试“余额扣减”函数时，哪项最值得作为边界情况？", correct: "B", opts: sparkOpts([["A", "只测试余额很多的情况"], ["B", "扣减金额恰好等于余额"], ["C", "修改界面背景颜色"], ["D", "关闭测试报告"]]), explain: "余额刚好归零位于允许与不足之间，是容易暴露错误的边界输入。" },
  "tech-10": { no: "10", owner: "cheng_ye", district: "tech", speaker: "程野", knowledge: "版本控制提交", title: "版本控制提交", img: ART.sparkCards + "智核枢纽/10_程野_版本控制提交.webp", desc: "版本控制提交保存一组有明确目的的代码变更及说明，使项目历史可以追踪、比较和回退。", points: ["一次提交聚焦一个逻辑目的", "说明应解释变更意图", "提交前先检查差异与测试"], q: "哪种提交方式最有利于以后定位问题？", correct: "C", opts: sparkOpts([["A", "一个月所有修改一次提交"], ["B", "提交信息只写“改了”"], ["C", "每个独立修复单独提交并写清原因"], ["D", "不检查差异直接提交生成文件"]]), explain: "小而聚焦的提交使故障回溯、代码审查和回退更可靠。" },
  "tech-11": { no: "11", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "独立事件", title: "独立事件", img: ART.sparkCards + "智核枢纽/11_林澈_独立事件.webp", desc: "若一个事件是否发生不改变另一个事件发生的概率，则两事件相互独立。", points: ["独立不等于互斥", "独立时联合概率可相乘", "需要用概率关系判断而非直觉"], q: "连续抛两次公平硬币，第一次为正面会怎样影响第二次？", correct: "A", opts: sparkOpts([["A", "不影响，第二次正面概率仍为二分之一"], ["B", "第二次一定为反面"], ["C", "第二次正面概率变为零"], ["D", "两次结果必然相同"]]), explain: "两次抛掷相互独立，第一次结果不改变第二次的概率。" },
  "tech-12": { no: "12", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "条件概率", title: "条件概率", img: ART.sparkCards + "智核枢纽/12_林澈_条件概率.webp", desc: "条件概率是在已知某事件发生的前提下，重新计算另一事件发生可能性的概率。", points: ["已知信息会缩小样本空间", "条件写作 P(A|B)", "条件顺序不能随意交换"], q: "已知抽到的牌是红色，再问它是红桃的概率，属于哪种概率？", correct: "D", opts: sparkOpts([["A", "边际成本"], ["B", "时间复杂度"], ["C", "无条件频率"], ["D", "条件概率"]]), explain: "问题在“牌是红色”这一已知条件下重新计算红桃的可能性。" },
  "tech-13": { no: "13", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "贝叶斯更新", title: "贝叶斯更新", img: ART.sparkCards + "智核枢纽/13_林澈_贝叶斯更新.webp", desc: "贝叶斯更新依据新证据在不同假设下出现的可能性，对原有先验概率进行修正，得到后验概率。", points: ["先验表示原有判断", "似然衡量证据解释力", "后验成为下一轮更新的先验"], q: "可靠新证据更符合假设乙而非假设甲时，通常会发生什么？", correct: "B", opts: sparkOpts([["A", "两个假设都固定为 50%"], ["B", "乙的后验概率上升，甲的后验概率下降"], ["C", "所有先验信息被直接删除"], ["D", "概率不会发生任何变化"]]), explain: "能更好解释新证据的假设会在更新后获得更高概率。" },
  "tech-14": { no: "14", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "期望值", title: "期望值", img: ART.sparkCards + "智核枢纽/14_林澈_期望值.webp", desc: "期望值是随机结果按各自概率加权后的长期平均，适合比较重复决策的平均收益。", points: ["结果要乘以对应概率", "期望不保证单次出现", "长期重复更接近期望"], q: "游戏有 50% 概率得 10 分、50% 概率得 0 分，其期望得分是多少？", correct: "C", opts: sparkOpts([["A", "0 分"], ["B", "10 分"], ["C", "5 分"], ["D", "20 分"]]), explain: "期望值为 0.5×10 + 0.5×0 = 5 分。" },
  "tech-15": { no: "15", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "方差", title: "方差", img: ART.sparkCards + "智核枢纽/15_林澈_方差.webp", desc: "方差衡量数据相对均值的离散程度；方差越大，结果围绕均值的波动通常越明显。", points: ["偏差先平方再平均", "方差不能只看最大值", "标准差是方差的平方根"], q: "两组数据均值相同，其中一组数值更分散，它通常具有怎样的方差？", correct: "A", opts: sparkOpts([["A", "更大"], ["B", "更小"], ["C", "必然为零"], ["D", "与离散程度无关"]]), explain: "数据离均值更远会产生更大的平方偏差，从而增大方差。" },
  "tech-16": { no: "16", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "训练验证测试集划分", title: "训练验证测试集划分", img: ART.sparkCards + "智核枢纽/16_林澈_数据集划分.webp", desc: "训练集用于学习参数，验证集用于选择方案与调参，测试集用于在最后评估模型对未见数据的泛化能力。", points: ["测试集不应参与调参", "三类数据职责不同", "数据分布应与真实任务一致"], q: "最终测试集最合理的使用时机是什么？", correct: "D", opts: sparkOpts([["A", "每次训练都用它调参数"], ["B", "先看答案再设计模型"], ["C", "与训练集完全混合"], ["D", "模型和超参数确定后再做最终评估"]]), explain: "过早反复查看测试结果会把测试集信息泄漏进模型选择过程。" },
  "tech-17": { no: "17", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "过拟合", title: "过拟合", img: ART.sparkCards + "智核枢纽/17_林澈_过拟合.webp", desc: "过拟合是模型过度学习训练数据中的噪声与偶然模式，导致训练表现很好但对未见数据泛化变差。", points: ["训练误差下降而验证误差上升", "模型过复杂与样本少是常见原因", "正则化和早停可缓解"], q: "哪种曲线最能说明模型开始过拟合？", correct: "B", opts: sparkOpts([["A", "训练与验证误差同步下降"], ["B", "训练误差继续下降，验证误差开始上升"], ["C", "两种误差始终完全相同"], ["D", "训练误差突然消失且验证误差为零"]]), explain: "模型继续贴合训练集，却在验证集上退化，是典型过拟合信号。" },
  "tech-18": { no: "18", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "精确率与召回率", title: "精确率与召回率", img: ART.sparkCards + "智核枢纽/18_林澈_精确率与召回率.webp", desc: "精确率关注“判为正的结果有多少是真的”，召回率关注“真实正例有多少被找出来”。", points: ["精确率控制误报", "召回率控制漏报", "任务代价决定侧重点"], q: "疾病初筛更怕漏掉真实患者，通常应优先提高什么？", correct: "C", opts: sparkOpts([["A", "文件大小"], ["B", "精确率且完全忽略召回率"], ["C", "召回率"], ["D", "训练速度"]]), explain: "提高召回率能找出更多真实患者，降低漏诊风险，后续可再做精确复查。" },
  "tech-19": { no: "19", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "梯度下降", title: "梯度下降", img: ART.sparkCards + "智核枢纽/19_林澈_梯度下降.webp", desc: "梯度下降沿损失函数下降最快的局部方向迭代更新参数，以逐步减小模型误差。", points: ["梯度给出局部变化方向", "学习率控制步长", "步长过大可能震荡或越过低点"], q: "梯度下降的学习率设置过大，最可能出现什么？", correct: "A", opts: sparkOpts([["A", "在低点附近震荡甚至发散"], ["B", "每一步都必然达到全局最优"], ["C", "参数永远不更新"], ["D", "数据自动增加"]]), explain: "过大的更新步长可能反复越过低损失区域，使训练不稳定。" },
  "tech-20": { no: "20", owner: "lin_che", district: "tech", speaker: "林澈", knowledge: "决策树", title: "决策树", img: ART.sparkCards + "智核枢纽/20_林澈_决策树.webp", desc: "决策树通过一系列特征条件把样本逐步划分到叶节点，以形成可读的分类或预测规则。", points: ["内部节点提出条件", "分支代表条件结果", "叶节点给出最终预测"], q: "在决策树中，最终输出预测结果的位置通常是什么？", correct: "D", opts: sparkOpts([["A", "根节点之前"], ["B", "任意输入文件"], ["C", "训练日志标题"], ["D", "叶节点"]]), explain: "样本沿条件分支到达叶节点，叶节点保存最终类别或数值预测。" },
  "tech-21": { no: "21", owner: "main", district: "tech", speaker: "主线·售货机", knowledge: "欧姆定律", title: "欧姆定律", img: ART.sparkCards + "智核枢纽/21_主线_欧姆定律.webp", desc: "欧姆定律描述电阻元件两端电压、电流与电阻的关系：U=IR。", points: ["电压推动电流", "电阻限制电流", "已知任意两项可求第三项"], q: "电阻保持不变，电压增大为两倍时，电流怎样变化？", correct: "B", opts: sparkOpts([["A", "减少一半"], ["B", "增大为两倍"], ["C", "完全不变"], ["D", "变为零"]]), explain: "由 I=U/R 可知，电阻不变时电流与电压成正比。" },
  "tech-22": { no: "22", owner: "main", district: "tech", speaker: "主线·调试组", knowledge: "二分查找", title: "二分查找", img: ART.sparkCards + "智核枢纽/22_主线_二分查找.webp", desc: "二分查找在有序数据中反复比较中间元素，并排除一半搜索范围，以对数级步骤定位目标。", points: ["数据必须有序", "每轮排除一半范围", "时间复杂度为 O(log n)"], q: "对有序故障时间列表使用二分查找，第一步应检查哪里？", correct: "C", opts: sparkOpts([["A", "随机位置"], ["B", "最后十项全部"], ["C", "当前范围的中间位置"], ["D", "先打乱列表"]]), explain: "与中间值比较后，可立即排除不可能的一半区间。" },
  "tech-23": { no: "23", owner: "main", district: "tech", speaker: "主线·数据连廊", knowledge: "校验和", title: "校验和", img: ART.sparkCards + "智核枢纽/23_主线_校验和.webp", desc: "校验和根据数据内容计算短摘要；传输前后摘要不一致时，可以发现数据发生了意外改变。", points: ["相同数据应产生相同校验值", "校验和用于检错", "普通校验和不等于加密"], q: "文件传输后校验和与发送前不同，最合理的判断是什么？", correct: "A", opts: sparkOpts([["A", "文件可能在传输中损坏或改变"], ["B", "文件一定更加安全"], ["C", "文件内容必然完全相同"], ["D", "网络延迟必然为零"]]), explain: "摘要不一致表明两端数据内容不一致，需要重新传输或检查链路。" },
  "tech-24": { no: "24", owner: "main", district: "tech", speaker: "主线·数据连廊", knowledge: "网络延迟", title: "网络延迟", img: ART.sparkCards + "智核枢纽/24_主线_网络延迟.webp", desc: "网络延迟是数据从发送端到接收端所需的时间，受传播、传输、排队和处理延迟共同影响。", points: ["带宽高不代表延迟必然低", "拥塞会增加排队时间", "实时交互对延迟敏感"], q: "网络拥塞时，即使文件最终能传完，交互仍明显变慢，主要可能增加了什么？", correct: "D", opts: sparkOpts([["A", "屏幕分辨率"], ["B", "数据类型数量"], ["C", "本地电阻"], ["D", "排队延迟"]]), explain: "拥塞使数据包在路由设备中等待更久，从而增加端到端延迟。" },
  "tech-25": { no: "25", owner: "main", district: "tech", speaker: "主线·星图模型", knowledge: "移动平均滤波", title: "移动平均滤波", img: ART.sparkCards + "智核枢纽/25_主线_移动平均滤波.webp", desc: "移动平均滤波用相邻一段时间内观测值的平均替代当前值，以减弱快速随机波动并显现整体趋势。", points: ["窗口越大越平滑", "过大窗口会造成响应滞后", "适合抑制短时随机噪声"], q: "扩大移动平均窗口通常会带来什么结果？", correct: "B", opts: sparkOpts([["A", "曲线更抖且响应更快"], ["B", "曲线更平滑但响应更滞后"], ["C", "所有数据自动变为零"], ["D", "完全保留每个瞬时尖峰"]]), explain: "更多观测参与平均可削弱噪声，但新变化需要更久才能反映到输出中。" },
};
Object.assign(SPARK_KNOWLEDGE_CARDS, TECH_SPARK_KNOWLEDGE_CARDS);

const CULTURE_SPARK_KNOWLEDGE_CARDS = {
  "culture-11": { no: "11", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "一手史料", title: "一手史料", img: ART.sparkCards + "文心原野/11_余怀瑾_一手史料.webp", desc: "一手史料是在研究事件发生时期由亲历者、机构或现场直接形成的原始材料。", points: ["与事件时间直接相关", "可能仍带有立场偏差", "日记、档案和实物都可成为一手史料。"], q: "研究一次历史会议，哪项最接近一手史料？", correct: "A", opts: sparkOpts([["A", "会议当天的原始记录"], ["B", "百年后出版的通俗小说"], ["C", "未注明来源的短视频"], ["D", "后人的想象插画"]]), explain: "会议当天形成的记录与事件直接相连，但仍需审查记录者立场。" },
  "culture-12": { no: "12", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "史料批判", title: "史料批判", img: ART.sparkCards + "文心原野/12_余怀瑾_史料批判.webp", desc: "史料批判通过考察作者、形成时间、目的、受众与保存过程，判断材料的可信范围和局限。", points: ["先问谁在何时为何记录", "区分材料内容与立场", "可信不等于完全客观。"], q: "阅读一份战争宣传册时，首先应该追问什么？", correct: "D", opts: sparkOpts([["A", "纸张是否好看"], ["B", "字体是否流行"], ["C", "篇幅是否足够长"], ["D", "谁制作、为谁制作以及目的是什么"]]), explain: "作者、受众与目的会直接影响材料选择和表达方式。" },
  "culture-13": { no: "13", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "史料互证", title: "史料互证", img: ART.sparkCards + "文心原野/13_余怀瑾_史料互证.webp", desc: "史料互证把来源、立场和类型不同的材料相互对照，以检验一致性、解释分歧并降低单一来源偏差。", points: ["独立来源更有价值", "一致能增强可信度", "分歧本身也是研究线索。"], q: "两份独立记录对同一事实一致，最合理的结论是什么？", correct: "B", opts: sparkOpts([["A", "事实已百分之百确定"], ["B", "可信度提高，但仍需审查来源与语境"], ["C", "两份材料必然互相抄袭"], ["D", "不必再看其他证据"]]), explain: "独立一致可以增强证据，但不能消除所有偏差和局限。" },
  "culture-14": { no: "14", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "历史语境", title: "历史语境", img: ART.sparkCards + "文心原野/14_余怀瑾_历史语境.webp", desc: "历史语境是文本和行动发生时的制度、观念、语言与社会条件，决定当时人可理解和可选择的范围。", points: ["避免用今天标准简单代替过去", "词义会随时代变化", "行动应放回当时条件解释。"], q: "理解古人所说的“自由”，为什么要查看当时语境？", correct: "C", opts: sparkOpts([["A", "因为古文没有意义"], ["B", "因为现代词典永远错误"], ["C", "因为同一词语在不同时代可能含义不同"], ["D", "因为所有古人想法完全相同"]]), explain: "概念含义会受时代制度和思想环境影响，不能直接套用现代定义。" },
  "culture-15": { no: "15", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "互文性", title: "互文性", img: ART.sparkCards + "文心原野/15_余怀瑾_互文性.webp", desc: "互文性指文本通过引用、改写、典故或结构呼应，与其他文本建立意义关系。", points: ["文本意义来自彼此对话", "引用可被认同或反转", "识别来源有助于理解新意。"], q: "小说改写古代神话并改变其结局，最明显体现了什么？", correct: "A", opts: sparkOpts([["A", "互文性"], ["B", "时间复杂度"], ["C", "条件概率"], ["D", "热桥"]]), explain: "新文本借用并改造旧文本，使两者在差异中产生新的意义。" },
  "culture-16": { no: "16", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "细读", title: "细读", img: ART.sparkCards + "文心原野/16_余怀瑾_细读.webp", desc: "细读通过词语、句法、意象、节奏和结构中的具体证据，解释文本如何产生意义。", points: ["结论必须回到文本证据", "关注重复与异常", "形式选择本身具有意义。"], q: "下列哪种做法最符合细读？", correct: "B", opts: sparkOpts([["A", "只复述故事结局"], ["B", "分析反复出现的“门”意象如何改变含义"], ["C", "只介绍作者生日"], ["D", "不引用任何文本"]]), explain: "细读从文本内部的具体语言和形式证据出发进行解释。" },
  "culture-17": { no: "17", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "转述与引用", title: "转述与引用", img: ART.sparkCards + "文心原野/17_余怀瑾_转述与引用.webp", desc: "转述用自己的语言重述来源观点，直接引用保留原文；两者都需要清楚标明来源。", points: ["转述不能只替换少量词语", "引用应保持原意", "来源标注用于区分他人成果。"], q: "把原文换几个近义词后不注明来源，属于合理转述吗？", correct: "D", opts: sparkOpts([["A", "是，因为字数相同"], ["B", "是，因为没有引号"], ["C", "是，只要改变语序"], ["D", "不是，仍需真正重述并标明来源"]]), explain: "机械替换不构成独立转述，也不能免除来源标注责任。" },
  "culture-18": { no: "18", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "版本异文", title: "版本异文", img: ART.sparkCards + "文心原野/18_余怀瑾_版本异文.webp", desc: "版本异文是同一文本在不同抄本、刊本或修订版之间出现的字句差异。", points: ["差异可能来自误抄或主动修改", "需记录版本来源", "异文可揭示文本演变。"], q: "两个版本在关键句上用词不同，最稳妥的处理是什么？", correct: "C", opts: sparkOpts([["A", "随机选一个"], ["B", "把差异悄悄删除"], ["C", "标明版本来源并比较差异可能产生的意义"], ["D", "假定后出的版本一定正确"]]), explain: "保留版本信息并解释差异，才能让判断过程可复核。" },
  "culture-19": { no: "19", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "档案来源链", title: "档案来源链", img: ART.sparkCards + "文心原野/19_余怀瑾_档案来源链.webp", desc: "档案来源链记录材料由谁形成、如何流转、何时归档及是否被修改，用于判断真实性与完整性。", points: ["保留原始形成关系", "记录每次移交", "来源缺口会降低可验证性。"], q: "一张照片没有拍摄者、时间和流转记录，主要缺少什么？", correct: "A", opts: sparkOpts([["A", "可追溯的来源链"], ["B", "更鲜艳的颜色"], ["C", "更大的文件尺寸"], ["D", "更长的标题"]]), explain: "缺少形成与流转信息，会使照片的身份、语境和完整性难以验证。" },
  "culture-20": { no: "20", owner: "yu_huaijin", district: "culture", speaker: "余怀瑾", knowledge: "词义演变", title: "词义演变", img: ART.sparkCards + "文心原野/20_余怀瑾_词义演变.webp", desc: "词义演变是词语含义随时间发生扩大、缩小、转移或褒贬变化的现象。", points: ["现代常用义未必等于古义", "语料能显示变化轨迹", "理解旧文本要参考同时代用例。"], q: "解释古文中的一个熟悉词语，最可靠的做法是什么？", correct: "B", opts: sparkOpts([["A", "只使用今天最常见的含义"], ["B", "查找同时代语料和词典说明"], ["C", "根据字形随意猜测"], ["D", "假定词义从未改变"]]), explain: "同时代用例能说明该词在当时实际承担的意义。" },
  "culture-21": { no: "21", owner: "main", district: "culture", speaker: "主线·写作工坊", knowledge: "不可靠叙述者", title: "不可靠叙述者", img: ART.sparkCards + "文心原野/21_主线_不可靠叙述者.webp", desc: "不可靠叙述者的讲述因认知局限、偏见或隐瞒而不能被完全信任，读者需从矛盾与细节中重建事实。", points: ["叙述不等于事实", "文本会留下矛盾线索", "不可靠性可制造悬念与反思。"], q: "叙述者声称自己从不说谎，后文却多次与证据矛盾，读者应怎样理解？", correct: "C", opts: sparkOpts([["A", "所有证据都自动无效"], ["B", "作者一定写错了"], ["C", "叙述者可能不可靠"], ["D", "叙述者必然全知"]]), explain: "叙述与可验证事实持续冲突，是不可靠叙述的重要线索。" },
  "culture-22": { no: "22", owner: "main", district: "culture", speaker: "主线·原野对话", knowledge: "积极倾听", title: "积极倾听", img: ART.sparkCards + "文心原野/22_主线_积极倾听.webp", desc: "积极倾听通过专注、澄清与转述确认对方的事实和感受，而不是急于评价或给出答案。", points: ["先确认再回应", "转述用于检查理解", "开放问题鼓励继续表达。"], q: "朋友说“我好像选错专业了”，哪种回应更符合积极倾听？", correct: "A", opts: sparkOpts([["A", "“你是担心现在的选择不适合自己，对吗？”"], ["B", "“别想太多，肯定没问题。”"], ["C", "“我早就说过了。”"], ["D", "立刻转移话题"]]), explain: "转述对方的担心并邀请确认，能先建立共同理解。" },
  "culture-23": { no: "23", owner: "main", district: "culture", speaker: "主线·叙事灯塔", knowledge: "框架效应", title: "框架效应", img: ART.sparkCards + "文心原野/23_主线_框架效应.webp", desc: "框架效应指同一事实因采用收益、损失或不同叙述角度呈现，而引发不同判断和选择。", points: ["事实不变但表述改变", "损失框架通常更具压力", "比较信息时要还原共同基准。"], q: "“成功率90%”与“失败率10%”描述同一结果，却让人感受不同，体现了什么？", correct: "D", opts: sparkOpts([["A", "版本控制"], ["B", "时间复杂度"], ["C", "结构力学"], ["D", "框架效应"]]), explain: "两种说法数值等价，但收益与损失框架会改变人的直觉反应。" },
  "culture-24": { no: "24", owner: "main", district: "culture", speaker: "主线·旧书馆", knowledge: "来源核验", title: "来源核验", img: ART.sparkCards + "文心原野/24_主线_来源核验.webp", desc: "来源核验通过检查原始出处、作者身份、发布时间、证据链接及独立报道，判断信息是否可信。", points: ["优先寻找原始来源", "截图可能脱离语境", "多个转载不等于多个独立证据。"], q: "看到一张没有出处的“权威通知”截图，首先应该怎么做？", correct: "B", opts: sparkOpts([["A", "立刻转发提醒所有人"], ["B", "到相关机构官方渠道查找原文"], ["C", "只看转发数量"], ["D", "根据排版是否漂亮判断"]]), explain: "找到可验证的原始发布渠道，才能确认截图内容和语境是否真实。" },
  "culture-25": { no: "25", owner: "main", district: "culture", speaker: "主线·记忆书页", knowledge: "口述史记忆偏差", title: "口述史记忆偏差", img: ART.sparkCards + "文心原野/25_主线_口述史记忆偏差.webp", desc: "口述史中的记忆会受到时间、后见之明、群体叙事和当下身份影响，因此既是事实线索，也是意义表达。", points: ["记录访谈时间与情境", "用其他材料交叉核对", "差异本身可反映记忆如何形成。"], q: "两位亲历者多年后对同一事件记忆不同，应怎样处理？", correct: "C", opts: sparkOpts([["A", "随机删除一份"], ["B", "假定声音更大的人正确"], ["C", "保留差异并结合其他材料分析"], ["D", "认为所有口述都没有价值"]]), explain: "口述差异既需要核验，也能揭示不同位置和后续经历如何塑造记忆。" },
};
Object.assign(SPARK_KNOWLEDGE_CARDS, CULTURE_SPARK_KNOWLEDGE_CARDS);

Object.values(SPARK_KNOWLEDGE_CARDS).forEach((card) => {
  if (card.district === "design" && card.img) {
    card.quizImg = card.img
      .replace(ART.sparkCards + "营造美学/", ART.sparkDesignCrops)
      .replace(/\.webp$/, "_clean.webp")
      .replace(/\.png$/, "_clean.webp");
    return;
  }
  if (card.district === "tech" && Number(card.no) <= 20) {
    card.quizImg = ART.sparkTechCrops + `card_${card.no}_clean.webp`;
    return;
  }
  if (card.district === "culture" && Number(card.no) >= 11) {
    card.quizImg = ART.sparkCultureCrops + `card_${Number(card.no) + 32}_clean.webp`;
  }
});

const SPARK_CARD_SETS = {
  "pitch-defense": ["design-21", "design-22", "design-23"],
  "log-defense": ["tech-21", "tech-24", "tech-22", "tech-23", "tech-25"],
  "culture-memory-review": ["culture-21", "culture-22", "culture-23", "culture-24", "culture-25"],
  gu_yanzhou: ["design-01", "design-02", "design-03", "design-04", "design-05", "design-06", "design-07", "design-08", "design-09", "design-10"],
  shen_zhiyao: ["design-11", "design-12", "design-13", "design-14", "design-15", "design-16", "design-17", "design-18", "design-19", "design-20"],
  cheng_ye: ["tech-01", "tech-02", "tech-03", "tech-04", "tech-05", "tech-06", "tech-07", "tech-08", "tech-09", "tech-10"],
  lin_che: ["tech-11", "tech-12", "tech-13", "tech-14", "tech-15", "tech-16", "tech-17", "tech-18", "tech-19", "tech-20"],
  yu_huaijin: ["culture-11", "culture-12", "culture-13", "culture-14", "culture-15", "culture-16", "culture-17", "culture-18", "culture-19", "culture-20"],
};

const MAJORS = {
  "urban-planning": {
    name: "城乡规划", lh: "蓝图灯塔", identity: "点灯人",
    profile: { SPA: 0.25, AES: 0.2, EXP: 0.2, LOG: 0.15, PRA: 0.1, EMP: 0.1 },
    magic: "凭构想重整空间——在灰潮废墟上拉出道路、广场与十五分钟生活圈，让失散的幸存者重新聚拢成城。",
    domAb: "SPA",
  },
  architecture: {
    name: "建筑学", lh: "白塔灯塔", identity: "守灯人", figure: "沈知遥",
    profile: { SPA: 0.3, AES: 0.25, PRA: 0.15, EXP: 0.15, LOG: 0.15 },
    magic: "以构想撑起能让人停下、能走回来的空间——在灰潮里，窗内暖光不会随便熄灭。",
    domAb: "SPA",
  },
  "industrial-design": {
    name: "工业设计", lh: "造物灯塔", identity: "造物者", figure: "顾砚舟",
    profile: { AES: 0.3, SPA: 0.2, PRA: 0.2, LOG: 0.15, EMP: 0.15 },
    magic: "把废料随手捏成趁手的器物——掌心灯那样，小、暖、可携带，给人不确定前路时一点可控的温度。",
    domAb: "PRA",
  },
  "computer-science": {
    name: "计算机科学", lh: "序列灯塔", identity: "调试者", figure: "程野",
    profile: { LOG: 0.35, MEM: 0.2, PRA: 0.2, EXP: 0.1, SPA: 0.15 },
    magic: "在灰潮的数据噪声里定位那一行真正的错误——把崩坏的系统重新跑起来。",
    domAb: "LOG",
  },
};

const ABILITY_FILM = {
  SPA: "你俯身按住一片废墟，钢筋与碎石顺着你脑中的弧线升起，转眼立成一座能挡风、能住人的塔。",
  AES: "你抬手在灰里轻轻一描，死寂的瓦砾染上秩序与光——丑陋的废墟，成了有人愿意回家的地方。",
  LOG: "你闭眼推演，灰潮的走向在眼前摊成一道可解的方程：哪里该堵，哪里该让，一清二楚。",
  PRA: "你三两下把残铁拼成能转的机器，齿轮咬合的脆响里，绝境第一次有了『还能修』的声音。",
  MEM: "你伸手按上一个正在被遗忘者的额头，那些快被灰潮抹去的名字与脸，重新清晰起来。",
  EMP: "你蹲下，握住一只发抖的手。灰潮里最先回暖的不是空气，是那个人重新亮起来的眼睛。",
  EXP: "你开口，话像火把递了过去——溃散的人群停下脚步，记起了自己当初为什么要活下去。",
  PHY: "你挡在缺口前，灰潮拍下来又被你硬顶回去。身后那点光，因你多撑住了一寸。",
};

/* 第一卷·入城 开场分镜 */
const CINEMATIC_VOL1 = [
  {
    img: BG["cine-classroom"], fallbacks: [BG["cine-classroom-pre"], BG.classroom],
    kb: "kbIn", dur: 5600,
    cap: "【背景】\n一个普通的下午。志愿模拟表还摊在课桌上，AI 推荐报告在屏幕里滚动——\n你却迟迟落不下那一笔。",
  },
  {
    img: BG["cine-classroom-pre"], fallbacks: [BG["classroom-rift"]],
    kb: "kbL", dur: 5000,
    cap: "有人低声争论专业，有人盯着分数发呆。\n然后，世界忽然褪了色——暖光从裂缝里涌出来，把人卷向远方。",
  },
  {
    img: ART.pre + "cine-apoc-world.webp", fallbacks: [BG["title-splash"]],
    kb: "kbR", dur: 5400,
    cap: "吞掉一切颜色的，叫<b>灰潮</b>。\n再睁眼，你站在一座陌生城市的边缘——\n这里把「选专业」写成了三十日的驻城试炼。",
  },
  {
    img: BG["city-sight"], fallbacks: [BG.arrival, BG["title-apoc"]],
    kb: "kbOut", dur: 4800,
    cap: "再睁眼，城市在远处展开。\n不是梦里的志愿系统界面——是真实得近乎过分的街道、塔、广场。",
  },
  {
    img: BG["dorm-morning"],
    fallbacks: [BG["title-hero"]],
    kb: "kbIn", dur: 4400,
    cap: "你躺在陌生的寝室。\n门边整齐放着一双鞋——像有人替你量过尺寸。",
  },
  {
    img: BG.elevator, fallbacks: [BG.godrays, BG["title-wall"]],
    kb: "kbL", dur: 5200,
    cap: "电梯没有按键，却把你送到城市上空。\n五座街区在雾里亮起轮廓——智核、营造、文心、杏林、商政。",
  },
  {
    img: BG["plaza-golden"],
    fallbacks: [BG.plaza],
    kb: "kbIn", dur: 4600,
    cap: "脚下是<b>火种广场</b>。你胸口有一簇很弱的火，口袋里卡片微微发热。",
  },
  {
    img: BG["grey-pull"], fallbacks: [BG["title-wall"], BG.wall],
    kb: "kbR", dur: 4400,
    cap: "城墙外是灰潮。旧灯下站着模糊的人影。\n燧轻声说：「这座城是我一砖一瓦建起来的，后来我就成了它的魂。」",
  },
  {
    img: BG["plaza-golden"], fallbacks: [BG["title-splash"], BG.plaza],
    kb: "kbIn", dur: 5200, title: "你想成为什么样的人？",
    cap: "火种广场上，一点火星停在你肩侧。\n「在分配火种之前——<b>你究竟想成为怎样的人？</b>」\n\n（这个问题，此刻没有要你回答。）",
  },
  {
    img: BG.sequence, fallbacks: [BG["data-tower"]],
    kb: "kbIn", dur: 3800, capCls: "kui",
    cap: "广场上方，冷白界面展开。\n<b>魁</b>的声音平稳而正确：「基础登记已完成。我可以在关键时候，替你跳过那些无用的体验。」",
  },
  {
    img: BG["title-splash"], fallbacks: [ART.img2world + "fcfm_map_five_district_mood_candidate_v003.webp", BG["title-apoc"]],
    kb: "kbIn", dur: 4000, title: "第 一 卷 · 入 城",
    cap: "未来之城 · 驻城三十日\n现实每过十分钟，这里就多一天。",
  },
];

const COPY = {
  title: "未来之城",
  subtitle: "CITY OF FUTURES · 专业与火种",
  tagline: "志愿表还摊在桌上——AI 时代里，你仍要为热爱留一盏灯。",
  howto: `【腾讯 IEG 叙事竞赛 · 最终版游戏】\n\n立意：高中生选大学专业 × AI 来临仍守初心 · 末日背景下燧（火种）与魁（序列捷径）的对峙。\n\n· 线性剧情推进，分批结识伙伴，探索五大专业街区\n· 八维能力（共 30 点）影响结局身份自动分配\n· 小游戏与问答收集薪火知识卡、纪念物陈列于基地寝室\n· 听信魁可跳过玩法，但火种下降、序列刻痕上升\n· 驻城日仅在 HUD 与基地日记显示（现实 10 分钟 = 1 日）`,
  panelHint: "现实每 10 分钟推进 1 驻城日。火种靠探索上升；听信魁走捷径会留下序列刻痕。",
  mapIntro: "五座街区在雾里亮着轮廓——智核、营造、文心、杏林、商政。\n每座都藏着一种尚未被你说出口的理由。从这里，你可以前往任何一处继续探索。",
  mapReturn: "五座街区仍在雾里亮着轮廓。选择一处继续，或回书屋整理纪念物与薪火卡。",
  endingHint: "探索度满后，返回营造美学可找顾砚舟或沈知遥刷题，提升能力并获得薪火卡。",
  tideTitle: "— 走进灰潮 —",
  tideGE: "薪火在你胸口烧成一团小太阳。你回头看了一眼这座城，然后迈进灰潮——属于你的战斗，才刚刚开始。",
  tideBE: "你走进灰潮，脚步精确而沉默。序列刻痕早已满格，没人知道你心里那簇火，还剩多少。",
  tideNE: "你深吸一口气，握紧了掌心那点薪火，走进灰潮。前路未明，但你已经不再是当初那个未明者。",
};

const REWARD = { C: 2, B: 3, A: 4, S: 5 };
