(function(){let e=document.createElement(`link`).relList;if(e&&e.supports&&e.supports(`modulepreload`))return;for(let e of document.querySelectorAll(`link[rel="modulepreload"]`))n(e);new MutationObserver(e=>{for(let t of e)if(t.type===`childList`)for(let e of t.addedNodes)e.tagName===`LINK`&&e.rel===`modulepreload`&&n(e)}).observe(document,{childList:!0,subtree:!0});function t(e){let t={};return e.integrity&&(t.integrity=e.integrity),e.referrerPolicy&&(t.referrerPolicy=e.referrerPolicy),t.credentials=e.crossOrigin===`use-credentials`?`include`:e.crossOrigin===`anonymous`?`omit`:`same-origin`,t}function n(e){if(e.ep)return;e.ep=!0;let n=t(e);fetch(e.href,n)}})();var e=[`小难梁`,`牢梁`,`梁子`,`梁圣`,`梁神`,`梁祖`];function t(e){return Math.min(15,Math.max(-15,e))}function n(n){let r=t(n),i=Math.round(r),a=i- -15,o=Math.min(e.length-1,Math.floor(a/6)),s=o===e.length-1?0:(a-o*6)/6;return{score:r,displayScore:i,frameIndex:a,stage:e[o],stageIndex:o,stageProgress:s,trackProgress:(r- -15)/30}}function r(e){let t=Math.round(e);if(t===0)return`00`;let n=String(Math.abs(t)).padStart(2,`0`);return t>0?`+${n}`:`-${n}`}function i(){return Array.from({length:31},(e,t)=>`<i class="tick" data-score="${-15+t}" aria-hidden="true"></i>`).join(``)}function a(){return e.map((e,t)=>`<li class="stage-marker" data-score="${-15+t*6}" style="--marker-index: ${t}">${e}</li>`).join(``)}function o(e,o=()=>void 0,s){e.innerHTML=`
    <div class="experience" data-stage="0">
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
        <p class="stage-ghost" aria-hidden="true">小难梁</p>
        <div class="portrait-shell">
          <div class="imperial-halo" aria-hidden="true"></div>
          <canvas class="portrait-canvas" role="img" aria-label="当前形态：小难梁"></canvas>
          <div class="scan-grid" aria-hidden="true"></div>
          <span class="frame-corner frame-corner--tl" aria-hidden="true"></span>
          <span class="frame-corner frame-corner--tr" aria-hidden="true"></span>
          <span class="frame-corner frame-corner--bl" aria-hidden="true"></span>
          <span class="frame-corner frame-corner--br" aria-hidden="true"></span>
          <div class="load-state" role="status">载入连续祖力…</div>
        </div>

        <div class="stage-readout">
          <span id="current-stage-label">当前状态</span>
          <p class="stage-name" aria-live="polite">小难梁</p>
          <span class="stage-index">阶段 01 / 06</span>
        </div>
      </section>

      <section class="control-panel" aria-label="梁系强度控制">
        <div class="range-wrap">
          <div class="tick-track">${i()}</div>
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
        <ol class="stage-markers">${a()}</ol>
        <p class="drag-hint"><span aria-hidden="true">←</span> 拖动红色圆点调节梁系浓度。−15 最弱，0 居中，+15 最强 <span aria-hidden="true">→</span></p>
      </section>

      <footer class="footer-note">
        <span>31 级连续进化</span>
        <span>正脸识别协议：已启用</span>
      </footer>
    </div>
  `,s&&e.querySelector(`.portrait-shell`)?.append(s);let c=e.querySelector(`.experience`),l=e.querySelector(`.portrait-canvas`),u=e.querySelector(`#strength-slider`),d=e.querySelector(`.level-output`),f=e.querySelector(`.stage-name`),p=e.querySelector(`.stage-ghost`),m=e.querySelector(`.stage-index`),h=e.querySelector(`.load-state`),g=Array.from(e.querySelectorAll(`.tick`)),_=Array.from(e.querySelectorAll(`.stage-marker`)),v=0,y=e=>{let t=n(e);u.setAttribute(`aria-valuetext`,`${t.stage}，强度 ${r(t.displayScore)}，范围 -15 到 +15`),d.textContent=r(t.displayScore),f.textContent=t.stage,p.textContent=t.stage,m.textContent=`阶段 ${String(t.stageIndex+1).padStart(2,`0`)} / 06`,l.setAttribute(`aria-label`,`当前形态：${t.stage}`),c.dataset.stage=String(t.stageIndex),c.style.setProperty(`--strength`,String(t.trackProgress)),c.style.setProperty(`--stage-progress`,String(t.stageProgress)),g.forEach((e,n)=>{e.classList.toggle(`is-active`,n<=t.frameIndex)}),_.forEach((e,n)=>{e.classList.toggle(`is-current`,n===t.stageIndex),e.classList.toggle(`is-passed`,n<t.stageIndex)})},b=e=>{v=t(e),y(v),o(v)};return u.addEventListener(`input`,()=>{b(Number(u.value))}),b(0),{canvas:l,slider:u,get score(){return v},setScore(e){b(e),u.value=String(v)},setFirstFrameReady(){h.hidden=!0},setReady(){u.disabled=!1},setError(e){u.disabled=!0,h.hidden=!1,h.classList.add(`is-error`),h.textContent=e}}}var s=30;function c(e,t){return`${e.endsWith(`/`)?e:`${e}/`}${t.replace(/^\/+/,``)}`}function l(e,t=`./`){let{frameIndex:r}=n(e);return c(t,`frames/frame-${String(r).padStart(2,`0`)}.webp`)}function u(e,t){let{score:r}=n(e);return(r- -15)/30*t}function d(e){let{score:t}=n(e);return Math.round((t- -15)/30*240)}function f(e){let t=Math.min(window.devicePixelRatio||1,2),n=Math.round(e.clientWidth*t),r=Math.round(e.clientHeight*t);(e.width!==n||e.height!==r)&&(e.width=n,e.height=r)}function p(e){let t=e.getContext(`2d`);if(!t)throw Error(`当前浏览器不支持 Canvas 2D`);return t}function m(e,t){f(e);let n=p(e);n.clearRect(0,0,e.width,e.height),n.imageSmoothingEnabled=!0,n.imageSmoothingQuality=`high`,n.drawImage(t,0,0,e.width,e.height)}function h(e,t){return Math.abs(e.currentTime-t)<.001?Promise.resolve():new Promise((n,r)=>{let i=()=>{o(),n()},a=()=>{o(),r(Error(`连续人像视频定位失败`))},o=()=>{e.removeEventListener(`seeked`,i),e.removeEventListener(`error`,a)};e.addEventListener(`seeked`,i,{once:!0}),e.addEventListener(`error`,a,{once:!0}),e.currentTime=t})}function g(e,t=`./`){let r=document.createElement(`video`);r.className=`evolution-video`,r.preload=`auto`,r.muted=!0,r.playsInline=!0,r.tabIndex=-1,r.setAttribute(`aria-hidden`,`true`);let i=document.createElement(`source`);i.src=c(t,`video/liang-evolution.webm`),i.type=`video/webm; codecs="vp9"`;let a=document.createElement(`source`);a.src=c(t,`video/liang-evolution.mp4`),a.type=`video/mp4; codecs="avc1.64001f"`,r.append(i,a),e.after(r);let o=0,l=!1,f=0,p=null,g=!1,_=()=>{l&&r.readyState>=HTMLMediaElement.HAVE_CURRENT_DATA&&(m(e,r),e.dataset.frame=String(d(o)).padStart(3,`0`))},v=()=>{_(),typeof r.requestVideoFrameCallback==`function`&&r.requestVideoFrameCallback(()=>{!g&&p===null&&_()})},y=()=>{cancelAnimationFrame(f),f=requestAnimationFrame(()=>{if(!(g||p===null||!Number.isFinite(p)||r.readyState<HTMLMediaElement.HAVE_METADATA)){if(Math.abs(r.currentTime-p)<.001){p=null,v();return}g=!0,r.currentTime=p}})};return r.addEventListener(`seeked`,()=>{if(g=!1,p!==null&&Math.abs(r.currentTime-p)<.001){p=null,v();return}y()}),{async drawPoster(t,r){t.complete||await t.decode(),o=r,m(e,t),e.dataset.frame=String(n(r).frameIndex).padStart(2,`0`)},async loadVideo(){await new Promise((e,t)=>{r.addEventListener(`loadedmetadata`,()=>e(),{once:!0}),r.addEventListener(`error`,()=>t(Error(`连续人像视频加载失败`)),{once:!0}),r.load()});let e=u(o,r.duration),t=Math.max(0,r.duration-1/s);await h(r,Math.min(e,t)),l=!0,_()},render(t){if(o=t,e.dataset.frame=String(d(t)).padStart(3,`0`),!l||!Number.isFinite(r.duration))return;let n=u(t,r.duration),i=Math.max(0,r.duration-1/s);p=Math.min(n,i),y()},redraw:_}}var _=document.querySelector(`#app`);if(!_)throw Error(`找不到应用挂载节点`);var v=`./`,y=document.createElement(`img`);y.className=`ssr-poster`,y.src=l(0,v),y.alt=``,y.setAttribute(`aria-hidden`,`true`);var b,x=o(_,e=>b?.render(e),y),S=g(x.canvas,v);b=S;async function C(){try{await S.drawPoster(y,x.score),y.remove(),x.setFirstFrameReady(),S.render(x.score),await S.loadVideo(),x.setReady()}catch{x.setError(`连续画面加载失败，请刷新重试`)}}C(),window.addEventListener(`resize`,()=>{S.redraw()});