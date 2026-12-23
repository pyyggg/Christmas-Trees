/*
 * 11-landscape-button.js —— 顶部「横屏 / 竖屏」切换按钮
 * 尝试 requestFullscreen + screen.orientation.lock；
 * 微信/抖音等内置浏览器不支持自动旋转时，弹出明确提示让用户手动旋转。
 */
(function () {
  'use strict';

  var btn = document.getElementById('landscape-btn');
  var hint = document.getElementById('landscape-hint');
  var close = document.getElementById('landscape-hint-close');
  if (!btn) return;

  var pendingTarget = null; // 'landscape' | 'portrait'

  function isLandscape() {
    return window.innerWidth > window.innerHeight;
  }

  function updateLabel() {
    var ls = isLandscape();
    btn.textContent = ls ? '⤡ 竖屏' : '⤢ 横屏';
    btn.setAttribute('aria-pressed', String(ls));
  }

  function toast(msg) {
    var t = document.createElement('div');
    t.className = 'orientation-toast';
    t.textContent = msg;
    document.body.appendChild(t);
    setTimeout(function () { t.classList.add('fade'); }, 2000);
    setTimeout(function () { if (t.parentNode) t.parentNode.removeChild(t); }, 2700);
  }

  function showHint() {
    if (!hint) return;
    var textEl = hint.querySelector('.rotate-text');
    if (textEl) {
      textEl.innerHTML = (pendingTarget === 'portrait'
        ? '请旋转设备至竖屏'
        : '请旋转设备至横屏') +
        '<br><span>当前浏览器不支持自动旋转，手动旋转即可获得完整体验</span>';
    }
    hint.hidden = false;
  }

  function hideHint() {
    if (hint) hint.hidden = true;
  }

  function requestFull() {
    var el = document.documentElement;
    if (document.fullscreenElement || document.webkitFullscreenElement) {
      return Promise.resolve();
    }
    var fn = el.requestFullscreen || el.webkitRequestFullscreen || el.msRequestFullscreen;
    if (!fn) return Promise.reject(new Error('fullscreen unsupported'));
    try { return fn.call(el); } catch (e) { return Promise.reject(e); }
  }

  function lockOrientation(dir) {
    var so = screen.orientation;
    if (so && typeof so.lock === 'function') {
      try { return so.lock(dir); } catch (e) { return Promise.reject(e); }
    }
    return Promise.reject(new Error('orientation lock unsupported'));
  }

  function isMobileTouch() {
    var coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
    var touch = 'ontouchstart' in window || (navigator.maxTouchPoints || 0) > 0;
    return !!(coarse || touch) && Math.min(window.innerWidth, window.innerHeight) < 900;
  }

  btn.addEventListener('click', function () {
    pendingTarget = isLandscape() ? 'portrait' : 'landscape';
    var mobile = isMobileTouch();

    // 桌面浏览器：本就是横向宽屏，只需切换全屏，不弹「旋转设备」遮罩
    if (!mobile) {
      requestFull()
        .then(function () { hideHint(); toast('已切换全屏 · 横屏布局已适配'); })
        .catch(function () { hideHint(); toast('浏览器不支持全屏，可直接拖拽边缘调整窗口'); });
      pendingTarget = null;
      return;
    }

    // 移动触屏：尝试全屏 + 锁方向；微信/抖音普遍不支持自动旋转，提示手动旋转
    requestFull()
      .then(function () { return lockOrientation(pendingTarget); })
      .then(function () {
        hideHint();
        toast(pendingTarget === 'landscape' ? '已进入横屏' : '已恢复竖屏');
        pendingTarget = null;
      })
      .catch(function () {
        showHint();
        toast('请手动旋转设备到' + (pendingTarget === 'landscape' ? '横屏' : '竖屏'));
      });
  });

  function onOrientationChange() {
    setTimeout(function () {
      updateLabel();
      if (pendingTarget &&
          ((pendingTarget === 'landscape' && isLandscape()) ||
           (pendingTarget === 'portrait' && !isLandscape()))) {
        hideHint();
        pendingTarget = null;
      }
    }, 100);
    setTimeout(updateLabel, 550);
  }

  window.addEventListener('resize', onOrientationChange, { passive: true });
  window.addEventListener('orientationchange', onOrientationChange, { passive: true });
  if (close) {
    close.addEventListener('click', function () {
      hideHint();
      pendingTarget = null;
    });
  }

  updateLabel();
})();
