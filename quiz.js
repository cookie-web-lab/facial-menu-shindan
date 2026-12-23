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
  end: document.getElementById("screen-temp-end"),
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
        showTempEnd();
      }
    });
    choicesBox.appendChild(button);
  });

  showScreen("question");
}

// 仮の終了画面(段階3で結果画面に置き換える)
function showTempEnd() {
  const list = document.getElementById("answer-list");
  list.innerHTML = "";
  SALON_DATA.questions.forEach(function (question, i) {
    const li = document.createElement("li");
    li.textContent = "Q" + (i + 1) + ": " + answers[i].label;
    list.appendChild(li);
  });
  showScreen("end");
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
document.getElementById("temp-back-button").addEventListener("click", function () {
  showQuestion(SALON_DATA.questions.length - 1);
});
document.getElementById("retry-button").addEventListener("click", startOver);
document.getElementById("to-top-button").addEventListener("click", function () {
  showScreen("top");
});

showScreen("top");
