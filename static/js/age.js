// 年齢を、3桁のルーレットの目押しで入力するUI

const AGE_DIGITS = 3;     // 桁数
const AGE_SPEED = 100;    // 数字が変わる間隔（ミリ秒）。小さいほど難しい

let ageNumbers = [];      // 今表示している数字（左から順）
let ageStopped = 0;       // 左から何桁止めたか
let ageTimer = null;      // setIntervalの番号

const ageBox = document.getElementById('age-ui');

// 数字を置く場所を桁数分だけ作る
const ageCells = [];
for (let i = 0; i < AGE_DIGITS; i++) {
  const cell = document.createElement('span');
  cell.className = 'age-cell';
  ageBox.appendChild(cell);
  ageCells.push(cell);
}

// 「止める」ボタンを作る
const ageButton = document.createElement('button');
ageButton.type = 'button';
ageButton.className = 'age-button';
ageButton.textContent = '止める';
ageButton.addEventListener('click', stopAge);
ageBox.appendChild(ageButton);

// 今の数字を画面に出す
function showAge() {
  for (let i = 0; i < AGE_DIGITS; i++) {
    ageCells[i].textContent = ageNumbers[i];
    ageCells[i].classList.toggle('age-stopped', i < ageStopped);
  }
}

// まだ止まっていない桁の数字を1つ進める（9の次は0）
function spinAge() {
  for (let i = ageStopped; i < AGE_DIGITS; i++) {
    ageNumbers[i] = (ageNumbers[i] + 1) % 10;
  }
  showAge();
}

// 回っている桁のうち、一番左を止める
function stopAge() {
  ageStopped++;
  if (ageStopped === AGE_DIGITS) {
    clearInterval(ageTimer);
    ageButton.disabled = true;
  }
  showAge();
}

// 値を渡す：全部止まっていれば "020" のような文字、まだなら空文字
function getAge() {
  if (ageStopped < AGE_DIGITS) {
    return '';
  }
  return ageNumbers.join('');
}

// 空に戻す：3桁とも、また最初から回す
function resetAge() {
  clearInterval(ageTimer);
  ageNumbers = Array(AGE_DIGITS).fill(0);
  ageStopped = 0;
  ageButton.disabled = false;
  showAge();
  ageTimer = setInterval(spinAge, AGE_SPEED);
}

resetAge();
