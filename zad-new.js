/* تنبيه أول فتح: عودة «زاد الحافظ» بسلسلة جديدة، مع شرح القسم والخرائط */
(function(){
var D=document,K="mzadnew2";
function $(i){return D.getElementById(i)}
function seen(){try{return !!localStorage.getItem(K)}catch(e){return true}}
function shown(i){var e=$(i);return e&&!e.classList.contains("hide")}
function sec(i,t,p){return '<section><span>'+i+'</span><div><h3>'+t+'</h3><p>'+p+'</p></div></section>'}
function open(){
var s=D.createElement("style");s.textContent=".zn-ov{position:fixed;inset:0;z-index:100001;background:rgba(3,10,24,.8);display:flex;align-items:center;justify-content:center;padding:14px}.zn{direction:rtl;text-align:start;background:#0e2145;color:#eef4ff;border:2px solid #e9c977;border-radius:22px;width:100%;max-width:520px;max-height:90vh;overflow:auto;padding:20px}.zn h2{margin:0 0 6px;font-size:25px;line-height:1.6;color:#ffe9a0;text-align:center}.zn>p{font-size:18px;line-height:1.9;text-align:center;margin:0}.zn section{display:flex;gap:12px;margin-top:16px;padding-top:14px;border-top:1px solid #2b467c}.zn span{font-size:28px}.zn h3{margin:0;font-size:19px;color:#ffe9a0}.zn section p{margin:4px 0 0;font-size:17px;line-height:1.95}.zn button{display:block;width:100%;margin-top:14px;padding:14px;border-radius:14px;font-size:18px;font-weight:800;border:1.5px solid #e9c977;background:#e9c977;color:#2a1d00}.zn button+button{background:none;color:#ffe9a0}";D.head.appendChild(s);
var o=D.createElement("div");o.className="zn-ov";
o.innerHTML='<div class="zn" role="dialog" aria-modal="true" aria-label="عودة زاد الحافظ"><h2>🔔 «زاد الحافظ» عاد إلى العمل بسلسلة جديدة</h2><p>سلسلة «لذّة القرآن»: ست حلقات قصيرة تقرّبك من كتاب الله.</p>'+
sec("🎧","ما هذا القسم؟","قسم تسمع فيه حلقات بنمط القصص. كل حلقة مقسّمة إلى أقسام قصيرة، وبعد كل قسم أسئلة سهلة، ولكل إجابة صحيحة نجمة ⭐ مع شرح يوضّحها.")+
sec("🗺️","خريطة لذّة القرآن","هي الخريطة العامة: كل حلقة محطة على الطريق. أكمل أقسام الحلقة لتُفتح التي بعدها، واضغط المحطة لتدخلها.")+
sec("🚪","خريطة الحلقة","داخل كل حلقة طريق صاعد إلى باب الجنة، ويتقدّم رفيقك فيه بقدر إجاباتك الصحيحة.")+
sec("📝","زبدة الحلقة","عند إنهاء الحلقة تظهر لك نقاط تلخّصها، وتبقى محفوظة داخلها لترجع إليها وتتذكر.")+
'<button type="button">افتح زاد الحافظ</button><button type="button">لاحقًا</button></div>';
D.body.appendChild(o);
var b=o.querySelectorAll("button");
function close(){try{localStorage.setItem(K,"1");localStorage.setItem("mzad1","1")}catch(e){}o.remove()}
b[0].onclick=function(){close();var t=D.querySelector('nav button[data-t="how"]');if(t)t.click()};
b[1].onclick=close;b[0].focus();
}
var t=setInterval(function(){
if(seen()){clearInterval(t);return}
var m=$("mainWrap");
if(!m||m.classList.contains("hide")||shown("setup")||shown("intro")||shown("onb")||(window.MTourPending&&window.MTourPending())||D.querySelector(".sf-pl,.mq.on,.dwd.on"))return;
clearInterval(t);open();
},400);
})();
