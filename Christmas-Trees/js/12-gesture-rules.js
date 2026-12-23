/*
 * 12-gesture-rules.js —— 手势控制时间规则
 *
 * 主程序 02-app.js 已把写死的 1400ms 改为读取 window.__GESTURE_COOLDOWN_MS__。
 * 这里给出默认值：两次手势触发之间至少冷却 3 秒，防止误触连发。
 *
 * 调整方式：
 *   1) 改下面的 DEFAULT_COOLDOWN_MS；
 *   2) 或在浏览器控制台运行时修改：window.__GESTURE_COOLDOWN_MS__ = 5000;
 *   3) 或用 window.__GESTURE_RULES__.setCooldown(5000)。
 *
 * 另外提供可见的摄像头/手势状态提示 __SHOW_GESTURE_TOAST__：
 * 主程序原本把提示写进 #status-info，而它位于失败时会被隐藏的摄像头预览框内，
 * 导致「开启手势」没有任何可见反馈。这里改为独立的固定位置提示条。
 */
(function () {
  'use strict';

  var DEFAULT_COOLDOWN_MS = 3000; // 3 秒

  window.__GESTURE_COOLDOWN_MS__ = DEFAULT_COOLDOWN_MS;

  // ---- 可见的手势/摄像头状态提示 ----
  var toast = null, lastMsg = '', hideTimer = null;
  function showToast(msg) {
    if (!msg || msg === lastMsg) return;
    lastMsg = msg;
    if (!toast) {
      toast = document.createElement('div');
      toast.id = 'gesture-status-toast';
      document.body.appendChild(toast);
    }
    toast.textContent = msg;
    toast.classList.add('show');
    if (hideTimer) clearTimeout(hideTimer);
    hideTimer = setTimeout(function () {
      toast.classList.remove('show');
      lastMsg = '';
    }, msg.indexOf('已开启') >= 0 ? 2600 : 4200);
  }
  window.__SHOW_GESTURE_TOAST__ = showToast;

  window.__GESTURE_RULES__ = {
    getCooldown: function () { return window.__GESTURE_COOLDOWN_MS__; },
    setCooldown: function (ms) {
      var n = Number(ms);
      if (!isFinite(n) || n < 500) n = DEFAULT_COOLDOWN_MS;
      window.__GESTURE_COOLDOWN_MS__ = n;
      return n;
    },
    // 重置翻图游标与手势状态（换一批照片时可调用）
    resetPhotoCursor: function () {
      window.__photoCursor = 0;
      window.__pinchHeld = false;
      window.__gestureModeLock = 0;
    },
    // 一键自检：在浏览器控制台执行 __GESTURE_RULES__.diagnose() 并把结果发我
    diagnose: function () {
      var mp = window.__MEDIAPIPE_INLINE__;
      var info = {
        version: '2026-12-23',
        protocol: location.protocol,
        hostname: location.hostname,
        secureContext: window.isSecureContext,
        hasMediaDevices: !!(navigator.mediaDevices && navigator.mediaDevices.getUserMedia),
        hasModelData: !!(mp && mp.blob && mp.blob.length > 1000),
        modelBlobLen: mp && mp.blob ? mp.blob.length : 0,
        hasWorker: typeof Worker !== 'undefined',
        hasDecompressionStream: typeof DecompressionStream !== 'undefined',
        inFullscreen: !!(document.fullscreenElement || document.webkitFullscreenElement),
        mpPartsReady: !!window.__mpParts,
        lastToast: toast ? toast.textContent : ''
      };
      console.info('[gesture-diagnose]', JSON.stringify(info, null, 2));
      return info;
    }
  };
})();
