(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[`梁化`,`小难梁`,`梁白开`,`梁子`,`梁武峰`,`梁圣`,`梁祖`],t=30/(e.length-1);function n(e){return Math.min(15,Math.max(-15,e))}function r(r){let i=n(r),a=Math.round(i),o=a- -15,s=Math.min(e.length-1,Math.floor(o/t)),c=s===e.length-1?0:(o-s*t)/t;return{score:i,displayScore:a,levelIndex:o,stage:e[s],stageIndex:s,stageProgress:c,trackProgress:(i- -15)/30,isPlaceholder:s<1}}function i(e){let t=Math.round(e);if(t===0)return`00`;let n=String(Math.abs(t)).padStart(2,`0`);return t>0?`+${n}`:`-${n}`}function a(){return Array.from({length:31},(e,n)=>{let r=-15+n;return`<i class="tick${n%t===0?` tick--major`:``}" data-score="${r}" aria-hidden="true"></i>`}).join(``)}function o(){return e.map((e,n)=>`<li class="stage-marker" data-score="${-15+n*t}" style="--marker-index: ${n}">${e}</li>`).join(``)}function s(t){let n=e=>String(e).padStart(2,`0`);return`阶段 ${n(t+1)} / ${n(e.length)}`}function c(e,t=()=>void 0,c){let l=r(0);e.innerHTML=`
    <div class="experience" data-stage="${l.stageIndex}">
      <header class="masthead">
        <div>
          <p class="eyebrow">LIANG INTENSITY CALIBRATOR</p>
          <h1>滑动变祖器</h1>
        </div>
        <div class="level-meter" aria-live="polite">
          <span>梁系强度</span>
          <output class="level-output" for="strength-slider">--</output>
        </div>
      </header>

      <section class="portrait-zone" aria-labelledby="current-stage-label">
        <p class="stage-ghost" aria-hidden="true">${l.stage}</p>
        <div class="portrait-shell">
          <div class="imperial-halo" aria-hidden="true"></div>
          <canvas class="portrait-canvas" role="img" aria-label="当前形态：${l.stage}"></canvas>
          <div class="scan-grid" aria-hidden="true"></div>
          <span class="frame-corner frame-corner--tl" aria-hidden="true"></span>
          <span class="frame-corner frame-corner--tr" aria-hidden="true"></span>
          <span class="frame-corner frame-corner--bl" aria-hidden="true"></span>
          <span class="frame-corner frame-corner--br" aria-hidden="true"></span>
          <div class="load-state" role="status">载入连续祖力…</div>
        </div>

        <div class="stage-readout">
          <span id="current-stage-label">当前状态</span>
          <p class="stage-name" aria-live="polite">${l.stage}</p>
          <span class="stage-index">${s(l.stageIndex)}</span>
        </div>
      </section>

      <section class="control-panel" aria-label="梁系强度控制">
        <div class="range-wrap">
          <div class="tick-track">${a()}</div>
          <input
            id="strength-slider"
            class="strength-slider"
            type="range"
            min="-15"
            max="15"
            step="0.01"
            value="0"
            aria-label="梁系强度"
            aria-valuetext="梁子，强度 00，范围 -15 到 +15"
            disabled
          />
        </div>
        <ol class="stage-markers">${o()}</ol>
        <p class="drag-hint"><span aria-hidden="true">←</span> 拖动红色圆点调节梁系浓度。−15 最弱，0 居中，+15 最强 <span aria-hidden="true">→</span></p>
      </section>

      <footer class="footer-note">
        <span>31 级连续进化</span>
        <span>正脸识别协议：已启用</span>
      </footer>
    </div>
  `,c&&e.querySelector(`.portrait-shell`)?.append(c);let u=e.querySelector(`.experience`),d=e.querySelector(`.portrait-canvas`),f=e.querySelector(`#strength-slider`),p=e.querySelector(`.level-output`),m=e.querySelector(`.stage-name`),h=e.querySelector(`.stage-ghost`),g=e.querySelector(`.stage-index`),_=e.querySelector(`.load-state`),v=Array.from(e.querySelectorAll(`.tick`)),y=Array.from(e.querySelectorAll(`.stage-marker`)),b=0,x=e=>{let t=r(e);f.setAttribute(`aria-valuetext`,`${t.stage}，强度 ${i(t.displayScore)}，范围 -15 到 +15`),p.textContent=i(t.displayScore),m.textContent=t.stage,h.textContent=t.stage,g.textContent=s(t.stageIndex),d.setAttribute(`aria-label`,`当前形态：${t.stage}`),u.dataset.stage=String(t.stageIndex),u.style.setProperty(`--strength`,String(t.trackProgress)),u.style.setProperty(`--stage-progress`,String(t.stageProgress)),v.forEach((e,n)=>{e.classList.toggle(`is-active`,n<=t.levelIndex)}),y.forEach((e,n)=>{e.classList.toggle(`is-current`,n===t.stageIndex),e.classList.toggle(`is-passed`,n<t.stageIndex)})},S=e=>{b=n(e),x(b),t(b)};return f.addEventListener(`input`,()=>{S(Number(f.value))}),S(0),{canvas:d,slider:f,get score(){return b},setScore(e){S(e),f.value=String(b)},setFirstFrameReady(){_.hidden=!0},setReady(){f.disabled=!1},setError(e){f.disabled=!0,_.hidden=!1,_.classList.add(`is-error`),_.textContent=e}}}var l=30,u=8,d=`frames/placeholder.svg`,f=`placeholder`,p=-15+1*t;function m(e,t){return`${e.endsWith(`/`)?e:`${e}/`}${t.replace(/^\/+/,``)}`}function h(e){let{score:t}=r(e);return Math.max(0,(t-p)/(15-p))}function g(e,t){return h(e)*t}function _(e){return Math.round(h(e)*240)}function v(e){let{displayScore:t}=r(e);return Math.round(_(t)/u)}function y(e,t=`./`){return r(e).isPlaceholder?m(t,d):m(t,`frames/frame-${String(v(e)).padStart(2,`0`)}.webp`)}function b(e){let t=Math.min(window.devicePixelRatio||1,2),n=Math.round(e.clientWidth*t),r=Math.round(e.clientHeight*t);(e.width!==n||e.height!==r)&&(e.width=n,e.height=r)}function x(e){let t=e.getContext(`2d`);if(!t)throw Error(`当前浏览器不支持 Canvas 2D`);return t}function S(e){b(e);let t=x(e);return t.clearRect(0,0,e.width,e.height),t}function C(e,t){let n=S(e);n.imageSmoothingEnabled=!0,n.imageSmoothingQuality=`high`,n.drawImage(t,0,0,e.width,e.height)}function w(e,t){return Math.abs(e.currentTime-t)<.001?Promise.resolve():new Promise((n,r)=>{let i=()=>{o(),n()},a=()=>{o(),r(Error(`连续人像视频定位失败`))},o=()=>{e.removeEventListener(`seeked`,i),e.removeEventListener(`error`,a)};e.addEventListener(`seeked`,i,{once:!0}),e.addEventListener(`error`,a,{once:!0}),e.currentTime=t})}function T(e,t=`./`){let n=document.createElement(`video`);n.className=`evolution-video`,n.preload=`auto`,n.muted=!0,n.playsInline=!0,n.tabIndex=-1,n.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`source`);i.src=m(t,`video/liang-evolution.webm`),i.type=`video/webm; codecs="vp9"`;let a=document.createElement(`source`);a.src=m(t,`video/liang-evolution.mp4`),a.type=`video/mp4; codecs="avc1.64001f"`,n.append(i,a),e.after(n);let o=0,s=!1,c=0,u=null,p=!1,h=new Image;h.src=m(t,d);let y=()=>{e.dataset.frame=f,h.complete&&h.naturalWidth>0?C(e,h):S(e)};h.addEventListener(`load`,()=>{r(o).isPlaceholder&&y()});let b=()=>{if(r(o).isPlaceholder){y();return}s&&n.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA&&(C(e,n),e.dataset.frame=String(_(o)).padStart(3,`0`))},x=()=>{b(),typeof n.requestVideoFrameCallback==`function`&&n.requestVideoFrameCallback(()=>{!p&&u===null&&b()})},T=()=>{cancelAnimationFrame(c),c=requestAnimationFrame(()=>{if(!(p||u===null||!Number.isFinite(u)||n.readyState<HTMLMediaElement.HAVE_METADATA)){if(Math.abs(n.currentTime-u)<.001){u=null,x();return}p=!0,n.currentTime=u}})};return n.addEventListener(`seeked`,()=>{if(p=!1,u!==null&&Math.abs(n.currentTime-u)<.001){u=null,x();return}T()}),{async drawPoster(t,n){t.complete||await t.decode(),o=n,C(e,t),e.dataset.frame=r(n).isPlaceholder?f:String(v(n)).padStart(2,`0`)},async loadVideo(){await new Promise((e,t)=>{n.addEventListener(`loadedmetadata`,()=>e(),{once:!0}),n.addEventListener(`error`,()=>t(Error(`连续人像视频加载失败`)),{once:!0}),n.load()});let e=g(o,n.duration),t=Math.max(0,n.duration-1/l);await w(n,Math.min(e,t)),s=!0,b()},render(t){if(o=t,r(t).isPlaceholder){cancelAnimationFrame(c),u=null,y();return}if(e.dataset.frame=String(_(t)).padStart(3,`0`),!s||!Number.isFinite(n.duration))return;let i=g(t,n.duration),a=Math.max(0,n.duration-1/l);u=Math.min(i,a),T()},redraw:b}}var E=document.querySelector(`#app`);if(!E)throw Error(`找不到应用挂载节点`);var D=`./`,O=document.createElement(`img`);O.className=`ssr-poster`,O.src=y(0,D),O.alt=``,O.setAttribute(`aria-hidden`,`true`);var k,A=c(E,e=>k?.render(e),O),j=T(A.canvas,D);k=j;async function M(){try{await j.drawPoster(O,A.score),O.remove(),A.setFirstFrameReady(),j.render(A.score),await j.loadVideo(),A.setReady()}catch{A.setError(`连续画面加载失败，请刷新重试`)}}M(),window.addEventListener(`resize`,()=>{j.redraw()});