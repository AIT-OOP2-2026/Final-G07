// UIをわざと使いにくくする仕掛け（急かす表示・上から出るウィンドウ・確認のチェック）
// game.js から呼ばれる。見た目は bad.css

// --- 急かす表示 ---

const RANK_DOWN_MS = 2000;     // 「上位◯%」が1つ下がる間隔（ミリ秒）
const RANK_WORST = 99;         // ここまで下がったら止める
const MESSAGE_CHANGE_MS = 6000; // メッセージを変える間隔（ミリ秒）
const POPUP_SECONDS = 30;      // 上からウィンドウが出る間隔（秒）

// 人を焦らせるメッセージ。「上位◯%」も含めて、内容は全部うそ
const HURRY_MESSAGES = [
    "早くしましょう！",
    "順位がどんどん下がっています！",
    "ほかの人は、もう送信しました",
    "本当に、そのペースで大丈夫ですか？",
];

const hurryRank = document.getElementById("hurry-rank");
const hurryMessage = document.getElementById("hurry-message");
const popup = document.getElementById("popup");
let hurryTimers = [];

const showHurryMessage = () => {
    const number = Math.floor(Math.random() * HURRY_MESSAGES.length);
    hurryMessage.textContent = HURRY_MESSAGES[number];
};

const startHurry = () => {
    let rank = 1;
    let seconds = 0;
    hurryRank.textContent = rank;
    showHurryMessage();

    const rankDown = () => {
        rank = Math.min(rank + 1, RANK_WORST);
        hurryRank.textContent = rank;
    };
    // OKを押すまで、ほかの操作はできない。タイマーは止まらない
    const showPopup = () => {
        seconds += POPUP_SECONDS;
        document.getElementById("popup-message").textContent =
            `${seconds}秒経ちました。大丈夫ですか？`;
        popup.hidden = false;
    };
    hurryTimers = [
        setInterval(rankDown, RANK_DOWN_MS),
        setInterval(showHurryMessage, MESSAGE_CHANGE_MS),
        setInterval(showPopup, POPUP_SECONDS * 1000),
    ];
};

const stopHurry = () => {
    hurryTimers.forEach((timer) => clearInterval(timer));
    document.getElementById("hurry").hidden = true;
    popup.hidden = true;
};

document.getElementById("popup-ok").addEventListener("click", () => {
    popup.hidden = true;
});

// --- 確認のチェック ---

const NEEDED_COUNT = 3; // 付けないと進めないチェックの数

// 付けないと進めないチェック（この中から NEEDED_COUNT 個出る）
const NEEDED_CHECKS = [
    "入力した内容に間違いがないことを確認しました",
    "前の画面に戻れないことに同意します",
    "急いでいることに同意します",
    "お題をよく見たことを確認しました",
    "確認したことを確認しました",
];

// 付けると入力が全部消えるチェック（この中から1個だけ混ざる）
const TRAP_CHECKS = [
    "入力した内容をリセットすることに同意します",
    "ここにチェックを付けると、入力がリセットされます",
    "最初の画面からやり直すことを確認しました",
];

const checksArea = document.getElementById("checks");

// 配列をランダムな順番に並べ替えて返す（元の配列は変えない）
const shuffle = (items) => {
    const result = [...items];
    for (let i = result.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [result[i], result[j]] = [result[j], result[i]];
    }
    return result;
};

// チェックを1つ作る。needed が true なら、付けないと進めないチェック
const makeCheck = (text, needed) => {
    const label = document.createElement("label");
    label.className = "bad-check";
    const input = document.createElement("input");
    input.type = "checkbox";
    input.dataset.needed = needed;
    label.append(input, text);
    return label;
};

// チェックを4つ、ランダムな順番で出す。はずれを付けたら onTrap を呼ぶ
const showChecks = (onTrap) => {
    const needed = shuffle(NEEDED_CHECKS)
        .slice(0, NEEDED_COUNT)
        .map((text) => makeCheck(text, true));
    const trap = makeCheck(shuffle(TRAP_CHECKS)[0], false);
    trap.addEventListener("change", onTrap);
    checksArea.replaceChildren(...shuffle([...needed, trap]));
};

// 必要なチェックが全部付いているか
const isAllChecked = () =>
    [...checksArea.querySelectorAll('[data-needed="true"]')].every((input) => input.checked);
