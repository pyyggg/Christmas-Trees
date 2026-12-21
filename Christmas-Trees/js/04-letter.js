
(function(){
  var KEY='shiguang-christmas-letter-v2';
  var DEFAULT='1. 圣诞的星光慢慢落下，愿平安与欢喜常伴你左右。\n2. 愿圣诞老人捎来温柔，所有期待都在这个冬天如愿。\n3. 灯火暖冬，喜乐如常，祝你圣诞安康，万事顺心。\n4. 把烦恼留在过去，借着圣诞的暖意，奔赴下一场美好。\n5. 愿每一盏圣诞灯，都照亮你前行的路，温暖你的日常。\n6. 冬日有暖阳，圣诞有惊喜，愿你被世界温柔以待。\n7. 平安是最好的礼物，快乐是长久的陪伴，圣诞快乐。\n8. 愿雪花捎去我的问候，愿美好不期而遇，岁岁无忧。\n9. 圣诞不一定要盛大，平安自在，便是最好的光景。\n10. 愿往后日子，暖意常在，好运常在，圣诞喜乐。\n11. 圣诞钟声响起，愿所有辛苦都有回报，所有心愿慢慢开花。\n\n—— 圣诞老人';
  var box=document.getElementById('xmas-letter');
  var body=document.getElementById('letter-body');
  var editBtn=document.getElementById('letter-edit');
  var resetBtn=document.getElementById('letter-reset');
  var closeBtn=document.getElementById('letter-close');
  if(!box||!body) return;
  var editing=false, saveTimer=null;

  function load(){ try{ return localStorage.getItem(KEY)||DEFAULT; }catch(e){ return DEFAULT; } }
  function save(){ try{ localStorage.setItem(KEY, body.innerText); }catch(e){} }
  function setText(t){ body.innerText=t; }

  function openLetter(){
    setText(load());
    editing=false; body.classList.remove('editing'); body.setAttribute('contenteditable','false');
    editBtn.textContent='✎ 修改内容'; editBtn.classList.add('primary');
    box.hidden=false;
    requestAnimationFrame(function(){ requestAnimationFrame(function(){ box.classList.add('open'); }); });
  }
  function closeLetter(){
    box.classList.remove('open');
    if(editing){ editing=false; body.classList.remove('editing'); body.setAttribute('contenteditable','false'); save(); }
    setTimeout(function(){ box.hidden=true; }, 520);
  }
  function toggleEdit(){
    editing=!editing;
    if(editing){
      body.setAttribute('contenteditable','true'); body.classList.add('editing'); body.focus();
      editBtn.textContent='✓ 完成'; editBtn.classList.remove('primary');
    }else{
      body.setAttribute('contenteditable','false'); body.classList.remove('editing');
      editBtn.textContent='✎ 修改内容'; editBtn.classList.add('primary'); save();
    }
  }

  editBtn.addEventListener('click',toggleEdit);
  resetBtn.addEventListener('click',function(){
    setText(DEFAULT); save();
  });
  closeBtn.addEventListener('click',closeLetter);
  box.addEventListener('click',function(e){ if(e.target===box) closeLetter(); });
  body.addEventListener('input',function(){
    clearTimeout(saveTimer); saveTimer=setTimeout(save,400);
  });

  // 礼物动画结束（isGiftActive 由 true 变 false）后自动弹信
  var prev=false;
  // 持续监听送礼动画结束（下降沿），每次送礼都会弹信，不再只触发一次
  setInterval(function(){
    var active=false;
    try{ active=!!(window.__TREE_ACTIONS__ && window.__TREE_ACTIONS__.isGiftActive()); }catch(e){}
    if(prev && !active && !box.classList.contains('open')){ setTimeout(openLetter, 500); }
    prev=active;
  }, 160);

  // L 键随时打开信（输入框内不触发）
  window.addEventListener('keydown',function(e){
    if(e.key && e.key.toLowerCase()==='l' && !box.classList.contains('open')){
      var t=e.target, tag=t&&t.tagName;
      if(tag==='INPUT'||tag==='TEXTAREA'||(t&&t.isContentEditable)) return;
      openLetter();
    }
  });

  window.__XMAS_LETTER__={open:openLetter,close:closeLetter};
})();
