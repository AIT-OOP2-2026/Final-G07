// 電話番号入力UI（黒電話のダイヤル）
// 置き場所: #phone-ui / 値を渡す: getPhone() / 空に戻す: resetPhone()
(function () {
  "use strict";

  var DIGITS = ["1", "2", "3", "4", "5", "6", "7", "8", "9", "0"];
  var STOP_ANGLE = 50; // 指止めの位置（度）
  var STEP_ANGLE = 27; // 数字1つ分の角度
  var MAX_LENGTH = 11;

  var value = "";
  var display = null;
  var dial = null;
  var wrap = null;
  var initialized = false;
  var busy = false; // ダイヤルが戻っている間は回せない
  var dragging = null; // { digit, lastAngle, maxRotation, rotation }
  var returnTimer = null;
  var generation = 0; // リセット後に古い登録が走らないようにする

  function digitAngle(index) {
    return STOP_ANGLE - STEP_ANGLE * (index + 1);
  }

  function maxRotation(index) {
    return STEP_ANGLE * (index + 1);
  }

  function formatDisplay() {
    if (value.length <= 3) {
      return value;
    }
    if (value.length <= 7) {
      return value.slice(0, 3) + "-" + value.slice(3);
    }
    return value.slice(0, 3) + "-" + value.slice(3, 7) + "-" + value.slice(7);
  }

  function renderDisplay() {
    if (display) {
      display.textContent = formatDisplay();
    }
  }

  function setRotation(degrees, durationMs) {
    if (!dial) {
      return;
    }
    dial.style.transition = durationMs
      ? "transform " + durationMs + "ms linear"
      : "none";
    dial.style.transform = "rotate(" + degrees + "deg)";
  }

  function pointerAngle(event) {
    var rect = wrap.getBoundingClientRect();
    var centerX = rect.left + rect.width / 2;
    var centerY = rect.top + rect.height / 2;
    return Math.atan2(event.clientY - centerY, event.clientX - centerX) * 180 / Math.PI;
  }

  function angleDelta(from, to) {
    var delta = to - from;
    while (delta > 180) {
      delta -= 360;
    }
    while (delta < -180) {
      delta += 360;
    }
    return delta;
  }

  function returnDial(fromRotation, digitToRegister) {
    var pulses = digitToRegister === "0" ? 10 : Number(digitToRegister || 1);
    var duration = digitToRegister
      ? 180 + pulses * 110
      : Math.max(120, fromRotation * 2);
    var gen = generation;
    busy = true;
    setRotation(0, duration);
    returnTimer = setTimeout(function () {
      if (gen !== generation) {
        return;
      }
      busy = false;
      returnTimer = null;
      if (digitToRegister && value.length < MAX_LENGTH) {
        value += digitToRegister;
        renderDisplay();
      }
    }, duration);
  }

  function onPointerDown(index) {
    return function (event) {
      if (busy || dragging || value.length >= MAX_LENGTH) {
        return;
      }
      event.preventDefault();
      dragging = {
        digit: DIGITS[index],
        lastAngle: pointerAngle(event),
        maxRotation: maxRotation(index),
        rotation: 0
      };
      if (event.currentTarget.setPointerCapture) {
        event.currentTarget.setPointerCapture(event.pointerId);
      }
    };
  }

  function onPointerMove(event) {
    if (!dragging) {
      return;
    }
    var angle = pointerAngle(event);
    var delta = angleDelta(dragging.lastAngle, angle);
    dragging.lastAngle = angle;
    dragging.rotation = Math.max(
      0,
      Math.min(dragging.maxRotation, dragging.rotation + delta)
    );
    setRotation(dragging.rotation, 0);
  }

  function onPointerUp() {
    if (!dragging) {
      return;
    }
    var finished = dragging;
    dragging = null;
    // 指止めまで回し切ったときだけ、その数字が入る
    if (finished.rotation >= finished.maxRotation - 8) {
      setRotation(finished.maxRotation, 0);
      returnDial(finished.maxRotation, finished.digit);
    } else {
      returnDial(finished.rotation, null);
    }
  }

  function init() {
    if (initialized) {
      return;
    }
    var container = document.getElementById("phone-ui");
    if (!container) {
      return;
    }
    container.classList.add("phone-root");
    container.innerHTML = "";

    display = document.createElement("div");
    display.className = "phone-display";
    display.setAttribute("aria-live", "polite");
    container.appendChild(display);

    wrap = document.createElement("div");
    wrap.className = "phone-dial-wrap";
    container.appendChild(wrap);

    dial = document.createElement("div");
    dial.className = "phone-dial";
    wrap.appendChild(dial);

    DIGITS.forEach(function (digit, index) {
      var angle = digitAngle(index) * Math.PI / 180;
      var hole = document.createElement("button");
      hole.type = "button";
      hole.className = "phone-hole";
      hole.textContent = digit;
      hole.style.left = (50 + 38 * Math.cos(angle)) + "%";
      hole.style.top = (50 + 38 * Math.sin(angle)) + "%";
      hole.addEventListener("pointerdown", onPointerDown(index));
      hole.addEventListener("pointermove", onPointerMove);
      hole.addEventListener("pointerup", onPointerUp);
      hole.addEventListener("pointercancel", onPointerUp);
      dial.appendChild(hole);
    });

    var center = document.createElement("div");
    center.className = "phone-center";
    center.textContent = "電話";
    wrap.appendChild(center);

    var stop = document.createElement("div");
    stop.className = "phone-stop";
    var stopAngle = STOP_ANGLE * Math.PI / 180;
    stop.style.left = (50 + 45 * Math.cos(stopAngle)) + "%";
    stop.style.top = (50 + 45 * Math.sin(stopAngle)) + "%";
    wrap.appendChild(stop);

    initialized = true;
    renderDisplay();
    setRotation(0, 0);
  }

  // ゲーム側が呼ぶ関数
  window.getPhone = function () {
    return value;
  };

  window.resetPhone = function () {
    generation += 1;
    if (returnTimer) {
      clearTimeout(returnTimer);
      returnTimer = null;
    }
    value = "";
    busy = false;
    dragging = null;
    init();
    renderDisplay();
    setRotation(0, 0);
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();