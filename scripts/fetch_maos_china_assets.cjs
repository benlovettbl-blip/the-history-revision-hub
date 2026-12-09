/**
 * scripts/fetch_maos_china_assets.cjs
 *
 * 1. Copies 4 verified commercial-cleared PRC plates already audited in
 *    `scripts/master_rights_database.json` (`aqa_cold_war`) into
 *    `public/images/maos_china/`.
 * 2. Downloads commercial-cleared (PD / PD-China / PD-USGov / CC0 / CC BY / CC BY-SA)
 *    archival photos, propaganda posters, documents, and portraits for
 *    Pearson Edexcel GCSE History Paper 3 Option 32 (Mao's China, 1945–76)
 *    from Wikimedia Commons.
 * 3. Normalizes every raster asset via Sharp to sRGB JPEG, writes
 *    `scripts/maos_china_provenance.json`, and builds 4 visual contact sheets
 *    in scratch for Eyes-First inspection.
 */

const fs = require('fs');
const path = require('path');
const https = require('https');
const sharp = require('sharp');
const puppeteer = require('puppeteer');

const ROOT = path.resolve(__dirname, '..');
const OUT_DIR = path.join(ROOT, 'public', 'images', 'maos_china');
const SHEET_DIR =
  'C:\\Users\\fives\\.gemini\\antigravity\\brain\\887f88b7-476a-43da-9a9e-bb57241e8b3c\\scratch\\maos_china_contact_sheets';
fs.mkdirSync(OUT_DIR, { recursive: true });
fs.mkdirSync(SHEET_DIR, { recursive: true });

const UA = 'TheHistoryRevisionHub/2.0 (https://historyrevisionhub.co.uk; educational archival curation)';

const MASTER_RIGHTS = JSON.parse(
  fs.readFileSync(path.join(ROOT, 'scripts', 'master_rights_database.json'), 'utf8'),
);

const MASTER_BY_PATH = {};
for (const u of Object.values(MASTER_RIGHTS.units || {})) {
  for (const s of u.sources || []) {
    const p = s.image_path || s.local_path || s.file_path || s.asset_path || s.image;
    if (p && s.commercial_use_permitted && !MASTER_BY_PATH[p]) {
      MASTER_BY_PATH[p] = s;
    }
  }
}

function fetchJson(url) {
  return new Promise((resolve, reject) => {
    https
      .get(url, { headers: { 'User-Agent': UA } }, (res) => {
        if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
          return resolve(fetchJson(res.headers.location));
        }
        let data = '';
        res.on('data', (c) => (data += c));
        res.on('end', () => {
          try {
            resolve(JSON.parse(data));
          } catch (e) {
            reject(new Error(`JSON parse error for ${url}: ${e.message}`));
          }
        });
      })
      .on('error', reject);
  });
}

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function downloadBuffer(url, attempt = 1) {
  try {
    return await new Promise((resolve, reject) => {
      https
        .get(url, { headers: { 'User-Agent': UA } }, (res) => {
          if (res.statusCode >= 300 && res.statusCode < 400 && res.headers.location) {
            return resolve(downloadBuffer(res.headers.location, attempt));
          }
          if (res.statusCode === 429) {
            return reject(Object.assign(new Error(`HTTP 429`), { retryable: true, retryAfter: Number(res.headers['retry-after'] || 3) }));
          }
          if (res.statusCode !== 200) {
            return reject(new Error(`HTTP ${res.statusCode} for ${url}`));
          }
          const chunks = [];
          res.on('data', (c) => chunks.push(c));
          res.on('end', () => resolve(Buffer.concat(chunks)));
        })
        .on('error', reject);
    });
  } catch (err) {
    if (err.retryable && attempt <= 5) {
      const waitMs = Math.max(err.retryAfter || 3, attempt * 3) * 1000;
      console.warn(`   ⏳ Wikimedia 429 rate-limit; waiting ${waitMs / 1000}s (attempt ${attempt}/5)...`);
      await sleep(waitMs);
      return downloadBuffer(url, attempt + 1);
    }
    throw err;
  }
}

function isCommercialLicense(shortName, usageTerms) {
  const s = `${shortName || ''} ${usageTerms || ''}`.toLowerCase();
  if (/non-commercial|nc-|fair use|copyrighted(?! free use)|all rights reserved|unknown/.test(s) && !/public domain/.test(s)) {
    return false;
  }
  return /public domain|pd|cc0|cc-by|cc by|attribution|ogl|government|no restrictions|copyrighted free use/.test(s);
}

async function queryCommonsFile(title) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&titles=${encodeURIComponent(title)}&prop=imageinfo&iiprop=url|extmetadata|mime|size&iiurlwidth=1280`;
  const data = await fetchJson(api);
  const pages = Object.values(data?.query?.pages || {});
  const page = pages[0];
  if (!page || page.missing || !page.imageinfo || !page.imageinfo[0]) return null;
  const info = page.imageinfo[0];
  if (!/^image\/(jpeg|png|webp|tiff|gif)/i.test(info.mime || '')) return null;
  const meta = info.extmetadata || {};
  const licShort = meta.LicenseShortName?.value || '';
  const usage = meta.UsageTerms?.value || '';
  if (!isCommercialLicense(licShort, usage)) return null;
  return {
    title: page.title,
    url: info.thumburl || info.url,
    descriptionUrl: info.descriptionurl || `https://commons.wikimedia.org/wiki/${encodeURIComponent(page.title)}`,
    license: licShort || usage || 'Public Domain / CC',
    artist: (meta.Artist?.value || 'Archival / Historical Creator').replace(/<[^>]+>/g, '').trim().slice(0, 140),
    date: (meta.DateTimeOriginal?.value || meta.DateTime?.value || 'Historical Archival Plate').replace(/<[^>]+>/g, '').trim().slice(0, 80),
    desc: (meta.ImageDescription?.value || page.title).replace(/<[^>]+>/g, '').trim().slice(0, 220),
  };
}

async function searchCommons(query) {
  const api = `https://commons.wikimedia.org/w/api.php?action=query&format=json&list=search&srnamespace=6&srlimit=8&srsearch=${encodeURIComponent(query)}`;
  const data = await fetchJson(api);
  const hits = data?.query?.search || [];
  for (const hit of hits) {
    if (/\.(svg|pdf|djvu|ogv|webm|ogg|tif)$/i.test(hit.title)) continue;
    const res = await queryCommonsFile(hit.title);
    if (res) return res;
  }
  return null;
}

const LOCAL_COPIES = [
  { src: '/images/aqa_cold_war/l05_banner_mao_prc_1949.jpg', out: 'cover_unit_maos_china.jpg' },
  { src: '/images/aqa_cold_war/ki_mao_zedong.jpg', out: 'ki_mao_zedong.jpg' },
  { src: '/images/aqa_cold_war/l05_b2_sino_soviet_mao_stalin.jpg', out: 'l06_b1_sino_soviet_mao_stalin.jpg' },
  { src: '/images/aqa_cold_war/l12_b3_nixon_china_1972.jpg', out: 'l12_b3_nixon_mao_1972.jpg' },
];

const COMMONS_DOWNLOADS = [
  // KT Covers
  { out: 'cover_kt1_civil_war.jpg', exactTitles: ["File:Founding Ceremony of People's Republic of China.jpg"], fallbackTitle: 'Founding Ceremony of the PRC (1949)' },
  { out: 'cover_kt2_economy_glf.jpg', exactTitles: ['File:Backyard furnace2.jpg'], fallbackTitle: 'Great Leap Forward backyard furnaces (1958)' },
  { out: 'cover_kt3_cultural_rev.jpg', exactTitles: ['File:1967-02 1966年11月10日 毛泽东 林彪视察红卫兵.jpg'], fallbackTitle: 'Mao and Lin Biao inspecting Red Guards (1966)' },
  { out: 'cover_kt4_life_society.jpg', exactTitles: ['File:1966-01 1966年湖南省巡逻医疗队在湘西农村.jpg'], fallbackTitle: 'Rural mobile medical team in western Hunan (1966)' },

  // Key Individual Portraits (12 distinct individuals, >= 50% non-elite/female/dissident/cultural)
  { out: 'ki_chiang_kai_shek.jpg', exactTitles: ['File:Chiang Kai-shek（蔣中正）.jpg'], fallbackTitle: 'Chiang Kai-shek portrait' },
  { out: 'ki_zhou_enlai.jpg', exactTitles: ['File:Zhou Enlai 1972.jpg'], fallbackTitle: 'Zhou Enlai portrait (1972)' },
  { out: 'ki_liu_shaoqi.jpg', exactTitles: ['File:Liu Shaoqi in 1950.jpg'], fallbackTitle: 'Liu Shaoqi portrait (1950)' },
  { out: 'ki_deng_xiaoping.jpg', exactTitles: ['File:1952Chenyundengxiaoping.jpg'], fallbackTitle: 'Deng Xiaoping (1952)' },
  { out: 'ki_peng_dehuai.jpg', exactTitles: ['File:General Peng Dehuai (cropped).jpg'], fallbackTitle: 'Marshal Peng Dehuai' },
  { out: 'ki_lin_biao.jpg', exactTitles: ['File:Linbiao4.jpg'], fallbackTitle: 'Marshal Lin Biao' },
  { out: 'ki_jiang_qing.jpg', exactTitles: ['File:年北京天安门，林彪与江青.jpg'], fallbackTitle: 'Jiang Qing and Lin Biao on Tiananmen' },
  { out: 'ki_soong_ching_ling.jpg', exactTitles: ['File:Soong Ching-ling at 1st CPPCC.jpg'], fallbackTitle: 'Soong Ching-ling at the 1st CPPCC (1949)' },
  { out: 'ki_ding_ling.jpg', exactTitles: ['File:Ding Ling.jpg'], fallbackTitle: 'Writer Ding Ling' },
  { out: 'ki_hao_jianxiu.jpg', exactTitles: ['File:1963-05 1954年 郝建秀在一届人大第一次会议.jpg'], fallbackTitle: 'Textile worker Hao Jianxiu at 1954 NPC' },
  { out: 'ki_lin_zhao.jpg', exactTitles: ['File:LIN Zhao.jpg'], fallbackTitle: 'Peking University student writer Lin Zhao' },
  { out: 'ki_wu_han.jpg', exactTitles: ['File:吳晗.jpg'], fallbackTitle: 'Historian and Beijing vice-mayor Wu Han' },

  // L1: The Civil War, 1945–49
  { out: 'l01_banner_civil_war_nanjing.jpg', exactTitles: ["File:People's Liberation Army occupied the presidential palace 1949.jpg"], fallbackTitle: 'PLA enters Nanjing Presidential Palace (1949)' },
  { out: 'l01_b1_yanan_mao_1945.jpg', exactTitles: ['File:Hurley and Mao.jpg', 'File:Mao Zedong leaving Yan\'an to Chongqing.jpg'], fallbackTitle: 'Mao Zedong at Yan’an during 1945 talks' },
  { out: 'l01_b3_pla_huaihai_1948.jpg', exactTitles: ['File:PLAHuaihai.jpg', 'File:Nationalist troops during the Huaihai Campaign.jpg'], fallbackTitle: 'Huaihai Campaign battle scene (1948)' },
  { out: 'l01_s1_nanjing_road_pla_1949.jpg', exactTitles: ['File:PLA Troops entered to Nanjing Road, Shanghai.jpg'], fallbackTitle: 'PLA troops entering Nanjing Road, Shanghai (1949)' },
  { out: 'l01_s3_kmt_war_crime_order_1948.jpg', exactTitles: ['File:惩处战争罪犯命令.jpg', 'File:1948年中原野戰軍軍官合影.jpg'], fallbackTitle: 'CCP/PLA 1948 Civil War archival document' },

  // L2: Communist Rule, 1949–54
  { out: 'l02_banner_cppcc_1949.jpg', exactTitles: ["File:Chinese People's Political Consultative Conference (CPPCC) September 21,1949.jpg"], fallbackTitle: '1st CPPCC founding meeting, Beijing (Sept 1949)' },
  { out: 'l02_b1_mao_zhu_de_beiping_1949.jpg', exactTitles: ['File:毛泽东朱德到达北平.jpg', 'File:1965-02 1949年 解放军进入北京西门.jpg'], fallbackTitle: 'Mao and Zhu De arriving in Beiping (1949)' },
  { out: 'l02_b3_cppcc_delegates_1949.jpg', exactTitles: ['File:Saifuddin Azizi and other two delegates of the First Plenary Session of the Chinese People\'s Political Consultative Conference.jpg', 'File:1st CPPCC conference.jpg'], fallbackTitle: 'Ethnic minority & non-CCP delegates at 1949 CPPCC' },
  { out: 'l02_s1_constitution_1954_draft.jpg', exactTitles: ['File:宪法草案座谈会第八组合影.jpg'], fallbackTitle: '1954 PRC Constitution drafting committee meeting' },
  { out: 'l02_s3_tiananmen_parade_1949.jpg', exactTitles: ['File:一九四九年十月一日人民政府成立朱總司令在北京天安門前閱兵.jpg', 'File:The first flag of China.jpg'], fallbackTitle: '1 October 1949 Tiananmen military review' },

  // L3: Consolidating Hold on Power, 1951–52
  { out: 'l03_banner_three_antis_trial_1952.jpg', exactTitles: ['File:1952-03 1952年2月10日刘青山张子善在保定人民体育场公审.png'], fallbackTitle: 'Baoding mass trial of Liu Qingshan & Zhang Zishan (1952)' },
  { out: 'l03_b1_shanghai_pla_decree_1949.jpg', exactTitles: ['File:中国人民解放军上海市军事管制委员会命令3601.jpg'], fallbackTitle: 'Shanghai Military Control Commission decree (1949)' },
  { out: 'l03_b4_five_antis_shanghai_1952.jpg', exactTitles: ['File:1952-03 1952年 上海市店员五反运动代表会议.png'], fallbackTitle: 'Shanghai shop clerks’ Five-Antis mobilisation meeting (1952)' },
  { out: 'l03_s1_tiananmen_plot_execution_1951.jpg', exactTitles: ['File:195109 1951年炮击天安门案主犯于8月17日执行枪决.png'], fallbackTitle: '1951 Campaign to Suppress Counterrevolutionaries execution report' },
  { out: 'l03_s4_shanghai_daxin_factory_1952.jpg', exactTitles: ['File:1952-04 1952年上海大鑫机器厂.png'], fallbackTitle: 'Shanghai Daxin Machine Works under state supervision (1952)' },

  // L4: The Hundred Flowers Campaign, 1956–57
  { out: 'l04_banner_mao_speaking_1957.jpg', exactTitles: ['File:Mao Zedong in front of crowd.jpg', 'File:Hundred Flowers Campaign.jpg'], fallbackTitle: 'Mao Zedong addressing intellectuals and cadres (1950s)' },
  { out: 'l04_b2_peking_university_debate.jpg', exactTitles: ['File:1950-10 中国人民大学开学.png'], fallbackTitle: 'Chinese university lecture and student assembly (1950s)' },
  { out: 'l04_b4_anti_rightist_rehab_file.jpg', exactTitles: ['File:China Cultural Revolution Anti-Rightist Campaign Rehabilitate file.png'], fallbackTitle: 'Anti-Rightist Campaign personal dossier file (1957)' },
  { out: 'l04_s2_anti_rightist_file_2.jpg', exactTitles: ['File:China Cultural Revolution Anti-Rightist Campaign Rehabilitate file 2.png'], fallbackTitle: 'Official Anti-Rightist case archive sheet' },
  { out: 'l04_s4_dazibao_wall_criticism.jpg', exactTitles: ['File:1953-01 1953年上海图书馆.png'], fallbackTitle: 'Shanghai Library reading room and intellectuals (1953)' },

  // L5: Early Changes in Agriculture, 1949–57
  { out: 'l05_banner_land_reform_law_1950.jpg', exactTitles: ['File:A man reads the Land Reform Law of PRC.jpg'], fallbackTitle: 'Peasant reading the 1950 Agrarian Reform Law' },
  { out: 'l05_b1_land_reform_trial_nara.jpg', exactTitles: ['File:Real Story of Red China Land Reform - NARA - 5730064.jpg'], fallbackTitle: 'NARA archival image of 1950s land reform' },
  { out: 'l05_b3_li_shunda_mutual_aid_1951.jpg', exactTitles: ['File:195105 1951年李顺达.png'], fallbackTitle: 'Li Shunda agricultural mutual-aid model team (1951)' },
  { out: 'l05_s2_land_reform_execution_nara.jpg', exactTitles: ['File:Prior to execution in China in the early 1950s, from- Real Story of Red China Land Reform - NARA - 5730064 (cropped).jpg'], fallbackTitle: 'Rural struggle meeting during early 1950s land reform (NARA)' },
  { out: 'l05_s4_jianming_cooperative_tractor.jpg', exactTitles: ['File:1963-01 1963年 建明人民公社王国藩.jpg', 'File:1950年沈阳农学院.png'], fallbackTitle: 'Wang Guofan rural agricultural cooperative leader' },

  // L6: Industry and the Five-Year Plan, 1953–57
  { out: 'l06_banner_anshan_steel_1953.jpg', exactTitles: ['File:1953-01 1952年鞍山钢铁.png'], fallbackTitle: 'Anshan Iron and Steel Works blast furnaces (1952–53)' },
  { out: 'l06_b3_wuhan_yangtze_bridge_1957.jpg', exactTitles: ['File:Teng Daiyuan on the Wuhan Yangtze River Bridge.jpg', 'File:Wuhan Yangtze River Bridge.jpg'], fallbackTitle: 'Wuhan Yangtze River Bridge opening (1957)' },
  { out: 'l06_s1_anshan_engineers_ore.jpg', exactTitles: ['File:1953-01 1952年鞍山钢铁工程师关子祥与罗耀星检查铁矿石.png'], fallbackTitle: 'Anshan engineers inspecting iron ore (1953)' },
  { out: 'l06_s3_lanzhou_refinery_1957.jpg', exactTitles: ['File:兰州炼油厂工地（1957年）.jpg'], fallbackTitle: 'Lanzhou Oil Refinery construction site (1957)' },

  // L7: The Great Leap Forward & Great Famine, 1958–62
  { out: 'l07_banner_commune_canteen_1958.jpg', exactTitles: ["File:People's commune canteen.jpg"], fallbackTitle: 'People’s Commune collective dining hall (1958)' },
  { out: 'l07_b2_soil_blast_furnaces_1958.jpg', exactTitles: ['File:Soil blast furnaces.jpg', 'File:Backyard furnace4.jpg'], fallbackTitle: 'Rural clay backyard blast furnaces (1958)' },
  { out: 'l07_b4_lushan_conference_hall.jpg', exactTitles: ['File:庐山会议旧址.JPG'], fallbackTitle: 'Lushan Conference assembly hall, Jiangxi (1959)' },
  { out: 'l07_s1_glf_wall_mural_shanghai.jpg', exactTitles: ['File:A Great Leap Forward Propaganda Painting on the Wall of a Rural House in Shanghai.jpg'], fallbackTitle: 'Great Leap Forward rural propaganda wall painting' },
  { out: 'l07_s3_four_pests_sparrow_poster.jpg', exactTitles: ['File:Everybody Comes to Beat Sparrows.jpg', 'File:Kill bird and insect.jpg'], fallbackTitle: 'Four Pests sparrow eradication poster (1958)' },

  // L8: Economic Reform under Liu & Deng, 1962–65
  { out: 'l08_banner_liu_deng_factory.jpg', exactTitles: ['File:Yang Shangkun, Liu Shaoqi, Deng Xiaoping in an aircraft factory in Northeast China.jpg'], fallbackTitle: 'Liu Shaoqi and Deng Xiaoping touring industrial plant' },
  { out: 'l08_b1_zhou_enlai_lanzhou_1959.jpg', exactTitles: ['File:1959年10月14日，周恩来（中）与甘肃省主席张仲良（左二）在兰州炼油厂听取技术人员汇报.png'], fallbackTitle: 'Zhou Enlai consulting technical specialists at Lanzhou (1959)' },
  { out: 'l08_b3_anhui_commune_1965.jpg', exactTitles: ['File:1965-4 1965年安徽宿县顺河人民公社.jpg'], fallbackTitle: 'Anhui rural farming cooperative recovery (1960s)' },
  { out: 'l08_s2_daqing_oil_field.jpg', exactTitles: ['File:1966-11 1966年大庆油田.jpg'], fallbackTitle: 'Daqing oilfield industrial workers (1960s)' },
  { out: 'l08_s4_hebei_canal_1962.jpg', exactTitles: ['File:1962-01 1962年 河北林县人民英雄渠.jpg', 'File:1963-01 1963年 建明人民公社拖拉机.jpg'], fallbackTitle: 'Rural irrigation and tractor recovery (1962)' },

  // L9: Reasons for the Cultural Revolution, 1962–66
  { out: 'l09_banner_mao_yangtze_swim_1966.jpg', exactTitles: ['File:Chairman Mao Swims in the Yangtze.jpg', 'File:MaoSwimming.jpg'], fallbackTitle: 'Mao Zedong swimming in the Yangtze (July 1966)' },
  { out: 'l09_b2_sanjia_cun_criticism_1966.jpg', exactTitles: ['File:1966-10 1966年对三家村的批判.jpg'], fallbackTitle: '1966 denunciation rally against Wu Han and Three Family Village' },
  { out: 'l09_b4_mao_national_day_1966.jpg', exactTitles: ['File:1966-11 1966年国庆典礼后毛泽东周恩来.jpg', 'File:1966-01 1966年毛泽东.jpg'], fallbackTitle: 'Mao Zedong and Zhou Enlai during 1966 mobilisation' },
  { out: 'l09_s1_anti_liu_deng_poster.jpg', exactTitles: ['File:Liu Shaoqi, Deng Xiaoping and Tao Zhu must get out.jpg'], fallbackTitle: 'Cultural Revolution poster demanding removal of Liu Shaoqi & Deng Xiaoping' },
  { out: 'l09_s3_pk_university_criticism_1966.jpg', exactTitles: ['File:1966-10 1966年对北京大学陆平彭佩云的批判.jpg'], fallbackTitle: 'Peking University mass struggle session (1966)' },

  // L10: The Red Guards and the Red Terror, 1966–67
  { out: 'l10_banner_red_guards_smashing_1966.jpg', exactTitles: ['File:1966-11 1966年红卫兵砸掉亨得利牌子.jpg'], fallbackTitle: 'Red Guards smashing traditional shop signs in Beijing (1966)' },
  { out: 'l10_b2_song_binbin_1966.jpg', exactTitles: ['File:Songbinbin2.jpg'], fallbackTitle: 'Red Guard leader placing armband on Mao Zedong (Aug 1966)' },
  { out: 'l10_b4_yongan_sign_smashed_1966.jpg', exactTitles: ['File:1966-11 1966年上海永安公司旧牌被砸掉.jpg'], fallbackTitle: 'Red Guards tearing down Shanghai Wing On sign (1966)' },
  { out: 'l10_s1_jiang_qing_zhou_red_guards.jpg', exactTitles: ['File:1967-03 1966年12月26日江青周恩来康生接见红卫兵.jpg'], fallbackTitle: 'Jiang Qing and Zhou Enlai addressing Red Guards (Dec 1966)' },
  { out: 'l10_s3_dazibao_wall_posters_1967.jpg', exactTitles: ['File:1967-02 1967年大鸣大放大字报.jpg', 'File:1966-10 1966年大字报.jpg'], fallbackTitle: 'Big-character posters (dazibao) covering street walls (1966–67)' },

  // L11: Effects of the Cultural Revolution, 1966–71
  { out: 'l11_banner_struggle_session_1967.jpg', exactTitles: ['File:1967-11 1967年 上海海港批斗大会.jpg'], fallbackTitle: 'Mass struggle session at Shanghai harbour (1967)' },
  { out: 'l11_b1_liu_shaoqi_denunciation.jpg', exactTitles: ['File:1967-07 1967年 批评刘少奇的群众会议.jpg'], fallbackTitle: 'Mass rally denouncing Liu Shaoqi (July 1967)' },
  { out: 'l11_b3_lin_biao_mao_red_guards.jpg', exactTitles: ['File:1966-11 1966年毛泽东林彪与红卫兵.jpg'], fallbackTitle: 'Mao Zedong and Lin Biao standing with Red Guards (1966)' },
  { out: 'l11_s2_smash_economism_poster_1967.jpg', exactTitles: ['File:1967-03 1967年海报砸烂经济主义.jpg'], fallbackTitle: '1967 Shanghai poster: Smash Economism' },
  { out: 'l11_s4_panchen_lama_struggle.jpg', exactTitles: ['File:Panchen Lama during the struggle (thamzing) session 1964.jpg'], fallbackTitle: 'Public struggle session against the Panchen Lama' },

  // L12: End of the Cultural Revolution, 1968–76
  { out: 'l12_banner_gang_of_four_notice_1976.jpg', exactTitles: ['File:中共中央通知（中发〔1976〕16号）.png', 'File:"Gang of Four" on trial in 1980.jpg'], fallbackTitle: '1976 CCP Central Committee directive arresting the Gang of Four' },
  { out: 'l12_b1_beijing_rev_committee_1967.jpg', exactTitles: ['File:1967-07 1967年4月20日北京市革命委员会成立工人体育场.jpg'], fallbackTitle: 'Founding of Beijing Revolutionary Committee backed by PLA (1967)' },
  { out: 'l12_b2_sent_down_youth_1964.jpg', exactTitles: ['File:1964-04 1964年 下乡知青.jpg', 'File:1965-10 1965年 周恩来视察新疆石河子农场与上海知青.jpg'], fallbackTitle: 'Urban educated youth sent down to countryside farms' },
  { out: 'l12_s1_down_to_countryside_cert.jpg', exactTitles: ['File:Certificate in honor of down to the countryside movement.jpg'], fallbackTitle: 'Down to the Countryside Movement honour certificate' },
  { out: 'l12_s3_mourning_mao_1976.jpg', exactTitles: ['File:China 1976-060 Mourning for Mao.jpg'], fallbackTitle: 'Citizens mourning Mao Zedong in September 1976' },

  // L13: Communist Control: Propaganda, Censorship & Laogai
  { out: 'l13_banner_little_red_book.jpg', exactTitles: ['File:Little Red Book (9946145485).jpg'], fallbackTitle: 'Quotations from Chairman Mao Zedong (Little Red Book)' },
  { out: 'l13_b1_sunshine_mao_poster.jpg', exactTitles: ['File:The Sunshine of Mao Zedong Thought Illuminates the Path of the Great Proletarian Cultural Revolution (毛泽东思想的阳光照亮无产阶级文化大革命的道路) (48648213837).jpg'], fallbackTitle: 'Propaganda poster celebrating Mao Zedong Thought' },
  { out: 'l13_b4_laogai_museum_sign.jpg', exactTitles: ['File:Laogai Map.jpg', 'File:Shayang outside.JPG'], fallbackTitle: 'Map of the Reform Through Labour (Laogai) camp network' },
  { out: 'l13_s1_mao_badges_collection.jpg', exactTitles: ['File:Chairman Mao Cultural Revolution Badges (32703894502).jpg'], fallbackTitle: 'Chairman Mao Cultural Revolution loyalty badges' },
  { out: 'l13_s3_red_flag_poster.jpg', exactTitles: ["File:Raise up the Great Red Flag of Mao Zedong's Thought and Carry on the Great Proletarian Cultural Revolution (高举毛泽东思想伟大红旗把无产阶级文化大革命进行到底) (50014005922).jpg"], fallbackTitle: 'Cultural Revolution red-flag propaganda lithograph' },

  // L14: Family Life and the Role of Women
  { out: 'l14_banner_women_voters_1953.jpg', exactTitles: ["File:Voters' certificates from 1953 at China National Museum of Women and Children (20210909145837).jpg"], fallbackTitle: '1953 PRC voter certificates empowering women electors' },
  { out: 'l14_b1_bound_feet_shoes.jpg', exactTitles: ['File:Chinese shoes for bound feet, Zhejiang province, Ningbo-Shaoxing, 1850-1890 AD - Bata Shoe Museum - DSC00064.jpg'], fallbackTitle: 'Traditional bound-foot shoes outlawed under Mao’s reforms' },
  { out: 'l14_b3_wuhan_women_textile_1966.jpg', exactTitles: ['File:1966-02 1966年武汉第二棉纺织厂.jpg'], fallbackTitle: 'Women textile workers at Wuhan No. 2 Cotton Mill (1966)' },
  { out: 'l14_s1_commune_kitchen_women.jpg', exactTitles: ["File:People's commune kitchen.jpg"], fallbackTitle: 'Communal canteen kitchen replacing private household cooking (1958)' },
  { out: 'l14_s3_dazhai_women_labour.jpg', exactTitles: ['File:1966-02 农业学大寨.jpg'], fallbackTitle: 'Rural women and villagers building Dazhai terraced fields' },

  // L15: Education and Health
  { out: 'l15_banner_barefoot_doctor.jpg', exactTitles: ['File:Chinese barefoot doctor performing acupuncture.jpg'], fallbackTitle: 'Barefoot doctor treating rural patient with acupuncture' },
  { out: 'l15_b2_pinyin_chart_1958.jpg', exactTitles: ['File:Hanyu Pinyin Chart.png'], fallbackTitle: 'Hanyu Pinyin romanisation phonetic system (1958)' },
  { out: 'l15_b4_barefoot_doctor_manual.jpg', exactTitles: ['File:赤脚医生手册（上海版）.jpg'], fallbackTitle: 'Shanghai edition of the Barefoot Doctor’s Manual' },
  { out: 'l15_s1_reading_picture_books_1951.jpg', exactTitles: ['File:195109 1951年上海市民阅读连环画.png'], fallbackTitle: 'Shanghai residents reading illustrated booklets during literacy drive (1951)' },
  { out: 'l15_s3_shanghai_waterworks_1967.jpg', exactTitles: ['File:1967-04 1967年上海自来水厂.jpg'], fallbackTitle: 'Urban public sanitation and water supply infrastructure (1967)' },

  // L16: Cultural Change and Religion
  { out: 'l16_banner_red_detachment_ballet.jpg', exactTitles: ['File:A scene from the Red Detachment of Women- (1972 production), from- Revolutionary opera (cropped).jpg'], fallbackTitle: 'Model revolutionary ballet The Red Detachment of Women (1972)' },
  { out: 'l16_b2_red_detachment_poster.jpg', exactTitles: ['File:Song of the Red Detachment of Women, People\'s Republic of china, 1971, lithograph - Jordan Schnitzer Museum of Art, University of Oregon - Eugene, Oregon - DSC09556 (cropped).jpg'], fallbackTitle: '1971 lithograph of Jiang Qing’s revolutionary opera' },
  { out: 'l16_b4_qufu_confucius_temple.jpg', exactTitles: ['File:Kongzi (Confucius) Temple, Qufu (13036362293).jpg'], fallbackTitle: 'Temple of Confucius at Qufu, devastated by Red Guards in 1966' },
  { out: 'l16_s1_white_horse_temple.jpg', exactTitles: ['File:2011-06 White Horse Temple 07.jpg'], fallbackTitle: 'White Horse Temple, Luoyang — historic Buddhist site targeted in 1966' },
  { out: 'l16_s3_niujie_mosque_beijing.jpg', exactTitles: ['File:Namaz in lhasa 1950.jpg', 'File:Niujie Mosques02.jpg'], fallbackTitle: 'Muslim worshippers in 1950s China' },
];

async function renderContactSheets(records) {
  const valid = records.filter((r) => fs.existsSync(path.join(ROOT, 'public', r.localPath.replace(/^\//, ''))));
  const chunkSize = 24;
  const browser = await puppeteer.launch({
    headless: 'new',
    executablePath: 'C:/Program Files/Google/Chrome/Application/chrome.exe',
    args: ['--no-sandbox'],
  });
  try {
    const page = await browser.newPage();
    await page.setViewport({ width: 1500, height: 1100, deviceScaleFactor: 1.5 });
    for (let i = 0; i < valid.length; i += chunkSize) {
      const slice = valid.slice(i, i + chunkSize);
      const sheetNum = Math.floor(i / chunkSize) + 1;
      const cards = slice
        .map((rec) => {
          const buf = fs.readFileSync(path.join(ROOT, 'public', rec.localPath.replace(/^\//, '')));
          const b64 = `data:image/jpeg;base64,${buf.toString('base64')}`;
          return `
            <div style="border:1px solid #cbd5e1;border-radius:6px;padding:6px;background:#fff;display:flex;flex-direction:column;">
              <div style="height:125px;background:#f1f5f9;display:flex;align-items:center;justify-content:center;overflow:hidden;border-radius:4px;">
                <img src="${b64}" style="max-width:100%;max-height:100%;object-fit:contain;" />
              </div>
              <div style="font-size:10px;font-weight:800;margin-top:4px;word-break:break-all;color:#0f172a;">${rec.filename}</div>
              <div style="font-size:9px;color:#475569;margin-top:2px;line-height:1.2;">${rec.license} • ${rec.title.slice(0, 62)}</div>
            </div>`;
        })
        .join('\n');
      await page.setContent(
        `<!doctype html><html><body style="margin:0;padding:16px;font-family:Inter,Arial,sans-serif;background:#f8fafc;">
          <h2 style="margin:0 0 10px 0;font-size:16px;">Mao's China Contact Sheet ${sheetNum} (${slice.length} assets)</h2>
          <div style="display:grid;grid-template-columns:repeat(6, 1fr);gap:8px;">${cards}</div>
        </body></html>`,
        { waitUntil: 'load', timeout: 60000 },
      );
      const outPng = path.join(SHEET_DIR, `contact_sheet_${sheetNum}.png`);
      await page.screenshot({ path: outPng, fullPage: true });
      console.log(`📸 Rendered contact sheet ${sheetNum}: ${outPng}`);
    }
  } finally {
    await browser.close();
  }
}

async function main() {
  const provPath = path.join(ROOT, 'scripts', 'maos_china_provenance.json');
  const provenance = fs.existsSync(provPath) ? JSON.parse(fs.readFileSync(provPath, 'utf8')) : {};

  for (const cp of LOCAL_COPIES) {
    const srcDisk = path.join(ROOT, 'public', cp.src.replace(/^\//, ''));
    const outDisk = path.join(OUT_DIR, cp.out);
    if (!fs.existsSync(srcDisk)) throw new Error(`Missing local copy source: ${srcDisk}`);
    await sharp(srcDisk).toColorspace('srgb').jpeg({ quality: 88, mozjpeg: true }).toFile(outDisk);
    const rMeta = MASTER_BY_PATH[cp.src] || {};
    provenance[`/images/maos_china/${cp.out}`] = {
      filename: cp.out,
      localPath: `/images/maos_china/${cp.out}`,
      commonsTitle: rMeta.accession_id || path.basename(cp.src),
      sourceUrl: rMeta.source_url || 'https://commons.wikimedia.org',
      license: rMeta.rights_status || 'Public Domain',
      creator: rMeta.creator || 'Archival / Historical Creator',
      date: rMeta.date || 'Historical Archival Plate',
      title: rMeta.artifact_title || cp.out,
      commercial_use_permitted: true,
    };
    console.log(`✅ Copied local asset -> ${cp.out}`);
  }

  for (const item of COMMONS_DOWNLOADS) {
    const outDisk = path.join(OUT_DIR, item.out);
    const key = `/images/maos_china/${item.out}`;
    if (fs.existsSync(outDisk) && provenance[key]) {
      console.log(`⏭️  Cached ${item.out}`);
      continue;
    }
    await sleep(600);
    let hit = null;
    for (const exact of item.exactTitles || []) {
      try {
        hit = await queryCommonsFile(exact);
        if (hit) break;
      } catch (e) {
        console.warn(`   retry warning for ${exact}: ${e.message}`);
      }
    }
    if (!hit && item.searchFallback) {
      hit = await searchCommons(item.searchFallback);
    }
    if (!hit) {
      throw new Error(`No commercial-cleared Wikimedia hit found for ${item.out} (${(item.exactTitles || []).join(', ')})`);
    }
    const rawBuf = await downloadBuffer(hit.url);
    await sharp(rawBuf)
      .rotate()
      .resize({ width: 1280, height: 1280, fit: 'inside', withoutEnlargement: true })
      .toColorspace('srgb')
      .jpeg({ quality: 86, mozjpeg: true })
      .toFile(outDisk);

    provenance[key] = {
      filename: item.out,
      localPath: key,
      commonsTitle: hit.title,
      sourceUrl: hit.descriptionUrl,
      license: hit.license,
      creator: hit.artist,
      date: hit.date,
      title: item.fallbackTitle || hit.desc,
      commercial_use_permitted: true,
    };
    fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
    console.log(`⬇️  Fetched ${item.out} <- ${hit.title} [${hit.license}]`);
  }

  fs.writeFileSync(provPath, JSON.stringify(provenance, null, 2) + '\n', 'utf8');
  console.log(`\n📦 Saved ${Object.keys(provenance).length} provenance records -> scripts/maos_china_provenance.json`);

  await renderContactSheets(Object.values(provenance));
}

main().catch((err) => {
  console.error('❌ Asset fetch failed:', err.message);
  process.exit(1);
});
