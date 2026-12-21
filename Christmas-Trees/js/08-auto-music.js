/*
 * 08-auto-music.js —— 自定义背景音乐版
 * 用 Music/M5000036gJFm3xaFEA.mp3 替换主程序内嵌的 Web Audio 合成旋律。
 * 不改压缩后的 02-app.js：在 capture 阶段拦截 sound-btn 点击，阻止原 Qg() 合成器启动。
 */
(function () {
  'use strict';
  if (window.__AUTO_MUSIC__) return;
  window.__AUTO_MUSIC__ = true;

  var SRC = 'Music/M5000036gJFm3xaFEA.mp3';
  var btn = document.getElementById('sound-btn');
  if (!btn) return;

  var audio = new Audio();
  audio.src = SRC;
  audio.loop = true;
  audio.preload = 'auto';
  audio.volume = 0.75;
  audio.setAttribute('playsinline', '');
  try { audio.load(); } catch (e) {}

  var playing = false;
  var userStopped = false;
  var started = false;

  function setState(on) {
    playing = on;
    btn.textContent = on ? '♫ 音乐' : '♪ 音乐';
    btn.setAttribute('aria-pressed', String(on));
  }

  function on() {
    if (playing) return;
    var p = audio.play();
    if (p && typeof p.then === 'function') {
      p.then(function () { setState(true); })
       .catch(function (err) {
         console.warn('[custom-music] 播放失败（需用户手势）', err);
         setState(false);
       });
    } else {
      setState(true);
    }
  }

  function off() {
    audio.pause();
    setState(false);
  }

  function toggle() {
    if (playing) { off(); userStopped = true; }
    else { on(); userStopped = false; }
  }

  // 拦截按钮点击：阻止主程序 Qg() 的合成旋律，改为控制 MP3
  document.addEventListener('click', function (e) {
    if (!e.target || !e.target.closest || !e.target.closest('#sound-btn')) return;
    e.stopPropagation();
    e.preventDefault();
    toggle();
  }, true);

  // 首次真实用户交互后自动播放（浏览器要求用户手势）
  function tryAuto() {
    if (started || userStopped) return;
    started = true;
    on();
    document.removeEventListener('pointerdown', tryAuto, true);
    document.removeEventListener('keydown', tryAuto, true);
  }
  document.addEventListener('pointerdown', tryAuto, true);
  document.addEventListener('keydown', tryAuto, true);

  // 暴露给其他模块（自动播放/诊断用）
  window.__CUSTOM_MUSIC__ = {
    on: on, off: off, toggle: toggle,
    isPlaying: function () { return playing; },
    src: SRC
  };

  setState(false);
})();
