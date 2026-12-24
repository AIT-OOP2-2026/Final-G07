// ゲーム全体の進行（お題・タイマー・送信・判定・リセット）

const API_QUESTION = "/api/question";
const API_SCORES = "/api/scores";
const RANKING_URL = "/ranking";
const TIMER_INTERVAL_MS = 10;
const MS_PER_SECOND = 1000;
const TIME_DIGITS = 2;
const ERROR_MESSAGE = "不備があります";

// 各UIの「値を渡す」「空に戻す」関数の名前
const UI_FIELDS = [
    { key: "name", getter: "getName", resetter: "resetName" },
    { key: "age", getter: "getAge", resetter: "resetAge" },
    { key: "phone", getter: "getPhone", resetter: "resetPhone" },
];

const elements = {
    timer: document.getElementById("timer"),
    question: document.getElementById("question"),
    questionName: document.getElementById("question-name"),
    questionAge: document.getElementById("question-age"),
    questionPhone: document.getElementById("question-phone"),
    inputArea: document.getElementById("input-area"),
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
};

// --- 各UIの呼び出し（まだ実装されていなくても動くようにする） ---

const callUi = (functionName) => {
    const fn = window[functionName];
    return typeof fn === "function" ? fn() : "";
};

const getAnswers = () =>
    Object.fromEntries(UI_FIELDS.map(({ key, getter }) => [key, callUi(getter)]));

const resetAllInputs = () => {
    UI_FIELDS.forEach(({ resetter }) => callUi(resetter));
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
    elements.questionName.textContent = question.name;
    elements.questionAge.textContent = question.age;
    elements.questionPhone.textContent = question.phone;
    elements.question.hidden = false;
};

// --- 判定 ---

const isCorrect = (question, answers) =>
    UI_FIELDS.every(({ key }) => question[key] === answers[key]);

// --- イベント ---

// スタート画面から遷移してきたら、すぐにお題を出してタイマーを動かす
const startGame = async () => {
    state.question = await fetchQuestion();
    showQuestion(state.question);
    resetAllInputs();
    elements.message.textContent = "";
    startTimer();
};

const handleSubmit = () => {
    if (isCorrect(state.question, getAnswers())) {
        state.clearTimeMs = stopTimer();
        elements.clearTime.textContent = formatSeconds(state.clearTimeMs);
        elements.inputArea.hidden = true;
        elements.clearArea.hidden = false;
        return;
    }
    // どこが違うかは教えない。入力は全部消えるがタイマーは止めない
    elements.message.textContent = ERROR_MESSAGE;
    resetAllInputs();
};

const handleReset = () => {
    elements.message.textContent = "";
    resetAllInputs();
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

elements.submitButton.addEventListener("click", handleSubmit);
elements.resetButton.addEventListener("click", handleReset);
elements.scoreForm.addEventListener("submit", handleScoreSubmit);

startGame();
