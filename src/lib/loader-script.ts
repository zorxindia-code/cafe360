import { fontFaces, fontKit } from "@/lib/fonts";

/** Degrees drawn before any progress. */
export const LOADER_START = 15;

/**
 * The loader's whole behaviour, as a small script that runs as soon as the loader is parsed, long
 * before the app's JavaScript arrives on a slow phone. It draws the plate with real progress (the
 * fonts and the one picture at the top of the page), then lifts the cover itself. Pages are shown
 * without waiting for hydration; the homepage is drawn at rest by CSS (hero.css), so the intro can
 * hand over to the centre dish before scripts run.
 *
 * It talks to the app through window.__c360 (see lib/reveal.ts):
 *   s     "loading" until the page is uncovered, then "shown", then "done"
 *   e     how the homepage enters: "intro", "plain" (the app plays its entrance) or "rest" (already drawn)
 *   ready the carousel has hydrated and can play the ordinary entrance
 *   app() the app has finished what this page must wait for (see `wait` below)
 *
 * Timings and eases are those of the original GSAP timelines.
 */
const driver = (kit: string, faces: string[], start: number) => `(function(w,d){
var h=d.documentElement,root=d.querySelector(".loader"),L=w.__c360={s:"loading",e:"plain",ready:false,fns:[],
on:function(f){L.fns.push(f);f(L)},app:function(){}};
var emit=function(s,e){L.s=s;if(e)L.e=e;L.fns.slice().forEach(function(f){f(L)})};
if(!root||h.dataset.loading===undefined){emit("done");return}
var q=function(s){return root.querySelector(s)},svg=q("svg"),veil=q(".ld-veil"),arc=q(".ld-arc"),num=q(".ld-num");
var raf=w.requestAnimationFrame.bind(w),P=location.pathname,mm=function(m){return w.matchMedia(m).matches};
var reduced=mm("(prefers-reduced-motion: reduce)"),home=P==="/",asked=h.dataset.intro!==undefined,intro=asked&&!reduced;
var cq=!!(w.CSS&&CSS.supports&&CSS.supports("width","1cqw"));
// Pages that must wait for the app: the homepage where CSS cannot place the dishes, and a menu
// address that asks for a category or a search (the server's HTML lists everything)
var wait=(home&&!cq)||(P==="/menu"&&/[?&](category|q)=/.test(location.search));
var MIN=reduced?.5:intro?1.9:.8;
// Eases
var p1io=function(p){return p<.5?2*p*p:1-Math.pow(-2*p+2,2)/2},p1o=function(p){return 1-(1-p)*(1-p)},
p2io=function(p){return p<.5?4*p*p*p:1-Math.pow(-2*p+2,3)/2},p2i=function(p){return p*p*p},
p3io=function(p){return p<.5?8*p*p*p*p:1-Math.pow(-2*p+2,4)/2},sio=function(p){return-(Math.cos(Math.PI*p)-1)/2};
// "M0,0 C0.5,0 0.18,1 1,1": starts gently, gathers speed, settles exactly on the dish
var grow=function(x){var a=0,b=1,t=x;for(var i=0;i<24;i++){t=(a+b)/2;var u=1-t,v=3*u*u*t*.5+3*u*t*t*.18+t*t*t;if(v<x)a=t;else b=t}var u2=1-t;return 3*u2*t*t+t*t*t};
// Progress: the fonts, the first picture, and the app where it must be waited for
var jobs=0,loaded=0,add=function(p){jobs++;p.then(function(){loaded++},function(){loaded++})};
add(new Promise(function(r){var l=d.querySelector('link[href="${kit}"]');if(!l||l.dataset.ready!==undefined)r();else{l.addEventListener("load",r);l.addEventListener("error",r)}})
.then(function(){return d.fonts?Promise.all(${JSON.stringify(faces)}.map(function(f){return d.fonts.load(f)})):0}));
var dish=null;
add(new Promise(function(r){var go=function(){
dish=asked?d.querySelector(".plate:first-child .plate-body"):null;
var first=dish||[].slice.call(d.querySelectorAll('main img[fetchpriority="high"], main img[loading="eager"]')).filter(function(i){var b=i.getBoundingClientRect();return b.width>0&&b.top<innerHeight&&b.bottom>0})[0];
// Decode only once it has arrived: in Chrome, decode() on a picture still downloading holds back
// every frame until it completes, which would freeze the plate
if(!first)return r();var dec=function(){r(first.decode?first.decode():0)};
if(first.complete)dec();else{first.addEventListener("load",dec);first.addEventListener("error",r)}};
if(d.readyState==="loading")d.addEventListener("DOMContentLoaded",go);else go()}));
var appDone=!wait;if(wait)add(new Promise(function(r){L.app=function(){appDone=true;r()}}));
// Stop waiting this long after the page was requested (fonts still swap in when they arrive)
var late=false;setTimeout(function(){late=true},Math.max(0,2500-performance.now()));
var shown=${start}/360,time=0,last=0,over=false;
var draw=function(){var g=Math.round(shown*360);arc.setAttribute("stroke-dasharray",shown>=1?"none":(shown*360).toFixed(2)+" 360");num.textContent=g;root.setAttribute("aria-valuenow",g)};
// A tiny timeline: steps of [start, duration, ease, update(progress)]
var skip=false;
var run=function(steps,total,done){var t0=-1,st=steps.map(function(){return 0});var f=function(now){if(t0<0)t0=now;var t=skip?1e9:(now-t0)/1e3;
steps.forEach(function(s,i){if(st[i]||t<s[0])return;var p=s[1]?Math.min(1,(t-s[0])/s[1]):1;s[3](s[2]?s[2](p):p);if(p===1)st[i]=1});
if(t>=total)done();else raf(f)};raf(f)};
var resized=function(){skip=true};
var end=function(){delete h.dataset.loading;delete h.dataset.intro;w.removeEventListener("resize",resized);emit("done")};
var open=function(e){if(e!=="plain"||!L.ready&&home){h.dataset.rest="";e=home&&e==="plain"?"rest":e}h.dataset.loading="reveal";emit("shown",e)};
var finish=function(){
if(over)return;over=true;
var fade=[0,.12,p1o,function(p){num.style.opacity=1-p;if(p===1)num.style.visibility="hidden"}];
var r=intro&&dish?dish.getBoundingClientRect():null;
if(!(r&&r.width>0)){
// Standard: show the full plate for a moment, then lift
var s0=svg.getBoundingClientRect().width/svg.clientWidth;
run([fade,[.27,0,0,function(){open("plain")}],
reduced?[.27,.2,p1o,function(p){svg.style.opacity=1-p}]:[.27,.35,p3io,function(p){svg.style.transform="scale("+s0*(1-.1*p)+")";svg.style.opacity=1-p}],
[reduced?.32:.32,.35,p2io,function(p){root.style.opacity=1-p}]],.67,end);return}
// Intro: shine, grow into the centre plate, the dish appears in its place, the page opens out around it
var s=svg.getBoundingClientRect(),cw=svg.clientWidth,ch=svg.clientHeight,k0=s.width/cw;
var cx=r.left+r.width/2,cy=r.top+r.height/2,dx=cx-(s.left+s.width/2),dy=cy-(s.top+s.height/2);
var rx=0,ry=0,cut=function(){var m=rx>0?"radial-gradient(ellipse "+rx+"px "+ry+"px at "+cx+"px "+cy+"px, transparent 99.4%, #000 100%)":"none";veil.style.maskImage=m;veil.style.webkitMaskImage=m};
// Radii that clear every corner of the screen
var k=Math.max.apply(0,[[0,0],[innerWidth,0],[0,innerHeight],[innerWidth,innerHeight]].map(function(c){return Math.hypot((c[0]-cx)/(r.width/2),(c[1]-cy)/(r.height/2))}))*1.04;
var x=function(sel,a,b){var el=q(sel);return function(p){el.setAttribute("x",a+(b-a)*p)}},glint=q(".ld-glint");
w.addEventListener("resize",resized);
glint.setAttribute("opacity",.8);
run([fade,
[.05,0,0,function(){open("intro")}],
[.1,.25,p1io,x(".ld-flare",-640,520)],
[.16,.22,p1o,function(p){var c=Math.round(224+31*p);svg.style.color="rgb("+c+","+c+","+c+")"}],
[.28,.72,grow,function(p){svg.style.transform="translate("+dx*p+"px,"+dy*p+"px) scale("+(k0+(r.width/cw-k0)*p)+","+(k0+(r.height/ch-k0)*p)+")"}],
[1,0,0,function(){rx=r.width/2*.985;ry=r.height/2*.985;cut()}],
[1,.45,p1io,x(".ld-wipe",-300,300)],
[1,.45,p1io,x(".ld-glint",-360,240)],
[1.35,.12,p1o,function(p){glint.setAttribute("opacity",.8*(1-p))}],
[1.2,.45,p2i,function(p){rx=r.width/2*(.985+(k-.985)*p);ry=r.height/2*(.985+(k-.985)*p);cut()}]],1.75,end)};
var tick=function(now){
var dt=last?Math.min(now-last,100)/1e3:0;last=now;time+=dt;
var pace=sio(Math.min(1,time/MIN));
var goal=Math.min(pace,late?(appDone?1:(jobs-1)/jobs):loaded/jobs);
shown=Math.max(shown,shown+(goal-shown)*(1-Math.exp(-dt*9)));
if(goal===1&&shown>.998)shown=1;
draw();
if(shown===1)finish();else raf(tick)};
raf(tick);
// Never hold the page back, whatever happens
setTimeout(function(){if(!over){appDone=late=true;shown=1;draw();finish()}},Math.max(0,7500-performance.now()))
})(window,document)`;

export const loaderScript = driver(fontKit, fontFaces, LOADER_START);
