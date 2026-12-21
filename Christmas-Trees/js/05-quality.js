
(function(){
  var TA = window.__TREE_ACTIONS__;
  if(!TA || typeof TA.setQuality !== 'function') return;

  // ---- 设备能力检测 ----
  function detectGPU(){
    try{
      var c=document.createElement('canvas'), gl=c.getContext('webgl')||c.getContext('experimental-webgl');
      if(!gl) return 'none';
      var ext=gl.getExtension('WEBGL_debug_renderer_info');
      var r=ext?gl.getParameter(ext.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
      gl.getExtension('WEBGL_lose_context')&&gl.getExtension('WEBGL_lose_context').loseContext();
      return String(r||'');
    }catch(e){ return ''; }
  }
  function deviceProfile(){
    var ua=navigator.userAgent||'';
    var mobile=/Android|iPhone|iPad|iPod|Mobile|Windows Phone/i.test(ua);
    var coarse=window.matchMedia&&matchMedia('(pointer:coarse)').matches;
    var cores=navigator.hardwareConcurrency||4;
    var mem=navigator.deviceMemory||0;            // GB（Chromium）
    var dpr=window.devicePixelRatio||1;
    var minSide=Math.min(window.innerWidth,window.innerHeight);
    var gpu=detectGPU();
    var weakGpu=/Mali-4|Mali-T6|Adreno \(TM\) [12345]\d\d|PowerVR SGX|Intel\(R\) HD Graphics [2345]\d{3}|SwiftShader|llvmpipe|Software/i.test(gpu);
    var strongGpu=/NVIDIA|GeForce|RTX|GTX|Radeon RX|Apple M[1-9]|Adreno \(TM\) [678]\d\d|Mali-G[78]/i.test(gpu);

    var score=0;
    score += cores>=8?3:cores>=6?2:cores>=4?1:-1;
    score += mem>=8?3:mem>=4?2:mem>=2?1:0;
    score += strongGpu?3:weakGpu?-3:0;
    score += mobile?-2:1;
    score += coarse?-1:0;
    score += minSide<420?-2:minSide<720?-1:1;
    score += dpr>2?-1:0;

    var url=new URLSearchParams(location.search).get('quality');
    var valid=['ultra','high','medium','low','battery'];
    if(url && valid.indexOf(url)>=0) return {level:url,forced:true,mobile:mobile,gpu:gpu,cores:cores,mem:mem,score:score};
    var level = 'medium';  // 默认中等（用户指定）；运行时 FPS 自适应仍会按需降档/回升
    return {level:level,forced:false,mobile:mobile,gpu:gpu,cores:cores,mem:mem,score:score};
  }

  // ---- 应用档位 ----
  var info=deviceProfile();
  var LABEL={ultra:'极致',high:'高',medium:'中',low:'低',battery:'省电'};
  var dynScale=1;  // FPS 动态调整系数
  function apply(level,scale){
    dynScale=scale||1;
    var st=TA.setQuality(level,{prScale:dynScale,bloomScale:Math.max(.6,dynScale)});
    var b=document.getElementById('quality-badge');
    if(b) b.innerHTML='⚙ 画质 <b>'+(LABEL[level]||level)+'</b> · '+(st?st.pr:'?')+'x';
    document.body.setAttribute('data-quality',level);
  }
  apply(info.level,1);
  console.info('[adaptive] device=',JSON.stringify(info));

  // 手机布局标记
  function markMobile(){
    document.body.classList.toggle('is-mobile', info.mobile || window.innerWidth<=720);
  }
  markMobile();
  window.addEventListener('resize',markMobile);

  // ---- 指示/切换按钮 ----
  var badge=document.createElement('div');
  badge.id='quality-badge'; badge.title='点击手动切换画质档位';
  badge.innerHTML='⚙ 画质 <b>'+(LABEL[info.level]||info.level)+'</b>';
  document.body.appendChild(badge);
  var order=['ultra','high','medium','low','battery'];
  var cur=order.indexOf(info.level); if(cur<0)cur=1;
  badge.addEventListener('click',function(){
    cur=(cur+1)%order.length;
    info.forced=true; apply(order[cur],1);
    try{localStorage.setItem('xmas-quality',order[cur])}catch(e){}
  });
  // 记住手动选择
  try{
    var saved=localStorage.getItem('xmas-quality');
    if(saved && order.indexOf(saved)>=0 && !info.forced){ cur=order.indexOf(saved); apply(saved,1); }
  }catch(e){}
  apply(order[cur],1);

  // ---- 运行时 FPS 自适应（仅非手动档位） ----
  var frames=0, last=performance.now(), lowStreak=0, highStreak=0, checkGap=0;
  function loop(now){
    frames++; checkGap++;
    var dt=now-last;
    if(dt>=2000){
      var fps=frames*1000/dt; frames=0; last=now;
      if(!info.forced){
        if(fps<26){ lowStreak++; highStreak=0; }
        else if(fps>52){ highStreak++; lowStreak=0; }
        else { lowStreak=0; highStreak=0; }
        if(lowStreak>=2 && order.indexOf(info.level)<order.length-1){
          info.level=order[order.indexOf(info.level)+1];
          dynScale=Math.max(.6,dynScale-.15);
          apply(info.level,dynScale); lowStreak=0;
          console.info('[adaptive] 帧率偏低，降至',info.level,'fps=',fps.toFixed(1));
        } else if(highStreak>=4 && order.indexOf(info.level)>0 && dynScale<1){
          dynScale=Math.min(1,dynScale+.1);
          apply(info.level,dynScale); highStreak=0;
          console.info('[adaptive] 帧率良好，回升至',info.level,'scale=',dynScale.toFixed(2));
        }
      }
    }
    requestAnimationFrame(loop);
  }
  requestAnimationFrame(loop);
})();
