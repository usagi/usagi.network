import {parseFragment,serialize} from 'parse5'
import assert from 'node:assert/strict'

// Translation of the public dossier only. Keep the English source alongside each field.
const fields={
 h2:['人物記録'],
 small:['「内なるシミュレーションが終わったとき、内なる世界はすでに完成している。」'],
 h3:['基本情報','プロフィール','観察記録'],
 dt:['コードネーム','所属','役割','得意分野','性別・年齢','全長'],
 dd:['Dr.USAGI　通称「うさぎ博士ちゃん」','USAGI.NETWORK','VStreamer ／ 知識の設計者 ／ エンジニア','アークナイツのドクター、設計・構築系の論理ゲーム、茶の鑑定、ソフトウェア開発','女性 ／ だいたい27歳（自称）','168 cm（耳を含む）'],
 li:['URTS との適合性は安定。システム同士をつなぐことに強い好奇心を示す。','現場では冷静かつ手際がよく、ややいたずら好き。','装いは中性的でシャープ。さりげないアクセントと意図的な対比に、繊細な女性らしさがのぞく。','世界各地のお茶に関心があり、とりわけ台湾の高山で育った金萱の烏龍茶を好む。'],
 p:['USAGI.NETWORK // URTS 資料室','分析好きで、遊び心も旺盛。配信、楽曲の発表、Beat Saber のカスタムマップ制作を並行して手がけ、それらをつなぐ道具も自ら開発する。すっきりした操作画面と即座に返る反応、精密な作業手順を好む。']
}
export function dossier(source){
 const tree=parseFragment(source.replace('/image/usagi-portrait.webp','/usagi-2027.webp'))
 const translations=structuredClone(fields)
 function visit(node){
  const queue=translations[node.tagName]
  if(queue){
   const ja=queue.shift()
   assert(ja,'Review dossier translation: '+node.tagName)
   const text=node.tagName==='dt'&&ja==='全長'?'<del>身長</del> 全長':ja
   node.childNodes=parseFragment('<span lang="ja">'+text+'</span><span lang="en" hidden>'+serialize(node)+'</span>').childNodes
  }else node.childNodes?.forEach(visit)
 }
 visit(tree)
 assert(Object.values(translations).every(q=>!q.length))
 return serialize(tree).replace('<div class="urts__grid">','<div class="profileLine"><span lang="ja">ゲームを配信し、曲を書き、その両方に使う道具をつくる。</span><span lang="en" hidden>I stream games, compose music and build tools for both.</span></div><div class="urts__grid">').replace('<div class="urts__meta">','<div class="urts__meta"><div class="profileLang" hidden role="group" aria-label="人物記録の言語"><button lang="ja" aria-pressed="true">日本語</button><button lang="en" aria-pressed="false">English</button></div>')
}
