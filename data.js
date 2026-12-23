// メニュー・料金・質問・文章をまとめたデータファイル。
// 内容を直したいときは、このファイルだけを編集します。
// 料金は「税込」の数字だけを書きます(カンマや「円」は書きません)。

const SALON_DATA = {
  // サロン名
  salon: {
    name: "private esthe salon hiyori",
  },

  // メニュー(Q1の答えで決まる)
  // firstTimePrice: 初回限定価格。対象外のメニューは null にします。
  menus: [
    {
      id: "pore",
      name: "毛穴ケアフェイシャル",
      minutes: 75,
      price: 11000,
      firstTimePrice: 5500,
      reason: "毛穴の汚れや角栓のケアに重点を置いたコースです",
    },
    {
      id: "basic",
      name: "ベーシックフェイシャル",
      minutes: 60,
      price: 8800,
      firstTimePrice: 5500,
      reason: "クレンジングからパックまで、保湿を中心に行う基本のコースです",
    },
    {
      id: "lift",
      name: "リフトアップフェイシャル",
      minutes: 90,
      price: 13200,
      firstTimePrice: null,
      reason:
        "お顔からデコルテまでのハンドマッサージで、すっきりした印象を目指すコースです",
    },
  ],

  // オプション(Q2の答えで決まる)
  // minutes: 追加時間。null は「カウンセリングで案内」の意味です。
  // showInList: false のものは、メニュー一覧に出しません。
  options: [
    { id: "head", name: "ヘッドマッサージ", minutes: 15, price: 2200, showInList: true },
    { id: "decollete", name: "デコルテ・肩のケア", minutes: 15, price: 2200, showInList: true },
    { id: "eye", name: "目元集中パック", minutes: null, price: 1650, showInList: true },
    { id: "none", name: "なし", minutes: 0, price: 0, showInList: false },
  ],

  // 質問(1画面に1問ずつ出す)
  // Q1の menuId は menus の id、Q2の optionId は options の id を指します。
  questions: [
    {
      id: "q1",
      text: "今、いちばん気になるお悩みは？",
      choices: [
        { label: "毛穴の黒ずみ・ざらつき", menuId: "pore" },
        { label: "乾燥・くすみ", menuId: "basic" },
        { label: "顔のむくみ・すっきりしたい", menuId: "lift" },
        {
          label: "まだ決められない",
          menuId: "basic",
          // この選択肢のときだけ、メニューの reason の代わりに使う理由文
          reason: "初めてで迷っている方にも選びやすい、基本のコースです",
        },
      ],
    },
    {
      id: "q2",
      text: "一緒に受けたいケアはありますか？",
      choices: [
        { label: "頭のマッサージ", optionId: "head" },
        { label: "デコルテ・肩のケア", optionId: "decollete" },
        { label: "目元のパック", optionId: "eye" },
        { label: "今回はなし", optionId: "none" },
      ],
    },
    {
      id: "q3",
      text: "次の中に、当てはまるものはありますか？",
      // 画面に表示する確認項目
      checkItems: [
        "肌に強い赤み、炎症、傷がある、または日焼けした直後",
        "皮膚科に通っている",
        "1週間以内に、美容皮膚科でレーザーなどの施術を受けた",
        "妊娠中、または体調がすぐれない",
      ],
      // needsConsult: true を選ぶと、メニューではなく相談案内が出ます
      choices: [
        { label: "当てはまらない", needsConsult: false },
        { label: "当てはまる・分からない", needsConsult: true },
      ],
    },
  ],

  // 画面に出す文章
  // firstTimeNotice の {price} は、メニューの firstTimePrice に置き換わります。
  messages: {
    topTitle: "フェイシャルメニュー診断",
    topLead: "3つの質問に答えるだけで、あなたに合うメニューが分かります。",
    startButton: "診断をはじめる",
    menuLink: "メニュー一覧を見る",
    resultHeading: "あなたにおすすめのメニュー",
    optionLabel: "選んだオプション",
    noOption: "オプションなし",
    timeLabel: "時間",
    totalPriceLabel: "合計料金（税込）",
    reserveButton: "予約・相談へ進む",
    consultHeading: "ご予約の前にご相談ください",
    consultButton: "サロンに相談する",
    backButton: "前の質問に戻る",
    retryButton: "もう一度診断する",
    toTopButton: "トップへ戻る",
    reserveTitle: "見本のため予約はできません",
    reserveText:
      "これは制作見本のため、実際の予約・相談は受け付けていません。",
    consultNotice:
      "お肌や体調に合わせてご案内したいため、ご予約の前にサロンへご相談ください。皮膚科に通院中の方や治療中の方は、先に医師にご確認ください。",
    resultDisclaimer:
      "この診断はメニュー選びの目安です。医師による診断ではありません",
    footer: "これは架空のサロンの制作見本です",
    firstTimeNotice:
      "初めての方は、メニュー料金が初回限定{price}円（税込）。オプションは別料金です",
    eyePackNote: "パックの時間はカウンセリングでご案内します",
    minutesByConsult: "カウンセリングで案内",
  },
};
