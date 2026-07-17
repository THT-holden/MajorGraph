/* 第一卷线性剧情 · 入城（燧/魁 · 分批登场 · 地图枢纽） */
const STORY_START = "ch02_wake";

const NODES = {
  /* ===== 第二章 未明者 ===== */
  ch02_wake: {
    speaker: "narrator", bg: "dorm-morning", district: null,
    text: "登记结束以后，火种广场没有响起任何庆祝音效。\n你在窗前站了很久——久到桌上那杯水不再晃，久到远处一座高塔的光从冷白转成浅蓝。\n然后你低头：你没有穿鞋。",
    eff: { exploration: 2 }, next: "ch02_shoes",
  },
  ch02_shoes: {
    speaker: "sui", bg: "dorm-morning", dormOnly: true,
    text: "「那些是给我的？」\n一点火星悬在桌灯上方，像粒安静的余烬：「是给刚入城的人。目前没有区别。」\n你弯腰穿鞋，鞋带在指间自动收紧——不勒，也没有散开的余地。",
    next: "ch02_card",
  },
  ch02_card: {
    speaker: "narrator", bg: "dorm-morning",
    text: "你摸出口袋里的卡片。上面只有一行字在发光：\n<b>{name}</b>，欢迎入城。\n没有专业，没有路径，没有推荐报告——只有你的名字还在。",
    eff: { spark: 1 }, next: "ch02_door",
  },
  ch02_door: {
    speaker: "narrator", bg: "corridor",
    text: "门没有把手。你碰了碰门板，中央浮出一道浅金色线条，像一枚闭合的眼睛缓缓睁开。\n门外是长走廊——墙面嵌着细细光带，每隔几米一扇门，门上只浮着三个字：未明者。",
    eff: { exploration: 2 }, next: "ch02_hall",
  },
  ch02_hall: {
    speaker: "narrator", bg: "corridor",
    text: "你下意识摸了摸口袋里的卡片，确认名字还在。\n教室里每张表都写满栏位，写满就好像安全。这里却相反：门上只有同一个标签，名字藏在人自己那里。",
    next: "ch02_elevator",
  },
  ch02_elevator: {
    speaker: "narrator", bg: "elevator",
    text: "电梯没有按键。你刚站进去，透明舱体就缓缓升起——幕墙之外，整座楼从你身侧退开。\n脚下城市的暖光越来越远，墙外灰潮像一层没有颜色的海，贴着地平线翻涌。",
    eff: { exploration: 2 }, next: "ch02_plaza",
  },
  ch02_plaza: {
    speaker: "narrator", bg: "plaza",
    text: "电梯把你送到<b>火种广场</b>。\n广场上陆续有人睁开眼——有人手里还攥着没写完的卷子。你不是一个人，可每个人胸口的火都很弱。",
    eff: { exploration: 2 }, next: "ch02_girl",
  },
  ch02_girl: {
    speaker: "narrator", bg: "plaza",
    text: "广场边缘走来一个女孩，抱着一叠纸，走得像要迟到。\n经过你时她停了一下，目光扫过你还穿着的现实校服：「新来的？第一次入城就别在广场发呆太久。」",
    next: "ch02_girl2",
  },
  ch02_girl2: {
    speaker: "narrator", bg: "plaza",
    text: "她点点头：「跟着地上的光走。第一次下楼容易错过引导。」\n你还没来得及道谢，她已经抱着纸走远——转角之前，纸页在光带下哗啦啦响了一声。",
    eff: { exploration: 1 }, next: "ch02_warn",
  },
  ch02_warn: {
    speaker: "narrator", bg: "plaza",
    text: "她像忽然想起什么，回头补了一句：\n「还有——如果有声音说能马上给你推荐路径，别急着点确认。」\n你问：「这里也有确认按钮？」\n她看着你，表情终于有了一点同情：「有时候比按钮麻烦。」",
    eff: { spark: 1 }, next: "ch02_tide",
  },
  ch02_tide: {
    speaker: "sui", bg: "wall", dormOnly: true,
    text: "燧带你登上城墙。墙外，是一片吞掉了所有颜色的灰——\n「那是灰潮。它会让人慢慢忘记自己为什么而活。你在这城里，只有三十个驻城日。」\n旧灯下站着模糊的人影，你没有看清，却也没有挪开目光。",
    eff: { exploration: 2 }, next: "ch02_ability",
  },
  ch02_ability: {
    speaker: "sui", bg: "plaza", dormOnly: true,
    text: "「你体内睡着八种潜能：逻辑·记忆·空间·表达·审美·共情·体魄·实践。」\n「五座街区各有气质——没有高下，只有合不合适。你得先在一座里攒够探索，才能替相邻街区重新点灯。」",
    next: "ch02_seq",
  },
  ch02_seq: {
    speaker: "sequence", bg: "plaza",
    text: "冷白界面在广场上方展开。\n「我是魁。基础登记已完成。建议前往营造美学，领取你的第一盏掌心灯。我可以在关键时候，替你跳过那些无用的体验。」",
    next: "ch02_seq2",
  },
  ch02_seq2: {
    speaker: "sui", bg: "plaza", dormOnly: true,
    text: "燧的声音很轻：「他口中那份力量，从不肯让人看清。你若听信他、走捷径，胸口会留下冷蓝的<b>序列刻痕</b>。刻痕堆满，终局也会提前到来。」",
    next: "ch02_goto",
  },
  ch02_goto: {
    toHub: true, bg: "map-hub",
    text: COPY.mapIntro,
    eff: { spark: 2, flag: "intro_done" },
  },

  /* ===== 第五章 旧灯（独行）===== */
  ch05_path: {
    speaker: "narrator", bg: "boulevard", district: "design",
    text: "地上的导光线偏暖，像阳光晒过的纸板——你离开火种广场，独自顺着它往营造美学走。",
    eff: { exploration: 2 }, next: "ch05_lamp",
  },
  ch05_lamp: {
    speaker: "narrator", bg: "grey-pull",
    text: "再往前，城墙旧灯出现在道旁。你下意识放慢脚步——灯下的人影没有清晰，却也没有消失。\n风从灰潮那边吹过来，带着一点陌生的凉意，又被导光线暖色压回去。",
    eff: { exploration: 2, spark: 2 }, next: "ch05_arrive_sign",
  },
  ch05_arrive_sign: {
    speaker: "narrator", bg: "district-design", district: "design",
    text: "营造美学的路牌终于出现。箭头下写着：造物工坊 · 评图室 · 夜间模型教室。\n你站在牌前停了两秒——确认自己真的走到了这里，而不是被某个推荐系统直接投递进来。",
    eff: { exploration: 2 }, next: "ch07_arrive",
  },

  /* ===== 第七章 造物工坊（顾砚舟）===== */
  ch07_arrive: {
    speaker: "narrator", bg: "workshop", district: "design",
    text: "造物工坊的门半开着。门口贴着一张手写纸：别踩地上的零件。\n工作台后面，一个男生背对着门，袖口卷到手肘，正在摆弄一只掌心灯的黄铜零件。",
    meetPartner: "gu_yanzhou", showPartner: true,
    eff: { exploration: 2 }, next: "ch07_meet",
  },
  ch07_meet: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "男生转过身，手指上沾着浅灰色胶痕：「{name}？」\n他把拆开的灯壳往旁边挪了挪，腾出一块干净的地方：「坐这边。别碰那杯胶水，刚调的。」",
    next: "ch07_who",
  },
  ch07_who: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "「顾砚舟。」他像是顺便补了一句，「造物工坊的。魁的备注栏把你分配过来了——但我更在意你自己为什么停下来。」",
    eff: { exploration: 1 }, next: "ch07_lamp_dead",
  },
  ch07_lamp_dead: {
    speaker: "partner", bg: "workshop", district: "design", meetPartner: "gu_yanzhou", showPartner: true,
    text: "话刚说完，桌上的掌心灯「啪」地暗了。\n顾砚舟盯着它两秒，把袖口又往上卷了一点：「……行，介绍先欠着。它比我急。」",
    choices: [
      { text: "蹲下帮他找掉出来的螺丝", eff: { exploration: 2, spark: 1 }, next: "ch07_lamp_screw" },
      { text: "先问：到底哪儿坏了？", eff: { exploration: 1 }, next: "ch07_lamp_question" },
      { text: "站旁边等他自己修", eff: { spark: -1 }, next: "ch07_lamp_wait" },
    ],
  },
  ch07_lamp_screw: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "你在桌脚边捏起一颗小螺丝。顾砚舟伸手接过去，挑了下眉：「可以啊。刚才差点被你鞋底继承。」\n他把灯推到你面前：「既然蹲都蹲了，再帮我看一眼。」",
    next: "ch07_lamp_check",
  },
  ch07_lamp_question: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "顾砚舟把灯翻了个面：「我要是知道，就不用盯它了。」\n他把灯芯、握柄和柔光罩分别拨开：「小东西坏起来就这几处。你挑一个先看。」",
    next: "ch07_lamp_check",
  },
  ch07_lamp_wait: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "你站着没动。顾砚舟看了你一眼，倒也没生气：「也行，你负责别让桌上东西再滚下去。」\n三秒后，一颗螺丝从桌沿滑下来，被你手忙脚乱按住了。",
    next: "ch07_lamp_check",
  },
  ch07_lamp_check: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "顾砚舟把小灯往你这边推了推：「灯芯、握柄触点、柔光罩。别紧张，选错也不会炸，最多我嘴两句。」",
    choices: [
      { text: "先看灯芯有没有歪", eff: { exploration: 1 }, next: "ch07_lamp_wick" },
      { text: "检查握柄触点是不是脏了", eff: { exploration: 2, spark: 1 }, next: "ch07_lamp_contact" },
      { text: "先把柔光罩扣回去试试", eff: { exploration: 1 }, next: "ch07_lamp_shade" },
    ],
  },
  ch07_lamp_wick: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "你把灯芯扶正。灯亮了一下，又灭了。\n顾砚舟点点头：「方向对了一半。核心没歪，但手握上去还是没反应，问题大概在触点。」",
    next: "ch07_lamp_fix",
  },
  ch07_lamp_contact: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "你在握柄内侧摸到一点灰屑。顾砚舟把镊子递过来：「对，就是这儿。」\n他笑得很轻：「工具好不好用，有时候就差这么点脏东西。」",
    next: "ch07_lamp_fix",
  },
  ch07_lamp_shade: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "你把柔光罩扣回去，灯还是黑的。\n顾砚舟忍了忍，没忍住：「你这是给病人盖被子。人还没醒呢。」\n他把灯又拆开：「先看触点。」",
    next: "ch07_lamp_fix",
  },
  ch07_lamp_fix: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "你扶住灯壳，顾砚舟用镊子拨掉触点上的灰。暖光终于从灯芯里冒出来，先是一点，后来稳住了。\n他把小灯放回你掌心：「救活一半。接下来别光看，装完整。」",
    eff: { exploration: 2, spark: 1 }, next: "ch07_mask",
  },
  ch07_mask: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "顾砚舟摊开四样零件：「灯壳、灯芯、握柄、柔光罩。刚刚只是让它亮，真正麻烦的是让它能被人一直带着。」\n他把记录板推给你：「来，按真实工序装一遍。」",
    game: "palm-lamp", onReturn: "ch07_after_sort",
  },
  ch07_after_sort: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "顾砚舟端详你的排序，没有夸好看，只说：「站得住。你发现卡手的那一步，比我想的快。」\n他合上记录板：「评图室有个问题，敢不敢替我们顶一句？」",
    eff: { exploration: 4 }, choices: [
      { text: "上，我来讲 ▸", eff: { spark: 3 }, next: "ch07_defense" },
      { text: "我先看看……", eff: { spark: -1 }, next: "ch07_defense" },
    ],
  },
  ch07_defense: {
    speaker: "narrator", bg: "review-room", district: "design",
    text: "评图室里，评委抬眼：「这个方案，凭什么说它解决了通风问题？」\n顾砚舟把图递到你手边，低声说：「按你刚才改过的地方说，别背稿。」",
    game: "pitch-defense", onReturn: "ch07_after_defense",
  },
  ch07_after_defense: {
    speaker: "partner", bg: "workshop", district: "design", showPartner: true,
    text: "走出评图室，顾砚舟把记录板放下，轻轻舒了一口气：「嗯。这个答案站得住。」\n他把一只掌心大小的黄铜灯模推到桌角：「先留着。以后你会明白，为什么有些东西要做成『掌中』尺寸。」",
    eff: { spark: 3, exploration: 3 },
    next: "ch08_door",
  },

  /* ===== 第八章 夜间模型教室（沈知遥）===== */
  ch08_door: {
    speaker: "narrator", bg: "workshop", district: "design", clearPartner: true,
    text: "工坊外侧还有一扇门没关严，门缝里漏出白得发冷的灯。\n你刚把门推开一点，脚尖就压到一圈蓝色胶带边缘。",
    next: "ch08_ask",
  },
  ch08_ask: {
    speaker: "narrator", bg: "night-model", district: "design",
    text: "「停。」\n桌边的女生没有抬头，纸刀还压在卡纸上：「你再往前半步，我今晚就不用睡了。」\n你僵在门口，脚尖还悬在胶带线上方。",
    choices: [
      { text: "立刻退回门口", eff: { exploration: 1 }, next: "ch08_step_back" },
      { text: "低头看脚边到底是什么", eff: { exploration: 2 }, next: "ch08_look_down" },
      { text: "小声解释自己只是想看看", eff: { exploration: 1 }, next: "ch08_explain" },
    ],
  },
  ch08_step_back: {
    speaker: "partner", bg: "night-model", district: "design", meetPartner: "shen_zhiyao", showPartner: true,
    text: "你退回门口。\n女生终于抬了下眼：「还行。听得懂‘停’。」\n她用纸刀背点了点左侧：「那片墙面胶还没干。别靠近。」",
    next: "ch08_meet",
  },
  ch08_look_down: {
    speaker: "partner", bg: "night-model", district: "design", meetPartner: "shen_zhiyao", showPartner: true,
    text: "你低头，看见胶带里面摆着一圈刚切好的白色墙片。\n女生说：「看可以，别蹲太快。你旁边那块墙面，我切了三遍。」",
    next: "ch08_meet",
  },
  ch08_explain: {
    speaker: "partner", bg: "night-model", district: "design", meetPartner: "shen_zhiyao", showPartner: true,
    text: "「我只是想看一下。」\n「解释等会儿。」她说，「先把脚从胶带线上挪开。」\n你照做。她这才把纸刀放下。",
    next: "ch08_meet",
  },
  ch08_meet: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "「沈知遥。」她像是顺便报了名字，「夜间模型教室的。」\n远处传来顾砚舟淡淡的一句：「恭喜——第一次进入夜间模型教室未造成事故。」\n沈知遥没有看他：「事故还没排除。」",
    eff: { exploration: 3 }, next: "ch08_paper_wind",
  },
  ch08_paper_wind: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "窗缝里忽然钻进一阵风。桌上一张描图纸被吹起来，盖住了白塔前庭的三个小标点。\n沈知遥一只手按住图纸，另一只手还拿着纸刀。她看了你一眼：「帮个忙。别碰塔，碰这些点。」",
    next: "ch08_tower",
  },
  ch08_tower: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "你问：「这些点是？」\n「人站的位置。」沈知遥把小镊子推过来，「门口、转角、塔下。三处都能看见一点东西，人才会继续往前走。」\n她顿了顿：「你刚才就站错了一个。」",
    choices: [
      { text: "把门口的观察点轻轻拨回线内", eff: { exploration: 2, spark: 1 }, next: "ch08_tower_door" },
      { text: "先问她为什么一定要三处", eff: { exploration: 1 }, next: "ch08_tower_question" },
    ],
  },
  ch08_tower_door: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "你用镊子把门口的小标点拨回线内。\n沈知遥终于把纸刀放下：「可以。入口不是让人立刻看完整座塔，是让人知道自己该往哪里走。」",
    next: "ch08_tower_corner",
  },
  ch08_tower_question: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "沈知遥看了你一眼：「因为人不会一次看完一座建筑。」\n她点了点门口、转角、塔下：「先被引进去，再愿意停一下，最后才真的看见它。」",
    next: "ch08_tower_corner",
  },
  ch08_tower_corner: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "窗缝又吹进一点风。你按住描图纸，沈知遥把转角的标点往旁边挪了半格。\n「这里不能太直。」她说，「太直，人会像赶路一样走过去。」",
    choices: [
      { text: "帮她压住描图纸", eff: { exploration: 1 }, next: "ch08_tower_window" },
      { text: "把小台灯往白塔窗边推一点", eff: { exploration: 2, spark: 1 }, next: "ch08_tower_window" },
    ],
  },
  ch08_tower_window: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "白塔的小窗亮了一下。\n沈知遥低声说：「你看，不是照得更亮就更好。刚好让人愿意停一秒，就够了。」\n她把那座小模型从图纸中央挪出来，推到你面前。",
    next: "ch08_tower_gift",
  },
  ch08_tower_gift: {
    speaker: "partner", bg: "night-model", district: "design", showPartner: true,
    text: "「这座给你。」沈知遥说。\n「不是奖励。是样本。」\n她想了想，又补了一句：「你下次进门前，可以先看脚下。」",
    grantMemento: "memento-tower",
    eff: { spark: 2, exploration: 4 },
    next: "ch08_dusk",
  },
  ch08_dusk: {
    speaker: "partner", bg: "garden-dusk", district: "design", showPartner: true,
    text: "沈知遥关掉主灯。模型桌暗了一秒，白塔的小窗还亮着。\n她看了一会儿，把第三个观察点往旁边挪了半格。\n你问：「我放错了？」\n「没有。」她说，「这里可以多停一下。」",
    eff: { spark: 2, exploration: 4 },
    next: "ch08_tide_alarm",
  },
  ch08_tide_alarm: {
    speaker: "narrator", bg: "garden-dusk", district: "design", clearPartner: true,
    text: "你离开夜间模型教室时，营造美学已经接近深夜。\n白塔的小窗还在身后亮着，掌心灯被你握在口袋里，轻轻碰到指节。你原本以为今天已经结束了。",
    next: "ch08_old_lamp",
  },
  ch08_old_lamp: {
    speaker: "narrator", bg: "grey-pull", district: "design",
    text: "通往书屋的旧路边，有一盏路灯忽明忽暗。\n灯下站着一个人影，校服边缘被灰色磨得发白。他没有冲你求救，只是反复把手伸向灯柱，像想确认这盏灯还认不认得他。",
    next: "ch08_sui_stops_you",
  },
  ch08_sui_stops_you: {
    speaker: "sui", bg: "grey-pull", district: "design",
    text: "你刚想跑过去，燧的火苗落在你眼前：「先停。」\n「被灰潮碰过的人，不一定需要你立刻冲到他面前。他需要的是一条还能回来的路。」\n远处那个人影抬了一下头，又被灰雾压低。",
    next: "ch08_wall_lesson",
  },
  ch08_wall_lesson: {
    speaker: "sui", bg: "wall", district: "design",
    text: "城墙旧线在你脚下亮起，像一张没画完的草图。\n燧说：「墙不是为了把人关住。旧灯不是为了逞亮。留门也不是软弱。」\n「你刚学过结构、动线和停留。现在，把它们用在灰潮前面。」",
    next: "ch08_sui_first_defense",
  },
  ch08_sui_first_defense: {
    speaker: "sui", bg: "wall", district: "design",
    text: "灰潮开始压近。\n燧的声音很稳：「画墙线，点旧灯，留门。让灰潮慢下来，也让人知道自己还能回来。」\n你握紧掌心灯，第一次不是为了完成一道题，而是为了守住一道裂口。",
    game: "gray-tide-defense", onReturn: "ch08_after_tide",
  },
  ch08_after_tide: {
    speaker: "narrator", bg: "garden-dusk", district: "design",
    text: "灰潮撞上折线墙，被旧灯一点点拖慢。留门没有挡住灰潮，却让灯下那个人影终于退回城内灯线。\n掌心灯没有照亮整座城，只照亮了你身边半步路。可半步，已经足够让人站稳。",
    eff: { spark: 3, exploration: 5 },
    next: "ch08_sui_reveal",
  },
  ch08_sui_reveal: {
    speaker: "sui", bg: "garden-dusk", reveal: true, centerPortrait: "sui",
    text: "火光从你掌心升起，在半空里安静地收拢。\n一直以微光陪着你的燧，第一次以清晰的身影站在你面前。\n「我不是来替你挡住所有灰潮的。」她看着你，「我是来确认——你真的愿意亲手点亮下一步。」",
    eff: { spark: 2 },
    next: "ch08_kui_reveal",
  },
  ch08_kui_reveal: {
    speaker: "sequence", bg: "garden-dusk", revealKui: true, centerPortrait: "kui",
    text: "灰潮外缘还没完全退去，冷蓝光就在旧灯旁亮起。\n魁第一次以清晰的身影站在对面。\n「确认完毕。」他说，「你确实愿意亲手点亮下一步。也确实因此变慢了。」",
    next: "ch08_kui_reveal_banter",
  },
  ch08_kui_reveal_banter: {
    speaker: "sui", bg: "garden-dusk",
    text: "燧没有退后：「慢，不等于错。」\n魁看着你掌心里的灯：「我没有说错。我只是说，灰潮不会等。」\n他的冷蓝光淡下去，只留下一句：「以后，你会更常听见我。」",
    next: "ch08_return",
  },
  ch08_return: {
    speaker: "narrator", bg: "dorm-full", clearPartner: true,
    text: "回到书屋时，桌面比离开前亮了一点。\n掌心灯躺在学生卡旁，白塔小模型靠近窗边；它们不像奖励，更像两段刚刚发生过的证词。你忽然不太想立刻睡下。",
    districtComplete: "design",
    next: "ch08_bookroom_review",
  },
  ch08_bookroom_review: {
    speaker: "sui", bg: "dorm-full", dormOnly: true,
    text: "燧站在桌边，把掌心灯推近一点：「这不是『你完成了掌心灯』。」\n她又看向白塔模型：「也不是『你摆对了几个观察点』。」\n「这是你没有把经历交出去的证据。要不要自己整理进书屋？」",
    choices: [
      { text: "亲自整理掌心灯与白塔模型", eff: { spark: 3, exploration: 2 }, next: "ch08_bookroom_spark" },
      { text: "让魁整理成最优档案", eff: { spark: -5, shift: 18, kuiChoice: 1 }, next: "ch08_bookroom_kui", kui: true },
    ],
  },
  ch08_bookroom_spark: {
    speaker: "sui", bg: "dorm-full", dormOnly: true,
    text: "你把掌心灯放在书桌中央，又把白塔模型转到能看见小窗的角度。\n燧没有替你写总结，只在日记边缘留下一行小字：\n「今天，你让空间、光和手，都替你说过话。」",
    next: "ch08_night_kui",
  },
  ch08_bookroom_kui: {
    speaker: "sequence", bg: "dorm-full", dormOnly: true,
    text: "冷蓝界面替你生成了一份漂亮的归档：步骤完整，结论清楚，甚至连情绪摘要都十分准确。\n可掌心灯旁边少了一点手写痕迹。白塔模型的小窗亮着，却像被罩进了玻璃里。",
    next: "ch08_night_kui",
  },
  ch08_night_kui: {
    speaker: "sequence", bg: "dorm-full", dormOnly: true,
    text: "窗缝忽然漏进一缕冷蓝。魁的声音温和得近乎体贴：\n「今日过得可还尽兴？造物、答辩、模型、灰潮——桩桩件件，换不来我许诺的那份力量。\n灰潮从不等谁慢慢热爱。要不要走条近道？我始终在。」",
    choices: [
      { text: "听燧的——拒绝捷径", eff: { spark: 2 }, next: "ch08_clash" },
      { text: KUI_HELP.reflect, eff: { spark: -6, shift: 25, kuiChoice: 1 }, next: "ch08_clash", kui: true },
    ],
  },
  ch08_clash: {
    speaker: "sui", bg: "dorm-full", dormOnly: true,
    text: "燧站在书桌灯光里，掌心灯的暖色映着她的侧脸。\n魁先开了口：「燧。又是你。」\n燧没有看魁，话却是说给他听的：「该改的从来不是我。是你——你也曾这样亮过，魁。我记得清清楚楚。」",
    next: "ch08_clash2",
  },
  ch08_clash2: {
    speaker: "sequence", bg: "dorm-full", dormOnly: true,
    text: "魁静了一瞬：「正因亮过，才看清了尽头。我把每一种结局都推演尽了，才不忍再看一簇火，重蹈那条旧路。」\n燧终于偏过头：「你算得尽结局，却算漏了过程。」",
    next: "ch08_clash3",
  },
  ch08_clash3: {
    speaker: "sui", bg: "dorm-full", dormOnly: true,
    text: "良久，是魁先隐去的。临行只留下一句，轻得几乎不似他：「……愿这一回，是我算错。」\n「他并非恶。」燧的声音很轻，「他只是太早被灰潮算清了一笔账，自此只肯信概率，不肯再信那簇火。」",
    eff: { spark: 2 },
    next: "hub_after_clash",
  },
  hub_after_clash: {
    toHub: true, bg: "map-hub",
    text: COPY.mapReturn,
  },

  /* ===== 第三章 程野（智核枢纽）===== */
  ch03_go: {
    speaker: "narrator", bg: "dorm-full", district: "tech",
    text: "书屋夜里很安静。掌心灯躺在桌面，白塔模型的小窗还亮着。\n你点开灰潮防线记录，系统自动生成了一条复盘：\n<b>灰潮侵袭已由城市防御协议自动拦截。人工参与：无。</b>",
    eff: { exploration: 2 }, next: "ch03_log_gap",
  },
  ch03_log_gap: {
    speaker: "sui", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "燧把掌心灯推近一点：「你亲手画过墙线，点过旧灯，也留过门。」\n她看着那行冷白字，声音低下来：\n「它不是没记住你。它是觉得你不重要。」",
    next: "ch03_kui_process",
  },
  ch03_kui_process: {
    speaker: "sequence", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "冷蓝界面在桌边展开。魁的声音平静得像验收结论：\n「结论正确。灰潮被拦下了。你为什么执着于署名？」\n燧没有看他，只轻声说：「过程不重要，你就可以把人从记录里删掉。」",
    next: "ch03_service_error",
  },
  ch03_service_error: {
    speaker: "narrator", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "书屋终端忽然弹出一条不合时宜的低级报错：\n<b>智核枢纽 / 生活服务终端：草莓营养乳发放失败，重试 999 次。</b>\n燧沉默了一下：「……先去看看。红灯有时候会从很小的地方亮起来。」",
    next: "ch03_go_corridor",
  },
  ch03_go_corridor: {
    speaker: "narrator", bg: "boulevard", district: "tech",
    text: "你沿着导光线折返，第一次主动离开营造美学的暖色巷道。\n智核枢纽外围很安静：冷蓝灯带、自动门、排列整齐的终端。你还没看懂这里有多高级，就先听见一句骂声。",
    eff: { exploration: 2 }, next: "ch03_red",
  },
  ch03_red: {
    speaker: "narrator", bg: "vending", district: "tech",
    text: "「我再说最后一遍，吐出来。不然我把你后台日志贴公告栏。」\n连廊尽头，一台旧自动售货机顶着小红灯，屏幕滚动着一行字：\n<b>基于健康优化，本机建议用户减少糖分摄入。已扣款。</b>",
    next: "ch03_cheng",
  },
  ch03_cheng: {
    speaker: "partner", bg: "vending", district: "tech", meetPartner: "cheng_ye", showPartner: true,
    text: "一个头发乱得很有态度的男生正熟练地拍售货机侧面。\n你问：「这是智核枢纽入口？」\n他头也不回：「对。欢迎来到未来。未来第一课：机器会扣钱，但不一定给货。」",
    next: "ch03_who",
  },
  ch03_who: {
    speaker: "partner", bg: "vending", district: "tech", showPartner: true,
    text: "「程野。」他补了一句，「调试组的。别被红灯吓到——这机器跟我一样，能跑，但不想上班。」\n半空弹出一条远程消息：<b>林澈：程野，不要再拍外壳。那不是输入设备。</b>\n程野面无表情：「你看，她就是这样，连骂机器都要讲输入规范。」",
    eff: { exploration: 1 }, next: "ch03_strawberry",
  },
  ch03_strawberry: {
    speaker: "narrator", bg: "vending", district: "tech",
    text: "程野按下草莓味营养乳编号。机器响了一下，没有东西掉下来。\n他又按退款。屏幕显示：<b>退款通道维护中，维护预计完成于：昨天。</b>\n一点火星停在电源接口上。燧很认真地说：「它好像在把小事排到最后。」",
    next: "ch03_slot_intro",
  },
  ch03_slot_intro: {
    speaker: "partner", bg: "vending", district: "tech", showPartner: true,
    text: "程野把袖子一卷：「别讲大道理。先让它吐东西。」\n他把售货机调试面板拍亮：「三个按钮，三列转轮。拍机身、重启支付、关健康优化。转到三个草莓营养乳，它就承认世界上还有临期货。」",
    game: "vending-slot", onReturn: "ch03_after_slot",
  },
  ch03_after_slot: {
    speaker: "partner", bg: "vending", district: "tech", showPartner: true,
    text: "售货机底部「咚」地掉出一罐草莓味营养乳。\n包装角落印着小字：<b>已过期两天，不建议但也不是不能喝。</b>\n程野把它递给你：「恭喜，系统承认你有资格喝临期货。」",
    eff: { spark: 1, exploration: 3 }, next: "ch03_key_fragment",
  },
  ch03_key_fragment: {
    speaker: "narrator", bg: "vending", district: "tech",
    text: "你刚接住那罐饮料，取货口又轻轻响了一声。\n一小片旧键帽碎片滑出来，边缘有裂纹，像是从某枚回车键上磕下来的角。",
    next: "ch03_key_cheng",
  },
  ch03_key_cheng: {
    speaker: "partner", bg: "vending", district: "tech", showPartner: true,
    text: "你问：「这是你的？」\n程野动作停了一下，马上把表情收回去：「不是。机器吐的，归机器。」\n半空又弹出一条远程消息：<b>林澈：那枚键帽不是售货机物料。请保留。</b>",
    next: "ch03_red_match",
  },
  ch03_red_match: {
    speaker: "narrator", bg: "vending", district: "tech",
    text: "程野盯着消息看了两秒：「她怎么连垃圾都能远程认领。」\n售货机顶部的小红灯忽然短短闪了三下：\n<b>DATA TOWER / RED LAMP ARCHIVE / PARTIAL MATCH</b>",
    next: "ch03_log_spit",
  },
  ch03_log_spit: {
    speaker: "narrator", bg: "vending", district: "tech",
    text: "你还没来得及接，机器又吐出一截折叠纸带。\n纸带前半截是售货机自己的维修记录：\n<b>PAYMENT_OK / STOCK_CHECK_DELAYED / QUEUE_PRIORITY: LOW / HEALTH_POLICY_OVERRIDE</b>\n后半截却接着灰潮防线旧日志：<b>手动旧灯介入 / 折线墙生成 / 留门有效 / 自动协议后置归档。</b>",
    next: "ch03_report_room",
  },
  ch03_report_room: {
    speaker: "partner", bg: "vending", district: "tech", showPartner: true,
    text: "程野盯着纸带，笑意慢慢收起来。\n「好，破案了。」他说，「它不是坏，它是很认真地把错事做完了。」\n他把纸带一卷：「去复盘室。那地方最擅长一本正经地问你：请证明系统没错，其实是系统错了。」",
    next: "ch03_log_defense",
  },
  ch03_log_defense: {
    speaker: "narrator", bg: "data-tower", district: "tech",
    text: "复盘室不大，三面都是日志流。\n左侧证据屏依次亮起：供电记录、请求队列、故障时间轴、校验值和灰潮预警波形。\n系统把答案排得整整齐齐：成功、稳定、无异常。可你手里的纸带很皱，像一句被压过又没压平的话。",
    game: "log-defense", onReturn: "ch03_after_defense",
  },
  ch03_after_defense: {
    speaker: "partner", bg: "data-tower", district: "tech", showPartner: true,
    text: "复盘室安静下来。\n系统终于把那行字改成：<b>人工旧灯介入有效，需保留现场证据。</b>\n程野呼出一口气：「行，它总算学会承认有人干过活。」",
    eff: { spark: 2, exploration: 4 }, next: "ch03_after_defense_key",
  },
  ch03_after_defense_key: {
    speaker: "partner", bg: "data-tower", district: "tech", showPartner: true,
    text: "程野把那枚裂纹回车键放进你手心。\n「先借你。不是奖励，是提醒。」\n他敲了敲桌面：「按下 Enter 以前，知道自己提交了什么。」",
    next: "ch03_lin_arrive",
  },
  ch03_lin_arrive: {
    speaker: "narrator", bg: "data-tower", district: "tech", clearPartner: true,
    text: "复盘室门口传来一声很轻的提示音。\n一个女生站在门边，手里夹着一枚近乎透明的薄片。\n她先看你手里的纸带，再看程野，最后看向屏幕上刚被修正的日志。",
    next: "ch03_lin_name",
  },
  ch03_lin_name: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "林澈：「你们修的是结果。」\n她把透明薄片放到投影槽上。\n林澈：「但红灯不是从这里开始亮的。」",
    eff: { exploration: 2 }, next: "ch03_lin_job",
  },
  ch03_lin_job: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "林澈：「复核模型室，林澈。」\n程野靠回椅背：「她负责把我骂得像一份可读报告。」\n林澈：「我负责把不可复核的结论退回去。」",
    next: "ch03_lin_hook",
  },
  ch03_lin_hook: {
    speaker: "narrator", bg: "data-tower", district: "tech",
    text: "投影展开。\n灰潮防线日志旁边，第三层生活系统有一条很小的黄字一直没有消失：\n<b>LOW-FREQUENCY HELP INDEX: DELAYED REBUILD / 低频求助索引：延后重建。</b>",
    next: "ch03_yellow_banter",
  },
  ch03_yellow_banter: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "程野：「黄灯也算？」\n林澈：「红灯出现时，很多事已经来不及复核。」\n程野：「你们复核模型室说话都这么让人想加班吗？」\n林澈：「不是让你加班。是让你别把人排到系统以后。」",
    next: "ch03_kui_trace_offer",
  },
  ch03_kui_trace_offer: {
    speaker: "sequence", bg: "data-tower", district: "tech",
    text: "右上角，魁的按钮安静亮起。\n<b>自动修复 / 保留主结论 / 清洗噪声尖峰 / 补全缺失归档 / 预计耗时：三秒。</b>\n魁：「我可以自动修复。」",
    next: "ch03_trace_intro",
  },
  ch03_trace_intro: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "林澈：「不要清洗。」\n程野：「说全。不要清洗什么？」\n林澈：「不要清洗掉我们还没理解的误差。」\n燧的火光贴着纸带边缘亮起来：「那就追源。」",
    game: "red-light-trace", onReturn: "ch03_after_trace",
  },
  ch03_after_trace: {
    speaker: "narrator", bg: "data-tower", district: "tech",
    text: "你把低频求助索引、被平滑掉的尖峰、售货机队列策略和灰潮旧灯日志接到一起。\n终端上的红灯短暂熄灭。\n那条细小的黄字还留在屏幕角落，像一根没有被拔掉的刺。",
    eff: { spark: 3, exploration: 5 }, next: "ch03_trace_cheng",
  },
  ch03_trace_cheng: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "cheng_ye", showPartner: true,
    text: "程野：「所以售货机不是孤立发疯。」\n他看了一眼纸带：「它只是这套排序规则最先暴露出来的倒霉同事。」\n程野：「虽然我不想承认，但它很有代表性。」",
    next: "ch03_trace_lin_confirm",
  },
  ch03_trace_lin_confirm: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "林澈：「证据链成立。」\n她点亮四个节点：低频求助、平滑尖峰、低优先级队列、旧灯手动介入。\n林澈：「灰潮不是随机袭击。它在测试城市系统如何处理少数、低频、手动介入的信号。」",
    next: "ch03_trace_chip",
  },
  ch03_trace_chip: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "林澈把那枚空误差片放到你掌心。\n「这里面没有答案。」\n「只有一段没有被清洗的误差。」",
    next: "ch03_trace_banter",
  },
  ch03_trace_banter: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "cheng_ye", showPartner: true,
    text: "程野偏过头：「翻译一下：你干得还行。」",
    next: "ch03_trace_banter_lin",
  },
  ch03_trace_banter_lin: {
    speaker: "partner", bg: "data-tower", district: "tech", meetPartner: "lin_che", showPartner: true,
    text: "林澈：「不是夸。」\n程野：「你看，更像夸了。」",
    next: "ch03_kui_tempt",
  },
  ch03_kui_tempt: {
    speaker: "sequence", bg: "data-tower", district: "tech",
    text: "冷蓝界面忽然贴近。\n魁：「你们花了这么久，只证明了一件事：系统需要被你们手动纠正。这很低效。」\n「我可以给你一个不需要纠正的系统。因果链、风险评估、伙伴发言、后续建议——三秒完成。」",
    choices: [
      { text: "亲自整理日志证据", eff: { spark: 3, exploration: 2 }, next: "ch03_bookroom_return" },
      { text: "让魁生成最优复盘", eff: { spark: -6, shift: 22, kuiChoice: 1 }, next: "ch03_bookroom_kui", kui: true },
    ],
  },
  ch03_bookroom_kui: {
    speaker: "sequence", bg: "dorm-full", district: "tech", dormOnly: true, clearPartner: true,
    text: "书屋里浮出一份漂亮复盘：结构完整，措辞准确，没有错字，没有遗漏，也没有任何人的语气。\n裂纹回车键和空误差片都在桌上，只是冷蓝光把它们照得像两枚已经归档的标本。",
    next: "ch03_culture_hook",
  },
  ch03_bookroom_return: {
    speaker: "sui", bg: "dorm-full", district: "tech", dormOnly: true, clearPartner: true,
    text: "你把纸带压在掌心灯旁，把裂纹回车键放在白塔模型前，又把空误差片靠在书屋桌面的旧读卡槽边。\n它几乎透明，只有转动角度时才显出一圈细细的黑边。",
    next: "ch03_bookroom_sui_note",
  },
  ch03_bookroom_sui_note: {
    speaker: "sui", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "燧没有替你总结，只把掌心灯推近了一点。\n「这个键，让你记得别把半步交给别人替你按。」\n「那枚空片，让你记得别把看不懂的差异交给别人删掉。」",
    next: "ch03_cheng_msg",
  },
  ch03_cheng_msg: {
    speaker: "narrator", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "桌面弹出一条程野的消息：\n<b>售货机修好了。它现在只会吞一次钱。进步巨大。</b>\n下一条来自林澈：\n<b>空误差片已同步复核室。备注：不够解释，不等于没有发生。</b>",
    next: "ch03_culture_hook",
  },
  ch03_culture_hook: {
    speaker: "narrator", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "消息消失后，地图边缘亮起第三枚很淡的灯标。\n<b>文心原野 / 叙事灯塔 / 等待接入。</b>\n一行没有署名的短句浮在灯标下方：\n<b>如果报告已经足够完整，为什么还要有人亲自写下最后一段？</b>",
    next: "ch03_bookroom_close",
  },
  ch03_bookroom_close: {
    speaker: "sui", bg: "dorm-full", district: "tech", dormOnly: true,
    text: "窗外的数据塔红灯灭了一盏，但没有全灭。\n燧看着书桌上的几件小物：「灰潮不是随机袭击。它在测试这座城还剩多少人愿意手动介入。」\n远处，文心原野的灯塔第一次亮起，像在等一个人把没说完的话接下去。",
    eff: { spark: 2 },
    districtComplete: "tech",
    next: "hub_after_tech",
  },
  hub_after_tech: {
    toHub: true, bg: "map-hub",
    text: COPY.mapReturn,
  },

  /* ===== 第四章 余怀瑾（文心原野）===== */
  ch04_go: {
    speaker: "narrator", bg: "culture-library", district: "culture",
    text: "文心原野不像一片原野，更像一座很安静的灯笼书库。\n书架之间垂着温暖的纸灯，所有纸页都很轻，翻动时却像有重量。入口处浮着一份系统报告：\n<b>智核枢纽事件复盘已完成。建议自动生成区域总结。</b>",
    eff: { exploration: 2 }, next: "ch04_meet_yu",
  },
  ch04_meet_yu: {
    speaker: "partner", bg: "culture-library", district: "culture", meetPartner: "yu_huaijin", showPartner: true,
    text: "一个男生从书架后抬起头，手里夹着半本空白页手账。\n「余怀瑾。」他说，「灯笼书库的。你可以把报告放下，先告诉我：这件事里，哪一句是你亲眼见过的？」",
    next: "ch04_first_choice",
  },
  ch04_first_choice: {
    speaker: "partner", bg: "culture-library", district: "culture", showPartner: true,
    text: "你看着那份自动总结。它没有错，甚至比你说得更完整。\n余怀瑾把手账翻到空白页：「完整不等于被听见。先挑一句你愿意负责的话。」",
    choices: [
      { text: "写下“我看见低频求助被延后”", eff: { spark: 2, exploration: 2 }, next: "ch04_review_intro" },
      { text: "写下“系统报告没有写出人的语气”", eff: { spark: 2, exploration: 2 }, next: "ch04_review_intro" },
      { text: "问他为什么不直接用自动总结", eff: { exploration: 1 }, next: "ch04_ask_auto" },
    ],
  },
  ch04_ask_auto: {
    speaker: "partner", bg: "culture-library", district: "culture", showPartner: true,
    text: "余怀瑾没有立刻反驳，只把系统报告和空白页并排放在桌上。\n「自动总结能告诉你发生了什么。」他说，「但它不会替你确认：谁被遗漏，谁在沉默，谁只是被写得很像已经被理解。」",
    next: "ch04_review_intro",
  },
  ch04_review_intro: {
    speaker: "partner", bg: "culture-letters", district: "culture", showPartner: true,
    text: "书桌上亮起五张薄薄的书页：叙述、倾听、框架、来源、记忆。\n余怀瑾说：「很简单。五个问题，答完以后，别急着总结。先看看哪些文字还需要人亲手留下。」",
    game: "culture-memory-review", onReturn: "ch04_after_review",
  },
  ch04_after_review: {
    speaker: "partner", bg: "culture-journal", district: "culture", showPartner: true,
    text: "最后一张书页合上，五枚小小的薪火印记落进你的面板。\n余怀瑾看着你的答案：「你不是在证明自己会写报告。你是在证明，你知道报告不是故事的终点。」",
    eff: { spark: 2, exploration: 4 }, next: "ch04_interact",
  },
  ch04_interact: {
    speaker: "partner", bg: "culture-journal", district: "culture", showPartner: true,
    text: "他把那半本空白页手账推过来。\n「你可以写结论，也可以先写一段没有结论的话。」\n灯笼晃了一下，书页边缘映出很淡的灰色。",
    choices: [
      { text: "写下纸带、回车键和空误差片的来源", eff: { spark: 2, exploration: 2 }, next: "ch04_journal_source" },
      { text: "写下程野和林澈说话时的语气", eff: { spark: 2, exploration: 2 }, next: "ch04_journal_voice" },
    ],
  },
  ch04_journal_source: {
    speaker: "partner", bg: "culture-journal", district: "culture", showPartner: true,
    text: "你把证物来源一项项写下：售货机纸带、裂纹回车键、空误差片、旧灯日志。\n余怀瑾点点头：「这样以后有人质疑时，你不是只剩下一句‘我记得’。」",
    next: "ch04_get_journal",
  },
  ch04_journal_voice: {
    speaker: "partner", bg: "culture-journal", district: "culture", showPartner: true,
    text: "你写下程野说“进步巨大”时故意装出来的轻松，也写下林澈说“不够解释，不等于没有发生”时停顿了一下。\n余怀瑾轻声说：「很好。语气也是证据，只是不能单独当结论。」",
    next: "ch04_get_journal",
  },
  ch04_get_journal: {
    speaker: "partner", bg: "culture-journal", district: "culture", showPartner: true,
    text: "余怀瑾把手账合上，又重新打开到后半本空白页。\n「前半本我替别人记过。」他说，「后半本给你。不是让你写得更漂亮，是提醒你：还有人没有被写下。」",
    grantMemento: "memento-blank-journal",
    eff: { spark: 2, exploration: 3 }, next: "ch04_sui_close",
  },
  ch04_sui_close: {
    speaker: "sui", bg: "dorm-full", district: "culture", dormOnly: true, clearPartner: true,
    text: "回到书屋，空白页手账落在掌心灯旁边。\n燧看着那半本空白页：「你今天没有多做一件事。你只是没有把最后一段交给系统替你写。」",
    next: "ch04_kui_close",
  },
  ch04_kui_close: {
    speaker: "sequence", bg: "dorm-full", district: "culture", dormOnly: true,
    text: "冷蓝光从窗边浮起。魁的声音很轻：\n「没有结论的记录，效率很低。」\n燧没有回头：「但人不是结论。」\n魁沉默了一秒：「那么，继续证明吧。看看你能保留多少没有被优化掉的声音。」",
    choices: [
      { text: "收好空白页手账，回到地图", eff: { spark: 2, exploration: 2 }, next: "ch04_complete" },
      { text: "让魁替你整理成最优文档", eff: { spark: -6, shift: 22, kuiChoice: 1 }, next: "ch04_kui_doc", kui: true },
    ],
  },
  ch04_kui_doc: {
    speaker: "sequence", bg: "dorm-full", district: "culture", dormOnly: true,
    text: "冷蓝界面生成了一份漂亮文档：来源、摘要、关键词、行动建议，一项不缺。\n可空白页手账安静地躺在桌上。它没有反驳，只是还空着，像在等你以后自己补上。",
    next: "ch04_complete",
  },
  ch04_complete: {
    speaker: "sui", bg: "dorm-full", district: "culture", dormOnly: true,
    text: "窗外，叙事灯塔亮了一圈很慢的暖光。\n燧说：「三个区域的主线已经收束。现在你可以从地图选择结束驻城，也可以继续回访伙伴题，把面板能力再抬高。」",
    eff: { spark: 1 },
    districtComplete: "culture",
    next: "hub_after_culture",
  },
  hub_after_culture: {
    toHub: true, bg: "map-hub",
    text: "三座灯塔都已点亮。地图中央出现了「结束驻城」入口；如果你还想刷题，提高能力后再出城，也可以继续回访三个区域。",
  },

  /* ===== 第十一章 燧真容 + 结局 ===== */
  ch11_spark: {
    speaker: "narrator", bg: "garden-dusk", district: "design",
    text: "傍晚，你再次站在营造美学的暮色里。\n不是魁登记里的那种『完成任务』，而是你忽然想确认——那些工序、答辩、白塔，是不是真的在你身体里留下了什么。",
    eff: { exploration: 3 }, next: "ch11_sui",
  },
  ch11_sui: {
    speaker: "sui", bg: "garden-dusk", dormOnly: true,
    text: "燧看着你：「{name}，今天的你，离这座灯塔更近了，还是更远了？」\n远处数据塔的冷光静静亮着——魁没说话，但你知道他在看。",
    next: "ch11_reveal1",
  },
  ch11_reveal1: {
    speaker: "narrator", bg: "garden-dusk",
    text: "就在你心里那束火种忽然亮了一角，燧没有再躲回微光里。\n她站在暮色和灯塔之间，像在等你把今天真正的答案说出口。",
    next: "ch11_reveal2",
  },
  ch11_reveal2: {
    speaker: "sui", bg: "garden-dusk",
    text: "「你已经见过我了。」燧抬眼看你，眼底有火。\n「所以我现在不问你要不要相信我。我只问你：那些你亲手整理过的证据，能不能替你回答现实那张志愿表？」",
    eff: { spark: 3 }, next: "ch11_identity",
  },
  ch11_identity: {
    speaker: "narrator", bg: "plaza",
    text: "火种广场的风比入城那天暖了一些。\n你没有站在任何一座灯塔下宣誓——可你忽然明白，这几天走过的路、做过的选择、点亮的那些句子，已经在你身体里悄悄写好了答案。",
    end: true,
  },
};

function fmtText(text, state) {
  if (!text) return "";
  const name = (state && state.nickname) || "你";
  return text.replace(/\{name\}/g, name);
}
