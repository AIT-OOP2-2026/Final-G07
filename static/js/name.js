// 名前入力UI（並びがバラバラの50音表）
// 置き場所: #name-ui / 値を渡す: getName() / 空に戻す: resetName()
(function () {
  "use strict";

  // 基本46文字 + 変換ボタン3つ + 伸ばし棒 = 50個
  var KEYS = (
    "あいうえお" +
    "かきくけこ" +
    "さしすせそ" +
    "たちつてと" +
    "なにぬねの" +
    "はひふへほ" +
    "まみむめも" +
    "やゆよ" +
    "らりるれろ" +
    "わをん"
  ).split("");
  KEYS.push("小", "゛", "゜", "ー");

  // 「小」ボタン: 直前の文字を小さくする（もう一度押すと戻る）
  var SMALL = {
    "あ": "ぁ", "い": "ぃ", "う": "ぅ", "え": "ぇ", "お": "ぉ",
    "つ": "っ", "や": "ゃ", "ゆ": "ゅ", "よ": "ょ", "わ": "ゎ",
    "ぁ": "あ", "ぃ": "い", "ぅ": "う", "ぇ": "え", "ぉ": "お",
    "っ": "つ", "ゃ": "や", "ゅ": "ゆ", "ょ": "よ", "ゎ": "わ"
  };

  // 「゛」ボタン: 直前の文字に濁点をつける（もう一度押すと外れる）
  var DAKUTEN = {
    "か": "が", "き": "ぎ", "く": "ぐ", "け": "げ", "こ": "ご",
    "さ": "ざ", "し": "じ", "す": "ず", "せ": "ぜ", "そ": "ぞ",
    "た": "だ", "ち": "ぢ", "つ": "づ", "て": "で", "と": "ど",
    "は": "ば", "ひ": "び", "ふ": "ぶ", "へ": "べ", "ほ": "ぼ",
    "う": "ゔ",
    "ぱ": "ば", "ぴ": "び", "ぷ": "ぶ", "ぺ": "べ", "ぽ": "ぼ"
  };
  var DAKUTEN_OFF = {
    "が": "か", "ぎ": "き", "ぐ": "く", "げ": "け", "ご": "こ",
    "ざ": "さ", "じ": "し", "ず": "す", "ぜ": "せ", "ぞ": "そ",
    "だ": "た", "ぢ": "ち", "づ": "つ", "で": "て", "ど": "と",
    "ば": "は", "び": "ひ", "ぶ": "ふ", "べ": "へ", "ぼ": "ほ",
    "ゔ": "う"
  };

  // 「゜」ボタン: 直前の文字に半濁点をつける（もう一度押すと外れる）
  var HANDAKUTEN = {
    "は": "ぱ", "ひ": "ぴ", "ふ": "ぷ", "へ": "ぺ", "ほ": "ぽ",
    "ば": "ぱ", "び": "ぴ", "ぶ": "ぷ", "べ": "ぺ", "ぼ": "ぽ"
  };
  var HANDAKUTEN_OFF = {
    "ぱ": "は", "ぴ": "ひ", "ぷ": "ふ", "ぺ": "へ", "ぽ": "ほ"
  };

  var MAX_LENGTH = 20;

  var value = "";
  var display = null;
  var grid = null;
  var initialized = false;

  function shuffledKeys() {
    var keys = KEYS.slice();
    for (var i = keys.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = keys[i];
      keys[i] = keys[j];
      keys[j] = tmp;
    }
    return keys;
  }

  function renderDisplay() {
    if (display) {
      display.textContent = value;
    }
  }

  function renderGrid() {
    if (!grid) {
      return;
    }
    grid.innerHTML = "";
    shuffledKeys().forEach(function (key) {
      var button = document.createElement("button");
      button.type = "button";
      button.className = "name-key";
      button.textContent = key;
      button.addEventListener("click", function () {
        pressKey(key);
        button.blur();
      });
      grid.appendChild(button);
    });
  }

  function convertLastChar(map, mapOff) {
    if (value.length === 0) {
      return;
    }
    var last = value.charAt(value.length - 1);
    var converted = map[last] || mapOff[last];
    if (converted) {
      value = value.slice(0, -1) + converted;
    }
  }

  function pressKey(key) {
    if (key === "小") {
      convertLastChar(SMALL, {});
    } else if (key === "゛") {
      convertLastChar(DAKUTEN, DAKUTEN_OFF);
    } else if (key === "゜") {
      convertLastChar(HANDAKUTEN, HANDAKUTEN_OFF);
    } else if (value.length < MAX_LENGTH) {
      value += key;
    }
    renderDisplay();
    // 1文字押すたびに、表の並びをシャッフルし直す
    renderGrid();
  }

  function init() {
    if (initialized) {
      return;
    }
    var container = document.getElementById("name-ui");
    if (!container) {
      return;
    }
    container.classList.add("name-root");
    container.innerHTML = "";

    display = document.createElement("div");
    display.className = "name-display";
    display.setAttribute("aria-live", "polite");
    container.appendChild(display);

    grid = document.createElement("div");
    grid.className = "name-grid";
    container.appendChild(grid);

    initialized = true;
    renderDisplay();
    renderGrid();
  }

  // ゲーム側が呼ぶ関数
  window.getName = function () {
    return value;
  };

  window.resetName = function () {
    value = "";
    init();
    renderDisplay();
    renderGrid();
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();