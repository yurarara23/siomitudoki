// People, requests, wonders and the summer's main thread. Everything here is
// plain data plus small functions that talk to the game through `G`.
import { BX } from './beach.js'

export const ITEMS={
  marble:{name:'ビー玉',text:'ラムネびんから出てきた、青いビー玉。のぞくと、ふしぎなものが見える。（Q）'},
  atari:{name:'あたり棒',text:'「あたり」の焼き印。みお屋でもう一本と交換できる。'},
  package:{name:'お届け物',text:'みお屋のおばあちゃんからあずかった、新聞紙の包み。汐見浜の海の家へ。'},
  omamori:{name:'風待のお守り',text:'神主さんにもらったお守り。暗いところで、すこしだけ心強い。'},
  shell:{name:'さくら貝',text:'ソラにもらった、うすもも色の貝がら。耳にあてると波の音。'},
  sandal:{name:'小さなサンダル',text:'岩場で見つけた、子ども用の片方だけのサンダル。'},
  ticket:{name:'記念きっぷ',text:'駅長さんにもらった硬いきっぷ。これがあれば、電車にいつでも乗れる。'},
  photo:{name:'古い写真',text:'昭和十三年の夏。麦わら帽子の女の子と、坊主頭の男の子。'},
  superball:{name:'スーパーボール',text:'くじで当たった。思いきり投げると、屋根をこえる。'},
  taketombo:{name:'竹とんぼ',text:'くじで当たった。手のひらでこすると、空へ。'},
  frog:{name:'ブリキのカエル',text:'くじで当たった。ねじを巻くと、ぴょこぴょこ跳ねる。'},
  whistle:{name:'ラムネ笛',text:'くじで当たった。ふくと、ピーッと夏の音がする。'}
}
export const PRIZES=['superball','taketombo','frog','whistle']

export const FUSHIGI=[
  {id:'kakurenbo',name:'かくれんぼの子',where:'風待神社',when:'夕方',
    hint:'神主さんが言っていた。夕方の神社で「もういいよ」と声がするらしい。社のうらをビー玉で。',
    text:'社のうらで、だれかがずっとしゃがんでいた。「もういいよ」と言ったきり、だれにも見つけてもらえなかったらしい。ビー玉ごしに「みーつけた」と言ったら、うれしそうに消えた。',
    memory:'かくれんぼが好きだった。いつも、見つけてもらえるのを待ってた。'},
  {id:'fumikiri',name:'夕やけ踏切',where:'港の踏切',when:'夕方・遮断機が下りたとき',
    hint:'源じいのうわさ。夕方、踏切が鳴っているあいだに、ビー玉で線路の向こうを見てみよう。',
    text:'カンカンと鳴る踏切の向こうに、麦わら帽子の子が立っていた。電車が通りすぎたら、もういなかった。手をふっていた気がする。',
    memory:'踏切の向こうに、帰りたい家があった。'},
  {id:'denwa',name:'鳴る電話',where:'みお屋の先の電話ボックス',when:'夕方',
    hint:'夕方になると、だれもいない電話ボックスで、電話が鳴るんだって。',
    text:'だれもいない電話ボックスで、ジリリと電話が鳴った。受話器をとると、ざあざあという波の音と、小さな声。「……もしもし。そっちは、まだ夏？」',
    memory:'電話で、だれかに「むかえにきて」って言いたかった。'},
  {id:'radio',name:'昭和のラジオ',where:'汐見浜・海の家',when:'いつでも',
    hint:'海の家のマサ兄が、ラジオがおかしいと言っていた。ビー玉でのぞいてから聞いてみよう。',
    text:'海の家のラジオが、知らない放送をひろった。「……昭和十三年、八月。汐見浜で、女の子がゆくえ知れずに……」ざざっ。ふつうの野球中継にもどった。',
    memory:'あの日、海の家のラジオから、お祭りの歌が聞こえてた。'},
  {id:'kaisou',name:'回送電車',where:'汐見浜駅のホーム',when:'夕方 5時半すぎ',
    hint:'駅長さんのひみつの話。夕方おそく、時刻表にない電車がホームに止まるらしい。',
    text:'夕方のホームに、明かりのない電車が止まっていた。窓の中は、麦わら帽子の人たちでいっぱい。ドアは開かないまま、音もなく走っていった。',
    memory:'あの電車に乗れば、帰れると思ってた。'},
  {id:'ashiato',name:'ならんで歩く子',where:'汐見浜の砂浜',when:'お昼まで',
    hint:'ソラが言っていた。朝の浜には、いっしょに歩く子がいる。ビー玉をのぞいて砂浜を歩こう。',
    text:'朝の砂浜を歩くと、ぼくの足あとのとなりに、もうひとつ小さな足あとがついてきた。ビー玉でのぞくと、白いワンピースの子が楽しそうに歩いていた。',
    memory:'朝の浜を、はだしで歩くのが好きだった。'},
  {id:'kageokuri',name:'かげおくり',where:'ひまわり丘',when:'お昼ごろ',
    hint:'ケンタのうわさ。お昼のひまわり丘で、ビー玉をのぞいたまま、しばらくじっとしてみよう。',
    text:'お昼のひまわり丘で、かげをじっと見つめてから空を見上げた。白いかげが空にうかぶ。ぼくのかげと、だれかのかげと……知らない女の子のかげ。',
    memory:'だれかと、かげおくりをする約束をしてた。'},
  {id:'enen',name:'えんえんさま',where:'潮見隧道',when:'夕方',
    hint:'えんえんトンネル。夕方に入ると、出られなくなるといううわさ。',
    text:'トンネルの中で、ずっと泣いている子がいた。「えーん、えーん」。だから、えんえんトンネル。手をつないだら、泣きやんだ。',
    memory:'もう、ひとりじゃない。'}
]
export const fushigiIndex=id=>FUSHIGI.findIndex(f=>f.id===id)

// Ten-yen coins dropped around both towns.
export const COINS=[
  [-3.75,-15.4],[-25.4,-1.2],[10.6,8.6],[1.5,28.4],[30.4,-38.0],
  [BX-14.6,-30.8],[BX+27.2,-30.8],[BX-7.8,19.2],[BX+14.6,-13.9],[BX+17,-34.2]
]

export const NPCS={
  baachan:{name:'みお屋のおばあちゃん',look:'tae'},
  kenta:{name:'ケンタ',look:'kenta'},
  gen:{name:'源じい',look:'gen'},
  kannushi:{name:'神主さん',look:'kannushi'},
  masa:{name:'マサ兄',look:'masa'},
  ekicho:{name:'駅長さん',look:'ekicho'},
  sora:{name:'ソラ',look:'sora'},
  mio:{name:'？？？',look:'mio'}
}

export function makeStory(G){
  const S=()=>G.state
  const F=()=>S().flags
  const has=id=>(S().items[id]||0)>0
  const got=id=>S().fushigi.includes(id)
  const kakera=()=>S().fushigi.filter(id=>id!=='enen').length
  const dusk=()=>S().minutes>=1020
  const yen=n=>n+'円'

  // Where each person stands right now. Returning null hides them.
  function placement(id){
    const s=S()
    switch(id){
      case 'baachan':return {x:7.15,z:-13.16,yaw:-Math.PI/2}
      case 'kenta':return s.minutes<1080?{x:9.3,z:6.6,yaw:-1.9}:{x:-1.2,z:-18.6,yaw:Math.PI}
      case 'gen':return {x:12.6,z:-37.7,yaw:Math.PI}
      case 'kannushi':return {x:-15.3,z:-2.75,yaw:Math.PI/2}
      case 'masa':return {x:BX-10,z:-24.55,yaw:Math.PI}
      case 'ekicho':return {x:BX+9.2,z:-13.95,yaw:Math.PI}
      case 'sora':return s.minutes<1050?{x:BX+6.4,z:-31.2,yaw:.6}:null
      case 'mio':{
        if(s.story<1||s.story>=4)return null
        if(s.story===1)return {x:-14.6,z:.95,yaw:Math.PI/2}
        if(s.story===3)return {x:1.6,z:27.3,yaw:Math.PI}
        const spot=s.day%3
        if(spot===0)return {x:7.2,z:11.4,yaw:-2.4}
        if(spot===1)return {x:-3.6,z:-38.2,yaw:Math.PI}
        return {x:BX-1.5,z:-36.5,yaw:Math.PI}
      }
    }
    return null
  }

  function shopMenu(){
    const s=S()
    const choices=[
      {label:'ラムネ（80円）',run:buyRamune},
      {label:'当たりつきアイス（50円）',run:buyIce},
      {label:'くじ（20円）',run:lottery}
    ]
    if(has('atari'))choices.push({label:'あたり棒をアイスと交換',run:()=>{G.take('atari');eatIce(true)}})
    choices.push({label:'話をする',run:baachanTalk},{label:'またね',run:()=>G.say(NPCS.baachan.name,['まいど。気をつけてお帰り。'])})
    return choices
  }
  function buyRamune(){
    if(!G.pay(80))return G.say(NPCS.baachan.name,['おや、お金がちょいと足りないねえ。'],{choices:shopMenu()})
    G.play('ramune')
    G.discover(6)
    if(!has('marble')){
      G.give('marble')
      if(S().story<1)S().story=1
      return G.say(NPCS.baachan.name,[
        '（ポンッ！　ビー玉が落ちて、しゅわしゅわと泡がはじけた）',
        'のみ終わったら、そのビー玉はとっておきな。',
        'ビー玉ごしにのぞくとね、夏には、見えないものが見えるって言うよ。',
        '……なあんてね。昔の子どもは、みんなそう言ってたのさ。'
      ],{done:()=>G.toast('ビー玉を手に入れた','Q キーか「ビー玉」ボタンで、のぞいてみよう')})
    }
    G.say('ぼく',['（ポンッ。しゅわしゅわ……つめたくて、のどがきゅっとなる）'],{choices:shopMenu()})
  }
  function eatIce(free){
    G.discover(7)
    const s=S()
    s.flags.ice=(s.flags.ice||0)+1
    const win=s.flags.ice%3===0||Math.random()<.18
    if(win){
      G.give('atari')
      G.play('coin')
      return G.say('ぼく',[free?'（交換したアイスを食べた。……棒に、また「あたり」！）':'（シャリッ。……棒に「あたり」の文字！）'],{choices:shopMenu()})
    }
    G.say('ぼく',['（シャリシャリ。ソーダ味。棒は……はずれ）'],{choices:shopMenu()})
  }
  function buyIce(){
    if(!G.pay(50))return G.say(NPCS.baachan.name,['あと少し足りないね。十円玉、どこかに落ちてないかい。'],{choices:shopMenu()})
    eatIce(false)
  }
  function lottery(){
    if(!G.pay(20))return G.say(NPCS.baachan.name,['くじは二十円だよ。'],{choices:shopMenu()})
    const left=PRIZES.filter(p=>!has(p))
    G.play('paper')
    if(!left.length||Math.random()<.35)return G.say('ぼく',['（三角のくじをやぶく。……「スカ」）'],{choices:shopMenu()})
    const prize=left[Math.floor(Math.random()*left.length)]
    G.give(prize)
    G.say(NPCS.baachan.name,['おや、あたりだ。「'+ITEMS[prize].name+'」だよ。'],{choices:shopMenu()})
  }
  function baachanTalk(){
    const s=S(), f=F()
    if(s.story>=4&&!has('photo')){
      G.give('photo')
      s.story=5
      return G.say(NPCS.baachan.name,[
        '……おや。その顔。',
        'そうかい。……ミオに、会ったんだね。',
        '（おばあちゃんは、引き出しから古い写真を出した）',
        'これはね、昭和十三年の夏。わたしが十のときさ。',
        'となりの坊主頭はね、あんたのおじいちゃんだよ。',
        'あの夏、わたしは汐見浜で迷子になってね。暗くなって、トンネルの中で、ずっと泣いてた。',
        'むかえに来てくれたのが、あの子だった。……手をつないでくれてね。',
        'わたしの名前かい？　澪（みお）っていうんだよ。',
        'あの子は、わたしが夏に置いてきた、わたしなんだろうねえ。',
        '……ありがとう。写真は、あんたが持っておいき。'
      ],{done:()=>G.toast('古い写真をもらった','のこりの夏休みを、すきなだけ')})
    }
    if(s.story>=1&&!f.package&&!has('package')){
      f.package=1
      G.give('package')
      return G.say(NPCS.baachan.name,[
        'そうだ、ちょいと頼まれてくれるかい。',
        '汐見浜の海の家に、これを届けてほしいんだ。孫みたいな子がやっててね。',
        '電車でひと駅。港の駅から乗れるよ。歩いてトンネルをぬけても行けるけど……夕方はおよし。'
      ],{done:()=>G.toast('お届け物をあずかった','汐見浜の「海の家 なぎさ」へ')})
    }
    const lines=[
      ['この町の子はね、坂の上のトンネルを「えんえんトンネル」って呼ぶのさ。','夕方に入ると、出られなくなるんだと。……わたしは、行ったことがあるけどね。'],
      ['十円玉はね、自販機の下とか、神社のうらとか、案外落ちてるもんだよ。'],
      ['ラムネのビー玉、のぞいてみたかい？','見えるものは、こわいものばかりじゃないよ。さみしいものも、いるのさ。'],
      ['五時になると、町じゅうに「家路」が流れる。','あれが聞こえたら、子どもは家に帰る時間さ。']
    ]
    f.talkB=(f.talkB||0)+1
    G.say(NPCS.baachan.name,lines[(s.day+f.talkB)%lines.length],{choices:shopMenu()})
  }

  const talks={
    baachan(){
      const f=F()
      if(!f.metB){
        f.metB=1;f.talkB=0
        return G.say(NPCS.baachan.name,['おや、いらっしゃい。夏休みかい。','ここはね、町でいちばん古い駄菓子屋さ。ゆっくり見ておいき。'],{choices:shopMenu()})
      }
      if(S().story>=4&&!has('photo'))return baachanTalk()
      G.say(NPCS.baachan.name,['いらっしゃい。今日はなんにする？'],{choices:shopMenu()})
    },
    kenta(){
      const s=S(), f=F()
      const bugs=[3,4,5].filter(i=>s.found.includes(i)).length
      if(!f.kenta){
        f.kenta=1
        return G.say(NPCS.kenta.name,[
          'おまえ、見ない顔だな。夏休みで来たのか？',
          'おれはケンタ。この町の虫は、ぜんぶおれのもんだ。',
          'モンシロチョウ、アゲハ、アカトンボ。三しゅるい全部つかまえられたら、すげえこと教えてやるよ。'
        ],{done:()=>G.toast('おねがい「虫取り勝負」','虫あみ（Space）で三しゅるいの虫を')})
      }
      if(f.kenta===1&&bugs===3){
        f.kenta=2;f.kageokuri=1
        G.earn(100)
        return G.say(NPCS.kenta.name,[
          'マジかよ、全部！？……しょうがねえ、約束だ。ほら、百円。',
          'かげおくりって知ってるか？　晴れた日のお昼、自分のかげをじっと見てから、空を見るんだ。',
          'そしたら、かげが空にうつる。……でもな、ひまわり丘でやると、たまに知らないやつのかげも、まざるんだって。',
          'ビー玉？　そんなもんで見えるかよ。……ためしてみれば？'
        ])
      }
      if(f.kenta===1)return G.say(NPCS.kenta.name,['まだ'+bugs+'しゅるいかよ。アカトンボは坂の下、アゲハは十字路のへんだぜ。'])
      const lines=[
        ['坂の上のトンネル、えんえんトンネルっていうんだぜ。夕方に入ると、出られなくなるんだ。','……おれ？　こ、こわくなんかねえよ。'],
        ['みお屋のくじ、竹とんぼが当たったらおれにも見せろよな。'],
        ['汐見浜の夏まつり、八月三十一日なんだって。花火、でっけえんだぞ。']
      ]
      G.say(NPCS.kenta.name,lines[s.day%lines.length])
    },
    gen(){
      const s=S(), f=F()
      const caught=s.records.some(n=>n>0)
      if(!f.gen){
        f.gen=1
        return G.say(NPCS.gen.name,[
          'おう、ぼうず。釣りか。',
          '桟橋の先でな、浮きがぐっと沈んだら引くんだ。あわてるなよ。',
          '一匹釣ってきたら、いいこと教えてやる。'
        ],{done:()=>G.toast('おねがい「源じいと釣り」','桟橋の先で、一匹釣り上げよう')})
      }
      if(f.gen===1&&caught){
        f.gen=2;f.fumikiri=1
        G.earn(100)
        return G.say(NPCS.gen.name,[
          'ほう、なかなかの型じゃねえか。ほれ、駄賃だ。',
          '……夕方の踏切にはな、ときどき向こう側に子どもが立ってる。',
          '電車が通りすぎると、いなくなっちまう。昔からさ。だれも気にしねえけどな。'
        ])
      }
      if(f.gen===1)return G.say(NPCS.gen.name,['まだ釣れねえか。浮きをよく見ろ。'])
      const lines=[
        ['この線路はな、戦争の前からある。汐見浜までひと駅、みさきの先までずっと海ぞいだ。'],
        ['汐見浜へは電車で行きな。トンネルも近道だが……夕方は、やめときな。'],
        ['夕方になると、沖にいか釣りの船の灯りがともる。ありゃあ、きれいなもんだ。']
      ]
      G.say(NPCS.gen.name,lines[s.day%lines.length])
    },
    kannushi(){
      const f=F()
      if(!f.kannushi){
        f.kannushi=1
        return G.say(NPCS.kannushi.name,[
          'やあ、こんにちは。お参りかな。',
          '……じつはね、少し困っていることがあって。',
          '夕方になると、境内のどこかで「もういいよ」って、子どもの声がするんだ。でも、だれもいない。',
          'もし何か見つけたら、教えてくれるかい。'
        ],{done:()=>G.toast('おねがい「もういいよ」','夕方の風待神社をしらべよう')})
      }
      if(f.kannushi===1&&got('kakurenbo')){
        f.kannushi=2
        G.give('omamori')
        G.earn(100)
        return G.say(NPCS.kannushi.name,[
          'そうか……。ずっと、見つけてもらうのを待っていたんだね。',
          'ありがとう。これは風待のお守り。暗いところで、きっと君を守ってくれる。',
          'それと、これはおさいせん……じゃなくて、お礼だよ。'
        ])
      }
      if(f.kannushi===1)return G.say(NPCS.kannushi.name,['声は、いつも社のうらのほうから聞こえるんだ。夕方、五時をすぎたころにね。'])
      G.say(NPCS.kannushi.name,['この神社はね、海から吹く風を待つ神さまをまつっているんだよ。','鈴を鳴らすと、風がふく。ためしてごらん。'])
    },
    masa(){
      const s=S(), f=F()
      const menu=()=>[
        {label:'かき氷（150円）',run:()=>{
          if(!G.pay(150))return G.say(NPCS.masa.name,['わりい、百五十円なんだ。'],{choices:menu()})
          G.discover(8);G.play('ice')
          G.say('ぼく',['（シャクシャク。いちごのシロップ。頭がキーンとした）'],{choices:menu()})
        }},
        {label:'やきそば（300円）',run:()=>{
          if(!G.pay(300))return G.say(NPCS.masa.name,['三百円な。また今度！'],{choices:menu()})
          f.yakisoba=1
          G.say('ぼく',['（ソースのにおい。紅しょうがが、海の色に見えた）'],{choices:menu()})
        }},
        {label:'話をする',run:masaTalk},
        {label:'またね',run:()=>G.say(NPCS.masa.name,['おう、波に気をつけてな！'])}
      ]
      function masaTalk(){
        if(has('package')){
          G.take('package');f.delivered=1
          G.earn(150)
          return G.say(NPCS.masa.name,[
            'お、みお屋のばあちゃんから？　さんきゅー！',
            '中身？　毎年この時期に送ってくれるんだ。古い手ぬぐいと……お守り袋。',
            'これ、お駄賃。ばあちゃんによろしくな。'
          ],{choices:menu()})
        }
        if(!f.radio){
          f.radio=1
          return G.say(NPCS.masa.name,[
            'そうそう、変なこと聞くけどさ。',
            'そこのラジオ、じいちゃんの代からあるんだけど、たまに昔の放送みたいなのが入るんだよ。',
            '「昭和なんとか年」とか言っててさ。気味わりぃだろ？'
          ],{done:()=>G.toast('おねがい「昭和のラジオ」','ビー玉でのぞきながら、ラジオを聞こう'),choices:menu()})
        }
        if(f.radio===1&&got('radio')){
          f.radio=2
          G.earn(100)
          return G.say(NPCS.masa.name,['マジで聞こえたのか……昭和十三年って、じいちゃんが子どものころだ。','……これ、口止め料な。冗談だよ、お礼！'],{choices:menu()})
        }
        G.say(NPCS.masa.name,['夏まつりの日は、この浜が人でいっぱいになるんだ。','花火が上がるとさ、海に映って、空が二つになるんだよ。'],{choices:menu()})
      }
      if(!f.masa){
        f.masa=1
        return G.say(NPCS.masa.name,['らっしゃい！……お、見ない顔だな。潮待ちから来たのか？','海の家なぎさへようこそ。なんか食ってく？'],{choices:menu()})
      }
      G.say(NPCS.masa.name,['らっしゃい！'],{choices:menu()})
    },
    ekicho(){
      const s=S(), f=F()
      const menu=()=>[
        {label:has('ticket')?'しおまちへ帰る（記念きっぷ）':'しおまちへ帰る（60円）',run:()=>{
          if(!has('ticket')&&!G.pay(60))return G.say(NPCS.ekicho.name,['こども六十円だよ。歩いてトンネルをぬけても帰れるけど……明るいうちにね。'])
          G.say(NPCS.ekicho.name,['ちょうど上りが来るよ。気をつけて。'],{done:()=>G.ride('town')})
        }},
        {label:'話をする',run:ekichoTalk},
        {label:'やめる',run:()=>{}}
      ]
      function ekichoTalk(){
        if(!f.kaisou){
          f.kaisou=1
          return G.say(NPCS.ekicho.name,[
            '……ここだけの話だがね。',
            '夕方おそく、五時半をすぎたころ、時刻表にない電車がホームに止まることがある。',
            '明かりもつけずに、ね。だれが乗っているのか、わたしは見たことがない。'
          ],{done:()=>G.toast('うわさ「回送電車」','夕方おそく、汐見浜駅のホームで')})
        }
        if(f.kaisou===1&&got('kaisou')){
          f.kaisou=2
          G.give('ticket')
          return G.say(NPCS.ekicho.name,['……そうか、君には見えたのか。','これは昔の記念きっぷだ。もう使う人もいない。君にあげよう。いつでも乗っていいよ。'],
            {done:()=>G.toast('記念きっぷをもらった','電車にいつでも乗れる')})
        }
        G.say(NPCS.ekicho.name,['この駅はね、夏まつりの日だけは臨時の電車が出るんだ。','ホームが浴衣の人でいっぱいになる。いいもんだよ。'])
      }
      if(!f.ekicho){
        f.ekicho=1
        return G.say(NPCS.ekicho.name,['汐見浜駅へようこそ。','しおまちへは、こども六十円。いつでも声をかけてね。'],{choices:menu()})
      }
      G.say(NPCS.ekicho.name,['やあ。'],{choices:menu()})
    },
    sora(){
      const f=F()
      if(!f.sora){
        f.sora=1
        return G.say(NPCS.sora.name,['……サンダル、かたっぽ、なくしちゃった。','岩のほうで遊んでたら、波にもってかれたの。','見つけたら……かえしてくれる？'],
          {done:()=>G.toast('おねがい「かたっぽのサンダル」','汐見浜の岩場をさがそう')})
      }
      if(f.sora===1&&has('sandal')){
        f.sora=2;f.ashiato=1
        G.take('sandal');G.give('shell')
        return G.say(NPCS.sora.name,[
          'あ！　ソラのサンダル！　ありがとう！',
          'これ、あげる。さくら貝。いちばんきれいなやつ。',
          'あのね……朝の浜には、いっしょに歩く子がいるよ。ソラにしか見えないけど。',
          'ビー玉？　それなら、見えるかも。'
        ])
      }
      if(f.sora===1)return G.say(NPCS.sora.name,['岩のすきま、波がくるところ……あのへん。'])
      G.say(NPCS.sora.name,['おしろ、つくってるの。こんどは、こわれないやつ。'])
    },
    mio(){
      const s=S(), f=F()
      if(s.story===1){
        s.story=2
        NPCS.mio.name='ミオ'
        return G.say('？？？',[
          '……あ。きみ、そのビー玉。',
          '見えるんだね、わたしのこと。',
          'わたし、ミオ。……夏をね、落としちゃったの。どこかに、ばらばらに。',
          'ふしぎなものの近くに、きっと、かけらがあると思う。',
          'ビー玉でのぞいて、さがしてくれる？　かけらが五つあつまったら……帰り道を、思い出せる気がするの。'
        ],{done:()=>G.toast('ミオと出会った','ふしぎをさがして、かけらを五つ集めよう')})
      }
      if(s.story===2){
        if(kakera()>=5){
          s.story=3
          return G.say('ミオ',[
            '五つ、そろった。……思い出したよ。',
            'わたし、トンネルの中で、ずっと泣いてたんだ。暗くて、こわくて、出口がわからなくて。',
            '夕方、坂の上のトンネルで待ってる。……いっしょに、来てくれる？'
          ],{done:()=>G.toast('ミオとの約束','夕方、坂の上の潮見隧道へ')})
        }
        const next=FUSHIGI.find(x=>x.id!=='enen'&&!got(x.id)&&F()[x.id])||FUSHIGI.find(x=>x.id!=='enen'&&!got(x.id))
        const memory=s.fushigi.length?FUSHIGI[fushigiIndex(s.fushigi.at(-1))].memory:''
        const lines=[]
        if(memory)lines.push('かけらが'+kakera()+'つ。……少し、思い出したよ。',memory)
        else lines.push('かけら、まだ見つからないね。')
        if(next)lines.push(F()[next.id]?next.hint:'町の人のおねがいを聞いてみて。ふしぎのうわさを、知ってるかもしれない。')
        return G.say('ミオ',lines)
      }
      if(s.story===3){
        if(!dusk())return G.say('ミオ',['夕方になったら、ね。','五時の「家路」が聞こえたら、ここに来て。'])
        return G.say('ミオ',['……来てくれたんだ。','行こう。手、はなさないでね。'],{done:()=>G.enterTunnel('final')})
      }
    }
  }

  function interact(id){
    const s=S(), f=F()
    switch(id){
      case 'phone':
        if(ringing()){
          return G.say('電話',['（ジリリリ……受話器をとった）','……ざあ……ざあ……（波の音）','……もしもし。そっちは、まだ夏？','（ツー、ツー、ツー……）'],{done:()=>G.record('denwa')})
        }
        if(s.money>=10)return G.say('ぼく',['十円玉を入れて、家に電話してみる？'],{choices:[
          {label:'かける（10円）',run:()=>{G.pay(10);G.say('ぼく',['「もしもし、お母さん？……うん、元気だよ。おばあちゃんちは、海が見えるんだ」','「……うん。夕方には帰る」'])}},
          {label:'やめる',run:()=>{}}]})
        return G.say('ぼく',['公衆電話。十円玉がないと、かけられない。'])
      case 'post':
        return G.say('ぼく',['赤い丸ポスト。「とりあつかい時間　午前9時・午後3時」','手紙を書いたら、だれに出そう。'])
      case 'vending':case 'vending2':{
        const coin=COINS.findIndex(([x,z])=>Math.hypot(x-s.x,z-s.z)<1.4)
        if(s.money<100)return G.say('ぼく',['ジュース、百円。……たりない。','自販機の下、なにか光ってる……？'])
        return G.say('ぼく',['冷たいジュース、百円。買う？'],{choices:[
          {label:'買う（100円）',run:()=>{G.pay(100);G.play('can');G.say('ぼく',['（ガコン。プシュッ。つめたい！）'])}},
          {label:'やめる',run:()=>{}}]})
      }
      case 'jizo':case 'jizo2':
        f['jizo'+s.day]=1
        return G.say('ぼく',['お地蔵さまに、手を合わせた。','……さっきまで、こっちを向いていたっけ？'])
      case 'radio':
        if(G.lens()&&f.radio&&!got('radio'))
          return G.say('ラジオ',['ザザッ……ザ……','「……昭和十三年、八月。汐見浜で、十さいの女の子が、ゆくえ知れずに……白いワンピース、麦わら帽子……」','ザザッ……「三回の裏、ツーアウト……」'],{done:()=>G.record('radio')})
        return G.say('ラジオ',['（野球中継が流れている。ザザッ……カキーン！）'])
      case 'station':
        return
      case 'tunnel':case 'tunnel2':
        return
    }
  }
  function ringing(){
    const s=S()
    return s.story>=1&&dusk()&&!got('denwa')&&s.x<200&&s.x>-200
  }

  function objective(){
    const s=S(), f=F()
    if(s.zone==='tunnel'&&s.story===3)return 'ビー玉でのぞいて、泣き声のぬしをさがそう'
    if(s.zone==='tunnel')return '出口を目指そう'
    if(s.story===0)return '坂を下った右手の駄菓子屋「みお屋」で、ラムネを買おう'
    if(s.story===1)return 'ビー玉（Q）で町をのぞいてみよう。風待神社にだれかいる……？'
    if(s.story===2)return 'ふしぎをさがして、ミオのかけらを集めよう（'+Math.min(5,kakera())+' / 5）'+(kakera()>=5?'　ミオに会いに行こう':'')
    if(s.story===3)return dusk()?'坂の上の潮見隧道で、ミオが待っている':'夕方、坂の上の潮見隧道へ（日記で夕方まで休める）'
    if(s.story===4)return 'みお屋のおばあちゃんに会いに行こう'
    if(has('package'))return '「お届け物」を汐見浜の海の家へ'
    return 'のこりの夏休みを、すきなだけ'
  }

  function quests(){
    const s=S(), f=F()
    const list=[]
    const add=(who,title,state,text)=>list.push({who,title,state,text})
    add('お母さん','みお屋でラムネを買う',s.story>=1?'done':'active','おこづかい100円。坂を下った右手に駄菓子屋があるらしい。')
    if(f.kenta)add('ケンタ','虫取り勝負',f.kenta>=2?'done':'active','モンシロチョウ・アゲハ・アカトンボの三しゅるいをつかまえる。（'+[3,4,5].filter(i=>s.found.includes(i)).length+'/3）')
    if(f.gen)add('源じい','源じいと釣り',f.gen>=2?'done':'active','桟橋の先で魚を一匹釣り上げて、源じいに見せる。')
    if(f.kannushi)add('神主さん','もういいよ',f.kannushi>=2?'done':got('kakurenbo')?'ready':'active','夕方の風待神社で聞こえる声の正体をさがす。')
    if(f.package)add('おばあちゃん','お届け物',f.delivered?'done':'active','新聞紙の包みを、汐見浜の「海の家 なぎさ」へ届ける。')
    if(f.radio)add('マサ兄','昭和のラジオ',f.radio>=2?'done':got('radio')?'ready':'active','海の家のラジオに入る、昔の放送のなぞ。')
    if(f.kaisou)add('駅長さん','回送電車',f.kaisou>=2?'done':got('kaisou')?'ready':'active','夕方おそく、汐見浜駅のホームに止まる電車。')
    if(f.sora)add('ソラ','かたっぽのサンダル',f.sora>=2?'done':has('sandal')?'ready':'active','汐見浜の岩場で、波にさらわれたサンダルをさがす。')
    if(s.story>=2)add('ミオ','夏のかけら',s.story>=3?'done':'active','ふしぎの近くにある、ミオの夏のかけらを五つ集める。（'+Math.min(5,kakera())+'/5）')
    if(s.story>=3)add('ミオ','えんえんトンネル',s.story>=4?'done':'active','夕方、坂の上の潮見隧道でミオと待ち合わせ。')
    if(s.story>=4)add('ミオ','おばあちゃんの写真',s.story>=5?'done':'active','みお屋のおばあちゃんに会いに行く。')
    return list
  }

  return {placement,talks,interact,objective,quests,ringing,kakera}
}
