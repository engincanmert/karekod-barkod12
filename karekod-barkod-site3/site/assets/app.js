(function(){
var $=function(i){return document.getElementById(i)},mode=document.body.dataset.mode,cur=null;
var pre=$("preview"),err=$("err");
function qrPayload(){var t=$("qrType").value,v=function(i){return $(i).value.trim()},need=function(x,m){if(!x)throw new Error(m)};
if(t==="text"){var s=$("qrText").value;need(s,"Metin veya bağlantı girin.");return s}
if(t==="wifi"){need(v("wSsid"),"Ağ adını (SSID) girin.");var enc=$("wEnc").value,esc=function(x){return x.replace(/([\\;,:"])/g,"\\$1")};return"WIFI:T:"+enc+";S:"+esc(v("wSsid"))+";"+(enc==="nopass"?"":"P:"+esc($("wPass").value)+";")+($("wHid").checked?"H:true;":"")+";"}
if(t==="wa"){var d=v("waNum").replace(/\D/g,"");need(d,"Telefon numarasını ülke koduyla girin.");var m=$("waMsg").value.trim();return"https://wa.me/"+d+(m?"?text="+encodeURIComponent(m):"")}
if(t==="mail"){need(v("mTo"),"Alıcı e-posta adresini girin.");var p=[];if(v("mSub"))p.push("subject="+encodeURIComponent(v("mSub")));if($("mBody").value.trim())p.push("body="+encodeURIComponent($("mBody").value.trim()));return"mailto:"+v("mTo")+(p.length?"?"+p.join("&"):"")}
if(t==="tel"){var n=v("tNum").replace(/[^\d+]/g,"");need(n,"Telefon numarasını girin.");return"tel:"+n}
if(t==="vcard"){need(v("vName"),"Ad soyad girin.");var e=function(x){return x.replace(/([,;])/g,"\\$1")},L=["BEGIN:VCARD","VERSION:3.0","FN:"+e(v("vName"))];if(v("vOrg"))L.push("ORG:"+e(v("vOrg")));if(v("vTel"))L.push("TEL:"+v("vTel"));if(v("vMail"))L.push("EMAIL:"+v("vMail"));if(v("vUrl"))L.push("URL:"+v("vUrl"));L.push("END:VCARD");return L.join("\n")}
var la=parseFloat(v("gLat").replace(",",".")),lo=parseFloat(v("gLng").replace(",","."));if(isNaN(la)||isNaN(lo)||Math.abs(la)>90||Math.abs(lo)>180)throw new Error("Geçerli bir enlem ve boylam girin.");return"geo:"+la+","+lo}
function qrBuild(){if(typeof qrcode==="undefined")throw new Error("Karekod kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.");var text=qrPayload();qrcode.stringToBytes=qrcode.stringToBytesFuncs["UTF-8"];var q=qrcode(0,$("qrEc").value);q.addData(text,"Byte");q.make();
var n=q.getModuleCount(),mg=4,tot=n+mg*2,fg=$("qrFg").value,bg=$("qrBg").value,cell=Math.max(1,Math.floor(parseInt($("qrSize").value,10)/tot)),side=cell*tot;
var c=document.createElement("canvas");c.width=c.height=side;var x=c.getContext("2d");x.fillStyle=bg;x.fillRect(0,0,side,side);x.fillStyle=fg;var path="";
for(var r=0;r<n;r++)for(var k=0;k<n;k++)if(q.isDark(r,k)){x.fillRect((k+mg)*cell,(r+mg)*cell,cell,cell);path+="M"+(k+mg)+" "+(r+mg)+"h1v1h-1z"}
var svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 '+tot+' '+tot+'" width="'+side+'" height="'+side+'" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="'+bg+'"/><path d="'+path+'" fill="'+fg+'"/></svg>';
c.style.width=Math.min(320,side)+"px";return{svg:svg,canvas:c,show:c}}
function barBuild(){if(typeof JsBarcode==="undefined")throw new Error("Barkod kütüphanesi yüklenemedi. İnternet bağlantınızı kontrol edip sayfayı yenileyin.");var v=$("barText").value;if(!v)throw new Error("Bir değer girin.");
var o={format:$("barFmt").value,height:+$("barH").value,lineColor:$("barFg").value,background:$("barBg").value,displayValue:$("barTxt").checked,margin:12,width:3,valid:function(ok){if(!ok)throw new Error("Bu değer seçilen barkod türüne uygun değil.")}};
var s=document.createElementNS("http://www.w3.org/2000/svg","svg");JsBarcode(s,v,o);var c=document.createElement("canvas");JsBarcode(c,v,o);
return{svg:new XMLSerializer().serializeToString(s),canvas:c,show:s}}
function curMode(){return mode==="both"?($("tabQr").getAttribute("aria-selected")==="true"?"qr":"bar"):mode}
function render(){err.textContent="";try{cur=curMode()==="qr"?qrBuild():barBuild();pre.textContent="";pre.appendChild(cur.show);pre.classList.remove("scan");void pre.offsetWidth;pre.classList.add("scan");$("dlPng").disabled=$("dlSvg").disabled=false;if($("cp"))$("cp").disabled=false}
catch(e){cur=null;pre.textContent="";err.textContent=e.message||"Oluşturulamadı.";$("dlPng").disabled=$("dlSvg").disabled=true;if($("cp"))$("cp").disabled=true}}
function save(name,blob){var a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(a.href)},2000)}
function base(){return curMode()==="qr"?"karekod":"barkod"}
$("dlPng").onclick=function(){if(cur)cur.canvas.toBlob(function(b){save(base()+".png",b)},"image/png")};
$("dlSvg").onclick=function(){if(cur)save(base()+".svg",new Blob([cur.svg],{type:"image/svg+xml"}))};
function show(){if(!$("qrType"))return;var t=$("qrType").value;document.querySelectorAll(".grp").forEach(function(g){g.hidden=g.dataset.type!==t});document.querySelectorAll(".tile").forEach(function(b){b.setAttribute("aria-pressed",b.dataset.t===t)})}
function setTab(m){$("qrPane").hidden=m!=="qr";$("barPane").hidden=m!=="bar";$("tabQr").setAttribute("aria-selected",m==="qr");$("tabBar").setAttribute("aria-selected",m==="bar");render()}
if(mode==="both"){$("tabQr").onclick=function(){setTab("qr")};$("tabBar").onclick=function(){setTab("bar")}}
if($("qrType")&&$("qrType").tagName==="SELECT")$("qrType").addEventListener("change",show);
document.querySelectorAll(".tool input,.tool select,.tool textarea").forEach(function(el){el.addEventListener("input",render);el.addEventListener("change",render)});
document.querySelectorAll(".tile").forEach(function(b){b.onclick=function(){$("qrType").value=b.dataset.t;show();render()}});
if($("cp"))$("cp").onclick=function(){if(!cur)return;if(!navigator.clipboard||!window.ClipboardItem){err.textContent="Bu tarayıcı kopyalamayı desteklemiyor, PNG indirin.";return}cur.canvas.toBlob(function(b){navigator.clipboard.write([new ClipboardItem({"image/png":b})]).then(function(){$("cp").textContent="Kopyalandı";setTimeout(function(){$("cp").textContent="Kopyala"},1500)},function(){err.textContent="Kopyalanamadı, PNG indirin."})})};
show();render()})();
