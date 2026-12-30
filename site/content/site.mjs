// サイト全体の原稿。本文は旧サイト（src/pages）から一字一句移したもの。変更するときは site/audit/lock との差分検査（npm run check）を通すこと。
import { readFileSync } from 'node:fs';
import path from 'node:path';

const legacy = JSON.parse(readFileSync(path.join(import.meta.dirname, 'legacy.json'), 'utf8'));

export const SITE = {
  url: 'https://hinode.partners',
  name: '日の出パートナーズ株式会社',
  nameEn: 'HINODE PARTNERS, INC.',
  email: 'info@hinode.partners',
  tagline: 'ともに未来を照らし、持続的な価値を創造するパートナー',
  description: 'ともに未来を照らし、持続的な価値を創造するパートナー。戦略立案から実行・定着まで、価値創造を一気通貫で支援します。',
  postal: '〒102-0073',
  address: '東京都千代田区九段北1-13-6',
  building: '千客万来九段ビル2階',
};

// 旧ルート名 → 新URLのスラッグ
const SLUG = { senryaku: 'strategy', ma: 'ma', global: 'global', kanri: 'portfolio', kaikei: 'governance', dx: 'dx' };
// 見出しの文節区切り（表示上の改行位置の制御のみ。文字は変えない）
const TITLE_PHRASES = {
  senryaku: [['事業戦略・', 'M&A戦略'], ['新規事業']],
  ma: [['M&A実行・', '事業再生'], ['PMI・', '組織再編']],
  global: [['海外進出'], ['JV設立支援']],
  kanri: [['事業ポートフォリオ'], ['資本コスト経営・', 'FP&A']],
  kaikei: [['IPO・', '決算'], ['ガバナンス高度化']],
  dx: [['IT・', 'DX'], ['組織・', '業務改革']],
};

const SCOPE_EXTRA = { global: 'アジア・欧米を含む海外展開の戦略立案から現地パートナーとのJV設立まで一貫して支援します。' };

export const services = legacy.services.map((s, i) => ({
  key: s.route,
  slug: SLUG[s.route],
  no: String(i + 1).padStart(2, '0'),
  title: s.title_lines.join('・'),
  lines: s.title_lines,
  phrases: TITLE_PHRASES[s.route],
  summary: s.summary,
  // 支援内容の補足文（旧サイトでは海外進出ページにだけある）
  region: SCOPE_EXTRA[s.route] || '',
  keep: s.keep,
  themes: s.themes.map(({ id, title, desc }) => ({ id, title, desc })),
  experts: s.experts,
  teamLead: s.team_lead,
  notes: s.team_notes.map((n) => n.text),
  hasTeam: s.sections.includes('team'),
}));

export const members = legacy.members.map((m) => ({
  id: m.id,
  partner: m.partner,
  name: m.name,
  en: m.en,
  titleParts: m.title_parts,
  background: m.background,
  expertise: m.expertise,
  bio: m.bio,
  services: m.services,
  photo: `member-${m.id}`,
}));
// 写真の見せ場（顔の位置）。トリミング位置の指定のみ。
export const PHOTO_POS = { furukawa: '36% 40%', kiyama: '64% 40%', ono: '50% 40%', orimo: '50% 40%', kameda: '50% 40%', mutoh: '50% 40%', xu: '50% 30%' };

export const memberPage = {
  h1: '主要メンバー',
  lead: '戦略・M&A・事業再生から、経営管理・ガバナンス・海外展開まで。異なる強みを持つメンバーが連携し、課題の整理から実行・定着まで支援します。',
  h2: '専門性が、企業の変革を動かす',
  filterLabel: '専門領域で絞り込む',
  all: 'すべて',
  expertiseLabel: '専門領域',
  servicesLabel: '関連するサービス',
};

export const home = {
  kicker: '日本の企業に、新たな日の出を。',
  h1: [['ともに', '未来を', '照らし、'], ['持続的な', '価値を', '創造する'], ['パートナー']],
  lead: ['日本企業の持続的な成長に向けて、戦略立案から実行、そして', '定着・実現', 'まで。確かな伴走で、企業の新たな価値創造を支援します。'],
  ctaServices: 'サービスを見る',
  ctaContact: 'お問い合わせ',
  about: {
    label: '私たちについて',
    text: '日の出パートナーズは、日本企業の経営課題に向き合い、企業価値向上を支援するコンサルティングファームです。戦略立案から実行・定着まで一貫して伴走します。',
    link: '会社概要を見る',
  },
  philosophy: {
    label: '経営理念・経営ビジョン',
    lines: [['個の力を', '最大限に', '引き出し、'], ['成果への', '揺るぎない', 'コミットメントで、'], ['企業価値の', '向上を', '実現する。']],
  },
  services: {
    h2: ['6つの', 'サービス領域'],
    lead: '戦略立案から実行・定着まで、価値創造を一気通貫で支援します。',
    link: 'サービス一覧を見る',
  },
  why: {
    h2: '選ばれる理由',
    intro: ['専門性 × 実行力 × ', 'グローバルな視点で、', '企業のあらゆる課題に', '応えます。'],
    items: [
      { title: ['独立した立場による', '質の高い支援'], text: '特定の金融機関や事業会社に属さない独立系だからこそ、中立・公正な立場で、クライアントにとって最適なソリューションを提供します。' },
      { title: ['戦略から実行・', '設立までの', 'ワンストップ支援'], text: '戦略立案、分析、実行支援から新会社設立まで、一気通貫で対応。構想にとどまらず、成果の実現まで伴走します。' },
      { title: ['海外展開に強い', 'クロスボーダー対応力'], text: 'アジアをはじめとするグローバルネットワークと知見を活かし、海外進出・クロスボーダー案件を力強くサポートします。' },
      { title: ['共同代表による', 'ハンズオン支援'], text: '豊富な経験を持つ2名の共同代表自らがクライアントに深く関与し、最後まで責任を持って支援します。' },
    ],
  },
  members: {
    h2: '主要メンバー',
    lead: memberPage.lead,
    link: 'プロフィールを見る',
  },
};

export const message = {
  label: '共同代表メッセージ',
  h: ['企業の挑戦に、', '確かな伴走を。'],
  text: '日の出パートナーズは、企業の挑戦に寄り添い、戦略から実行まで、ともに歩むパートナーです。私たちが、これまでの経験と知見を結集し、クライアントの皆様とともに、新たな価値の創造に挑み続けます。日本から、そして世界へ。より良い社会の実現に向けて、ともに。',
  role: '共同代表・代表取締役',
};

export const invitation = {
  en: 'A BRIGHTER TOMORROW, TOGETHER.',
  h: ['挑戦するすべての人に、', 'ともに歩むパートナーを。'],
  copy: ['確かな専門性と、実行力で。企業の価値創造と、より良い社会の実現に貢献します。', '企業の未来について、まずはお気軽にご相談ください。'],
  mailNote: 'メールでのご相談はこちら',
  cta: 'ご相談・お問い合わせ',
};

export const servicePage = {
  h1: '6つのサービス領域',
  lead1: '戦略立案から実行・定着まで、価値創造を一気通貫で支援します。',
  lead2: '日の出パートナーズは、専門性と実績を結集し、企業のあらゆる経営課題に対して、戦略から伴走して支援します。',
  finder: {
    h2: '支援内容から探す',
    help: '気になるテーマを選ぶか、キーワードを入力してください。',
    inputLabel: '支援内容のキーワード',
    clear: 'クリア',
    keywords: ['M&A', 'PMI', 'DD', '海外', 'JV', 'IPO', '不正調査', '資本コスト', 'DX'],
    statusAll: '6つのサービス領域を表示しています。',
    emptyTitle: '該当するサービスが見つかりませんでした。',
    emptyText: '別のキーワードでお試しいただくか、すべてのサービスをご覧ください。',
    showAll: 'すべてのサービスを表示',
  },
  more: '詳しく見る',
};

export const serviceDetail = {
  crumbTop: 'トップ',
  crumbServices: 'サービス',
  consult: 'この領域について相談する',
  scope: '支援内容',
  team: '関連する専門家',
  teamLink: '専門領域から主要メンバーを見る',
  other: '他のサービス領域',
  all: 'サービス一覧を見る',
};

export const company = {
  h1: '会社概要',
  lead: home.about.text,
  profileH: '基本情報',
  profile: [
    ['会社名', ['日の出パートナーズ株式会社', 'HINODE PARTNERS, INC.']],
    ['代表者', ['共同代表・代表取締役', '古川 瑛司／木山 雅之']],
    ['資本金', ['20,000,000円']],
    ['事業内容', ['コンサルティング事業']],
    ['本社所在地', ['〒102-0073', '東京都千代田区九段北1-13-6', '千客万来九段ビル2階']],
  ],
  philosophyH: '経営理念・経営ビジョン',
  nameH: '社名に込めた想い',
  nameLead: ['人と知をつなぎ、', '企業の新たな可能性を拓く。'],
  nameItems: [
    ['日の出', '新たな始まりと、未来への希望。企業の可能性に光を当て、次の成長をともにつくります。'],
    ['HINODE × High Node', '高い専門性と経営の視座で、信頼を土台に、人・企業・知見をつなぎ、新たな価値を創ります。'],
    ['Partners', 'お客様や仲間と、ともに挑み、意思決定から実行・定着まで、企業価値の向上に伴走します。'],
  ],
  nameClosing: ['まだ見ぬ可能性を、', 'つながる力で、', '確かな企業価値へ。'],
  sideCopy: '新たな日の出を、ともに。',
};

export const contact = {
  jump: 'ご相談のテーマを選ぶ',
  h2: 'メールでのお問い合わせ',
  topicLabel: 'ご相談のテーマ',
  topicHelp: 'ご相談に近いテーマをお選びください。',
  topicNone: 'まだ決まっていない・その他のご相談',
  selectedNone: 'テーマがお決まりでなくても、お気軽にご相談ください。',
  compose: 'メールを作成する',
  composeNote: 'ご利用のメールアプリで、選択したテーマが件名・本文に入ったメールが開きます。内容をご確認・ご記入のうえ、メールアプリから送信してください。',
  emailLabel: 'メールアドレス',
  copy: 'コピー',
  emailNote: 'メールアドレスを選ぶと、ご利用のメールアプリが開きます。',
  officeH: '本社所在地',
  office: '〒102-0073 東京都千代田区九段北1-13-6 千客万来九段ビル2階',
};

export const careers = {
  description: '日の出パートナーズの採用情報。M&A、経営管理、会計の仕事と、ともに働くメンバーを紹介します。',
  h1: ['経営の最前線で、', 'ともに挑む。'],
  lead: ['買収を決めるときも、新しい事業を動かすときも。', '経営者と現場のそばで、専門性を活かす仕事です。'],
  toWork: '日の出の仕事を知る',
  nav: ['仕事を知る', '人を知る', '採用のお問い合わせ'],
  workH: '日の出の仕事',
  workLead: 'クライアントが向き合う問いから、私たちの仕事を紹介します。',
  jobs: [
    ['M&A / INTEGRATION', 'この買収に、どれだけの価値があるか。', '対象会社の事業と財務を調べ、買収の前提やリスクを経営陣と検討します。買収後は、両社の経理担当者と決算の進め方をそろえるところまで支援します。'],
    ['STRATEGY / FINANCE', '次の投資を、どの事業に振り向けるか。', '事業ごとの利益、投資額、成長余地を比べ、経営会議で何を基準に投資を決めるかを整理します。採用した指標を事業部でどう使うかも、一緒に考えます。'],
    ['ACCOUNTING / OPERATIONS', '月次の数字を、もっと早く経営に届けるには。', '経理と事業部の担当者に、情報が届く順番や手戻りの理由を聞きます。締めの手順と分担を見直し、実際の決算で運用できる形に整えます。'],
  ],
  peopleH: 'ともに働く人',
  peopleText: '共同代表もクライアントの現場に立ちます。事業戦略、M&A、会計、経営管理。異なる領域を経験してきたメンバーが、それぞれの視点を持ち寄ります。',
  people: [
    { id: 'furukawa', role: '共同代表・代表取締役', name: '古川 瑛司', bg: 'BIG4監査法人出身（12年）', area: 'M&A・事業再生' },
    { id: 'kiyama', role: '共同代表・代表取締役', name: '木山 雅之', bg: 'BIG4監査法人出身（16年）', area: '事業ポートフォリオ・資本コスト経営' },
  ],
  peopleLink: '主要メンバーのプロフィールを見る',
  contactH: '採用のお問い合わせ',
  contactText: '日の出での仕事に関心をお持ちの方は、メールでお問い合わせください。',
  contactCta: '採用について問い合わせる',
  mailSubject: '採用に関するお問い合わせ',
};

export const pending = {
  privacy: { h1: 'プライバシーポリシー', lead: '本ページは公開準備中です。' },
  'ma-guideline': { h1: '中小M&Aガイドラインに関する情報', lead: '本ページは公開準備中です。' },
  contactH: 'お問い合わせ',
};

export const nav = [
  { label: 'トップ', to: '' },
  { label: 'サービス', to: 'services/' },
  { label: '主要メンバー', to: 'members/' },
  { label: '会社概要', to: 'company/' },
  { label: '採用情報', to: 'careers/' },
];
