
(function(){
  if(window.__AUTO_MUSIC__) return;
  window.__AUTO_MUSIC__ = true;
  var done = false, userStopped = false;
  // 用户手动关掉音乐后，记住不再自动开
  var sb = document.getElementById('sound-btn');
  if(sb){
    sb.addEventListener('click', function(){
      // 按钮从开(♫)变关(♪)说明用户主动关掉
      if(sb.textContent.indexOf('\u266A')>=0 && sb.getAttribute('aria-pressed')==='false') userStopped = true;
    });
  }
  function tryAuto(){
    if(done || userStopped) return;
    var b = document.getElementById('sound-btn');
    // 只在尚未开启时自动开
    if(b && b.getAttribute('aria-pressed')==='false'){
      b.click();           // 走原有 Qg() 逻辑，保证 UI 状态同步
      done = true;
      console.info('[auto-music] 已自动开启圣诞音乐');
      document.removeEventListener('pointerdown', tryAuto, true);
      document.removeEventListener('keydown', tryAuto, true);
    }
  }
  // 首次真实用户交互（点击/触摸/按键）后触发——浏览器要求用户手势才能播放音频
  document.addEventListener('pointerdown', tryAuto, true);
  document.addEventListener('keydown', tryAuto, true);
  // 兜底：若若干秒后无交互，尝试一次（部分浏览器允许）
  setTimeout(function(){ if(!done && !userStopped) tryAuto(); }, 1500);
})();
