// 計算係。Q1〜Q3の答えから、おすすめメニュー・合計時間・合計料金などを決める。
// 画面には触らず、data.js のデータだけを使います。同じ答えなら必ず同じ結果になります。

// answers: [Q1の選択肢, Q2の選択肢, Q3の選択肢]
function diagnose(answers) {
  const q3 = answers[2];

  // ルール1: Q3が「当てはまる・分からない」なら、Q1・Q2に関係なく相談案内
  if (q3.needsConsult) {
    return { type: "consult" };
  }

  // ルール2: Q1でメニュー、Q2でオプションを決めて足し算する
  const menu = SALON_DATA.menus.find(function (m) {
    return m.id === answers[0].menuId;
  });
  const option = SALON_DATA.options.find(function (o) {
    return o.id === answers[1].optionId;
  });

  // 追加時間が null(目元集中パック)のときは、時間を足さない
  const hasUnknownTime = option.minutes === null;
  const totalMinutes = menu.minutes + (hasUnknownTime ? 0 : option.minutes);
  const totalPrice = menu.price + option.price;

  return {
    type: "result",
    menu: menu,
    option: option,
    totalMinutes: totalMinutes,
    totalPrice: totalPrice,
    // Q1の選択肢に専用の理由があればそれを使う
    reason: answers[0].reason || menu.reason,
    // 初回限定価格が決まっているメニューだけ案内を出す
    firstTimePrice: menu.firstTimePrice,
    showEyePackNote: hasUnknownTime,
  };
}
