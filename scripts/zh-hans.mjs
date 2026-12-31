/**
 * Writes the simplified Chinese texts from the traditional ones: npm run zh-hans
 * Run it after every change to a zh-Hant text. The zh-Hans files are never edited by hand: a word that
 * mainland China says differently goes in WORDS below. `npm run zh-hans -- --check` only compares.
 */
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import * as OpenCC from "opencc-js";

const root = join(import.meta.dirname, "..");
const toSimplified = OpenCC.Converter({ from: "tw", to: "cn" });

/**
 * The words of mainland China, applied after the characters, in this order. A list of our own: the word list of OpenCC
 * is made for software and turns a lot of oil (批次) into a bulk quantity (批量).
 */
const WORDS = [
  ['step: "储存"', 'step: "储藏"'],
  ['verb: "储存"', 'verb: "储藏"'],
  ["压榨、储存", "压榨、储藏"],
  ["榨油厂、储存", "榨油厂、储藏"],
  ['"线上"', '"在线"'],
  ["不锈钢储存", "不锈钢储油"],
  ["控温储存", "控温储藏"],
  ["储存能力", "储藏能力"],
  ["储存食", "储藏食"],
  ["油槽储存", "油槽储藏"],
  ["分开储存", "分开储藏"],
  ["储存条件", "储藏条件"],
  ["储存方式", "储藏方式"],
  ["如何储存", "如何储藏"],
  ["联络人", "联系人"],
  ["突尼西亚", "突尼斯"],
  ["义大利", "意大利"],
  ["沙乌地阿拉伯", "沙特阿拉伯"],
  ["纽西兰", "新西兰"],
  ["西元前", "公元前"],
  ["联络", "联系"],
  ["主选单", "主菜单"],
  ["选单", "菜单"],
  ["开启", "打开"],
  ["贴上", "粘贴"],
  ["剪下", "剪切"],
  ["数位", "数字"],
  ["检视器", "查看器"],
  ["重设检视", "重置视图"],
  ["平面检视", "平面视图"],
  ["将此检视", "将此视图"],
  ["检视", "查看"],
  ["滑鼠", "鼠标"],
  ["载入", "加载"],
  ["装置", "设备"],
  ["资讯", "信息"],
  ["讯息", "消息"],
  ["线上设计", "在线设计"],
  ["线上标签", "在线标签"],
  ["专案", "项目"],
  ["支援", "支持"],
  ["传送", "发送"],
  ["栏位", "字段"],
  ["此连线", "此连接"],
  ["连线", "连接"],
  ["连结", "链接"],
  ["档案", "文件"],
  ["影片", "视频"],
  ["视讯", "视频"],
  ["搜寻", "搜索"],
  ["资料夹", "文件夹"],
  ["堆叠", "堆放"],
  ["汇出", "导出"],
  ["汇入", "导入"],
  ["塑胶", "塑料"],
  ["列印", "打印"],
  ["新增", "添加"],
  ["设定", "设置"],
  ["登入", "登录"],
  ["登出", "退出登录"],
  ["部落格", "博客"],
  ["程式码", "代码"],
  ["收合", "收起"],
  ["全端", "全栈"],
  ["网路", "网络"],
  ["字元", "字符"],
  ["字型", "字体"],
  ["即时", "实时"],
  ["内建", "内置"],
  ["使用者名称", "用户名"],
  ["使用者", "用户"],
  ["重新整理", "刷新"],
  ["点选", "点击"],
  ["预设值", "默认值"],
  ["预设", "默认"],
  ["全萤幕", "全屏"],
  ["萤幕", "屏幕"],
  ["扫描器", "扫描仪"],
  ["模组", "模块"],
  ["启用品牌", "激活品牌"],
  ["介面", "界面"],
  ["唯读", "只读"],
  ["联络人", "联系人"],
  ["回收程序", "召回程序"],
  ["合约", "合同"],
  ["储存", "保存"],
  ["最佳赏味日期", "保质期"],
  ["最佳赏味期限", "保质期"],
  ["最佳赏味期", "保质期"],
  ["保存期限", "保质期"],
  ["橄榄粕油", "橄榄果渣油"],
  ["橄榄粕", "橄榄果渣"],
  ["灯油级橄榄油", "初榨橄榄灯油"],
  ["有机验证", "有机认证"],
  ["验证机构", "认证机构"],
  ["SGS验证", "SGS认证"],
  ["品质", "质量"],
  ["货柜", "集装箱"],
  ["栈板", "托盘"],
  ["千公吨", "千吨"],
  ["公吨", "吨"],
  ["公升", "升"],
  ["公分", "厘米"],
  ["公厘", "毫米"],
  ["帐号", "账号"],
  ["帐户", "账户"],
  ["透过", "通过"],
  ["通路", "渠道"],
  ["贩售", "销售"],
  ["拖曳", "拖动"],
  ["复原", "撤销"],
  ["业者", "企业"],
  ["行销", "营销"],
  ["基改", "转基因"],
  ["稽核", "审核"],
  ["外烩", "餐饮配送"],
  ["电子报", "电子通讯"],
  ["邮递区号", "邮政编码"],
  ["杜拜", "迪拜"],
  ["繁体中文", "简体中文"],
  ["「", "“"],
  ["」", "”"],
  ["『", "‘"],
  ["』", "’"],
];

export const convert = (text) => WORDS.reduce((out, [from, to]) => out.replaceAll(from, to), toSimplified(text)).replaceAll("zhHant", "zhHans").replaceAll("zh-Hant", "zh-Hans");

const FOLDERS = ["src/i18n/dictionaries", "src/content/copy", "src/content/topics", "src/lib/studio/i18n/messages", "src/lib/studio/i18n/editor", "src/lib/studio/i18n/help"];
const outputs = FOLDERS.map((folder) => {
  const source = readFileSync(join(root, folder, "zh-Hant.ts"), "utf8");
  return [`${folder}/zh-Hans.ts`, `// Written by scripts/zh-hans.mjs from zh-Hant.ts: do not edit.\r\n${convert(source).replace(/\r?\n/g, "\r\n")}`];
});

// The menu lines keep every language in one file: only the zh-Hans block is replaced.
const menu = readFileSync(join(root, "src/content/menu-lines.ts"), "utf8");
const block = menu.match(/ {2}"zh-Hant": \{[\s\S]*?\r?\n {2}\},\r?\n/)[0];
const rest = menu.replace(/ {2}"zh-Hans": \{[\s\S]*?\r?\n {2}\},\r?\n/, "");
outputs.push(["src/content/menu-lines.ts", rest.replace(block, () => block + convert(block))]);

const old = outputs.filter(([path, text]) => !existsSync(join(root, path)) || readFileSync(join(root, path), "utf8") !== text);
if (process.argv.includes("--check")) {
  if (old.length > 0) {
    console.error(`Run "npm run zh-hans": ${old.map(([path]) => path).join(", ")} differ from the zh-Hant texts`);
    process.exit(1);
  }
} else for (const [path, text] of old) writeFileSync(join(root, path), text);
console.log(`${outputs.length} zh-Hans files, ${old.length} written`);
