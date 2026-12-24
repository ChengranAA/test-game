// 物品：凡物的灵感取自宋、明名物（e 只是出处标记：'s' 宋 'm' 明），游戏里不分朝代，一概混用；仙家宝物另成一套
// 拿不准的名物宁可不收。id 就是名字，剧情直接写名字即可
import { hash } from './vox.js';
import { clamp, ELS, REALMS, SKILLS } from './data.js';
import { ERAS } from './wardrobe.js';

export const CATS = { 钱: '钱钞', 食: '饮食', 茶: '茶事', 酒: '酒', 香: '香事', 布: '布帛', 瓷: '瓷器', 文: '文房', 书: '书籍', 艺: '琴棋百戏', 饰: '妆饰', 兵: '兵器', 甲: '甲胄', 具: '器用', 凭: '文书凭证', 药: '药石', 骑: '脚力', 符: '符箓', 材: '灵材', 简: '玉简' };
// I(名, 类, 朝, 价(文), 稀有0-4, 说明, 效用)
const I = (n, cat, e, price, tier, d, o = {}) => ({ n, cat, e, price, tier, d, ...o });
export const ITEMS = [
  // —— 钱钞：铜钱是账上的“文”，这些是能兑成铜钱的 ——
  I('交子', '钱', 's', 700, 2, '蜀地纸币，一张抵一贯', { use: { coin: 700 } }), I('会子', '钱', 's', 600, 2, '行在所出的纸币，越印越不值钱', { use: { coin: 520 } }), I('铁钱', '钱', 's', 10, 0, '一串，沉得很，十当一', { use: { coin: 10 } }),
  I('宝钞', '钱', 'm', 300, 1, '票面一贯，市上只认三百文', { use: { coin: 300 } }), I('碎银', '钱', 'm', 700, 1, '一两上下，用戥子称', { use: { coin: 700 } }), I('银锭', '钱', '', 7000, 3, '十两一锭，底下有戳记', { use: { coin: 7000 } }), I('金叶子', '钱', '', 9000, 4, '薄薄一叠，折起来能藏进袖口', { use: { coin: 9000 } }),
  // —— 饮食 ——
  I('炊饼', '食', 's', 3, 0, '蒸出来的面饼，担子上卖', { use: { food: 1 } }), I('馒头', '食', '', 4, 0, '有馅的', { use: { food: 1 } }), I('汤饼', '食', '', 8, 0, '一碗热汤面', { use: { mood: 1 } }), I('馄饨', '食', '', 10, 0, '冬至家家吃', { use: { mood: 1 } }), I('角子', '食', '', 12, 0, '面皮包馅，煮了吃', { use: { mood: 1 } }),
  I('蜜煎', '食', 's', 30, 1, '蜜渍的果子，哄孩子最灵', { use: { mood: 2 } }), I('浮圆子', '食', 's', 12, 0, '上元节的甜汤圆', { use: { mood: 2 } }), I('月饼', '食', 'm', 20, 0, '中秋互相馈送', { use: { mood: 2 } }), I('粽子', '食', '', 8, 0, '端午的', { use: { mood: 1 } }), I('腊肉', '食', '', 60, 1, '挂在檐下过冬', { use: { food: 6 } }), I('羊肉', '食', '', 120, 1, '贵，请客才上桌', { use: { food: 5, mood: 2 } }), I('干粮', '食', '', 20, 0, '赶路吃的', { use: { food: 5 } }),
  // —— 茶 ——
  I('草茶', '茶', 's', 30, 0, '乡下人喝的散叶', { use: { mood: 1 } }), I('团茶', '茶', 's', 300, 2, '压成饼，碾末点着喝', { use: { mood: 3 } }), I('龙凤团茶', '茶', 's', 6000, 4, '贡茶，金可得而茶不可得', { use: { mood: 6 } }), I('茶筅', '茶', 's', 40, 1, '点茶击拂用的竹帚'), I('汤瓶', '茶', 's', 90, 1, '细嘴长流，注汤点茶'),
  I('松萝茶', '茶', 'm', 200, 2, '炒青散茶，沸水一冲就得', { use: { mood: 3 } }), I('岕茶', '茶', 'm', 900, 3, '文人争着要的山茶', { use: { mood: 5 } }), I('紫砂壶', '茶', 'm', 1500, 3, '宜兴的砂壶，越养越润'),
  // —— 酒 ——
  I('浊酒', '酒', '', 15, 0, '村酿，带糟', { use: { mood: 2 } }), I('黄酒', '酒', '', 50, 1, '温了喝', { use: { mood: 3 } }), I('羊羔酒', '酒', 's', 400, 2, '名酒，入口像脂', { use: { mood: 5 } }), I('屠苏酒', '酒', '', 80, 1, '元日从年少的喝起', { use: { mood: 3 } }), I('烧酒', '酒', 'm', 90, 1, '蒸出来的烈酒，一口烧到胃', { use: { mood: 3 } }), I('金华酒', '酒', 'm', 260, 2, '宴席上最体面的甜酒', { use: { mood: 5 } }), I('葡萄酒', '酒', '', 700, 3, '西边来的', { use: { mood: 5 } }),
  // —— 香 ——
  I('沉香', '香', '', 2400, 3, '一片万钱', { use: { mood: 5 } }), I('檀香', '香', '', 500, 2, '寺观里的味道', { use: { mood: 3 } }), I('龙涎香', '香', 's', 12000, 4, '海舶带来，合香时添一点就够', { use: { mood: 8 } }), I('合香丸', '香', 's', 300, 2, '照方子配的，各家味道不同', { use: { mood: 3 } }), I('印香', '香', 's', 60, 1, '香粉打成篆字，烧完一圈是一个时辰'),
  I('线香', '香', 'm', 20, 0, '细细一支，家家用得起', { use: { mood: 1 } }), I('宣德炉', '香', 'm', 8000, 4, '铜色如栗，真的没几只'), I('香囊', '香', '', 80, 1, '佩在身上'),
  // —— 布帛 ——
  I('麻布', '布', '', 40, 0, '粗，耐穿'), I('葛布', '布', '', 60, 0, '夏天穿的'), I('绢', '布', '', 500, 1, '能当钱用'), I('罗', '布', '', 900, 2, '轻，透气'), I('纱', '布', '', 800, 2, '薄得能看见手'), I('蜀锦', '布', '', 4000, 3, '一匹要织几个月'), I('缂丝', '布', '', 9000, 4, '通经断纬，一寸一金'), I('棉布', '布', 'm', 120, 0, '松江出的最好，穷人也穿得暖了'), I('云锦', '布', 'm', 12000, 4, '织金妆花，官造'),
  // —— 瓷 ——
  I('粗陶碗', '瓷', '', 5, 0, '缺了口照样用'), I('建盏', '瓷', 's', 600, 2, '黑釉兔毫，斗茶最宜'), I('定窑白瓷', '瓷', 's', 1500, 3, '白如象牙，口沿镶一圈铜'), I('汝窑盏', '瓷', 's', 30000, 4, '天青色，釉里有蟹爪纹'), I('钧窑碗', '瓷', 's', 3000, 3, '入窑一色，出窑万彩'), I('青白瓷盏', '瓷', 's', 200, 1, '影青，薄得透光'), I('瓷枕', '瓷', 's', 150, 1, '磁州窑的，枕面写着一句词'),
  I('龙泉青瓷', '瓷', '', 800, 2, '梅子青'), I('青花碗', '瓷', 'm', 300, 1, '民窑的，画得随意'), I('青花大盘', '瓷', 'm', 4000, 3, '官窑，底下有年款'), I('甜白瓷杯', '瓷', 'm', 6000, 3, '白得像糖'), I('斗彩杯', '瓷', 'm', 40000, 4, '釉下青花勾线，釉上填彩'), I('德化白瓷', '瓷', 'm', 2000, 3, '多塑观音'),
  // —— 文房 ——
  I('宣纸', '文', '', 60, 1, '一刀'), I('澄心堂纸', '文', 's', 5000, 4, '前朝内府旧纸，得一幅不舍得写'), I('彩笺', '文', '', 90, 1, '写信写诗用'), I('徽墨', '文', '', 400, 2, '坚如玉，纹如犀'), I('端砚', '文', '', 3000, 3, '呵气成墨'), I('歙砚', '文', '', 2200, 3, '涩不留笔'), I('宣笔', '文', 's', 70, 1, '紫毫'), I('湖笔', '文', 'm', 80, 1, '羊毫，尖齐圆健'), I('青田石', '文', 'm', 600, 2, '文人自己动刀刻印'), I('镇纸', '文', '', 150, 1, '铜的，压一卷书'),
  I('团扇', '文', '', 90, 1, '绢面，画着折枝花', { w: 'fan' }), I('折扇', '文', 'm', 150, 1, '袖里一把，开合有声', { w: 'fan' }),
  // —— 书：读过长本事，一人一书只算一回 ——
  I('千字文', '书', '', 30, 0, '蒙童开口第一本', { use: { sk: { scheme: 1 } } }), I('四书章句', '书', '', 300, 1, '应举的人翻烂了的', { use: { sk: { scheme: 3 } } }), I('孙子', '书', '', 400, 2, '兵者，诡道也', { use: { sk: { scheme: 4 } } }),
  I('证类本草', '书', 's', 900, 2, '药物图经，厚厚几十卷', { use: { sk: { herb: 5 } } }), I('本草纲目', '书', 'm', 1200, 3, '十六部六十类，一个人写了半辈子', { use: { sk: { herb: 6 } } }), I('武经总要', '书', 's', 2000, 3, '官修兵书，连火药方子都写了', { use: { sk: { fight: 4, scheme: 2 } } }), I('纪效新书', '书', 'm', 1500, 3, '练兵实录，鸳鸯阵在里头', { use: { sk: { fight: 5 } } }),
  I('陈旉农书', '书', 's', 300, 2, '讲水田、蚕桑和牛', { use: { sk: { herb: 3 } } }), I('农政全书', '书', 'm', 800, 2, '讲屯垦、水利、救荒', { use: { sk: { herb: 4 } } }), I('营造法式', '书', 's', 1500, 3, '官式木作的规矩', { use: { sk: { craft: 6 } } }), I('鲁班经', '书', 'm', 300, 2, '匠人口口相传的尺寸', { use: { sk: { craft: 4 } } }), I('天工开物', '书', 'm', 1800, 3, '百工之事，一一画图', { use: { sk: { craft: 6 } } }),
  I('数书九章', '书', 's', 1200, 3, '算赋役、算粮、算堤', { use: { sk: { trade: 5 } } }), I('算法统宗', '书', 'm', 400, 2, '珠算口诀，掌柜案头必备', { use: { sk: { trade: 5 } } }), I('话本', '书', '', 40, 0, '说书人的底本，看了睡不着', { use: { mood: 3 } }), I('忘忧清乐集', '书', 's', 900, 3, '棋谱', { use: { sk: { scheme: 3 } } }), I('神奇秘谱', '书', 'm', 1500, 3, '琴谱', { use: { mood: 4 } }), I('历日', '书', '', 20, 0, '今年的历书，宜忌都在上面'), I('邸报', '书', '', 30, 1, '抄出来的朝廷消息', { use: { sk: { scheme: 1 } } }),
  // —— 琴棋百戏 ——
  I('古琴', '艺', '', 3000, 3, '七弦'), I('琵琶', '艺', '', 900, 2, '四弦'), I('洞箫', '艺', '', 120, 1, '竹的'), I('笛', '艺', '', 60, 0, '牧童也会吹'), I('围棋', '艺', '', 300, 1, '一副，云子'), I('象棋', '艺', '', 80, 0, '街边就有人摆'), I('蹴鞠', '艺', '', 100, 1, '十二片皮缝的球'), I('双陆', '艺', '', 200, 1, '掷骰行马'), I('马吊牌', '艺', 'm', 60, 0, '四十张纸牌，四个人凑一桌'), I('骰子', '艺', '', 10, 0, '骨头磨的'), I('风筝', '艺', '', 30, 0, '清明放的'), I('皮影', '艺', '', 200, 1, '一箱影人，灯后头演'),
  // —— 妆饰 ——
  I('木梳', '饰', '', 15, 0, '黄杨的'), I('铜镜', '饰', '', 200, 1, '要常磨'), I('银簪', '饰', '', 500, 1, '一支'), I('金钗', '饰', '', 5000, 3, '两股'), I('玉佩', '饰', '', 2000, 2, '走路有声'), I('玉绦环', '饰', '', 1500, 2, '系在丝绦上'), I('胭脂', '饰', '', 60, 0, '一小盒'), I('妆粉', '饰', '', 40, 0, '匀面用'), I('耳坠', '饰', '', 400, 1, '一对'), I('帔坠', '饰', '', 3000, 3, '压在霞帔底下的金坠子'),
  I('花冠', '饰', 's', 600, 2, '罗绢做的一年景，四季花插满一头'), I('珍珠花钿', '饰', 's', 2500, 3, '贴在眉心和两颊'), I('金丝䯼髻', '饰', 'm', 6000, 3, '罩在发髻上，再插满头面'), I('金镶宝子母扣', '饰', 'm', 3500, 3, '钉在领口'),
  // —— 兵器：fight 是拿在手上添的武力，w 是小人手里画的样子 ——
  I('柴刀', '兵', '', 40, 0, '砍柴的，也砍过别的', { fight: 2, w: 'blade' }), I('哨棒', '兵', '', 20, 0, '赶路防身', { fight: 2, w: 'club' }), I('匕首', '兵', '', 150, 1, '藏得住', { fight: 3, w: 'dagger' }), I('长剑', '兵', '', 800, 2, '佩的多，会使的少', { fight: 5, w: 'sword' }), I('长枪', '兵', '', 300, 1, '百兵之王', { fight: 6, w: 'spear' }), I('铁锏', '兵', '', 700, 2, '无刃，专破甲', { fight: 6, w: 'club' }), I('弓', '兵', '', 400, 1, '一石上下', { fight: 4, back: 'bow' }), I('弩', '兵', '', 900, 2, '民间私藏有罪', { fight: 6 }),
  I('朴刀', '兵', 's', 200, 1, '刀头装在短杆上，不算禁兵', { fight: 5, w: 'blade' }), I('手刀', '兵', 's', 500, 2, '军中制式的单手刀', { fight: 6, w: 'blade' }), I('骨朵', '兵', 's', 400, 2, '长柄头上一个瓜锤', { fight: 5, w: 'club' }), I('神臂弓', '兵', 's', 4000, 3, '名为弓，其实是踏张的弩，能透重甲', { fight: 10 }), I('突火枪', '兵', 's', 3000, 3, '竹筒装药，喷出子窠', { fight: 8 }),
  I('腰刀', '兵', 'm', 500, 2, '军中人人一把', { fight: 6, w: 'blade' }), I('雁翎刀', '兵', 'm', 1200, 2, '刀身微弯，形如雁翎', { fight: 7, w: 'blade' }), I('长刀', '兵', 'm', 2000, 3, '双手使，专为对付倭刀', { fight: 9, w: 'blade' }), I('狼筅', '兵', 'm', 150, 1, '带枝的毛竹，一丈多长', { fight: 5, w: 'spear' }), I('三眼铳', '兵', 'm', 2500, 3, '三管连放，放完当锤使', { fight: 9 }), I('鸟铳', '兵', 'm', 4000, 3, '有照门照星，能打飞鸟', { fight: 11 }), I('袖箭', '兵', 'm', 600, 2, '筒藏袖中，一按机括', { fight: 4 }),
  // —— 甲 ——
  I('皮甲', '甲', '', 600, 1, '牛皮的', { def: 3 }), I('纸甲', '甲', '', 500, 1, '纸叠三寸，箭射不透，轻', { def: 4 }), I('锁子甲', '甲', '', 5000, 3, '铁环相扣', { def: 7 }), I('步人甲', '甲', 's', 9000, 3, '一千八百多片甲叶，重得走不快', { def: 10 }), I('棉甲', '甲', 'm', 1200, 2, '棉花捶实了缝的，防铳子', { def: 5 }), I('布面甲', '甲', 'm', 4000, 3, '外头是布，里头钉着铁片', { def: 8 }), I('藤牌', '甲', 'm', 200, 1, '老藤编的圆牌', { def: 3 }),
  // —— 器用 ——
  I('油纸伞', '具', '', 50, 0, '桐油刷过'), I('灯笼', '具', '', 30, 0, '夜里走路'), I('火镰', '具', '', 20, 0, '配火石火绒'), I('药箱', '具', '', 200, 1, '郎中背的', { back: 'basket' }), I('针线', '具', '', 10, 0, '一包'), I('锄头', '具', '', 80, 0, '铁口'), I('渔网', '具', '', 150, 0, '补了又补'), I('罗盘', '具', '', 800, 2, '海船和风水先生都用'),
  I('算筹', '具', 's', 20, 0, '一把竹签，摆开来算'), I('算盘', '具', 'm', 100, 1, '上二下五'), I('叆叇', '具', 'm', 6000, 3, '两片水晶架在鼻梁上，老人看得清小字了'), I('更香', '具', '', 15, 0, '烧到哪一格，就是哪一更'),
  // —— 文书凭证 ——
  I('度牒', '凭', '', 9000, 3, '有它才算正经出家，免丁税，官府拿它当钱使'), I('公凭', '凭', 's', 300, 1, '出远门、贩货都要的官给凭据'), I('路引', '凭', 'm', 200, 1, '离乡百里就得有'), I('户帖', '凭', 'm', 0, 1, '官府发的，写着一家几口几亩'), I('田契', '凭', '', 0, 2, '白纸黑字，红的是官印'), I('告身', '凭', '', 0, 4, '授官的凭证'), I('婚书', '凭', '', 0, 1, '写着两家三代'),
  // —— 药石 ——
  I('金疮药', '药', '', 80, 1, '止血生肌', { use: { heal: 3 } }), I('膏药', '药', '', 20, 0, '跌打损伤', { use: { heal: 1 } }), I('艾绒', '药', '', 15, 0, '灸用', { use: { heal: 1 } }), I('人参', '药', '', 3000, 3, '吊命', { use: { heal: 8, life: 1 } }), I('牛黄', '药', '', 2000, 3, '清心', { use: { heal: 5 } }), I('麝香', '药', '', 2500, 3, '入药也入香'), I('朱砂', '药', '', 300, 1, '安神，画符也用它'),
  I('局方熟药', '药', 's', 60, 1, '官药局照方配好的丸散', { use: { heal: 2 } }), I('蒙汗药', '药', '', 500, 2, '下在酒里', { use: { drug: 1 } }), I('砒霜', '药', '', 300, 2, '药铺卖它要登记姓名', { use: { poison: 1 } }),
  // —— 脚力 ——
  I('驴', '骑', '', 3000, 1, '走得慢，吃得少', { speed: 1.2 }), I('骡', '骑', '', 6000, 2, '驮货的', { speed: 1.3 }), I('马', '骑', '', 20000, 3, '中原缺马，一匹抵一户人家几年嚼用', { speed: 1.7 }),
  // —— 符箓：用一张少一张 ——
  I('神行符', '符', '', 400, 1, '贴在腿上，日行三百里', { x: 1, use: { buff: 'speed' } }), I('金刚符', '符', '', 600, 1, '一炷香内刀砍不入', { x: 1, use: { buff: 'def' } }), I('火鸦符', '符', '', 800, 2, '撒手是一群火鸦', { x: 1, use: { buff: 'atk' } }), I('敛息符', '符', '', 700, 2, '收了气机，神识扫过只当是块石头', { x: 1, use: { buff: 'hide' } }), I('传音符', '符', '', 300, 1, '烧了，千里外的人听得见一句话', { x: 1 }),
  I('雷符', '符', '', 3000, 3, '引一道天雷下来，画它的人折了寿', { x: 2, use: { buff: 'atk2' } }), I('替身符', '符', '', 9000, 4, '替你死一次', { x: 3, use: { buff: 'life' } }), I('破禁符', '符', '', 2500, 3, '开得了别人的禁制', { x: 2 }),
  // —— 灵材：炼器炼丹的料 ——
  I('妖丹', '材', '', 1500, 2, '还温着', { x: 1, use: { xp: 60 } }), I('玄铁', '材', '', 1200, 2, '沉，寻常炉火化不开', { x: 1 }), I('寒玉', '材', '', 2000, 2, '握久了手上结霜', { x: 1 }), I('雷击木', '材', '', 900, 1, '挨过雷的枣木，辟邪', { x: 1 }), I('灵墨', '材', '', 500, 1, '画符用', { x: 1 }), I('赤铜精', '材', '', 2500, 3, '一座矿里淘不出一两', { x: 2 }), I('星辰砂', '材', '', 6000, 3, '夜里自己发亮', { x: 2 }),
  I('蛟筋', '材', '', 8000, 3, '做弓弦，做缚仙索', { x: 2 }), I('千年灵乳', '材', '', 15000, 4, '一滴顶十年打坐', { x: 3, use: { xp: 600 } }), I('养魂木', '材', '', 20000, 4, '残魂可以住在里头', { x: 3 }), I('凤羽', '材', '', 30000, 4, '传说，没人说得清真假', { x: 4 }),
  // —— 玉简 ——
  I('无字玉简', '简', '', 800, 2, '空的，可以刻一门功法进去', { x: 1 }), I('残缺玉简', '简', '', 2000, 3, '神识探进去，只读得出半篇', { x: 1, use: { xp: 120 } }),
];
const BY = Object.fromEntries(ITEMS.map((i) => [i.n, i]));
export const itemOf = (n) => BY[n];
export const baseOf = (g) => g && g.book && g.book.cur ? ERAS[g.book.cur.era % ERAS.length].base : 'song';
// 游戏里不分朝代，什么都可能在市面上见到
export const avail = (it) => !!it;
export const count = (g, n) => (g.inv && g.inv[n]) || 0;
export function gain(g, n, k = 1) { const it = BY[n]; if (!it) return 0; g.inv = g.inv || {}; const v = Math.max(-count(g, n), Math.round(k)); g.inv[n] = count(g, n) + v; if (!g.inv[n]) delete g.inv[n]; return v; }
export const bagList = (g) => Object.entries(g.inv || {}).map(([n, k]) => ({ ...BY[n], num: k })).filter((i) => i.n).sort((a, b) => a.cat.localeCompare(b.cat) || b.price - a.price);
export const worth = (g) => bagList(g).reduce((s, i) => s + i.price * i.num, 0);
// —— 行市：每天、每样东西有自己的涨落；同一天问两次价钱一样 ——
export function priceOf(g, n, buy = true) { const it = BY[n]; if (!it) return 0; const s = Math.floor(((g.day || 1) - 1) / 8) % 4, k = .82 + hash(g.day / 3 | 0, it.price, n.length) * .4, sea = it.cat === '食' ? [1.1, 1, .85, 1.25][s] : it.cat === '布' ? [1, .9, 1, 1.2][s] : 1, guild = Object.values(g.bld || {}).some((b) => b.t === 'guild'); return Math.max(buy ? 1 : 0, Math.round(it.price * k * sea * (buy ? 1 : guild ? .7 : .55))); }
// 今日铺面上的货：kind 是铺子的行当；越富的地方、基业越大，越见得到好东西
const SHOP = { 杂货: '食具酒', 茶肆: '茶食酒', 书坊: '书文艺', 绸缎: '布饰', 瓷器: '瓷茶', 香药: '香药', 兵器: '兵甲', 牙行: '骑凭钱', 万宝: '符材简药香' };
export const SHOPS = Object.keys(SHOP);
export function market(g, kind = '杂货', n = 8) { const base = baseOf(g), cats = SHOP[kind] || SHOP.杂货, top = Math.min(4, (g.tier || 0) + (kind === '万宝' ? 2 : 1)), pool = ITEMS.filter((i) => cats.includes(i.cat) && avail(i, base) && i.tier <= top && i.price > 0 && (!i.x || i.x <= (g.tier || 0) + 1)); return pool.map((i, j) => [hash(g.day / 2 | 0, j, kind.charCodeAt(0)) - i.tier * .08, i]).sort((a, b) => b[0] - a[0]).slice(0, n).map(([, i]) => ({ ...i, ask: priceOf(g, i.n, true) })); }
// 人在路上，只有到了村口、渡口这样有摊子的地方才能买卖
// 有园子的人：天黑收市；杂货天天有，别的铺面逢双日才开
export const martWhy = (g, kind = '杂货') => g.way && !['村', '岸'].includes(g.way.kind) ? '这里前不着村、后不着店，没有地方买卖。走到村口、渡口那样的地方，才有摊子和货郎。' : g.p > .74 || g.p < .05 ? '天黑了，集已经散了。天亮再来。' : !g.way && kind !== '杂货' && kind !== '货栈' && g.day % 2 ? `今日不逢集，${kind}没有开门。逢双日开集；杂货天天有。` : '';
export const mart = (g, kind) => !martWhy(g, kind);
export function buyItem(g, n, k = 1) { if (!mart(g, BY[n] && SHOP.杂货.includes(BY[n].cat) ? '杂货' : '别的铺面')) return false; const p = priceOf(g, n, true) * k; if (!avail(BY[n], baseOf(g)) || g.coin < p) return false; g.coin -= p; gain(g, n, k); return true; }
export function sellItem(g, n, k = 1) { if (!mart(g) || count(g, n) < k) return false; g.coin += priceOf(g, n, false) * k; gain(g, n, -k); return true; }
// —— 使用：返回一句话；用不了返回 '' ——
export function useItem(g, n, c = g.chars.me) {
  const it = BY[n], u = it && it.use; if (!u || !count(g, n) || !c) return ''; const out = [];
  if (u.sk) { c.read = c.read || []; if (c.read.includes(n)) return `${c.name}早读过这本了`; c.read.push(n); for (const k in u.sk) { c.sk[k] = clamp(c.sk[k] + u.sk[k], 1, 99); out.push(`${SKILLS[k]} +${u.sk[k]}`); } return `${c.name}读了《${n}》：${out.join('，')}`; } // 书读完还在
  gain(g, n, -1);
  if (u.coin) { g.coin += u.coin; out.push(`兑得 ${u.coin} 文`); } if (u.food) { g.food += u.food; out.push(`粮 +${u.food}`); } if (u.mood) { if (c.p) c.p.mood = clamp((c.p.mood ?? 60) + u.mood * 3, 0, 100); if (c.id === 'me') g.mood = clamp(g.mood + u.mood * .5, 0, 100); out.push(`${c.name}心里松快了些`); }
  if (u.heal) { c.hurt = Math.max(0, (c.hurt || 0) - u.heal * 2); out.push(`${c.name}的伤轻了`); } if (u.life) { c.lifeAdd = (c.lifeAdd || 0) + u.life; out.push(`寿元 +${u.life}`); } if (u.xp) { c.xp = (c.xp || 0) + u.xp; out.push(`修为 +${u.xp}`); }
  if (u.buff) { g.buffs = { ...(g.buffs || {}), [u.buff]: g.day + (u.buff === 'life' ? 9999 : 3) }; out.push({ speed: '脚下生风', def: '周身一层金光', atk: '火鸦绕身', atk2: '雷在云里等着', hide: '气息敛尽', life: '替身已成' }[u.buff]); }
  if (u.drug) { c.hurt = Math.max(c.hurt || 0, 3); c.drug = g.day + 1; out.push(`${c.name}昏沉沉倒了`); } if (u.poison) { c.hurt = 20; if (c.id !== 'me') { c.love = (c.love || 0) - 60; c.loyal = 0; } g.axes.wen -= 2; g.axes.zheng -= 2; out.push(`${c.name}脸色变了`); }
  return out.join('，');
}
export const buffOn = (g, k) => !!(g.buffs && g.buffs[k] >= g.day);
// —— 佩带：手上的兵器、身上的甲、一件法宝 ——
export function equip(g, c, n) { const it = BY[n]; if (!it || !count(g, n) || !(it.fight || it.def)) return false; const slot = it.def ? 'armor' : 'hold'; if (c[slot]) gain(g, c[slot], 1); gain(g, n, -1); c[slot] = n; if (slot === 'hold') { c.w = it.w || c.w || null; if (it.back) c.lk.back = it.back; delete c._l; } return true; }
export function unequip(g, c, slot) { if (!c[slot]) return false; if (slot === 'relic') { const t = (g.relics || []).find((r) => r.id === c.relic); if (t) t.own = null; c.relic = null; return true; } gain(g, c[slot], 1); if (slot === 'hold') c.w = null; c[slot] = null; return true; }
// 凡兵凡甲给的那点底气；修为越高越不靠它
export const gearPow = (g, c) => { const h = BY[c.hold], a = BY[c.armor]; return ((h ? h.fight : 0) + (a ? a.def * .6 : 0)) * (c.realm > 1 ? .4 : 1); };

// —— 仙家宝物：一件一件都不同，有品阶、有属性、有脾气 ——
export const GRADES = ['凡器', '法器', '灵器', '法宝', '古宝', '仙器'];
const GP = [4, 9, 18, 36, 70, 130];
// 形制：[名, 用途, 手上画法]。用途：atk 攻伐 def 护身 soul 摄魂 brew 丹炉 fly 遁行 bag 储物 array 布阵 pet 驭兽 mind 清心
export const FORMS = [['剑', 'atk', 'sword'], ['刀', 'atk', 'blade'], ['尺', 'atk', 'club'], ['印', 'atk'], ['珠', 'atk'], ['环', 'atk'], ['梭', 'fly'], ['舟', 'fly'], ['镜', 'def'], ['伞', 'def'], ['钟', 'def'], ['塔', 'def'], ['铃', 'soul'], ['幡', 'soul'], ['灯', 'soul'], ['琴', 'mind'], ['笔', 'mind', 'fan'], ['扇', 'atk', 'fan'], ['鼎', 'brew'], ['葫芦', 'bag'], ['袋', 'bag'], ['阵盘', 'array'], ['傀儡', 'atk'], ['兽环', 'pet']];
const USEN = { atk: '攻伐', def: '护身', soul: '摄魂', brew: '炼丹', fly: '遁行', bag: '储物', array: '布阵', pet: '驭兽', mind: '清心' };
const PRE = ['照夜', '断水', '青冥', '无尘', '听雷', '含光', '折梅', '赤霄', '栖霞', '沉渊', '惊蛰', '不夜', '归墟', '问心', '观澜', '裁云', '渡厄', '藏锋', '流火', '太阿', '九曜', '玄牝', '白露', '止戈', '洗月', '扶桑', '却邪', '长生', '半山', '无定'];
// 脾气：每件至多两样。hid 的要鉴过才知道
export const QUIRKS = {
  认主: { d: '滴血认过主，旁人拿去只是块废铁' }, 残缺: { d: '缺了一角，威能只剩六成，补得回来', pow: .6 }, 蒙尘: { d: '灵光不显，看着像件俗物', hid: 1, pow: .5 }, 噬主: { d: '用一次，折一点寿', pow: 1.5, hid: 1 }, 有灵: { d: '里头住着个东西，偶尔会说话', pow: 1.15 },
  成对: { d: '本是一对，另一件不知在谁手里' }, 饮血: { d: '见过血之后越来越利', pow: 1.1 }, 择主: { d: '心性不合的人握不住它' }, 封印: { d: '被人下了三重禁制，眼下只解开一重', pow: .7, hid: 1 }, 旧物: { d: '你认得它。它好像也认得你' },
};
let TN = 0;
// seed 定形制与名字；grade 0-5；o 可指定 n/kind/el/d/quirk
export function mkTreasure(seed, grade = 1, o = {}) {
  const h = (k) => hash(seed, k, 77), G = clamp(Math.round(grade), 0, 5), F = FORMS.find((f) => f[0] === o.kind) || FORMS[h(1) * FORMS.length | 0], els = Object.keys(ELS), el = ELS[o.el] ? o.el : els[h(2) * els.length | 0], qs = Object.keys(QUIRKS).filter((q) => q !== '旧物'), af = o.quirk ? [].concat(o.quirk).filter((q) => QUIRKS[q]).slice(0, 2) : [h(3) < .45 + G * .06 ? qs[h(4) * qs.length | 0] : null, h(5) < .12 ? qs[h(6) * qs.length | 0] : null].filter((q, i, a) => q && a.indexOf(q) === i);
  const mul = af.reduce((s, q) => s * (QUIRKS[q].pow || 1), 1), pow = Math.max(2, Math.round((o.pow ? clamp(o.pow, 2, GP[G] * 1.6) : GP[G] * (.8 + h(7) * .5)) * mul));
  return { id: 't' + (seed >>> 0).toString(36) + (TN++).toString(36), n: String(o.n || PRE[h(8) * PRE.length | 0] + F[0]).slice(0, 10), kind: F[0], use: F[1], w: F[2] || null, g: G, el, pow, af, d: String(o.d || '').slice(0, 30), own: null, known: !af.some((q) => QUIRKS[q].hid) };
}
// 给人看的：没鉴过的只看得到表面
export function treasureLine(t) { const hid = !t.known, af = (t.af || []).filter((q) => !hid || !QUIRKS[q].hid); return `${t.n}｜${hid ? '品阶不明' : GRADES[t.g ?? 1]}·${USEN[t.use] || '攻伐'}·${t.el || '剑'}｜威能 ${hid ? '?' : t.pow}${af.length ? '｜' + af.join('、') : ''}`; }
// 鉴宝：匠艺或神识够了才看得出底细；看走眼不会知道自己看走眼
export function appraise(g, t, c = g.chars.me) { if (t.known) return true; const need = 25 + (t.g ?? 1) * 14, got = c.sk.craft + c.realm * 18; if (got < need) return false; t.known = true; if (t.af.includes('蒙尘')) { t.af = t.af.filter((q) => q !== '蒙尘'); t.pow = Math.round(t.pow * 2); t.g = Math.min(5, (t.g ?? 1) + 1); } return true; }
// 祭炼/修补：花灵材，去掉残缺或解开封印
export function mend(g, t) { const q = ['残缺', '封印'].find((k) => t.af.includes(k)); if (!q) return false; const need = q === '残缺' ? '玄铁' : '破禁符'; if (!count(g, need)) return false; gain(g, need, -1); t.af = t.af.filter((k) => k !== q); t.pow = Math.round(t.pow / QUIRKS[q].pow); return true; }
// 谁能驱使：修为不够硬用高阶宝物，只发挥得出一点，还会伤身
export const wield = (t, c) => { const gap = (t.g ?? 1) - c.realm - 1; return gap <= 0 ? 1 : gap === 1 ? .5 : .15; };
export function bind(g, c, id) { const t = (g.relics || []).find((r) => r.id === id); if (!t || t.own && t.own !== c.id && t.af.includes('认主')) return false; for (const q of Object.values(g.chars)) if (q.relic === id) q.relic = null; if (c.relic) { const o = g.relics.find((r) => r.id === c.relic); if (o) o.own = null; } t.own = c.id; c.relic = id; if (t.w && !c.hold) c.w = t.w; return true; }
export const relicOf = (g, c) => !c.relic ? null : typeof c.relic === 'object' ? c.relic : (g.relics || []).find((r) => r.id === c.relic) || null;
export const relicPow = (g, c) => { const t = relicOf(g, c); return t ? t.pow * wield(t, c) : 0; };
// 宝物的旁用：护身加守御，丹炉提丹品，遁器省脚程
export const relicUse = (g, use) => (g.relics || []).filter((t) => t.own && t.use === use && g.chars[t.own] && g.chars[t.own].st === 'here').reduce((s, t) => s + (t.g ?? 1) + 1, 0);
// 给剧情看的一行：身上要紧的东西
export function itemDigest(g) { const top = bagList(g).filter((i) => i.tier >= 2 || i.cat === '符').slice(0, 6).map((i) => i.n + (i.num > 1 ? i.num : '')), rs = (g.relics || []).slice(-4).map((t) => `${t.n}(${t.known === false ? '未鉴' : GRADES[t.g ?? 1]}${t.af && t.af.length ? '·' + t.af.filter((q) => t.known !== false || !QUIRKS[q].hid).join('') : ''})`); return [top.length ? '行囊：' + top.join('、') : '', rs.length ? '宝物：' + rs.join('、') : ''].filter(Boolean).join('；'); }
