import { FUSHIGI, ITEMS } from './story.js'
import { BX } from './beach.js'
const svg = (body, view='0 0 64 64') =>
  `<svg viewBox="${view}" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">${body}</svg>`
const lineIcon = path => svg(`<path d="${path}"/>`, '0 0 32 32')
const pin = lineIcon('M26 13Q26 20 16 29Q6 20 6 13A10 10 0 1 1 26 13ZM20 13a4 4 0 1 1-8 0 4 4 0 1 1 8 0')
const speaker = on => lineIcon('M4 12H9L16 6V26L9 20H4Z '+(on?'M20 11Q25 16 20 21M24 7Q33 16 24 25':'M21 12L29 20M21 20L29 12'))
const mapIcon = lineIcon('M3 8L12 4L21 8L29 4V24L21 28L12 24L3 28ZM12 4V24M21 8V28')
const mouse = lineIcon('M7 13A9 9 0 0 1 25 13V19A9 9 0 0 1 7 19ZM16 9V14')
const cameraIcon = lineIcon('M5 9H10L12 5H20L22 9H27Q30 9 30 12V24Q30 27 27 27H5Q2 27 2 24V12Q2 9 5 9ZM22 17.5a6 6 0 1 1-12 0a6 6 0 1 1 12 0M25 13h1')
const sun = svg(`
  <defs>
    <linearGradient id="gold" x2=".25" y2="1"><stop stop-color="#ffed80"/><stop offset="1" stop-color="#ffa117"/></linearGradient>
  </defs>
  <g transform="translate(44 41)">
    ${Array.from({length:12},(_,i)=>`<path transform="rotate(${i*30+7})" d="M-2 -29Q-3 -33 -1 -${37+i%3*2}Q1 -43 2 -39L2 -29Q0 -26 -2 -29" fill="#fff6bc" stroke="none"/>`).join('')}
    <path d="M-23 -3Q-20 -24 1 -23Q22 -23 23 -2Q25 21 1 23Q-24 22 -23 -3" fill="url(#gold)" stroke="#fff8cc" stroke-width="3.1"/>
    <path d="M-16 -9Q-10 -19 1 -18" stroke="#fff7b5" stroke-width="3"/>
  </g>
  <path d="M36 72Q31 61 45 60C46 43 67 41 73 55Q83 51 86 62Q96 63 94 71Q73 79 36 72" fill="#d6eff9" stroke="none"/>
  <path d="M32 70Q31 61 44 60C46 43 68 41 73 56Q83 51 86 62Q94 62 94 69Q64 74 32 70" fill="#fffef5" stroke="none"/>
`,'0 0 98 86')
const ring = svg('<path d="M31 2C47 1 62 13 62 31S49 62 32 62C15 63 1 49 2 32Q2 6 30 2" stroke-width="1.6"/><path d="M4 25Q8 5 28 3M35 60Q53 57 59 41" opacity=".58" stroke-width=".65"/>')
const net = svg(`
  <defs><pattern id="mesh" width="7" height="7" patternUnits="userSpaceOnUse"><path d="M0 0L7 7M0 7L7 0" stroke="#fff" stroke-width=".85"/></pattern></defs>
  <g transform="rotate(37 33 33)">
    <path d="M32 28L31 66Q33 69 35 66V28" fill="#dc9044" stroke="#754422" stroke-width="1.3"/>
    <path d="M32 39L32 65" stroke="#ffe19c" stroke-width="1.2"/>
    <path d="M15 13C13 25 27 42 48 44C60 40 54 18 50 11" fill="#c4eafa" fill-opacity=".45" stroke="#e4f5ff" stroke-width="1.5"/>
    <path d="M15 13C13 25 27 42 48 44C60 40 54 18 50 11" fill="url(#mesh)" stroke="none"/>
    <path d="M30 28H36V36H30Z" fill="#de5741" stroke="#863e26" stroke-width="1"/>
    <ellipse cx="33" cy="14" rx="18" ry="15" stroke="#a66a35" stroke-width="4.5"/>
    <ellipse cx="33" cy="14" rx="18" ry="15" stroke="#fff4cb" stroke-width="3"/>
  </g>`,'-4 -6 74 76')
const book = svg(`
  <g transform="rotate(13 32 32)" stroke-width="1.2">
    <path d="M5 15Q19 11 32 17Q44 10 59 14L61 51Q44 48 32 55Q18 49 4 52Z" fill="#a96e3e" stroke="#724831"/>
    <path d="M6 13Q19 9 32 15Q44 9 58 12L59 48Q44 46 32 52Q18 46 6 49Z" fill="#e8c690" stroke="#916539"/>
    <path d="M8 10Q19 7 32 14Q44 7 56 9L57 45Q44 43 32 50Q18 43 7 46Z" fill="#fff4cd" stroke="#f9dd9f"/>
    <path d="M32 14V49" stroke="#ccad7c" stroke-width="1.8"/>
    <path d="M12 18Q19 17 27 21M12 24Q20 23 27 27M12 30Q20 29 27 33M12 36Q20 35 25 38M37 28L51 24M37 34L51 30M37 40L48 37" stroke="#ab9175"/>
    <path d="M40 11L46 9V28L43 25L40 29" fill="#e8553d" stroke="#bb432e"/>
  </g>`)
const art = [
  '<path d="M31 28V55M22 55H41M23 33H40V47H23Z" fill="#fff8da"/><circle cx="31" cy="19" r="12" fill="#fff8da" stroke="#c74936" stroke-width="4"/><path d="M21 17H41M26 22H36M26 38H37M26 42H37"/>',
  '<path d="M9 14L16 55M54 14L47 55M23 55H8M42 55H56" transform="translate(0 -1)"/><path d="M16 16L13 54H19L22 16M42 16L45 54H51L48 16" fill="#cb5137"/><path d="M6 24H58V29H6ZM29 12H35V24H29ZM3 8Q32 13 61 8L57 15Q32 19 7 15Z" fill="#c25232"/>',
  '<path d="M6 36L40 21L57 26L27 44ZM11 35V46M26 43V55M51 29V39" fill="#dda663"/><path d="M6 51Q13 46 18 50M34 47Q41 43 50 46T60 46M31 54Q39 50 44 53" stroke="#418696"/>',
  ...['#fffef1','#ffc952'].map((c,i)=>`<g transform="rotate(16 32 32)">${[-1,1].map(s=>`<g transform="translate(32 0) scale(${s} 1)">
    <path d="M0 33Q12 9 26 10Q32 26 17 35Q26 43 14 53Q4 51 0 37" fill="${c}" stroke-width="${i?4:2}"/>
    <path d="M0 35L17 34M0 27Q3 14 7 14${i?'M6 32L23 14M8 26L26 22M4 36L16 48L18 56':''}"/>
    <circle cx="18" cy="27" r="2" fill="currentColor"/>
    </g>`).join('')}<path d="M32 25V44" stroke-width="4"/></g>`),
  '<g transform="rotate(38 32 32)"><path d="M32 22Q6 5 4 19Q5 25 30 25Q2 26 6 34Q11 42 32 26Q54 42 58 34Q62 26 34 25Q59 25 60 19Q58 5 32 22" fill="#fbebbd"/><path d="M32 18V55" stroke="#c84228" stroke-width="5"/><circle cx="32" cy="15" r="5" fill="#de5337"/></g>'
].map(p=>svg(p))
// Summer tastes: ramune, a lolly ice, shaved ice.
art.push(...[
  '<path d="M26 8H38V14Q44 20 44 30V54Q44 58 40 58H24Q20 58 20 54V30Q20 20 26 14Z" fill="#bfeef2"/><circle cx="32" cy="24" r="5" fill="#5aa7e0"/><path d="M24 36H40M22 46H42" stroke="#7cc"/><path d="M26 8H38" stroke-width="4" stroke="#3a7ad8"/>',
  '<path d="M22 8H42Q46 8 46 12V40Q46 44 42 44H22Q18 44 18 40V12Q18 8 22 8Z" fill="#8fd8ff"/><path d="M30 44H34V60H30Z" fill="#e8c890"/><path d="M24 16Q32 22 40 16M24 28Q32 34 40 28" stroke="#fff"/>',
  '<path d="M14 30Q32 6 50 30Z" fill="#ffeef2"/><path d="M16 30Q32 18 48 30Z" fill="#ff6a7a"/><path d="M16 30H48L42 54H22Z" fill="#f4f6ff"/><path d="M22 38H42M24 46H40" stroke="#4a8ad8"/>'
].map(p=>svg(p)))
const fushigiArt=[
  '<path d="M10 56V14H18V56M46 56V14H54V56" fill="#c94a3a"/><circle cx="32" cy="38" r="7" fill="#223"/><path d="M24 56Q24 44 32 44Q40 44 40 56Z" fill="#223"/><circle cx="29" cy="37" r="1.2" fill="#9cf" stroke="none"/><circle cx="35" cy="37" r="1.2" fill="#9cf" stroke="none"/>',
  '<path d="M32 10V58" stroke-width="3"/><path d="M18 14L46 30M46 14L18 30" stroke-width="5" stroke="#f4f4ea"/><path d="M18 14L46 30M46 14L18 30" stroke-width="2" stroke="#222"/><circle cx="24" cy="38" r="4" fill="#e83a2a"/><circle cx="40" cy="38" r="4" fill="#5a1a14"/><path d="M6 54H58" stroke="#888" stroke-dasharray="3 3"/>',
  '<path d="M14 10H50V58H14Z" fill="#cfe8e2"/><path d="M14 10H50V16H14Z" fill="#2a8a5a"/><path d="M24 26H40V40H24Z" fill="#2ea06b"/><path d="M26 22Q32 16 38 22" stroke-width="3"/><path d="M42 44Q48 50 44 56" stroke-dasharray="2 2"/>',
  '<path d="M10 22H54V52H10Z" fill="#7a5a3e"/><circle cx="24" cy="37" r="9" fill="#e7dfcf"/><path d="M38 30H50M38 36H50M38 42H50" stroke="#e7dfcf"/><path d="M20 22L34 8" stroke-width="2"/><path d="M44 12Q50 16 48 22M50 8Q58 14 54 24" stroke="#9cf"/>',
  '<path d="M4 18H60V46H4Z" fill="#33405a" opacity=".7"/><path d="M10 24H20V34H10ZM24 24H34V34H24ZM38 24H48V34H38Z" fill="#9cf" opacity=".5"/><circle cx="15" cy="30" r="2.5" fill="#223"/><circle cx="29" cy="30" r="2.5" fill="#223"/><circle cx="43" cy="30" r="2.5" fill="#223"/><path d="M4 52H60" stroke-dasharray="4 3"/>',
  '<ellipse cx="22" cy="50" rx="4" ry="6" fill="#a88"/><ellipse cx="18" cy="34" rx="4" ry="6" fill="#a88"/><ellipse cx="24" cy="18" rx="4" ry="6" fill="#a88"/><ellipse cx="42" cy="46" rx="3" ry="4.5" fill="#9cf"/><ellipse cx="46" cy="32" rx="3" ry="4.5" fill="#9cf"/><ellipse cx="42" cy="18" rx="3" ry="4.5" fill="#9cf"/>',
  '<circle cx="20" cy="18" r="5" fill="#eef6ff"/><path d="M14 40Q14 24 20 24Q26 24 26 40Z" fill="#eef6ff"/><circle cx="44" cy="16" r="5" fill="#eef6ff"/><path d="M38 38Q38 22 44 22Q50 22 50 38Z" fill="#eef6ff"/><circle cx="32" cy="30" r="4" fill="#cfe4ff"/><path d="M27 48Q27 34 32 34Q37 34 37 48Z" fill="#cfe4ff"/><path d="M6 56H58" stroke="#ffd14a" stroke-width="3"/>',
  '<path d="M6 56V30Q6 8 32 8Q58 8 58 30V56" fill="#3a3530"/><path d="M14 56V32Q14 16 32 16Q50 16 50 32V56" fill="#140f0c"/><circle cx="32" cy="40" r="6" fill="#2a3448"/><path d="M28 39Q29 41 30 40M34 39Q35 41 36 40" stroke="#9cf"/><path d="M29 44Q32 42 35 44" stroke="#9cf"/><path d="M26 42L24 48M38 42L40 48" stroke="#9cf" stroke-width="1.4"/>'
].map(p=>svg(p))
const marbleIcon=svg('<circle cx="32" cy="32" r="22" fill="#5ab8e8"/><circle cx="32" cy="32" r="22" fill="none" stroke="#e8fbff" stroke-width="3"/><path d="M20 26Q26 14 38 16" stroke="#fff" stroke-width="5"/><circle cx="40" cy="40" r="5" fill="#bfefff" stroke="none"/>')
const coinIcon=svg('<circle cx="32" cy="32" r="22" fill="#c8763a" stroke="#ffd9a0" stroke-width="4"/><circle cx="32" cy="32" r="8" fill="none" stroke="#8a4a1a" stroke-width="3"/>')
const species=['キス','アジ','カワハギ']
const fishDrawings=[
  '<path d="M21 18L38 9L43 17L64 9L70 19M24 29L35 36L44 30" fill="#e9bf76"/><path d="M4 24Q28 11 57 17L78 20L93 11L89 22L93 31L77 24C56 26 28 40 4 24Z" fill="#ffedb8"/><path d="M21 23Q35 19 74 21" stroke="#b59252"/>',
  '<path d="M27 16L43 4L49 14L61 10L68 18M47 32L60 37L66 29" fill="#639997"/><path d="M75 20L93 9L88 22L94 35L75 25" fill="#f7c361"/><path d="M4 25Q24 -2 76 20L78 25Q42 44 4 25Z" fill="#acd4d2"/><path d="M26 18L74 22M9 26Q40 32 70 25" stroke="#fffce1"/><circle cx="31" cy="17" r="2"/>',
  '<path d="M23 15L25 2L30 10M33 11Q52 0 61 11L60 36L34 38" fill="#d2a781"/><path d="M80 11Q92 22 80 34L62 26L62 18Z" fill="#9c8764"/><path d="M4 26L28 9Q54 3 68 21L65 26Q45 42 23 33Z" fill="#d4b380"/><path d="M32 11L37 28M43 12L51 31M53 14L59 25" stroke="#846958" stroke-width="4"/>'
].map((body,i)=>svg(`<g stroke-width="1.45">${body}<circle cx="${i===2?21:15}" cy="${i===2?18:22}" r="2.4" fill="#253d46" stroke="#fff8da"/></g>`,'0 0 98 42'))
const catDrawing=svg(`
  <path d="M23 30L25 10L37 18Q42 16 48 18L60 10L61 29Q62 44 42 44T23 30Z" fill="#fffae8"/>
  <path d="M24 27L26 12L37 19Q35 27 24 27" fill="#d7823d" stroke="none"/>
  <path d="M46 18L59 12L60 29Q49 26 46 18" fill="#424750" stroke="none"/>
  <path d="M31 30Q34 26 37 30M47 30Q50 26 53 30M39 34H45L42 36Z" stroke-width="1.6"/>
  <path d="M30 33L16 31M30 36L17 38M54 33L68 31M54 36L67 38" stroke-width="1.15"/>
  <path d="M10 48Q24 51 38 48T73 48M24 54H54" stroke="#639798"/>
`,'0 0 84 60')
export function makeUI(actions,world,entries){
  const hud = document.querySelector('#hud')
  hud.innerHTML = `
    <div id="lens" hidden></div>
    <div class="play">
      <div class="when">${sun}<div><div class="calendar"><span id="date"></span><span id="week"></span></div>
        ${svg('<path d="M1 3Q32 1 198 2L185 3Q50 3 5 5Z" fill="currentColor" stroke="none"/>','0 0 200 6')}
        <div id="time"></div></div></div>
      <div id="goal"></div>
      <nav><span class="purse" title="おこづかい">${coinIcon}<b id="money"></b></span><span>${pin}<b id="place"></b></span>
        <button data-do="sound" id="speaker"></button>
        <button data-do="photo" aria-label="写真モード" title="写真モード (P)">${cameraIcon}</button>
        <button data-do="map" aria-label="地図" title="地図 (M)">${mapIcon}</button>
      </nav>
      <div class="hints"><span><kbd>WASD</kbd> 移動</span><span><kbd>Shift</kbd> 走る</span><span>${mouse} ドラッグで見回す</span></div>
      <div class="tools">
        <button data-do="catch" title="虫あみを振る (Space)"><i>${ring}${net}</i><span><kbd>Space</kbd> 虫あみ</span></button>
        <button data-do="lens" id="marble" title="ビー玉でのぞく (Q)" hidden><i>${ring}${marbleIcon}</i><span><kbd>Q</kbd> ビー玉</span></button>
        <button data-do="journal" title="絵日記 (J)"><i>${ring}${book}</i><span><kbd>J</kbd> 絵日記</span></button>
      </div>
      <button id="prompt" hidden></button>
      <div id="pad"><i></i></div>
    </div>
    <div id="photo" hidden>
      <button data-do="close" title="写真モードを終了 (Esc / P)" aria-label="写真モードを終了">${lineIcon('M7 7L25 25M7 25L25 7')}</button>
      <div id="photo-help">ドラッグで見回す　<span>ホイールでズーム　</span>シャッターで保存</div>
      <div class="lens">
        <button data-do="wider" aria-label="ズームアウト" title="ズームアウト">${lineIcon('M7 16H25')}</button>
        <button data-do="closer" aria-label="ズームイン" title="ズームイン">${lineIcon('M7 16H25M16 7V25')}</button>
      </div>
      <button data-do="shutter" aria-label="写真を保存" title="写真を端末に保存 (PNG)"></button>
    </div>
    <div id="pier" hidden>
      <button data-do="leave" title="釣りをやめる (Esc)">釣りをやめる <kbd>Esc</kbd></button>
      <div id="fishing-status" aria-live="polite"></div>
      <button data-do="reel"></button>
    </div>
    <div id="talk" hidden data-do="next-line"><div class="who"></div><p></p><div class="choices"></div><i class="more">▼</i></div>
    <div id="ride" hidden><div class="window"><div class="sky"></div><div class="sea"></div><div class="poles"></div><div class="frame"></div></div><p>ガタン、ゴトン……</p></div>
    <div id="ending" hidden><p></p></div>
    <div id="fade"></div>
    <div id="notice" role="status"></div>
    <dialog aria-label="夏休みの手帳"></dialog>`
  const $ = sel => hud.querySelector(sel)
  const api={story:null,npcSpots:null}
  const stick={x:0,y:0}, pad=$('#pad'), dialog=$('dialog')
  let pointer=null, timer, current, selected=-1, zSelected=0
  function move(e){
    if(e.pointerId!==pointer)return
    const r=pad.getBoundingClientRect(), x=e.clientX-r.left-r.width/2, y=e.clientY-r.top-r.height/2
    const size=r.width*0.33, len=Math.max(size,Math.hypot(x,y))
    stick.x=x/len;stick.y=y/len
    pad.firstChild.style.transform=`translate(${stick.x*size}px,${stick.y*size}px)`
  }
  function reset(){
    pointer=null
    stick.x=stick.y=0
    pad.firstChild.style.transform=''
  }
  pad.onpointerdown=e=>{
    if(pointer!==null)return
    pointer=e.pointerId
    pad.setPointerCapture(pointer)
    move(e)
  }
  pad.onpointermove=move
  pad.onlostpointercapture=reset
  window.addEventListener('blur',reset)
  hud.onclick=e=>{
    const btn=e.target.closest('[data-do]')
    if(!btn)return
    const type=btn.dataset.do
    if(type==='sound'||type==='reel')btn.blur()
    if(type==='shutter'){
      $('#photo').animate([{backgroundColor:'#ffffffbf'},{backgroundColor:'transparent'}],{duration:260})
    }
    if(type==='read'){
      selected=Number(btn.dataset.index)
      showEntry(current)
      if(selected<3 && current.found.includes(selected))actions('replay',selected)
    } else if(type==='zread'){
      zSelected=Number(btn.dataset.index)
      showFushigi(current)
    } else if(type==='choose')actions('choose',Number(btn.dataset.index))
    else actions(type)
  }
  dialog.oncancel=e=>{ e.preventDefault();actions('close') }
  dialog.onclick=e=>{ if(e.target===dialog)actions('close') }

  function toast(title,subtitle=''){
    const el=$('#notice')
    el.replaceChildren()
    for(const [tag,value] of [['strong',title],['small',subtitle]]){
      if(!value)continue
      const line=document.createElement(tag)
      line.textContent=value
      el.append(line)
    }
    clearTimeout(timer)
    el.classList.remove('appear')
    void el.offsetWidth
    el.classList.add('appear')
    timer=setTimeout(()=>el.classList.remove('appear'),3500)
  }

  function townMap(s){
    const X=x=>210+x*5, Y=z=>69+z*5
    const road=Array.from({length:72},(_,i)=>`${X(world.road(i-41))} ${Y(i-41)}`).join(' L')
    const labels=['潮待ち坂 バス停','風待神社','海辺の桟橋']
    const diagram=svg(`
      <rect width="420" height="420" y="-180" fill="#e3e5bd"/>
      <path d="M0 -180H420V-130Q367 -108 320 -129T200 -131T80 -126L0 -136Z" fill="#84c9d0" stroke="#fcf6e5" stroke-width="6"/>
      <path d="M0 -140Q90 -122 176 -141T345 -142L420 -148M21 -158L78 -149M305 -164L341 -162" stroke="#ecf6ef"/>
      <path d="M210 -129V-170" stroke="#9b754e" stroke-width="17"/>
      <path d="M0 53Q88 101 143 27T104 -113L0 -112ZM252 220Q236 49 420 44V220Z" fill="#c4d494" stroke="none"/>
      ${Array.from({length:18},(_,i)=>`<path d="M${i<9?21+i*11:247+i*7} ${i<9?-79+(i*71)%128:116+(i*47)%93}l9 -17 9 17h-18M9 0" fill="#78a478" stroke="#497e62"/>`).join('')}
      <path d="M0 -130H420M213 69H147M214 -29H420" stroke="#fff8dd" stroke-width="13"/>
      ${[[149,-87],[69,-64],[115,-42],[251,-54],[329,-70],[258,-4],[288,15],[306,65],[161,153],[80,172],[327,153]].map(([x,y])=>`<path d="M${x} ${y}h25v17h-25Z" fill="#d3a77a" stroke="#b58568"/>`).join('')}
      <path d="M${road}" stroke="#c1aa88" stroke-width="26"/>
      <path d="M${road}" stroke="#fff8db" stroke-width="22"/>
      <g fill="#294c58" stroke="none" font-size="16" font-weight="bold">
        <text x="367" y="-53">N</text><path d="M364 -75L374 -110L384 -75L374 -82Z"/>
        <text x="260" y="110" fill="#617854" font-size="14">ひまわり丘</text>
        ${world.sites.map(({x,z},i)=>{
          const u=X(x), v=Y(z), left=i===1
          return `<g transform="translate(${u} ${v})">
            <text x="${left?-19:19}" y="6" text-anchor="${left?'end':'start'}" stroke="#fff8db" stroke-width="5" paint-order="stroke">${labels[i]}</text>
            <circle r="13" fill="${s.found.includes(i)?'#42786a':'#b95637'}" stroke="#fff" stroke-width="2"/>
            <text y="6" text-anchor="middle" fill="#fff">${i+1}</text></g>`
        }).join('')}
      </g>
      <path d="M0 ${Y(-40.2)}H420" stroke="#6b5b4b" stroke-width="5"/>
      <path d="M0 ${Y(-40.2)}H420" stroke="#e8e0d0" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M190 ${Y(29.6)}h40v14h-40Z" fill="#5a7a4a" stroke="none"/>
      <path d="M${X(-2.3)} ${Y(29.6)+1}a11 11 0 0 1 23 0Z" fill="#222" stroke="none"/>
      ${extras(s,X,Y,[[7,-13.2,'みお屋'],[-22,-37.8,'潮待ち駅'],[0,-40.2,'踏切'],[0,28.6,'潮見隧道'],[4.6,-20.6,'電話'],[-30.4,-16.2,'地蔵']])}
      <g transform="translate(${X(s.x)} ${Y(s.z)}) rotate(${-s.yaw*180/Math.PI})">
        <circle r="17" fill="#388cb7" opacity=".23" stroke="none"/>
        <path d="M0 -15L10 11L0 6L-10 11Z" fill="#126994" stroke="white" stroke-width="2.5"/>
      </g>`,'0 -180 420 400')
    return `<div class="map-art">${diagram}</div>
      <article><h2>潮待ち坂の歩き方</h2>
      <p>青い矢印が今いるところ。<b class="bang">！</b>はおねがいがある人、<b class="dot"></b>は町の人。</p>
      <p>① バス停　② 風待神社　③ 桟橋　印の近くで E。坂の下の港には駅と踏切。電車でひと駅で、となり町の<b>汐見浜</b>。</p>
      <p>坂のいちばん上には古いトンネル、潮見隧道。……夕方は入らないほうがいいらしい。</p>
      <button class="ink" data-do="close">散歩にもどる</button></article>`
  }

  // Shops, stations and people on top of either map.
  function extras(s,X,Y,spots){
    const people=(api.npcSpots?.()||[]).filter(n=>n.zone===s.zone)
    return `<g font-size="12" font-weight="bold" fill="#294c58" stroke="none">
      ${spots.map(([x,z,label])=>`<g transform="translate(${X(x)} ${Y(z)})"><rect x="-5" y="-5" width="10" height="10" rx="2" fill="#f2c14e" stroke="#7a5a2a"/>
        <text x="8" y="4" stroke="#fff8db" stroke-width="4" paint-order="stroke">${label}</text></g>`).join('')}
      ${people.map(n=>`<g transform="translate(${X(n.x)} ${Y(n.z)})"><circle r="${n.bang?8:5}" fill="${n.bang?'#d8432c':'#5a8a6a'}" stroke="#fff" stroke-width="2"/>
        ${n.bang?'<text y="4" text-anchor="middle" fill="#fff" font-size="11">！</text>':''}
        <text y="-11" text-anchor="middle" font-size="11" stroke="#fff8db" stroke-width="4" paint-order="stroke">${n.name}</text></g>`).join('')}
    </g>`
  }
  function beachMap(s){
    const X=x=>210+(x-BX)*6, Y=z=>69+z*5
    const diagram=svg(`
      <rect width="420" height="420" y="-180" fill="#d8e0b0"/>
      <path d="M0 -180H420V${Y(-40.8)}H0Z" fill="#84c9d0"/>
      <path d="M0 ${Y(-40.8)}H420V${Y(-21)}H0Z" fill="#f2e4b8"/>
      <path d="M0 ${Y(-21)}H420V${Y(-17.3)}H0Z" fill="#d6d0c0"/>
      <path d="M0 ${Y(-16)}H420" stroke="#6b5b4b" stroke-width="5"/>
      <path d="M0 ${Y(-16)}H420" stroke="#e8e0d0" stroke-width="2" stroke-dasharray="4 5"/>
      <path d="M${X(BX)} ${Y(-14)}V${Y(26)}" stroke="#fff8db" stroke-width="16"/>
      <path d="M${X(BX-15)} ${Y(-30)}h60v30h-60Z" fill="#b98c62" stroke="#7a5a3e"/>
      ${[[22,-27],[25.5,-29.5],[28,-34],[22.5,-33.5],[26.5,-39]].map(([x,z])=>`<circle cx="${X(BX+x)}" cy="${Y(z)}" r="9" fill="#8a8578" stroke="none"/>`).join('')}
      ${[[-13,3],[13,6],[-14,14],[14,16],[-13,-7],[19,-6]].map(([x,z])=>`<path d="M${X(BX+x)-14} ${Y(z)-12}h28v24h-28Z" fill="#d3a77a" stroke="#b58568"/>`).join('')}
      <path d="M${X(BX+5.6)} ${Y(-14.7)}h59v7h-59Z" fill="#b9b2a2" stroke="none"/>
      <path d="M190 ${Y(25.9)}h40v14h-40Z" fill="#5a7a4a" stroke="none"/>
      ${extras(s,X,Y,[[BX+10.5,-11,'汐見浜駅'],[BX-10,-27,'海の家'],[BX-6.2,20.6,'浜の祠'],[BX,25,'潮見隧道'],[BX+24,-33,'岩場'],[BX+16,-33,'監視台']])}
      <g transform="translate(${X(s.x)} ${Y(s.z)}) rotate(${-s.yaw*180/Math.PI})">
        <circle r="17" fill="#388cb7" opacity=".23" stroke="none"/>
        <path d="M0 -15L10 11L0 6L-10 11Z" fill="#126994" stroke="white" stroke-width="2.5"/>
      </g>`,'0 -180 420 400')
    return `<div class="map-art">${diagram}</div>
      <article><h2>汐見浜の歩き方</h2>
      <p>潮待ちからひと駅、海水浴の町。駅を出て踏切をわたると、すぐ砂浜。</p>
      <p>海の家「なぎさ」ではかき氷。駅長さんに話せば、いつでも潮待ちへ帰れる。</p>
      <p>町のいちばん奥には、潮見隧道のもう一方の入口。</p>
      <button class="ink" data-do="close">散歩にもどる</button></article>`
  }
  function tunnelMap(){
    return `<div class="map-art">${svg('<rect width="420" height="400" fill="#1c1814"/><path d="M60 0V400M360 0V400" stroke="#4a4038" stroke-width="10"/>'+Array.from({length:12},(_,i)=>`<circle cx="120" cy="${20+i*33}" r="5" fill="#ffb24a"/>`).join('')+'<text x="210" y="210" text-anchor="middle" fill="#8a7a6a" font-size="22">？</text>','0 0 420 400')}</div>
      <article><h2>潮見隧道</h2><p>地図には、ただ一本の線がかいてあるだけ。</p><p>出口がないときは……ビー玉。</p><button class="ink" data-do="close">もどる</button></article>`
  }
  function quests(s){
    const list=api.story?.quests()||[]
    const owned=Object.entries(s.items).filter(([id])=>ITEMS[id])
    return `<section class="quests"><h2>おねがい帳</h2>
      <div class="summary">${s.goal}</div>
      <ul>${list.map(q=>`<li class="${q.state}"><b>${q.title}</b><small>${q.who}</small><p>${q.text}</p>
        <i>${q.state==='done'?'すんだ':q.state==='ready'?'報告しよう':'とちゅう'}</i></li>`).join('')}</ul></section>
      <article class="bag"><h3>もちもの</h3>
      <p class="purse-line">${coinIcon}<b>${s.money}円</b>　<small>ひろった10円玉 ${s.coins.length} / 10</small></p>
      ${owned.length?`<ul>${owned.map(([id,n])=>`<li><b>${ITEMS[id].name}${n>1?' ×'+n:''}</b><small>${ITEMS[id].text}</small></li>`).join('')}</ul>`:'<p>ポケットには、まだなにもない。</p>'}
      ${advance(s)}</article>`
  }
  function zukan(s){
    return `<section><h2>ふしぎ図鑑</h2>
      <div class="summary">見つけたふしぎ <b>${s.fushigi.length} / ${FUSHIGI.length}</b></div>
      <div class="stamps four">${FUSHIGI.map((f,i)=>{
        const got=s.fushigi.includes(f.id)
        return `<button data-do="zread" data-index="${i}" class="${got?'':'locked'}">${fushigiArt[i]}<span>${got?f.name:'？'}</span></button>`
      }).join('')}</div>
      ${s.story>=2?`<p class="kakera">ミオのかけら　${'●'.repeat(Math.min(5,s.fushigi.filter(x=>x!=='enen').length))}${'○'.repeat(Math.max(0,5-s.fushigi.filter(x=>x!=='enen').length))}</p>`:''}
      </section><article><div id="fushigi" aria-live="polite"></div>${advance(s)}</article>`
  }
  function showFushigi(s){
    const f=FUSHIGI[zSelected], got=s.fushigi.includes(f.id)
    hud.querySelectorAll('[data-do=zread]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===zSelected)))
    const el=$('#fushigi')
    if(!el)return
    el.innerHTML=`<div class="drawing ${got?'':'locked'}">${fushigiArt[zSelected]}</div>
      <h3>${got?f.name:'まだ見ぬふしぎ'}</h3>
      <small>${f.where}・${f.when}</small>
      <p>${got?f.text:s.items.marble?f.hint:'……なにか、見えないものがいるらしい。'}</p>
      ${got&&s.story>=2&&f.id!=='enen'?`<p class="memory">ミオのかけら　「${f.memory}」</p>`:''}`
  }
  function advance(s){
    const evening=s.minutes>=1050
    return `<button class="ink" data-do="${evening?'next':'evening'}">${evening?'次の朝へ':'夕方までひと休み'}　→</button>`
  }
  function logbook(s){
    const lines=['ぼくが釣ったのに、あいつのほうが得意そうだ。','きのうより、ちょっと近い。','今夜は、海に灯りがともるらしい。']
    const hint=s.sawEvening?'あしたも、ここで待ち合わせ。':
      s.fishingDays>=3?'夕方の５時半を過ぎたら、釣り場のもう少し先でミケの隣に座ってみよう。':
      s.lastFishingDay===s.day?'今日はもう釣れたよ。次の朝、また桟橋に行ってみよう。':
      '桟橋の先で「釣りをする」。三日、魚を釣り上げたら、ミケと仲よくなれるかな。'
    return `<section class="log"><h2>桟橋のミケ</h2>
      <div class="summary">8月${s.day}日　${weekday(s.day)}曜日 <b>魚を釣った日　${s.fishingDays}日</b></div>
      <h3>いちばん大きな魚</h3>
      ${species.map((name,i)=>`<div class="record ${s.records[i]?'':'locked'}">${fishDrawings[i]}<span>${name}</span><b>${s.records[i]||'―'} cm</b></div>`).join('')}
      </section>
      <article class="story">${catDrawing}<h3>ミケとぼく</h3>
      ${s.fishingDays?lines.slice(0,s.fishingDays).map((line,i)=>`<p><b>${i+1}日目</b>　${line}</p>`).join(''):
        '<p>桟橋の先に三毛猫がいた。ぼくの釣り竿から、ちっとも目をはなさない。</p>'}
      <p class="reward">${hint}</p>${advance(s)}</article>`
  }
  function journal(s){
    const done=s.found.length===entries.length
    return `<section><h2>八月、潮待ち坂</h2>
      <div class="summary">8月${s.day}日　${weekday(s.day)}曜日　晴れ <b>${s.found.length} / ${entries.length}</b></div>
      ${['まちの音','見つけた虫','夏のあじ'].map((label,j)=>`<h3>${label}</h3><div class="stamps">
      ${entries.slice(j*3,j*3+3).map((entry,k)=>{
        const i=j*3+k, found=s.found.includes(i)
        return `<button data-do="read" data-index="${i}" class="${found?'':'locked'}">${art[i]}<span>${found?entry.name:'？'}</span></button>`
      }).join('')}</div>`).join('')}</section>
      <article><div id="memory" aria-live="polite"></div>
      ${done?'<p class="reward">九つの夏を、ぜんぶ描いた。冬になっても、このページを開けば、きっとまたあの坂に立てる。</p>':''}
      ${advance(s)}</article>`
  }
  function showEntry(s){
    const entry=entries[selected], found=s.found.includes(selected)
    hud.querySelectorAll('[data-do=read]').forEach((el,i)=>el.setAttribute('aria-pressed',String(i===selected)))
    $('#memory').innerHTML=`<div class="drawing ${found?'':'locked'}">${art[selected]}</div>
      <h3>${found?entry.name:'探してみよう'}</h3>
      <p>${found?entry.text:entry.hint}</p>
      ${found && selected<3?'<small>絵を押すと、もう一度音が聞けるよ。</small>':''}`
  }

  function weekday(day){return '月火水木金土日'[(day+4)%7]}
  function showFishing(s){
    const phase=s.fishing
    const {id,cm,newBest}=s.lastFish||{}
    const messages={
      cast:['糸を投げた。','浮きが沈むまで待とう。'],
      wait:['浮きを見て……','沈んだらすぐに引こう。'],
      bite:['きたっ！',''],
      miss:['逃げられちゃった。','浮きがぐっと沈んだら、すぐに引こう。'],
      caught:[`${species[id]}　${cm} cm${newBest?'　新記録！':''}`,'ミケが見てる。釣り日記に書いておこう。']
    }
    $('#pier').dataset.phase=phase
    const [headline,detail]=messages[phase]
    $('#fishing-status').innerHTML=`<strong>${headline}</strong>${detail?`<small>${detail}</small>`:''}`
    const retry=phase==='caught'||phase==='miss'
    $('[data-do=reel]').innerHTML=`<kbd>Space</kbd> ${retry?'もう一度釣る':'引く'}`
  }
  let lastMinute,lastDay,lastSound,lastPlace,lastPrompt,lastPanel,lastMode='',lastGoal,lastMoney,lastTalk='',typed=0,lastRide,lastEnding=''
  // Talk box: a little typewriter, then the choices.
  function renderTalk(s,dt){
    const box=$('#talk'), tk=s.talk
    box.hidden=!tk||!!s.panel
    hud.classList.toggle('talking',!!(tk||s.ride||s.ending))
    if(!tk){lastTalk='';return}
    const line=tk.lines[tk.i]||'', key=tk.name+'|'+tk.i+'|'+tk.lines.length+'|'+tk.choosing
    if(key!==lastTalk){
      if(!lastTalk.startsWith(tk.name+'|'+tk.i+'|'))typed=0
      lastTalk=key
      box.querySelector('.who').textContent=tk.name
      box.classList.toggle('mio',tk.name==='ミオ'||tk.name==='？？？')
      const c=box.querySelector('.choices')
      c.innerHTML=tk.choosing?tk.choices.map((ch,i)=>`<button data-do="choose" data-index="${i}"><kbd>${i+1}</kbd>${ch.label}</button>`).join(''):''
      box.querySelector('.more').hidden=tk.choosing
    }
    const full=typed>=line.length
    typed=Math.min(line.length,typed+dt*42)
    if(!full||box.querySelector('p').textContent!==line.slice(0,Math.floor(typed)))
      box.querySelector('p').textContent=line.slice(0,Math.floor(typed))
  }
  api.typing=()=>{
    const tk=current?.talk
    if(!tk||tk.choosing)return false
    const line=tk.lines[tk.i]||''
    if(typed<line.length){typed=line.length;return true}
    return false
  }
  let lastT=performance.now()
  function render(s){
    current=s
    const now=performance.now(), dt=Math.min(.1,(now-lastT)/1000)
    lastT=now
    renderTalk(s,dt)
    const ride=!!s.ride
    if(ride!==lastRide){lastRide=ride;$('#ride').hidden=!ride}
    $('#fade').style.opacity=String(Math.min(1,s.fade||0))
    const endKey=s.ending?(s.ending.fade?(s.ending.t>2?'b':'a'):'talk'):''
    if(endKey!==lastEnding){
      lastEnding=endKey
      const el=$('#ending')
      el.hidden=!endKey||endKey==='talk'
      el.classList.toggle('white',endKey==='b')
      el.querySelector('p').innerHTML=endKey==='b'?'……また、夏にね。<small>E で目をさます</small>':''
    }
    $('#lens').hidden=!s.lens
    hud.classList.toggle('lensing',!!s.lens)
    const mode=s.photo?'photo':s.sitting?'sit':s.fishing||''
    if(lastMode!==mode){
      lastMode=mode
      reset()
      $('.play').hidden=!!mode
      $('#photo').hidden=!s.photo&&!s.sitting
      $('#pier').hidden=!s.fishing
      if(mode)$('#notice').classList.remove('appear')
      if(s.fishing)showFishing(s)
      const exit=$('#photo [data-do=close]')
      exit.title=s.sitting?'立ち上がる (E / Esc)':'写真モードを終了 (Esc / P)'
      exit.setAttribute('aria-label',s.sitting?'立ち上がる':'写真モードを終了')
      $('#photo').classList.toggle('seated',s.sitting)
      if(s.photo){
        $('#photo-help').animate([{opacity:1},{opacity:1,offset:.78},{opacity:0}],{duration:3800,fill:'forwards'})
      }
    }
    if(mode)return
    const minutes=Math.floor(s.minutes)
    if(minutes!==lastMinute){
      lastMinute=minutes
      $('#time').innerHTML=`${minutes<720?'午前':'午後'} <strong>${Math.floor(minutes/60)%12||12}:${String(minutes%60).padStart(2,'0')}</strong>`
    }
    if(s.day!==lastDay){
      lastDay=s.day
      $('#date').innerHTML=`<strong>8</strong>月<strong>${s.day}</strong>日`
      $('#week').textContent=weekday(s.day)
    }
    if(lastSound!==s.sound){
      lastSound=s.sound
      const el=$('#speaker')
      el.innerHTML=speaker(s.sound)
      el.title=s.sound?'音を消す':'音を出す'
      el.setAttribute('aria-label',el.title)
    }
    if(lastGoal!==s.goal){
      lastGoal=s.goal
      const el=$('#goal')
      el.hidden=!s.goal
      el.innerHTML=s.goal?`<small>いまやること</small>${s.goal}`:''
      if(s.goal)el.animate([{transform:'translateY(-6px)',opacity:0},{transform:'none',opacity:1}],{duration:500})
    }
    if(lastMoney!==s.money){
      lastMoney=s.money
      $('#money').textContent=s.money+'円'
      $('#marble').hidden=!s.items.marble
    }
    $('#marble').classList.toggle('on',!!s.lens)
    $('.hints').hidden=s.day>2||s.story>=2
    if(lastPlace!==s.location){
      $('#place').textContent=s.location
      lastPlace=s.location
    }
    const prompt=s.prompt, message=prompt?prompt.key+prompt.label:''
    if(message!==lastPrompt){
      lastPrompt=message
      const el=$('#prompt')
      el.hidden=!prompt
      if(prompt){
        el.dataset.do=prompt.key==='Space'?'catch':'inspect'
        el.innerHTML=`<kbd>${prompt.key}</kbd> ${prompt.label}`
      }
    }
    const key=s.panel?[s.panel,s.day,s.zone,s.minutes>=1050,s.money,s.story,s.fushigi.length,Object.keys(s.items).join(),...s.found].join('-'):''
    if(key===lastPanel)return
    lastPanel=key
    if(!s.panel){
      if(dialog.open)dialog.close()
      $('.play').hidden=false
      return
    }
    reset()
    $('.play').hidden=true
    const P=s.panel, on=name=>P===name?'disabled aria-current="page"':''
    selected=s.found.at(-1)??0
    zSelected=Math.max(0,FUSHIGI.findIndex(f=>f.id===s.fushigi.at(-1)))
    const map=()=>s.zone==='beach'?beachMap(s):s.zone==='tunnel'?tunnelMap(s):townMap(s)
    const body={map,logbook:()=>logbook(s),quests:()=>quests(s),zukan:()=>zukan(s)}[P]||(()=>journal(s))
    dialog.innerHTML=`<div class="page">
      <div class="tabs"><button data-do="map" title="地図 (M)" ${on('map')}>地図</button>
        <button data-do="quests" title="おねがい帳 (N)" ${on('quests')}>おねがい</button>
        <button data-do="journal" title="絵日記 (J)" ${on('journal')}>絵日記</button>
        <button data-do="zukan" title="ふしぎ図鑑 (F)" ${on('zukan')}>ふしぎ</button>
        <button data-do="logbook" ${on('logbook')}>釣り日記</button></div>
      <button class="exit" data-do="close" aria-label="閉じる" title="閉じる (Esc)">${lineIcon('M7 7L25 25M7 25L25 7')}</button>
      <div class="sheets ${P}">${body()}</div></div>`
    if(P==='journal')showEntry(s)
    if(P==='zukan')showFushigi(s)
    if(!dialog.open)dialog.showModal()
    dialog.scrollTop=0
  }
  Object.assign(api,{render,toast,stick})
  return api
}
