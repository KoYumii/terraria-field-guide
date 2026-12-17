/* 泰拉瑞亚 · 原版 1.4.4.9 — 矿物、宝石、防具入口与 Boss 召唤物配方 */
window.TFG_PROGRESSION = {
  "article": {
    "no": "08",
    "id": "resources",
    "tag": "MINERALS & GEAR / 矿物与装备",
    "title": "矿物分档，装备也有来路。",
    "lead": "挖得动不等于用得上。这一页把矿石按阶段排开，告诉你宝石怎么分贵贱，也把防具和推荐武器的出处串起来。搭配主线里的双主卡一起看，更容易知道下一件装备该往哪里找。",
    "points": [
      "矿石和锭是两种东西：矿石通常要先烧成锭，再看装备配方；狱石还要配黑曜石在地狱熔炉里炼。",
      "所列顺序是装备档位，不是“每个世界都必须逐档挖一遍”。同组的两种矿只生成一种，拿到铂金就别满世界找金矿。"
    ],
    "note": "肉后每挖一档新矿之前，先确认手里的镐够不够格；有更强的镐，路才继续往下开。"
  },
  "armorLabels": {
    "kit0": [
      "铁甲 / 铅甲",
      "矿石甲 / 化石套",
      "巫师帽＋法袍",
      "矿石甲 → 雪怪皮毛外套"
    ],
    "kit1": [
      "暗影 / 猩红盔甲",
      "矿石甲 / 化石套",
      "巫师帽 / 丛林套",
      "矿石甲 → 黄蜂盔甲"
    ],
    "kit2": [
      "暗影 / 猩红盔甲",
      "矿石 / 化石 → 熔岩甲",
      "巫师帽 / 丛林套",
      "黄蜂 / 矿石甲"
    ],
    "kit3": [
      "熔岩盔甲",
      "死灵盔甲",
      "丛林盔甲",
      "蜜蜂盔甲"
    ],
    "kit4": [
      "钴蓝 / 钯金 → 精金 / 钛金近战套",
      "钴蓝 / 钯金 → 精金 / 钛金远程套",
      "新矿魔法套 / 巫师帽法袍",
      "蜘蛛盔甲"
    ],
    "kit5": [
      "精金 / 钛金近战套",
      "精金 / 钛金远程套",
      "精金 / 钛金法师套",
      "蜘蛛盔甲"
    ],
    "kit6": [
      "神圣 / 叶绿近战套",
      "神圣 / 叶绿远程套",
      "神圣 / 叶绿法师套",
      "蜘蛛盔甲"
    ],
    "kit7": [
      "叶绿 / 海龟盔甲",
      "叶绿 / 蘑菇矿远程套",
      "幽灵盔甲",
      "提基盔甲"
    ],
    "kit8": [
      "甲虫盔甲",
      "蘑菇矿盔甲",
      "幽灵盔甲",
      "阴森盔甲"
    ],
    "kit9": [
      "甲虫盔甲",
      "星旋盔甲",
      "星云盔甲",
      "星尘盔甲"
    ]
  },
  "armorGuide": [
    {
      "title": "防具不是职业绑定",
      "text": "近战、远程、魔法、召唤各有自己的盔甲与头套；矿石甲、熔岩甲这类偏通用防御，能保命但未必加你的职业伤害。"
    },
    {
      "title": "肉前先保命，再凑职业套",
      "text": "起步穿铁甲或铅甲；进地牢前近战做熔岩、远程做死灵、法师做丛林、召唤用蜜蜂。没凑齐就混搭高防矿石件。"
    },
    {
      "title": "肉后跟着里程碑换",
      "text": "三王前用新矿套，三王后换神圣或叶绿，世纪之花后做甲虫（近战）、蘑菇矿（远程）、幽灵（魔法）、提基（召唤），再往四柱套升级。"
    }
  ],
  "minerals": [
    {
      "no": "01",
      "name": "铜矿 / 锡矿",
      "era": "肉前 · 起步",
      "tone": "early",
      "note": "通常在地表与浅层地下找到。二选一；先做镐、武器和基础工具。"
    },
    {
      "no": "02",
      "name": "铁矿 / 铅矿",
      "era": "肉前 · 实用档",
      "tone": "early",
      "note": "比铜锡更硬的常用金属；铁锭或铅锭可做铁砧，进入正式装备阶段。"
    },
    {
      "no": "03",
      "name": "银矿 / 钨矿",
      "era": "肉前 · 深层",
      "tone": "early",
      "note": "通常分布在更深的地下。提供比铁铅高一档的武器、盔甲与饰品底材。"
    },
    {
      "no": "04",
      "name": "金矿 / 铂金矿",
      "era": "肉前 · 普通矿最高档",
      "tone": "early",
      "note": "更稀有、更深。金锭或铂金锭配红玉做王冠，也能做金/铂金装备。"
    },
    {
      "no": "05",
      "name": "魔矿 / 猩红矿",
      "era": "肉前 · 邪恶专属",
      "tone": "evil",
      "note": "由世界邪恶类型决定：腐化是魔矿，猩红是猩红矿；装备路线也分成暗影与猩红两套。"
    },
    {
      "no": "06",
      "name": "陨石",
      "era": "肉前 · 天降特殊矿",
      "tone": "special",
      "note": "击败世界邪恶 Boss 后，夜晚有概率从天上掉下来。可做太空枪和陨石套。"
    },
    {
      "no": "07",
      "name": "狱石",
      "era": "肉前 · 地狱高级矿",
      "tone": "special",
      "note": "去地狱采；至少要 65% 镐力（熔岩镐能挖）。和黑曜石在地狱熔炉炼成狱石锭。"
    },
    {
      "no": "08",
      "name": "钴矿 / 钯金矿",
      "era": "肉后 · 第一档",
      "tone": "hard",
      "note": "用熔岩镐或更强的镐开采。世界在两种里选一种；它们只负责把肉后第一把更强的镐带出来。"
    },
    {
      "no": "09",
      "name": "秘银矿 / 山铜矿",
      "era": "肉后 · 第二档",
      "tone": "hard",
      "note": "需要钴镐、钯金镐或更强的镐才能挖。做到这一层，才够材料合下一档的镐。"
    },
    {
      "no": "10",
      "name": "精金矿 / 钛金矿",
      "era": "肉后 · 新矿最高档",
      "tone": "hard",
      "note": "需要秘银镐、山铜镐或更强的镐。新矿防具的各职业头套从这里起步，但别停在这一档。"
    },
    {
      "no": "11",
      "name": "叶绿矿",
      "era": "肉后 · 三王之后",
      "tone": "hard",
      "note": "三只机械 Boss 全击败后，才开始在地下丛林生成并蔓延。免疫炸药；用镐斧或斧钻采，做叶绿锭与装备。"
    },
    {
      "no": "12",
      "name": "夜明矿",
      "era": "终章 · 月亮领主掉落",
      "tone": "end",
      "note": "没有天然矿脉，只能击败月亮领主获得。夜明锭在远古操纵机制作，用来合成毕业装备。"
    }
  ],
  "mineralNote": "神圣锭不是矿石：它由三只机械 Boss 掉落，用来做神圣装备。蘑菇矿锭也不是挖的：用叶绿锭在松露人的自动锤炼机加工。",
  "gems": [
    {
      "name": "紫晶",
      "color": "#8b5fd1",
      "note": "最常见、售价最低，适合起步的宝石法杖。"
    },
    {
      "name": "黄玉",
      "color": "#c59a19",
      "note": "比紫晶稀有一档，可以制作黄玉法杖。"
    },
    {
      "name": "蓝玉",
      "color": "#3b83c6",
      "note": "再往上一档的蓝色宝石，做蓝玉法杖。"
    },
    {
      "name": "翡翠",
      "color": "#2e9e67",
      "note": "比蓝玉稀有；可以做翡翠法杖，前期魔法过渡。"
    },
    {
      "name": "红玉",
      "color": "#d24a5c",
      "note": "高价值红色宝石；做金冠、铂金冠各要 1 颗，也能做红玉法杖。"
    },
    {
      "name": "钻石",
      "color": "#6cc9d4",
      "note": "六种普通宝石里最稀有、售价最高，适合做钻石法杖。"
    },
    {
      "name": "琥珀",
      "color": "#d9963a",
      "note": "沙漠特例：和钻石同为最高价值档，但不嵌在普通石块里；主要在地下沙漠找，或把沙漠化石放进提炼机处理。",
      "special": true
    }
  ],
  "gemNote": "前六种按「紫晶 → 黄玉 → 蓝玉 → 翡翠 → 红玉 → 钻石」越来越稀有；琥珀价值与钻石同档，但产地单独算，不能拿普通宝石洞的分布去找它。",
  "weaponSources": {
    "39": {
      "href": "#basics/craft",
      "label": "工作台 · 木材制作"
    },
    "55": {
      "href": "#basics/resources/resource-arsenal",
      "label": "徒手 · 木回旋镖＋坠落之星"
    },
    "65": {
      "href": "#biomes/sky",
      "label": "空岛 · 天湖宝箱"
    },
    "95": {
      "href": "#basics/resources/resource-arsenal",
      "label": "军火商出售"
    },
    "98": {
      "href": "#basics/resources/resource-arsenal",
      "label": "军火商出售"
    },
    "119": {
      "href": "#basics/resources/resource-arsenal",
      "label": "附魔回旋镖＋狱石锭 ×10 · 铁砧/铅砧"
    },
    "120": {
      "href": "#basics/resources/resource-minerals",
      "label": "狱石锭×15 · 铁砧 / 铅砧合成"
    },
    "127": {
      "href": "#basics/resources/resource-minerals",
      "label": "陨石锭 · 铁砧/铅砧制作"
    },
    "165": {
      "href": "#biomes/dungeon",
      "label": "地牢 · 书架上的魔法书"
    },
    "190": {
      "href": "#biomes/jungle",
      "label": "丛林 · 孢子与毒刺合成"
    },
    "218": {
      "href": "#biomes/hell",
      "label": "地狱 · 暗影箱"
    },
    "219": {
      "href": "#basics/resources/resource-arsenal",
      "label": "手枪＋狱石锭 · 地狱熔炉合成"
    },
    "272": {
      "href": "#basics/resources/resource-arsenal",
      "label": "地狱 · 恶魔稀有掉落"
    },
    "273": {
      "href": "#basics/resources/resource-arsenal",
      "label": "四把肉前剑 · 祭坛合成"
    },
    "434": {
      "href": "#main/wall-of-flesh",
      "label": "血肉墙掉落"
    },
    "506": {
      "href": "#main/skeletron-prime",
      "label": "机械骷髅王掉落"
    },
    "533": {
      "href": "#main/the-destroyer",
      "label": "力量之魂 · 毁灭者掉落"
    },
    "578": {
      "href": "#basics/resources/resource-minerals",
      "label": "神圣锭 · 机械三王掉落"
    },
    "725": {
      "href": "#biomes/snow",
      "label": "地下雪原 · 宝箱怪掉落"
    },
    "742": {
      "href": "#basics/resources/resource-gems",
      "label": "翡翠 · 宝石法杖"
    },
    "744": {
      "href": "#basics/resources/resource-gems",
      "label": "钻石 · 宝石法杖"
    },
    "757": {
      "href": "#basics/resources/resource-terra-blade",
      "label": "三条支线的合成路线 · 点击看逐步指引"
    },
    "964": {
      "href": "#biomes/jungle",
      "label": "地下丛林 · 常春藤箱"
    },
    "989": {
      "href": "#basics/resources/resource-arsenal",
      "label": "附魔剑冢 · 稀有掉落"
    },
    "1121": {
      "href": "#main/queen-bee",
      "label": "蜂王掉落"
    },
    "1123": {
      "href": "#main/queen-bee",
      "label": "蜂王掉落"
    },
    "1157": {
      "href": "#main/plantera",
      "label": "世纪之花掉落"
    },
    "1227": {
      "href": "#basics/resources/resource-minerals",
      "label": "叶绿矿 · 三王后地下丛林"
    },
    "1244": {
      "href": "#basics/resources/resource-arsenal",
      "label": "雨天 · 雨云怪稀有掉落"
    },
    "1255": {
      "href": "#main/plantera",
      "label": "世纪之花掉落"
    },
    "1306": {
      "href": "#biomes/snow",
      "label": "困难模式雪原 · 冰雪敌怪掉落"
    },
    "1324": {
      "href": "#basics/resources/resource-arsenal",
      "label": "血月 · 小丑掉落"
    },
    "1327": {
      "href": "#basics/resources/resource-arsenal",
      "label": "日食 · 死神掉落"
    },
    "1336": {
      "href": "#basics/resources/resource-arsenal",
      "label": "猩红材料 · 魔法书合成"
    },
    "1446": {
      "href": "#biomes/dungeon",
      "label": "困难地牢 · 褴褛邪教徒法师掉落"
    },
    "1569": {
      "href": "#biomes/dungeon",
      "label": "猩红地牢宝箱 · 世纪之花后"
    },
    "2188": {
      "href": "#basics/resources/resource-arsenal",
      "label": "剧毒法杖＋叶绿锭×14 · 秘银砧 / 山铜砧"
    },
    "1835": {
      "href": "#basics/resources/resource-arsenal",
      "label": "南瓜月 · 哀木掉落"
    },
    "1930": {
      "href": "#basics/resources/resource-arsenal",
      "label": "霜月事件 · 掉落"
    },
    "1931": {
      "href": "#basics/resources/resource-arsenal",
      "label": "霜月 · 冰雪女王掉落"
    },
    "2364": {
      "href": "#main/queen-bee",
      "label": "蜂王掉落蜂蜡 · 铁砧 / 铅砧合成"
    },
    "2365": {
      "href": "#basics/resources/resource-arsenal",
      "label": "狱石锭等材料 · 肉前制作"
    },
    "2551": {
      "href": "#basics/resources/resource-arsenal",
      "label": "蜘蛛牙 · 困难模式制作"
    },
    "2611": {
      "href": "#main/duke-fishron",
      "label": "猪龙鱼公爵掉落"
    },
    "2621": {
      "href": "#main/duke-fishron",
      "label": "猪龙鱼公爵掉落"
    },
    "2624": {
      "href": "#main/duke-fishron",
      "label": "猪龙鱼公爵掉落"
    },
    "2749": {
      "href": "#basics/resources/resource-arsenal",
      "label": "火星暴乱 · 飞碟掉落"
    },
    "2750": {
      "href": "#basics/resources/resource-arsenal",
      "label": "陨石锭等材料 · 困难模式合成"
    },
    "2888": {
      "href": "#main/queen-bee",
      "label": "蜂王掉落"
    },
    "3013": {
      "href": "#basics/resources/resource-arsenal",
      "label": "猩红宝箱怪 · 掉落"
    },
    "3018": {
      "href": "#main/plantera",
      "label": "世纪之花掉落"
    },
    "3019": {
      "href": "#biomes/hell",
      "label": "地狱 · 暗影箱"
    },
    "3029": {
      "href": "#biomes/hallow",
      "label": "神圣宝箱怪 · 掉落"
    },
    "3054": {
      "href": "#basics/resources/resource-arsenal",
      "label": "困难哥布林军队 · 哥布林术士掉落"
    },
    "3209": {
      "href": "#fishing",
      "label": "神圣之地 · 钓鱼获得"
    },
    "3289": {
      "href": "#biomes/snow",
      "label": "雪原 · 冰雪敌怪掉落"
    },
    "3787": {
      "href": "#basics/resources/resource-arsenal",
      "label": "魔法飞弹＋光明碎块×2＋光明之魂×16 · 秘银砧 / 山铜砧"
    },
    "3788": {
      "href": "#basics/resources/resource-arsenal",
      "label": "霰弹枪＋暗黑碎块×2＋暗影之魂×10 · 秘银砧 / 山铜砧"
    },
    "3473": {
      "href": "#main/moon-lord",
      "label": "日耀碎片 · 远古操纵机制作"
    },
    "3474": {
      "href": "#main/moon-lord",
      "label": "星尘碎片 · 远古操纵机制作"
    },
    "3475": {
      "href": "#main/moon-lord",
      "label": "星旋碎片 · 远古操纵机制作"
    },
    "3476": {
      "href": "#main/moon-lord",
      "label": "星云碎片 · 远古操纵机制作"
    },
    "3531": {
      "href": "#main/moon-lord",
      "label": "星尘碎片 · 远古操纵机制作"
    },
    "3540": {
      "href": "#main/moon-lord",
      "label": "星旋碎片 · 远古操纵机制作"
    },
    "3542": {
      "href": "#main/moon-lord",
      "label": "星云碎片 · 远古操纵机制作"
    },
    "3543": {
      "href": "#main/moon-lord",
      "label": "日耀碎片 · 远古操纵机制作"
    },
    "4269": {
      "href": "#fishing",
      "label": "血月钓鱼 · 恐惧鹦鹉螺掉落"
    },
    "4273": {
      "href": "#fishing",
      "label": "血月钓鱼 · 特殊敌怪掉落"
    },
    "4281": {
      "href": "#basics/resources/resource-arsenal",
      "label": "森林地表宝箱 · 稀有开出"
    },
    "4678": {
      "href": "#basics/resources/resource-minerals",
      "label": "任一机械 Boss 后 · 神圣锭×12"
    },
    "4679": {
      "href": "#biomes/dungeon",
      "label": "困难地牢 · 装甲骷髅类稀有掉落"
    },
    "4680": {
      "href": "#basics/resources/resource-arsenal",
      "label": "南瓜月 · 南瓜王掉落"
    },
    "4758": {
      "href": "#main/queen-slime",
      "label": "史莱姆皇后掉落"
    },
    "4912": {
      "href": "#basics/resources/resource-arsenal",
      "label": "血肉墙 · 困难模式 25% 掉落"
    },
    "4913": {
      "href": "#biomes/jungle",
      "label": "丛林材料 · 孢子与毒刺"
    },
    "4914": {
      "href": "#main/empress-of-light",
      "label": "光之女皇掉落"
    },
    "5069": {
      "href": "#biomes/snow",
      "label": "雪原 · 小雪怪皮毛"
    }
  },
  "craftGuides": [
    {
      "id": "resource-terra-blade",
      "eyebrow": "FORGE MAP / 复杂合成指引 · 01",
      "title": "泰拉刃：先拆成三条支线，再回砧台。",
      "intro": "它要三件成品各一把，其中一件只能打怪掉。别对着一张材料表来回翻：先按下面三条支线准备，最后全部放到秘银砧或山铜砧上。",
      "ruleTitle": "先记这一条",
      "rule": "断裂英雄剑只用在最后一步。从电脑版 1.4.1 起，两把真剑改用三王魂和叶绿锭升级，旧攻略里的「三把断剑」已经过时了。",
      "final": {
        "item": "泰拉刃",
        "img": "assets/items/757.png",
        "station": "秘银砧 / 山铜砧",
        "caption": "三件各 ×1，一次合出。",
        "formula": [
          {
            "name": "真永夜刃",
            "qty": "×1",
            "target": "resource-terra-night",
            "code": "A"
          },
          {
            "name": "真断钢剑",
            "qty": "×1",
            "target": "resource-terra-excalibur",
            "code": "B"
          },
          {
            "name": "断裂英雄剑",
            "qty": "×1",
            "target": "resource-terra-broken",
            "code": "C"
          }
        ]
      },
      "route": [
        {
          "when": "肉前就能做",
          "what": "把永夜刃先合出来"
        },
        {
          "when": "三只机械 Boss 后",
          "what": "升级两把真剑"
        },
        {
          "when": "击败世纪之花后",
          "what": "日食找蛾怪刷断剑"
        },
        {
          "when": "三件各 ×1",
          "what": "回秘银砧 / 山铜砧合泰拉刃"
        }
      ],
      "branches": [
        {
          "id": "resource-terra-night",
          "code": "A",
          "tone": "night",
          "title": "真永夜刃",
          "subtitle": "先做永夜刃，再用三王魂升级",
          "tag": "两条合成 · 共 2 步",
          "steps": [
            {
              "label": "01 · 先做肉前剑",
              "title": "永夜刃",
              "qty": "×1",
              "station": "恶魔祭坛 / 猩红祭坛",
              "lead": "四把基础剑各要一把。邪恶群系那把是二选一：腐化做魔光剑，猩红做血腥屠刀，千万不要两把都做。",
              "items": [
                {
                  "name": "魔光剑 ×1",
                  "or": "或 血腥屠刀 ×1",
                  "detail": "腐化世界：魔矿锭 ×10 → 魔光剑；猩红世界：猩红矿锭 ×10 → 血腥屠刀。两把都在铁砧或铅砧上合成。"
                },
                {
                  "name": "村正 ×1",
                  "detail": "打败骷髅王后进地牢，用金钥匙打开锁住的金箱，随机开出。"
                },
                {
                  "name": "草剑 ×1",
                  "detail": "地下丛林凑丛林孢子 ×15、毒刺 ×12、藤蔓 ×3，再到铁砧或铅砧合成。"
                },
                {
                  "name": "火山 ×1",
                  "detail": "狱石锭 ×20，在铁砧或铅砧合成。狱石锭需要先在地狱用狱石和黑曜石炼出来。"
                }
              ]
            },
            {
              "label": "02 · 升成真剑",
              "title": "真永夜刃",
              "qty": "×1",
              "station": "秘银砧 / 山铜砧",
              "lead": "进入困难模式后，把三种机械 Boss 的魂各拿 20 个来升级。",
              "items": [
                {
                  "name": "永夜刃 ×1",
                  "detail": "就是上一步合出来的那把。"
                },
                {
                  "name": "视域之魂 ×20",
                  "detail": "击败双子魔眼后掉落。"
                },
                {
                  "name": "力量之魂 ×20",
                  "detail": "击败毁灭者后掉落。"
                },
                {
                  "name": "恐惧之魂 ×20",
                  "detail": "击败机械骷髅王后掉落。"
                }
              ]
            }
          ],
          "footer": "三王各击败一次就能凑齐魂；这一步不用断裂英雄剑。"
        },
        {
          "id": "resource-terra-excalibur",
          "code": "B",
          "tone": "solar",
          "title": "真断钢剑",
          "subtitle": "神圣锭起手，叶绿锭升级",
          "tag": "两条合成 · 共 3 步",
          "steps": [
            {
              "label": "01 · 先做剑身",
              "title": "断钢剑",
              "qty": "×1",
              "station": "秘银砧 / 山铜砧",
              "lead": "进入困难模式，先拿神圣锭。",
              "items": [
                {
                  "name": "神圣锭 ×12",
                  "detail": "困难模式的双子魔眼、毁灭者或机械骷髅王都会掉落；打败其中任意一只，攒够 12 个就能做。"
                }
              ]
            },
            {
              "label": "02 · 炼升级锭",
              "title": "叶绿锭",
              "qty": "×24",
              "station": "精金熔炉 / 钛金熔炉",
              "lead": "把叶绿矿炼成锭，再拿去合真断钢剑。",
              "items": [
                {
                  "name": "叶绿矿 ×120",
                  "detail": "精金 / 钛金熔炉 5 个矿炼 1 个锭，24 个锭要 120 个矿。三只机械 Boss 全部击败后，才能在地下丛林挖到叶绿矿。"
                }
              ]
            },
            {
              "label": "03 · 升成真剑",
              "title": "真断钢剑",
              "qty": "×1",
              "station": "秘银砧 / 山铜砧",
              "lead": "剑身和叶绿锭都到手后，再合一次。",
              "items": [
                {
                  "name": "断钢剑 ×1",
                  "detail": "第 01 步做好的那把。"
                },
                {
                  "name": "叶绿锭 ×24",
                  "detail": "第 02 步炼好的 24 个锭，全部作为材料消耗。"
                }
              ]
            }
          ],
          "footer": "叶绿矿的门槛是三只机械 Boss 全打完，不是刚打过一只就能挖。"
        },
        {
          "id": "resource-terra-broken",
          "code": "C",
          "tone": "eclipse",
          "title": "断裂英雄剑",
          "subtitle": "不是合成的：世纪之花后，去日食找蛾怪",
          "tag": "掉落材料 · 不用制作站",
          "steps": [
            {
              "label": "唯一来源 · 掉落",
              "title": "蛾怪掉落",
              "qty": "×1",
              "station": "日食 · 世纪之花后",
              "lead": "这件不是武器成品，也不用凑材料合成。",
              "items": [
                {
                  "name": "掉落时机",
                  "detail": "击败世纪之花后，日食事件里的蛾怪才会生成。至少击败一个机械 Boss 后日食才可能自然发生；花前就算撞上日食，也不用在这里找蛾怪。"
                },
                {
                  "name": "电脑版掉率",
                  "detail": "经典模式 25%，专家 / 大师 43.75%。打完日食摸掉落物，拿到一把就够最终合成。"
                },
                {
                  "name": "想主动开日食",
                  "detail": "丛林神庙的丛林蜥蜴箱里能开出日耀碑牌；也可以用日耀碑牌碎片 ×8 在秘银砧或山铜砧合成。碑牌只能在白天使用。"
                }
              ]
            }
          ],
          "footer": "别拿它去升两把真剑：1.4.1 以后它只留给最后的泰拉刃。「断裂」只是物品名，不需要先修。"
        }
      ]
    }
  ],
  "summons": {
    "start": {
    "mode": "world",
    "badge": "行前准备",
    "title": "第一天先站稳，不用召唤 Boss",
    "when": "先安家 · 再拿第一把顺手的武器",
    "station": "出生点 → 地表宝箱 → 浅层洞穴",
    "how": "先砍树做出工作台和第一把镐，在天黑前搭好带门的小屋安置向导，再把地表两侧的宝箱探一探。前期别主动招惹 Boss；每站的主推武器和防具卡片里都放了出处或换装入口，缺材料就顺着卡片查。",
    "tip": "第一天先把木回旋镖、矿石剑或其他顺手的武器拿到手；阶段推荐是路线，不是拿到才许出门。"
  },
  "king-slime": {
    "mode": "craft",
    "badge": "可制作 · 消耗品",
    "title": "史莱姆王冠",
    "when": "白天 · 地表草地使用",
    "steps": [
      {
        "label": "① 先做王冠",
        "station": "铁砧 / 铅砧",
        "recipe": "金锭 ×5 + 红玉 ×1 合成金冠；或用等量的铂金锭 ×5 + 红玉 ×1 合成铂金冠（金系与铂金系二选一）。"
      },
      {
        "label": "② 再合成史莱姆王冠",
        "station": "恶魔祭坛 / 猩红祭坛",
        "recipe": "凝胶 ×20 + 金冠 ×1（或铂金冠 ×1）。在手中使用即可召唤史莱姆王。"
      }
    ],
    "tip": "金冠或铂金冠只是中间材料，别把它直接当成召唤物；金系与铂金系按世界生成的矿选一种。"
  },
  "eye-of-cthulhu": {
    "mode": "craft",
    "badge": "可制作 · 消耗品",
    "title": "可疑眼球",
    "when": "只在夜晚使用 · 消耗一个",
    "steps": [
      {
        "label": "合成可疑眼球",
        "station": "恶魔祭坛 / 猩红祭坛",
        "recipe": "晶状体 ×6。六个晶状体合成一个可疑眼球，晚上在手中使用就会召出克苏鲁之眼。"
      }
    ],
    "tip": "六个晶状体只合成一个，用掉后还要重新凑。"
  },
  "eater-of-worlds": {
    "mode": "craft",
    "badge": "可制作 · 仅腐化世界",
    "title": "蠕虫诱饵",
    "when": "腐化之地 · 使用即召唤",
    "steps": [
      {
        "label": "合成蠕虫诱饵",
        "station": "恶魔祭坛 / 猩红祭坛",
        "recipe": "魔粉 ×30 + 腐肉 ×15。制作站两种祭坛通用，但这是腐化世界的召唤物。"
      }
    ],
    "tip": "血腥世界对应的道具叫血腥脊椎，别把这边的魔粉和腐肉配方抄过去。"
  },
  "brain-of-cthulhu": {
    "mode": "craft",
    "badge": "可制作 · 仅猩红世界",
    "title": "血腥脊椎",
    "when": "猩红之地 · 使用即召唤",
    "steps": [
      {
        "label": "合成血腥脊椎",
        "station": "恶魔祭坛 / 猩红祭坛",
        "recipe": "毒粉 ×30 + 椎骨 ×15。制作站两种祭坛通用，但这是猩红世界的召唤物。"
      }
    ],
    "tip": "腐化世界用蠕虫诱饵，猩红世界用血腥脊椎；认准自己的世界是紫还是红。"
  },
  "queen-bee": {
    "mode": "craft",
    "badge": "可制作 · 无需制作站",
    "title": "憎恶之蜂",
    "when": "地下丛林 · 到蜂巢内使用",
    "steps": [
      {
        "label": "徒手合成憎恶之蜂",
        "station": "徒手合成 · 无需制作站",
        "recipe": "蜂蜜块 ×5 + 毒刺 ×1 + 蜂巢 ×5 + 瓶装蜂蜜 ×1。四样材料齐了直接在背包里合成。"
      }
    ],
    "tip": "蜂巢里打破幼虫会立刻开战；想自己挑时间，就带憎恶之蜂到蜂巢里再用它。"
  },
  "deerclops": {
    "mode": "craft",
    "badge": "可制作 · 消耗品",
    "title": "鹿华",
    "when": "任意时间 · 在雪原使用",
    "steps": [
      {
        "label": "合成鹿华",
        "station": "恶魔祭坛 / 猩红祭坛",
        "recipe": "小雪怪皮毛 ×3 + 晶状体 ×1 + 魔矿 ×5（或猩红矿 ×5）。配方用的是矿石，不是魔矿锭或猩红矿锭。"
      }
    ],
    "tip": "选一块平坦的雪地再使用；材料要的是魔矿或猩红矿原矿，拿成锭会合不成。"
  },
  "skeletron": {
    "mode": "world",
    "badge": "场景触发 · 不需要合成",
    "title": "夜晚地牢入口，请老人给你「诅咒」",
    "when": "游戏内夜晚 · 与地牢入口的老人对话",
    "station": "地牢入口 · 老人的对话选项",
    "how": "夜晚走到地牢门口找到老人，与他对话并选择诅咒，骷髅王就会出现。没有要制作或消耗的召唤物；必须在天亮前打完，否则地牢入口的守卫会把没打赢的玩家秒掉。",
    "tip": "白天先别闯地牢。第一次打先把平台和回血药水准备好，把战斗控制在夜晚。"
  },
  "wall-of-flesh": {
    "mode": "world",
    "badge": "场景触发 · 不用制作",
    "title": "向导巫毒娃娃 → 丢进地狱熔岩",
    "when": "向导活着 · 在地狱深处",
    "station": "地狱 · 把娃娃丢进熔岩",
    "how": "向导巫毒娃娃由地狱里的巫毒恶魔掉落。带着它到地狱，把娃娃丢进熔岩，而且此时向导必须活着，血肉墙才会被唤醒并开始横扫世界。",
    "tip": "丢娃娃会牺牲向导，打完还要重新安置；向导已经死了的时候丢娃娃不会开战。"
  },
  "queen-slime": {
    "mode": "world",
    "badge": "世界寻找 · 无需制作",
    "title": "明胶水晶",
    "when": "困难模式 · 地下神圣之地",
    "station": "地下神圣之地 · 找到明胶水晶直接使用",
    "how": "击败血肉墙进入困难模式后，去地下神圣之地找粉色发光的明胶水晶（Gelatinous Crystal）。对着它使用就能召唤史莱姆皇后，不需要合成材料，也没有制作站。",
    "tip": "水晶是消耗品，用一次少一个；找不到就先沿神圣地下多探图，别在普通洞穴浪费炸药。"
  },
  "the-twins": {
    "mode": "craft",
    "badge": "可制作 · 困难模式",
    "title": "机械魔眼",
    "when": "困难模式 · 只在夜晚使用",
    "steps": [
      {
        "label": "合成机械魔眼",
        "station": "秘银砧 / 山铜砧",
        "recipe": "晶状体 ×3 + 铁锭或铅锭 ×5 + 光明之魂 ×6。"
      }
    ],
    "tip": "它是三王之一双子魔眼的主动召唤；和肉前的可疑眼球不是同一个道具，制作站也升级到了困难模式砧。"
  },
  "the-destroyer": {
    "mode": "craft",
    "badge": "可制作 · 困难模式",
    "title": "机械蠕虫",
    "when": "困难模式 · 只在夜晚使用",
    "steps": [
      {
        "label": "合成机械蠕虫",
        "station": "秘银砧 / 山铜砧",
        "recipe": "腐肉 ×6 或 椎骨 ×6（按世界选一种）+ 铁锭或铅锭 ×5 + 暗影之魂 ×6。"
      }
    ],
    "tip": "腐肉来自腐化、椎骨来自猩红；暗影之魂刷地下邪恶地。准备大范围横向移动的场地比硬扛冲撞更稳。"
  },
  "skeletron-prime": {
    "mode": "craft",
    "badge": "可制作 · 困难模式",
    "title": "机械骷髅头",
    "when": "困难模式 · 只在夜晚使用",
    "steps": [
      {
        "label": "合成机械骷髅头",
        "station": "秘银砧 / 山铜砧",
        "recipe": "骨头 ×30 + 铁锭或铅锭 ×5 + 光明之魂 ×3 + 暗影之魂 ×3。"
      }
    ],
    "tip": "机械骷髅头两种魂都要：光明之魂来自地下神圣，暗影之魂来自地下邪恶；别只刷一边的怪。"
  },
  "plantera": {
    "mode": "world",
    "badge": "世界触发 · 不可制作",
    "title": "打碎地下丛林的粉色球茎",
    "when": "三只机械 Boss 全部击败后",
    "station": "地下丛林 · 世纪之花球茎",
    "how": "打败双子魔眼、毁灭者和机械骷髅王后，地下丛林会生成粉红色的世纪之花球茎。找到它并打碎就会直接开战，没有召唤物配方，也没有制作站。",
    "tip": "球茎只生成在地下丛林，不是地表；先清出足够大的环形场地，再敲碎它。"
  },
  "golem": {
    "mode": "world",
    "badge": "神庙道具 · 激活祭坛",
    "title": "丛林蜥蜴电池",
    "when": "击败世纪之花后 · 丛林蜥蜴神庙深处",
    "station": "丛林蜥蜴祭坛 · 对祭坛点击",
    "how": "用世纪之花掉落的丛林蜥蜴神庙钥匙打开神庙大门，深入找到丛林蜥蜴祭坛，手持丛林蜥蜴电池对祭坛点击就会召唤石巨人。电脑版 1.4.4.9 的电池不能制作，只能从神庙里的丛林蜥蜴宝箱或神庙敌怪掉落中获取。",
    "tip": "电脑版 1.4.4.9 不能合成电池，别白找材料；先去神庙翻箱或刷神庙怪。"
  },
  "duke-fishron": {
    "mode": "world",
    "badge": "钓鱼触发 · 无需制作",
    "title": "用松露虫在海洋钓鱼",
    "when": "困难模式 · 只在海洋作为鱼饵",
    "station": "海洋 · 手持钓竿使用松露虫",
    "how": "困难模式下，用虫网在地下发光蘑菇群落捕捉松露虫。把它作为鱼饵，到海洋用钓竿抛竿；鱼线上钩时拉竿，就会直接把猪龙鱼公爵拉出来。",
    "tip": "松露虫每次被咬都会消耗，只认海洋；它 666% 的饵力不是让你去普通池塘钓宝藏的。"
  },
  "empress-of-light": {
    "mode": "world",
    "badge": "世界捕捉 · 击杀草蛉",
    "title": "七彩草蛉",
    "when": "击败世纪之花后 · 夜晚的神圣之地",
    "station": "夜晚神圣之地 · 用虫网捕捉，再放出击杀",
    "how": "击败世纪之花后，夜晚到神圣之地寻找稀有的七彩草蛉，用虫网抓活的，带到开阔场地放出再击杀，就会召唤光之女皇。夜晚击杀是普通形态，白天击杀会让女皇狂暴。",
    "tip": "白天也能触发，但狂暴形态的伤害高得多；没把握就等游戏内夜晚再击杀草蛉。"
  },
  "lunatic-cultist": {
    "mode": "world",
    "badge": "场景触发 · 不需要制作",
    "title": "打败地牢入口的四名邪教徒",
    "when": "击败石巨人后 · 地牢入口的邪教徒仪式",
    "station": "地牢入口 · 先清四名拜月教邪教徒",
    "how": "打完石巨人后到地牢入口，会看到四名邪教徒围着仪式场。把他们全部击败后，拜月教邪教徒本体会在仪式场现身，直接进入战斗。",
    "tip": "这一步没有召唤物材料表，也不需要制作站；四名随从打完后别走开，真正的 Boss 才刚现身。"
  },
  "moon-lord": {
    "mode": "both",
    "badge": "终章 · 首战自动降临；再战可制作",
    "title": "首战等四柱全灭 · 再战用天界符",
    "when": "四柱全灭自然出现；天界符可在之后再次召唤",
    "steps": [
      {
        "label": "想再打一次：合成天界符",
        "station": "远古操纵机",
        "recipe": "日耀碎片 ×12 + 星旋碎片 ×12 + 星云碎片 ×12 + 星尘碎片 ×12，四类碎片各一组。"
      }
    ],
    "tip": "第一次通关不用先做天界符：把日耀、星旋、星云、星尘四柱全部击破后，月亮领主会自己降临；天界符是之后再战的召唤物。"
  }
  }
};
