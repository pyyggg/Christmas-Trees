
/* V36: WebGL 兼容检测 + 加载页看门狗（防止微信内置浏览器卡在转圈） */
(function(){
  function _show(msg){
    if(document.readyState==='loading'){ document.addEventListener('DOMContentLoaded',function(){ showFatal(msg); },{once:true}); }
    else showFatal(msg);
  }
  function showFatal(msg){
    var l=document.getElementById('loader');
    if(l){
      var text=l.querySelector('.loader-text');
      if(text){ text.innerHTML=msg; text.style.cssText='max-width:80%;text-align:center;line-height:1.8;font-size:13px;color:#d4af37'; }
      var sp=l.querySelector('.spinner'); if(sp) sp.style.display='none';
      // 8 秒后自动淡出，避免永久遮挡
      setTimeout(function(){ l.style.opacity='0'; setTimeout(function(){ l.remove(); },800); }, 8000);
    }
  }
  function webglOK(){
    try{
      var c=document.createElement('canvas');
      var gl=c.getContext('webgl2')||c.getContext('webgl')||c.getContext('experimental-webgl');
      if(!gl) return false;
      // 主动释放
      var lose=gl.getExtension('WEBGL_lose_context'); if(lose) lose.loseContext();
      return true;
    }catch(e){ return false; }
  }
  if(!webglOK()){
    // 尽早拦截：主脚本的 WebGLRenderer 会抛错，这里先给出说明
    window.__WEBGL_UNAVAILABLE__=true;
    _show('当前浏览器不支持 WebGL，无法显示 3D 圣诞树。<br>请在系统浏览器（Chrome / Safari / Edge）打开，或开启浏览器硬件加速后重试。');
  }
  // 看门狗：若主脚本初始化异常导致 loader 一直存在，兜底隐藏
  setTimeout(function(){
    var l=document.getElementById('loader');
    if(l && l.style.opacity!=='0'){
      _show('加载较慢或浏览器兼容性问题。<br>建议用系统浏览器打开，或开启硬件加速后重试。');
    }
  }, 12000);
})();
