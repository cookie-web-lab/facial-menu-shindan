// data.js のデータを読んで、メニュー一覧の画面に並べるファイル。
// 料金や文章はここには書かず、すべて data.js から取ります。

// 11000 → "11,000" のように、3けたごとにカンマを付ける
function formatNumber(n) {
  return n.toLocaleString("ja-JP");
}

// 1つのカード(<li>)を作る。title, 右側に出す情報, 補足の文章のリスト
function createCard(title, detail, notes) {
  const li = document.createElement("li");
  li.className = "card";

  const h3 = document.createElement("h3");
  h3.textContent = title;
  li.appendChild(h3);

  const p = document.createElement("p");
  p.className = "card-detail";
  p.textContent = detail;
  li.appendChild(p);

  notes.forEach(function (text, i) {
    const note = document.createElement("p");
    // 1つ目(説明文)は普通に、2つ目以降(初回限定の案内)は注意書きの見た目にする
    note.className = i === 0 ? "card-note" : "card-note card-note-notice";
    note.textContent = text;
    li.appendChild(note);
  });

  return li;
}

function renderMenus() {
  const list = document.getElementById("menu-list");

  SALON_DATA.menus.forEach(function (menu) {
    const detail = menu.minutes + "分 / " + formatNumber(menu.price) + "円（税込）";
    const notes = [menu.reason];

    // 初回限定価格があるメニューだけ、案内を出す
    if (menu.firstTimePrice !== null) {
      notes.push(
        SALON_DATA.messages.firstTimeNotice.replace(
          "{price}",
          formatNumber(menu.firstTimePrice)
        )
      );
    }

    list.appendChild(createCard(menu.name, detail, notes));
  });
}

function renderOptions() {
  const list = document.getElementById("option-list");

  SALON_DATA.options.forEach(function (option) {
    if (!option.showInList) {
      return; // 「なし」は一覧に出さない
    }

    const time =
      option.minutes === null
        ? SALON_DATA.messages.minutesByConsult
        : "+" + option.minutes + "分";
    const detail = time + " / +" + formatNumber(option.price) + "円（税込）";

    list.appendChild(createCard(option.name, detail, []));
  });
}

document.getElementById("salon-name").textContent = SALON_DATA.salon.name;
document.getElementById("footer-text").textContent = SALON_DATA.messages.footer;
renderMenus();
renderOptions();
