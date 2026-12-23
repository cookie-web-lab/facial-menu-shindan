// 診断の進行係。いま何問目か、どの答えを選んだかを覚えて、画面を切り替える。
// 質問文・選択肢・文章は data.js から読みます。
// 答えはこのファイルの変数に入れるだけです。保存も送信もしないので、
// ページを閉じたり再読み込みしたりすると消えます。

// 選んだ答え。answers[0] が Q1、answers[1] が Q2、answers[2] が Q3。
// まだ選んでいない質問は null。
let answers = [null, null, null];

// いま表示している質問の番号(0 = Q1)
let currentIndex = 0;

const screens = {
  top: document.getElementById("screen-top"),
  question: document.getElementById("screen-question"),
  result: document.getElementById("screen-result"),
  consult: document.getElementById("screen-consult"),
};

// 指定した画面だけを表示し、ほかは隠す
function showScreen(name) {
  Object.keys(screens).forEach(function (key) {
    screens[key].hidden = key !== name;
  });
}

// 質問を1問分、画面に表示する(3問とも同じ処理)
function showQuestion(index) {
  currentIndex = index;
  const question = SALON_DATA.questions[index];
  const total = SALON_DATA.questions.length;

  document.getElementById("progress").textContent =
    "質問 " + (index + 1) + " / " + total;
  document.getElementById("question-text").textContent = question.text;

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

    // 前に選んだ答えなら目立たせる(色+「✓ 選択中」の文字)
    if (answers[index] === choice) {
      button.classList.add("selected");
      button.textContent = "✓ 選択中: " + choice.label;
    }

    button.addEventListener("click", function () {
      answers[index] = choice; // 答えを上書きして覚える
      if (index + 1 < total) {
        showQuestion(index + 1);
      } else {
        showEnd();
      }
    });
    choicesBox.appendChild(button);
  });

  showScreen("question");
}

// 3問目のあと: diagnosis.js に計算させて、結果か相談案内を表示する
function showEnd() {
  const result = diagnose(answers);
  if (result.type === "consult") {
    showScreen("consult");
  } else {
    showResult(result);
  }
}

function formatNumber(n) {
  return n.toLocaleString("ja-JP");
}

function showResult(result) {
  const msg = SALON_DATA.messages;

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

// 「戻る」: Q1ならトップへ、Q2・Q3なら1つ前の質問へ
function goBack() {
  if (currentIndex === 0) {
    showScreen("top");
  } else {
    showQuestion(currentIndex - 1);
  }
}

// 答えを全部消して、Q1から始める
function startOver() {
  answers = [null, null, null];
  showQuestion(0);
}

// 最初に文章を入れて、ボタンの動作を設定する
document.getElementById("salon-name").textContent = SALON_DATA.salon.name;
document.getElementById("page-title").textContent = SALON_DATA.messages.topTitle;
document.getElementById("top-lead").textContent = SALON_DATA.messages.topLead;
document.getElementById("start-button").textContent = SALON_DATA.messages.startButton;
document.getElementById("menu-link").textContent = SALON_DATA.messages.menuLink;
document.getElementById("footer-text").textContent = SALON_DATA.messages.footer;

// 「診断をはじめる」は、前の答えが残っていれば消してから始める
document.getElementById("start-button").addEventListener("click", startOver);
document.getElementById("back-button").addEventListener("click", goBack);
// 結果画面・相談案内画面の文章とボタン
const msg = SALON_DATA.messages;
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

function backToLastQuestion() {
  showQuestion(SALON_DATA.questions.length - 1);
}
document.getElementById("result-back-button").addEventListener("click", backToLastQuestion);
document.getElementById("consult-back-button").addEventListener("click", backToLastQuestion);
document.getElementById("result-retry-button").addEventListener("click", startOver);
document.getElementById("consult-top-button").addEventListener("click", function () {
  showScreen("top");
});

showScreen("top");
