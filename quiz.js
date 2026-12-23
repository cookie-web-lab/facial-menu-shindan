// 診断の進行係。いま何問目か、どの答えを選んだかを覚えて、画面を切り替える。
// 質問文・選択肢・文章は data.js から読みます。
// 答えはこのファイルの変数に入れるだけです。保存も送信もしないので、
// ページを閉じたり再読み込みしたりすると消えます(URLにも答えは入れません)。
//
// 「戻る」の仕組み:
// 画面を進めるたびに、ブラウザの履歴に「いまどの画面か」の目印(state)を1つ足します。
// ブラウザやスマホの「戻る」が押されると、その目印の画面をもう一度表示します。

// 選んだ答え。answers[0] が Q1、answers[1] が Q2、answers[2] が Q3。
// まだ選んでいない質問は null。
let answers = [null, null, null];

const msg = SALON_DATA.messages;
const totalQuestions = SALON_DATA.questions.length;

const screens = {
  top: document.getElementById("screen-top"),
  question: document.getElementById("screen-question"),
  result: document.getElementById("screen-result"),
  consult: document.getElementById("screen-consult"),
};

// 各画面の見出し(画面を切り替えたとき、ここにフォーカスを移す)
const headings = {
  top: document.getElementById("top-title"),
  question: document.getElementById("question-text"),
  result: document.getElementById("result-menu-name"),
  consult: document.getElementById("consult-heading"),
};

function formatNumber(n) {
  return n.toLocaleString("ja-JP");
}

// ---------- 画面の表示(履歴には触らない) ----------

// 指定した画面だけを表示し、ほかは隠す
function showScreen(name) {
  Object.keys(screens).forEach(function (key) {
    screens[key].hidden = key !== name;
  });
}

// 質問を1問分、画面に表示する(3問とも同じ処理)
function renderQuestion(index) {
  const question = SALON_DATA.questions[index];

  document.getElementById("progress").textContent =
    "質問 " + (index + 1) + " / " + totalQuestions;
  document.getElementById("question-text").textContent = question.text;

  // 進み具合の線(答える質問の番号まで色を付ける)
  const bar = document.getElementById("progress-bar");
  bar.innerHTML = "";
  for (let i = 0; i < totalQuestions; i++) {
    const seg = document.createElement("span");
    if (i <= index) {
      seg.className = "done";
    }
    bar.appendChild(seg);
  }

  // 確認項目(Q3だけが持っている)
  const checkList = document.getElementById("check-items");
  checkList.innerHTML = "";
  if (question.checkItems) {
    question.checkItems.forEach(function (text) {
      const li = document.createElement("li");
      li.textContent = text;
      checkList.appendChild(li);
    });
    checkList.hidden = false;
  } else {
    checkList.hidden = true;
  }

  // 選択肢のボタン
  const choicesBox = document.getElementById("choices");
  choicesBox.innerHTML = "";
  question.choices.forEach(function (choice) {
    const button = document.createElement("button");
    button.type = "button";
    button.className = "btn btn-choice";
    button.textContent = choice.label;

    // 前に選んだ答えなら目立たせる(色+太い枠+「✓ 選択中」の文字)
    if (answers[index] === choice) {
      button.classList.add("selected");
      button.textContent = "✓ 選択中: " + choice.label;
    }

    button.addEventListener("click", function () {
      answers[index] = choice; // 答えを上書きして覚える
      if (index + 1 < totalQuestions) {
        navigate({ screen: "question", index: index + 1 });
      } else {
        // 3問目のあと: diagnosis.js に計算させて、結果か相談案内へ
        navigate({ screen: diagnose(answers).type });
      }
    });
    choicesBox.appendChild(button);
  });

  showScreen("question");
}

function renderResult(result) {
  document.getElementById("result-menu-name").textContent = result.menu.name;
  document.getElementById("result-option").textContent =
    result.option.id === "none" ? msg.noOption : result.option.name;
  document.getElementById("result-time").textContent = result.totalMinutes + "分";
  document.getElementById("result-price").textContent =
    formatNumber(result.totalPrice) + "円";
  document.getElementById("result-reason").textContent = result.reason;

  // 目元集中パックのときだけ、時間についての補足を出す
  const eyeNote = document.getElementById("result-eye-note");
  eyeNote.textContent = msg.eyePackNote;
  eyeNote.hidden = !result.showEyePackNote;

  // 初回限定価格があるメニューだけ、案内を出す
  const firstTime = document.getElementById("result-first-time");
  if (result.firstTimePrice !== null) {
    firstTime.textContent = msg.firstTimeNotice.replace(
      "{price}",
      formatNumber(result.firstTimePrice)
    );
    firstTime.hidden = false;
  } else {
    firstTime.hidden = true;
  }

  showScreen("result");
}

// state(履歴の目印)に書かれた画面を表示する。moveFocus が true なら、
// ページの先頭へ戻して、見出しにフォーカスを移す。
function render(state, moveFocus) {
  if (state.screen === "question") {
    renderQuestion(state.index);
  } else if (state.screen === "result") {
    renderResult(diagnose(answers));
  } else {
    showScreen(state.screen); // "top" または "consult"
  }

  if (moveFocus) {
    window.scrollTo(0, 0);
    headings[state.screen].focus({ preventScroll: true });
  }
}

// ---------- 履歴(ブラウザの戻る)との連携 ----------

// 答えがそろっていない画面は表示できないので、トップに直す。
// (ページを再読み込みして答えが消えたあとに戻ったときなどの守り)
function sanitize(state) {
  if (!state || !screens[state.screen]) {
    return { screen: "top" };
  }
  if (state.screen === "question") {
    const index = state.index;
    if (!Number.isInteger(index) || index < 0 || index >= totalQuestions) {
      return { screen: "top" };
    }
    for (let i = 0; i < index; i++) {
      if (answers[i] === null) {
        return { screen: "top" };
      }
    }
  }
  if (state.screen === "result" || state.screen === "consult") {
    if (answers.some(function (a) { return a === null; })) {
      return { screen: "top" };
    }
    // 答えを選び直したあとなど、画面の種類が変わっていたら合わせる
    return { screen: diagnose(answers).type };
  }
  return state;
}

// 新しい画面へ進む: 履歴に目印を足してから表示する
function navigate(state) {
  history.pushState(state, "");
  render(state, true);
}

// ブラウザ・スマホの「戻る」「進む」
window.addEventListener("popstate", function (event) {
  const safe = sanitize(event.state);
  if (safe !== event.state) {
    history.replaceState(safe, "");
  }
  render(safe, true);
});

// ---------- ボタンの動作 ----------

// 答えを全部消して、Q1から始める
function startOver() {
  answers = [null, null, null];
  navigate({ screen: "question", index: 0 });
}

// 画面内の「戻る」は、ブラウザの「戻る」と同じ動きにそろえる
function goBack() {
  history.back();
}

// ---------- 最初の準備 ----------

document.getElementById("salon-name").textContent = SALON_DATA.salon.name;
document.getElementById("top-title").textContent = msg.topTitle;
document.getElementById("top-lead").textContent = msg.topLead;
document.getElementById("start-button").textContent = msg.startButton;
document.getElementById("menu-link").textContent = msg.menuLink;
document.getElementById("footer-text").textContent = msg.footer;

document.getElementById("result-heading").textContent = msg.resultHeading;
document.getElementById("label-option").textContent = msg.optionLabel;
document.getElementById("label-time").textContent = msg.timeLabel;
document.getElementById("label-price").textContent = msg.totalPriceLabel;
document.getElementById("result-disclaimer").textContent = msg.resultDisclaimer;
document.getElementById("result-reserve-link").textContent = msg.reserveButton;
document.getElementById("result-menu-link").textContent = msg.menuLink;
document.getElementById("result-back-button").textContent = msg.backButton;
document.getElementById("result-retry-button").textContent = msg.retryButton;
document.getElementById("consult-heading").textContent = msg.consultHeading;
document.getElementById("consult-text").textContent = msg.consultNotice;
document.getElementById("consult-link").textContent = msg.consultButton;
document.getElementById("consult-back-button").textContent = msg.backButton;
document.getElementById("consult-top-button").textContent = msg.toTopButton;

document.getElementById("start-button").addEventListener("click", startOver);
document.getElementById("back-button").addEventListener("click", goBack);
document.getElementById("result-back-button").addEventListener("click", goBack);
document.getElementById("consult-back-button").addEventListener("click", goBack);
document.getElementById("result-retry-button").addEventListener("click", startOver);
document.getElementById("consult-top-button").addEventListener("click", function () {
  navigate({ screen: "top" });
});

// 最初はトップ。いまの履歴の目印をトップとして登録する
history.replaceState({ screen: "top" }, "");
render({ screen: "top" }, false);
