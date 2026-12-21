
(function(){
  var wrap=document.getElementById('webcam-wrapper');
  var cb=document.getElementById('s-showCam');
  if(!wrap) return;
  // 默认隐藏摄像头预览（手势默认关闭）
  wrap.style.display='none';
  if(cb){
    try{ var saved=localStorage.getItem('xmas-showcam'); if(saved==='1') cb.checked=true; }catch(e){}
    function apply(){
      wrap.style.display = cb.checked ? '' : 'none';
      try{ localStorage.setItem('xmas-showcam', cb.checked?'1':'0'); }catch(e){}
    }
    cb.addEventListener('change',apply);
    apply();
  }
  // 当手势开启且摄像头加载成功显示预览时，若开关为关则继续隐藏
  var obs=new MutationObserver(function(){ if(cb&&!cb.checked&&wrap.style.display!=='none') wrap.style.display='none'; });
  obs.observe(wrap,{attributes:true,attributeFilter:['style']});
})();
