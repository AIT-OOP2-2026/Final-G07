// ゲーム全体の進行（お題・タイマー・画面の切り替え・送信・判定・リセット）

// テストモード（?test=1）のときは、お題もテスト用をもらう
const API_QUESTION = "/api/question" + window.location.search;
const API_SCORES = "/api/scores";
const RANKING_URL = "/ranking";
const TIMER_INTERVAL_MS = 10;
const MS_PER_SECOND = 1000;
const TIME_DIGITS = 2;
const ERROR_MESSAGE = "不備があります";
const CHECK_MESSAGE = "確認事項にチェックを付けてください";
const TRAP_MESSAGE = "同意いただいたので、入力をリセットしました";

// 入力画面の一覧（fields.pyの順番）。1つの要素が1画面
const screens = [...document.querySelectorAll(".game-input")];
// 入力項目のkeyの一覧（例：["name", "age", "phone"]）
const fieldKeys = screens.map((screen) => screen.dataset.key);

const elements = {
    timer: document.getElementById("timer"),
    question: document.getElementById("question"),
    inputArea: document.getElementById("input-area"),
    nextButton: document.getElementById("next-button"),
    cheatButton: document.getElementById("cheat-button"), // テストモードのときだけある
    submitButton: document.getElementById("submit-button"),
    resetButton: document.getElementById("reset-button"),
    message: document.getElementById("message"),
    clearArea: document.getElementById("clear-area"),
    clearTime: document.getElementById("clear-time"),
    scoreForm: document.getElementById("score-form"),
    nickname: document.getElementById("nickname"),
    scoreError: document.getElementById("score-error"),
};

const state = {
    question: null,
    startTime: 0,
    timerId: null,
    clearTimeMs: 0,
    currentScreen: 0, // 今表示している画面の番号（0から）
    cheatAnswers: {}, // 【テスト用】チートで入れた答え
};

// --- 各UIの呼び出し（まだ実装されていなくても動くようにする） ---

// 例：callUi("get", "name") は getName() を呼ぶ
const callUi = (action, key) => {
    const functionName = action + key[0].toUpperCase() + key.slice(1);
    const fn = window[functionName];
    return typeof fn === "function" ? fn() : "";
};

const getAnswer = (key) => state.cheatAnswers[key] ?? callUi("get", key);

// --- 画面の切り替え ---

// 指定した番号の入力画面だけを見せる。最後の画面だけ「次へ」が「送信」になる
const showScreen = (number) => {
    state.currentScreen = number;
    screens.forEach((screen, i) => {
        screen.hidden = i !== number;
    });
    const isLast = number === screens.length - 1;
    elements.nextButton.hidden = isLast;
    elements.submitButton.hidden = !isLast;
    showChecks(handleTrap);
};

// 全部の入力を消して、最初の画面に戻す
const resetAllInputs = () => {
    fieldKeys.forEach((key) => callUi("reset", key));
    state.cheatAnswers = {};
    showScreen(0);
};

// --- タイマー ---

const formatSeconds = (ms) => (ms / MS_PER_SECOND).toFixed(TIME_DIGITS);

const startTimer = () => {
    state.startTime = performance.now();
    state.timerId = setInterval(() => {
        elements.timer.textContent = formatSeconds(performance.now() - state.startTime);
    }, TIMER_INTERVAL_MS);
};

const stopTimer = () => {
    clearInterval(state.timerId);
    state.timerId = null;
    return Math.round(performance.now() - state.startTime);
};

// --- お題 ---

const fetchQuestion = async () => {
    const response = await fetch(API_QUESTION);
    if (!response.ok) {
        throw new Error(`お題の取得に失敗しました: ${response.status}`);
    }
    return response.json();
};

const showQuestion = (question) => {
    fieldKeys.forEach((key) => {
        document.getElementById(`question-${key}`).textContent = question[key];
    });
    elements.question.hidden = false;
};

// --- 判定 ---

const isAllCorrect = () =>
    fieldKeys.every((key) => getAnswer(key) === state.question[key]);

// --- イベント ---

// スタート画面から遷移してきたら、すぐにお題を出してタイマーを動かす
const startGame = async () => {
    state.question = await fetchQuestion();
    showQuestion(state.question);
    resetAllInputs();
    elements.message.textContent = "";
    startTimer();
    startHurry();
};

const goNext = () => {
    elements.message.textContent = "";
    showScreen(state.currentScreen + 1);
};

const handleNext = () => {
    if (!isAllChecked()) {
        elements.message.textContent = CHECK_MESSAGE;
        return;
    }
    goNext();
};

const handleSubmit = () => {
    if (!isAllChecked()) {
        elements.message.textContent = CHECK_MESSAGE;
        return;
    }
    if (isAllCorrect()) {
        state.clearTimeMs = stopTimer();
        stopHurry();
        elements.clearTime.textContent = formatSeconds(state.clearTimeMs);
        elements.inputArea.hidden = true;
        elements.clearArea.hidden = false;
        return;
    }
    // どこが違うかは教えない。入力は全部消えて最初の画面に戻るが、タイマーは止めない
    elements.message.textContent = ERROR_MESSAGE;
    resetAllInputs();
};

const handleReset = () => {
    elements.message.textContent = "";
    resetAllInputs();
};

// はずれのチェックを付けたとき。リセットと同じで、最初の画面に戻る
const handleTrap = () => {
    resetAllInputs();
    elements.message.textContent = TRAP_MESSAGE;
};

// 【テスト用】今の画面を正解にする。最後の画面でなければ次へ進む
const handleCheat = () => {
    const key = fieldKeys[state.currentScreen];
    state.cheatAnswers[key] = state.question[key];
    if (state.currentScreen < screens.length - 1) {
        goNext();
    } else {
        elements.message.textContent = "【テスト用】正解を入れました。チェックを付けて送信してください";
    }
};

const handleScoreSubmit = async (event) => {
    event.preventDefault();
    const response = await fetch(API_SCORES, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
            nickname: elements.nickname.value.trim(),
            time_ms: state.clearTimeMs,
        }),
    });
    if (!response.ok) {
        const { error } = await response.json();
        elements.scoreError.textContent = error;
        return;
    }
    window.location.href = RANKING_URL;
};

elements.nextButton.addEventListener("click", handleNext);
elements.submitButton.addEventListener("click", handleSubmit);
elements.resetButton.addEventListener("click", handleReset);
elements.scoreForm.addEventListener("submit", handleScoreSubmit);
elements.cheatButton?.addEventListener("click", handleCheat);

startGame();
