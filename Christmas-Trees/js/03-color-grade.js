
(function(){
  var LABELS={'香槟金':'champagne','极光蓝':'aurora','圣诞红':'crimson'};
  function applyGrade(k){
    var g = LABELS[k] || k || 'champagne';
    if(document.body.getAttribute('data-grade')!==g) document.body.setAttribute('data-grade',g);
  }
  function wrapApplyTheme(){
    var TA=window.__TREE_ACTIONS__;
    if(TA && typeof TA.applyTheme==='function' && !TA.__gradeWrapped){
      var _a=TA.applyTheme;
      TA.applyTheme=function(k){ var r=_a.apply(this,arguments); try{applyGrade(k)}catch(e){} return r; };
      TA.__gradeWrapped=true;
    }
  }
  function syncFromBtn(){
    var b=document.getElementById('theme-btn');
    if(!b) return;
    var t=b.textContent||'';
    applyGrade(t.indexOf('极光')>=0?'aurora':t.indexOf('圣诞红')>=0?'crimson':'champagne');
  }
  function init(){
    var b=document.getElementById('theme-btn');
    if(b && window.MutationObserver){
      try{ new MutationObserver(syncFromBtn).observe(b,{childList:true,characterData:true,subtree:true}); }catch(e){}
    }
    syncFromBtn();
    wrapApplyTheme();
    var tries=0, timer=setInterval(function(){ wrapApplyTheme(); if(++tries>60) clearInterval(timer); },120);
  }
  if(document.readyState==='loading') document.addEventListener('DOMContentLoaded',init);
  else init();
})();
