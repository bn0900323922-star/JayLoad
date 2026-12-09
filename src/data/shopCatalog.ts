import { ShopAddress, WeatherSnapshot } from '../types';

export type ShopCategory =
  | '零食夜宵'
  | '日用百货'
  | '烟酒饮品'
  | '家居生活'
  | '美妆护肤'
  | '服饰箱包'
  | '数码潮流'
  | '轻奢精选';

export type ProductShape =
  | 'watch'
  | 'bag'
  | 'perfume'
  | 'ring'
  | 'cigarette'
  | 'beer'
  | 'wine'
  | 'coffee'
  | 'tissue'
  | 'umbrella'
  | 'bottle'
  | 'lipstick'
  | 'cream'
  | 'headphone'
  | 'camera'
  | 'lamp'
  | 'snack'
  | 'bento'
  | 'jacket'
  | 'shoe'
  | 'mug'
  | 'pillow';

export interface ShopProduct {
  id: string;
  name: string;
  category: ShopCategory;
  shopName: string;
  price: number;
  soldCount: number;
  description: string;
  shape: ProductShape;
  imageUrl: string;
  accentColor: string;
  bgTint: string;
  tagLabel?: string;
  featured?: boolean;
  hot?: boolean;
}

export const SHOP_CATEGORIES: Array<'全部' | ShopCategory> = [
  '全部',
  '零食夜宵',
  '日用百货',
  '烟酒饮品',
  '家居生活',
  '美妆护肤',
  '服饰箱包',
  '数码潮流',
  '轻奢精选',
];

interface RawProductSeed {
  name: string;
  category: ShopCategory;
  shopName: string;
  price: number;
  soldCount: number;
  description: string;
  shape: ProductShape;
  imageUrl: string;
  accentColor: string;
  bgTint: string;
  tagLabel?: string;
  featured?: boolean;
  hot?: boolean;
}

/**
 * 45 products, 100% unique real-life / studio photographs (zero duplicate imageUrl).
 */
const RAW_CATALOG: RawProductSeed[] = [
  // ---- 零食夜宵 (7) ----
  {
    name: '番茄滑蛋小猫蛋包饭便当',
    category: '零食夜宵',
    shopName: '深夜食堂铺',
    price: 32.0,
    soldCount: 4180,
    description: '软嫩半熟厚蛋皮包住微甜茄汁鸡肉炒饭，附海苔小猫贴纸与热味增汤。',
    shape: 'bento',
    imageUrl: '/assets/shop/shop_omurice_bento.jpg',
    accentColor: '#b45309',
    bgTint: '#fef3c7',
    tagLabel: '热食便当',
    featured: true,
  },
  {
    name: '日式照烧鸡腿玉子便当',
    category: '零食夜宵',
    shopName: '深夜食堂铺',
    price: 34.0,
    soldCount: 3610,
    description: '滑嫩厚蛋烧配无骨炙烤鸡腿，附解腻萝卜渍与小份日式拌菜。',
    shape: 'bento',
    imageUrl: '/assets/shop/shop_teriyaki_bento.jpg',
    accentColor: '#9a3412',
    bgTint: '#ffedd5',
    tagLabel: '现做热饭',
    hot: true,
  },
  {
    name: '关东煮海带萝卜热汤组合',
    category: '零食夜宵',
    shopName: '24h 便利店',
    price: 19.5,
    soldCount: 5120,
    description: '鲣鱼昆布热汤底配甜玉米、鱼豆腐、魔芋丝与白萝卜，冷天暖胃。',
    shape: 'bento',
    imageUrl: '/assets/shop/shop_oden_bowl.jpg',
    accentColor: '#b91c1c',
    bgTint: '#fee2e2',
    tagLabel: '暖胃热汤',
    featured: true,
  },
  {
    name: '冰镇鲜果切（红富士+草莓）',
    category: '零食夜宵',
    shopName: '鲜果小站',
    price: 18.0,
    soldCount: 3180,
    description: '当日现切去核红富士苹果与甜草莓，加附梅子粉小袋。',
    shape: 'snack',
    imageUrl: '/assets/shop/shop_fruit_cup.jpg',
    accentColor: '#dc2626',
    bgTint: '#fff1f2',
    tagLabel: '现切鲜果',
  },
  {
    name: '宇治抹茶红豆奶油切片蛋糕',
    category: '零食夜宵',
    shopName: '甜点研究所',
    price: 26.0,
    soldCount: 2740,
    description: '微苦抹茶海绵胚配清甜动物奶油，独立冷链盒装下午茶正好。',
    shape: 'snack',
    imageUrl: '/assets/shop/shop_matcha_cake.jpg',
    accentColor: '#15803d',
    bgTint: '#dcfce7',
    tagLabel: '下午茶',
  },
  {
    name: '海盐焦糖千层小蛋糕',
    category: '零食夜宵',
    shopName: '甜点研究所',
    price: 28.0,
    soldCount: 2940,
    description: '动物奶油微咸不腻，独立小方盒配叉子，嘴馋时当夜宵刚好。',
    shape: 'snack',
    imageUrl: '/src/assets/images/shop_caramel_crepe_cake_1796701219011.jpg',
    accentColor: '#9d174d',
    bgTint: '#fce7f3',
    tagLabel: '甜点',
  },
  {
    name: '无糖冰爽薄荷硬糖铁盒',
    category: '零食夜宵',
    shopName: '24h 便利店',
    price: 12.5,
    soldCount: 6420,
    description: '清凉双重薄荷脑，铁盒扁巧装口袋随时拿一颗提神。',
    shape: 'snack',
    imageUrl: '/assets/shop/shop_mint_metal_case.jpg',
    accentColor: '#0f766e',
    bgTint: '#ccfbf1',
    tagLabel: '清凉薄荷',
  },

  // ---- 日用百货 (5) ----
  {
    name: '晴雨两用加固折叠黑伞',
    category: '日用百货',
    shopName: '日常杂货铺',
    price: 42.0,
    soldCount: 4120,
    description: '轻量碳素八骨抗风折伞，哑光黑胶防晒兼大雨挡水，塞包里不占地方。',
    shape: 'umbrella',
    imageUrl: '/assets/shop/shop_folding_umbrella.jpg',
    accentColor: '#334155',
    bgTint: '#e2e8f0',
    tagLabel: '雨天必备',
    featured: true,
  },
  {
    name: '透明抗风长柄自动雨伞',
    category: '日用百货',
    shopName: '日常杂货铺',
    price: 39.0,
    soldCount: 3540,
    description: '高透伞面搭配弧形弯柄，雨夜走在路灯下不遮视线，一甩即干。',
    shape: 'umbrella',
    imageUrl: '/src/assets/images/shop_clear_long_umbrella_1796701217484.jpg',
    accentColor: '#475569',
    bgTint: '#f1f5f9',
    tagLabel: '高透长伞',
    hot: true,
  },
  {
    name: '304不锈钢磨砂保温随行杯',
    category: '日用百货',
    shopName: '日常杂货铺',
    price: 68.0,
    soldCount: 3890,
    description: '哑光磨砂瓶身防漏硅胶圈，装热水或冰美式都能稳稳保温12小时。',
    shape: 'bottle',
    imageUrl: '/assets/shop/shop_thermos_tumbler.jpg',
    accentColor: '#1d4ed8',
    bgTint: '#dbeafe',
    tagLabel: '提醒喝水',
    featured: true,
  },
  {
    name: '云感加厚原生木浆抽纸 6包',
    category: '日用百货',
    shopName: '生活家严选',
    price: 22.9,
    soldCount: 8920,
    description: '四层柔韧不掉屑，沾水擦脸也不容易破的家庭常备款。',
    shape: 'tissue',
    imageUrl: '/assets/shop/shop_cotton_tissues.jpg',
    accentColor: '#0369a1',
    bgTint: '#e0f2fe',
    tagLabel: '家庭日用',
  },
  {
    name: '长绒纯棉厚实干发毛巾',
    category: '日用百货',
    shopName: '生活家严选',
    price: 36.0,
    soldCount: 3190,
    description: '新疆长绒棉密实圈绒，吸水性强且久洗依然蓬松柔软。',
    shape: 'tissue',
    imageUrl: '/assets/shop/shop_cotton_towel.jpg',
    accentColor: '#52525b',
    bgTint: '#f4f4f5',
    tagLabel: '居家棉织',
  },

  // ---- 烟酒饮品 (7) ----
  {
    name: '耶加雪菲冰美式冷萃咖啡',
    category: '烟酒饮品',
    shopName: '气泡微醺铺',
    price: 42.0,
    soldCount: 3910,
    description: '低温冷萃12小时保留微酸果香，0糖0脂早起提神刚好。',
    shape: 'coffee',
    imageUrl: '/assets/shop/shop_coldbrew_coffee.jpg',
    accentColor: '#451a03',
    bgTint: '#fef3c7',
    tagLabel: '冷萃提神',
    featured: true,
  },
  {
    name: '乌龙白桃零糖气泡水 6罐',
    category: '烟酒饮品',
    shopName: '24h 便利店',
    price: 26.0,
    soldCount: 6200,
    description: '充沛绵密气泡裹住淡淡白桃茶香，0糖喝着无负担。',
    shape: 'beer',
    imageUrl: '/assets/shop/shop_peach_soda.jpg',
    accentColor: '#e11d48',
    bgTint: '#ffe4e6',
    tagLabel: '气泡爽口',
  },
  {
    name: '琥珀拉格精酿啤酒 4瓶',
    category: '烟酒饮品',
    shopName: '气泡微醺铺',
    price: 54.0,
    soldCount: 2890,
    description: '焦糖麦芽与柑橘啤酒花香气平衡，冰镇后配烧烤夜宵刚好。',
    shape: 'beer',
    imageUrl: '/assets/shop/shop_amber_beer.jpg',
    accentColor: '#b45309',
    bgTint: '#fef3c7',
    tagLabel: '冰镇精酿',
  },
  {
    name: '京都青梅低度微醺果酒 500ml',
    category: '烟酒饮品',
    shopName: '气泡微醺铺',
    price: 78.0,
    soldCount: 2140,
    description: '8度清甜梅子酿造，晚饭后倒一小杯加两块冰刚好解乏。',
    shape: 'wine',
    imageUrl: '/assets/shop/shop_plum_wine.jpg',
    accentColor: '#15803d',
    bgTint: '#dcfce7',
    tagLabel: '低度微醺',
  },
  {
    name: '白瓷杯挂耳热可可茶饮套装',
    category: '烟酒饮品',
    shopName: '白昼茶室',
    price: 36.0,
    soldCount: 2870,
    description: '热可可粉8包搭配洋甘菊茶包，晚上配陶瓷杯冲热饮暖呼呼的。',
    shape: 'coffee',
    imageUrl: '/src/assets/images/icon_still_porcelain_cup_1796446951279.jpg',
    accentColor: '#78350f',
    bgTint: '#fde68a',
    tagLabel: '睡前热饮',
    hot: true,
  },
  {
    name: '磨砂黑防风金属打火机',
    category: '烟酒饮品',
    shopName: '北街便利店',
    price: 58.0,
    soldCount: 1520,
    description: '哑光黑防风砂轮打火机，边角倒角顺滑，点火干脆利落。',
    shape: 'cigarette',
    imageUrl: '/src/assets/images/shop_matte_black_lighter_1796701216790.jpg',
    accentColor: '#27272a',
    bgTint: '#d4d4d8',
    tagLabel: '哑光质感',
  },
  {
    name: '黄铜防风煤油打火机礼盒',
    category: '烟酒饮品',
    shopName: '北街便利店',
    price: 96.0,
    soldCount: 1180,
    description: '拉丝复古黄铜机身，开盖清脆鸣音，随手把玩质感极佳。',
    shape: 'cigarette',
    imageUrl: '/assets/shop/shop_brass_lighter.jpg',
    accentColor: '#92400e',
    bgTint: '#fef3c7',
    tagLabel: '拉丝黄铜',
  },

  // ---- 家居生活 (6) ----
  {
    name: '暖黄柔光无线充电床头台灯',
    category: '家居生活',
    shopName: '栖云家居馆',
    price: 129.0,
    soldCount: 2430,
    description: '三档触摸调光不刺眼，底座自带手机无线充电位，夜读刚好。',
    shape: 'lamp',
    imageUrl: '/src/assets/images/shop_warm_bedside_lamp_1796701217247.jpg',
    accentColor: '#b45309',
    bgTint: '#fef3c7',
    tagLabel: '柔光伴读',
    hot: true,
  },
  {
    name: '极简金属桌面护眼台灯',
    category: '家居生活',
    shopName: '栖云家居馆',
    price: 149.0,
    soldCount: 1860,
    description: '全铝合金磨砂支架，显色指数Ra97无频闪，适合深夜书桌学习工作。',
    shape: 'lamp',
    imageUrl: '/assets/shop/shop_silver_lamp.jpg',
    accentColor: '#334155',
    bgTint: '#e2e8f0',
    tagLabel: '书桌伴学',
  },
  {
    name: '精梳纯棉抱枕靠垫（灰蓝格）',
    category: '家居生活',
    shopName: '栖云家居馆',
    price: 49.0,
    soldCount: 3110,
    description: '水洗棉外套可拆洗，抱在怀里看手机或垫在腰后软绵绵的。',
    shape: 'pillow',
    imageUrl: '/assets/shop/shop_linen_pillow.jpg',
    accentColor: '#475569',
    bgTint: '#f1f5f9',
    tagLabel: '软糯靠枕',
  },
  {
    name: '哑光釉面胖乎乎陶瓷马克杯',
    category: '家居生活',
    shopName: '栖云家居馆',
    price: 35.0,
    soldCount: 4280,
    description: '380ml大容量附带杯盖和不锈钢小勺，泡燕麦牛奶或茶都顺手。',
    shape: 'mug',
    imageUrl: '/assets/shop/shop_ceramic_mug.jpg',
    accentColor: '#7c2d12',
    bgTint: '#ffedd5',
    tagLabel: '日常水杯',
    featured: true,
  },
  {
    name: '珊瑚绒防滑加厚居家拖鞋',
    category: '家居生活',
    shopName: '栖云家居馆',
    price: 34.0,
    soldCount: 3740,
    description: '柔软长绒包裹双脚，回弹EVA静音鞋底踩木地板不打扰人。',
    shape: 'shoe',
    imageUrl: '/assets/shop/shop_plush_slippers.jpg',
    accentColor: '#57534e',
    bgTint: '#f5f5f4',
    tagLabel: '室内保暖',
  },
  {
    name: '四叶草硬壳方格手账笔记本',
    category: '家居生活',
    shopName: '旧街文具室',
    price: 28.0,
    soldCount: 2910,
    description: '100g米白道林纸钢笔书写不洇墨，随本配一片压花书签。',
    shape: 'bento',
    imageUrl: '/src/assets/images/icon_still_clover_book_1796446949643.jpg',
    accentColor: '#3f6212',
    bgTint: '#f7fee7',
    tagLabel: '质感文具',
  },

  // ---- 美妆护肤 (4) ----
  {
    name: '乳木果保湿修护润手霜 50g',
    category: '美妆护肤',
    shopName: '澄澈护理社',
    price: 38.0,
    soldCount: 5490,
    description: '一抹化水快速吸收不粘手机屏幕，冬天预防指缘倒刺起皮。',
    shape: 'cream',
    imageUrl: '/assets/shop/shop_hand_cream.jpg',
    accentColor: '#9f1239',
    bgTint: '#ffe4e6',
    tagLabel: '随身护手',
    hot: true,
  },
  {
    name: '氨基酸温和修护精华露 50ml',
    category: '美妆护肤',
    shopName: '澄澈护理社',
    price: 89.0,
    soldCount: 4100,
    description: '滴管玻璃瓶精粹质地，换季爆皮泛红时早晚两滴迅速舒缓。',
    shape: 'bottle',
    imageUrl: '/assets/shop/shop_serum_bottle.jpg',
    accentColor: '#0f766e',
    bgTint: '#f0fdfa',
    tagLabel: '维稳保湿',
  },
  {
    name: '乌龙桃杏丝绒哑光唇膏 #04',
    category: '美妆护肤',
    shopName: '素色美妆屋',
    price: 79.0,
    soldCount: 3320,
    description: '温柔低饱和肉桂豆沙色调，素颜薄涂显气色不拔干。',
    shape: 'lipstick',
    imageUrl: '/assets/shop/shop_matte_lipstick.jpg',
    accentColor: '#991b1b',
    bgTint: '#fee2e2',
    tagLabel: '显白豆沙',
  },
  {
    name: 'B5积雪草急救保湿面霜 50g',
    category: '美妆护肤',
    shopName: '澄澈护理社',
    price: 68.0,
    soldCount: 4650,
    description: '冰激凌奶霜质地不闷痘，熬夜吹空调后厚敷一层清润透亮。',
    shape: 'cream',
    imageUrl: '/assets/shop/shop_cream_jar.jpg',
    accentColor: '#0369a1',
    bgTint: '#f0f9ff',
    tagLabel: '熬夜修护',
  },

  // ---- 服饰箱包 (7) ----
  {
    name: '立领防风垂感黑色短外套',
    category: '服饰箱包',
    shopName: '梧桐衣橱店',
    price: 219.0,
    soldCount: 1890,
    description: '挺括抗皱西装混纺面料，内搭白T利落显肩线，春秋换季刚好穿。',
    shape: 'jacket',
    imageUrl: '/assets/shop/shop_dark_coat.jpg',
    accentColor: '#18181b',
    bgTint: '#f4f4f5',
    tagLabel: '百搭外套',
    featured: true,
  },
  {
    name: '软牛皮极简通勤单肩水桶包',
    category: '服饰箱包',
    shopName: '素皮手工社',
    price: 258.0,
    soldCount: 1420,
    description: '包身轻盈不勒肩，装得下折叠伞、水杯与充电宝。',
    shape: 'bag',
    imageUrl: '/assets/shop/shop_leather_tote.jpg',
    accentColor: '#78350f',
    bgTint: '#fef3c7',
    tagLabel: '通勤百搭',
  },
  {
    name: '双面羊羔绒保暖围巾（燕麦色）',
    category: '服饰箱包',
    shopName: '梧桐衣橱店',
    price: 68.0,
    soldCount: 4120,
    description: '软糯不掉毛，冷风天绕脖子上像埋进云朵里，配大衣很温柔。',
    shape: 'pillow',
    imageUrl: '/assets/shop/shop_oatmeal_scarf.jpg',
    accentColor: '#92400e',
    bgTint: '#fffbeb',
    tagLabel: '围巾保暖',
    hot: true,
  },
  {
    name: '重磅纯棉宽松居家睡衣两件套',
    category: '服饰箱包',
    shopName: '梧桐衣橱店',
    price: 118.0,
    soldCount: 3580,
    description: '100%水洗精梳棉透气吸汗，藏青条纹在家懒散穿着最舒服。',
    shape: 'jacket',
    imageUrl: '/assets/shop/shop_navy_pajamas.jpg',
    accentColor: '#312e81',
    bgTint: '#eef2ff',
    tagLabel: '软棉家居',
  },
  {
    name: '复古哑光小牛皮乐福鞋',
    category: '服饰箱包',
    shopName: '素皮手工社',
    price: 249.0,
    soldCount: 1640,
    description: '柔韧头层牛皮鞋面搭配防滑橡胶跟底，久走不磨脚。',
    shape: 'shoe',
    imageUrl: '/assets/shop/shop_leather_loafers.jpg',
    accentColor: '#27272a',
    bgTint: '#f4f4f5',
    tagLabel: '经典皮鞋',
  },
  {
    name: '帆布斜挎便当小托特包',
    category: '服饰箱包',
    shopName: '素皮手工社',
    price: 54.0,
    soldCount: 2890,
    description: '16安加厚帆布自立版型，出门买咖啡拿快递随手一拎就走。',
    shape: 'bag',
    imageUrl: '/assets/shop/shop_canvas_tote.jpg',
    accentColor: '#065f46',
    bgTint: '#ecfdf5',
    tagLabel: '随手拎包',
  },
  {
    name: '纯山羊绒细针织暗灰围巾礼盒',
    category: '服饰箱包',
    shopName: '梧桐衣橱店',
    price: 188.0,
    soldCount: 960,
    description: '软轻贴颈零刺痒感，暗灰格调不挑大衣颜色，配丝带礼盒。',
    shape: 'pillow',
    imageUrl: '/assets/shop/shop_charcoal_scarf.jpg',
    accentColor: '#52525b',
    bgTint: '#f4f4f5',
    tagLabel: '羊绒围巾',
  },

  // ---- 数码潮流 (5) ----
  {
    name: '10000mAh 自带线轻薄充电宝',
    category: '数码潮流',
    shopName: '极简数码屋',
    price: 119.0,
    soldCount: 5230,
    description: '22.5W快充自带Type-C线，放进小包里出门再也不焦虑电量。',
    shape: 'headphone',
    imageUrl: '/assets/shop/shop_powerbank.jpg',
    accentColor: '#1e293b',
    bgTint: '#e2e8f0',
    tagLabel: '快充必备',
    hot: true,
  },
  {
    name: '复古一次性胶片相机（含底片）',
    category: '数码潮流',
    shopName: '光影小站',
    price: 89.0,
    soldCount: 2640,
    description: '内置闪光灯随手按快门即可，适合一起出门散步定格胶片感瞬间。',
    shape: 'camera',
    imageUrl: '/src/assets/images/shop_film_camera_alone_1796701219103.jpg',
    accentColor: '#3f3f46',
    bgTint: '#f4f4f5',
    tagLabel: '纪念胶片',
  },
  {
    name: '主动降噪头戴式蓝牙耳机（玄黑）',
    category: '数码潮流',
    shopName: '极简数码屋',
    price: 229.0,
    soldCount: 3180,
    description: '蛋白皮耳罩久戴不夹耳，通话抗风噪清晰，连麦打语音好用。',
    shape: 'headphone',
    imageUrl: '/assets/shop/shop_black_headphones.jpg',
    accentColor: '#0f172a',
    bgTint: '#f1f5f9',
    tagLabel: '降噪连麦',
  },
  {
    name: '银灰高解析降噪头戴耳机',
    category: '数码潮流',
    shopName: '极简数码屋',
    price: 269.0,
    soldCount: 2150,
    description: '哑光银金属头梁设计，夜间听雨声或轻音乐沉浸感十足。',
    shape: 'headphone',
    imageUrl: '/assets/shop/shop_silver_headphones.jpg',
    accentColor: '#475569',
    bgTint: '#f8fafc',
    tagLabel: 'Hi-Fi 音质',
  },
  {
    name: '静音矮轴无线机械键盘',
    category: '数码潮流',
    shopName: '极简数码屋',
    price: 245.0,
    soldCount: 1790,
    description: '蓝牙双模连手机平板，奶白拼灰键帽敲击闷声清脆不吵人。',
    shape: 'camera',
    imageUrl: '/assets/shop/shop_mech_keyboard.jpg',
    accentColor: '#334155',
    bgTint: '#f1f5f9',
    tagLabel: '桌面好物',
  },

  // ---- 轻奢精选 (4) ----
  {
    name: '925银黑曜石单只耳钉与素戒',
    category: '轻奢精选',
    shopName: 'Atelier 银匠铺',
    price: 480.0,
    soldCount: 620,
    description: '925纯银镀暗银精细镶嵌黑曜石，低调冷感贴耳点缀。',
    shape: 'ring',
    imageUrl: '/assets/shop/shop_obsidian_ring.jpg',
    accentColor: '#312e81',
    bgTint: '#e0e7ff',
    tagLabel: '纪念银饰',
  },
  {
    name: '极简黑盘皮带机械腕表',
    category: '轻奢精选',
    shopName: 'Chrono 时计馆',
    price: 1680.0,
    soldCount: 285,
    description: '蓝宝石抗刮镜面配意大利头层牛皮带，礼盒装适合特别纪念日。',
    shape: 'watch',
    imageUrl: '/assets/shop/shop_mech_watch.jpg',
    accentColor: '#18181b',
    bgTint: '#e4e4e7',
    tagLabel: '礼盒腕表',
  },
  {
    name: '冷杉薄荷木质中性香水 50ml',
    category: '轻奢精选',
    shopName: 'Atelier 银匠铺',
    price: 560.0,
    soldCount: 840,
    description: '前调微凉碎冰薄荷，中后调缓缓散开沉静冷杉雪松，像他衣领的气息。',
    shape: 'perfume',
    imageUrl: '/src/assets/images/shop_cedar_perfume_alone_1796701218735.jpg',
    accentColor: '#1e1b4b',
    bgTint: '#eef2ff',
    tagLabel: '定制香调',
  },
  {
    name: '暗银细链锁骨吊坠礼盒',
    category: '轻奢精选',
    shopName: 'Atelier 银匠铺',
    price: 420.0,
    soldCount: 530,
    description: '低敏纯银极简几何吊坠，配黑色丝绒盒与手写心意小卡。',
    shape: 'ring',
    imageUrl: '/src/assets/images/icon_photo_silver_jewelry_1796446274988.jpg',
    accentColor: '#3f3f46',
    bgTint: '#f4f4f5',
    tagLabel: '纪念礼物',
  },
];

export const SHOP_CATALOG: ShopProduct[] = RAW_CATALOG.map((item, idx) => ({
  id: `prod_${idx + 1}`,
  name: item.name,
  category: item.category,
  shopName: item.shopName,
  price: item.price,
  soldCount: item.soldCount,
  description: item.description,
  shape: item.shape,
  imageUrl: item.imageUrl,
  accentColor: item.accentColor,
  bgTint: item.bgTint,
  tagLabel: item.tagLabel,
  featured: item.featured,
  hot: item.hot,
}));

export function pickMallGiftForUser(
  queryOrReason?: string,
  weather?: WeatherSnapshot
): ShopProduct {
  const q = (queryOrReason || '').trim().toLowerCase();
  if (q) {
    const match = SHOP_CATALOG.find(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        (p.tagLabel && p.tagLabel.toLowerCase().includes(q)) ||
        q.includes(p.name.toLowerCase())
    );
    if (match) return match;
  }

  const hour = new Date().getHours();
  if (weather?.isRainy) {
    return (
      SHOP_CATALOG.find((p) => p.shape === 'umbrella') ||
      SHOP_CATALOG.find((p) => p.name.includes('热可可')) ||
      SHOP_CATALOG[0]
    );
  }
  if (weather?.isCold) {
    return (
      SHOP_CATALOG.find((p) => p.name.includes('围巾')) ||
      SHOP_CATALOG.find((p) => p.name.includes('保温')) ||
      SHOP_CATALOG[0]
    );
  }
  if (hour >= 22 || hour < 5) {
    return (
      SHOP_CATALOG.find((p) => p.name.includes('热可可')) ||
      SHOP_CATALOG.find((p) => p.name.includes('关东煮')) ||
      SHOP_CATALOG[0]
    );
  }
  const affordablePool = SHOP_CATALOG.filter((p) => p.price <= 135);
  return affordablePool[Math.floor(Math.random() * affordablePool.length)] || SHOP_CATALOG[0];
}

export const FICTIONAL_DISTRICT_POOL = [
  '雾港北区 · 梧桐旧街17号',
  '南城银杏区 · 静谧路402号',
  '圣安德鲁学园 · 东侧宿舍3栋',
  '半山林荫道 · 19号栖云公寓',
  '钟楼广场旁 · 暮光咖啡二楼',
  '汐风海湾 · 3号玻璃花房',
  '白昼车站北口 · 星砂商业街88号',
];

export const DEFAULT_SHOP_ADDRESSES: ShopAddress[] = [
  {
    id: 'addr_default_1',
    recipient: '我',
    phone: '138****0419',
    districtName: '半山林荫道 · 19号栖云公寓',
    streetDetail: '4单元 402室（门卫室代收或放门口鞋柜）',
    mapSeed: 104,
  },
  {
    id: 'addr_default_2',
    recipient: 'Load',
    phone: '139****0001',
    districtName: '圣安德鲁学园 · 学生会专用收发室',
    streetDetail: '行政楼一层东侧信箱 01号柜',
    mapSeed: 207,
  },
];
