const $ = s => document.querySelector(s);
const main = $('main'), dialog = $('dialog');
const photos = [
  {id:'kamakura',place:'镰仓',title:'夏日午后',alt:'江之电穿过海边道口，远处的海面闪着光',line:'电车横穿过来，刚好把蓝色的海切成两半。'},
  {id:'sichuan',place:'川西',title:'雪线上的晚霞',alt:'薄云下的雪山被晚霞染成橘粉色',line:'山谷先入夜，山顶还亮着。'},
  {id:'kyoto',place:'京都',title:'秋天的石板路',alt:'枫叶下的木屋和石板路，远处露出一座塔',line:'走到街角，脚下的石板已经晒得发烫。'},
  {id:'dali',place:'大理',title:'洱海的风',alt:'一艘白帆船从树影下的蓝色湖面驶过',line:'等一阵风，等一片白帆驶进树叶的空隙。'}
];
const notes = [
 {id:'meta-gnn',title:'Meta-GNN',sub:'图上的小样本节点分类',repo:'Meta-GNN',paper:'1905.09718',text:[
 '把一批论文画成一张图。每个节点是一篇论文，两篇论文之间的引用关系就是一条边。现在出现了几个新的研究方向，每个方向只有两三篇论文被标注过。能不能借助整张引用图，判断其他论文属于哪个方向？',
 '图神经网络会聚合邻居的信息。一篇论文的摘要很短时，它引用了哪些工作也能提供线索。但标签太少，直接训练一个新分类器很容易记住那几篇样本。',
 'Meta-GNN 借用了元学习的思路。训练时反复抽取小任务，在每个任务里先用几条标注更新模型，再用另一组样本检查效果。外层更新希望找到一组容易适应新任务的初始参数。',
 '读代码时可以追踪两次更新各自用到了哪些节点。把任务内的适应和跨任务的学习分开看，训练循环就清楚多了。']},
 {id:'prototypes',title:'Prototypical Networks',sub:'用原型网络理解小样本学习',repo:'prototypical-network-pytorch',paper:'1703.05175',text:[
 '假设要把旅行照片分成雪山、街巷和湖泊三类，每类只给了五张样片。新来一张照片，怎样判断它更像哪一组？',
 '原型网络先用同一个编码器，把所有照片变成向量。把同一类的五个向量取平均，就得到了这个类别的原型。新照片经过同一个编码器后，与哪个原型距离最近，就会被分到哪一类。',
 '关键在于距离有没有意义。训练时，每轮都用支持集算出原型，再用查询集检验分类。预测的误差会反过来调整编码器，让同类图片的表示更接近。',
 '有个很直观的对照实验。固定一张查询照片，分别用一张和五张样片计算原型，看看哪一类的中心移动最大。这个变化能帮我们理解选样对结果的影响。']}
];
const stories = [
 {id:'crossing',title:'等一班沿海的电车',photo:0,body:[
 '坡道尽头的栏杆落下来时，海面刚好亮了一下。骑车的人停在白线后面，单脚撑地。路边的绣球花已经晒蔫了，几片花瓣贴着矮墙。','我原先想等道口彻底空下来，留一张只有海和铁轨的照片。电车来了，车窗一格一格地框住海，又把海还回来。有人拎着菜，有人打着盹。','回去翻照片，最喜欢的却是车头刚进来的一张。一个戴草帽的人站在栏杆前，和我一起看着同一片海。']},
 {id:'light',title:'山顶比山谷多出的几分钟',photo:1,body:[
 '山谷里已经辨不清树的颜色，雪峰上却还剩下一小片粉红。相机架在路边，隔一会儿按一下快门。拍的时候，几乎觉察不到变化。','晚上把照片排在一起看，光从整面山坡退到山脊，再缩到峰顶的一个点。最后一张，点也消失了。','我把最后那张也留下了。少了它，就很难说清楚天是怎样黑下来的。']},
 {id:'sail',title:'给白帆留一点空白',photo:3,body:[
 '湖边有棵树，枝叶低得几乎碰到肩膀。站在树下，取景框里装得下三层蓝色，近处的水、远处的山，还有被云切开的天空。','白帆从左边出现。按下快门的第一张，船紧挨着叶子，像被挂住了。又等了一会儿，船驶到开阔的水面，两边都有了风。','原来取景框已经摆好了，剩下的事只是多站一会儿。']}
];
let current=0, enlarged=0;
const number=i=>String(i+1).padStart(2,'0')+' / 04';
const caption=i=>photos[i].place+'，'+photos[i].title;
const src=i=>'photos/'+photos[i].id+'.webp';
const nextIcon='<svg viewBox="0 0 32 20" aria-hidden="true"><path d="M2 10h27M20 1l9 9-9 9"/></svg>';
const expand='<svg class="out" viewBox="0 0 20 20" aria-hidden="true"><path d="M3 17 17 3M4 3h13v13"/></svg>';
const controls='<button data-step="-1" aria-label="上一张">'+nextIcon+'</button><button data-step="1" aria-label="下一张">'+nextIcon+'</button>';
$('.controls').innerHTML=controls;
function diagram(i){
 const groups=[[[9,40],[30,20],[30,59],[50,37],[70,12],[70,55],[93,35],[112,13],[113,58],[135,32],[151,18],[151,49]],
 [[27,22],[34,17],[42,24],[32,32],[49,34],[24,38],[39,43],[66,63],[78,56],[84,67],[94,57],[75,71],[105,24],[115,16],[128,20],[119,32],[102,37],[134,31],[126,43]]];
 const lines=[[0,1],[0,2],[1,2],[1,3],[2,3],[2,5],[3,4],[3,5],[3,6],[4,6],[5,6],[5,8],[6,7],[6,8],[7,9],[8,9],[9,10],[9,11]];
 return '<svg class="diagram" viewBox="0 0 162 82" aria-hidden="true">'+(i?'<path d="M10 3v75h149M6 8l4-5 4 5M154 74l5 4-5 4" fill="none" stroke="currentColor"/>':lines.map(([a,b])=>'<path d="M'+groups[0][a]+'L'+groups[0][b]+'" stroke="#867f74"/>').join(''))+groups[i].map(([x,y],j)=>'<circle cx="'+x+'" cy="'+y+'" r="'+(i?3.6:4.7)+'" fill="'+(i?(j<7?'#e86c13':j<12?'#99948c':'#2e2823'):([2,4,6,9].includes(j)?'#e86c13':'#282320'))+'"/>').join('')+'</svg>';
}
function title(cn,en,route,level='h1'){
 const label=cn+'<i lang="en">'+en+'</i>';
 return '<'+level+' class="section-title">'+(route?'<a href="#'+route+'">'+label+'</a>':label)+'</'+level+'>';
}
const noteRows=()=>notes.map((n,i)=>`<a class="row" href="#research/${n.id}">${diagram(i)}<span><strong>${n.title}</strong><small>${n.sub}</small></span>${expand}</a>`).join('');
function tile(i,full=false){
 return `<button class="tile" data-photo="${i}" aria-label="放大${caption(i)}"><span class="frame"><img src="${src(i)}" alt="${photos[i].alt}"></span><span>${full?caption(i):photos[i].place}</span>${full?'<small>'+photos[i].line+'</small>':''}</button>`;
}
function home(){
 return `<section class="hero"><div class="intro"><h1>Xqbilience<span>.</span></h1>
 <p>我对图学习和小样本学习感兴趣。<br>走出实验室，喜欢带着相机去旅行。</p>
 <div class="shortcuts"><a href="#research">研究笔记 ${expand}</a><a href="#photos">摄影集 ${expand}</a></div></div>
 <figure><button class="cover frame" data-photo="${current}" aria-label="放大封面照片"><img src="${src(current)}" alt="${photos[current].alt}"></button>
 <figcaption><span aria-live="polite">${caption(current)}</span><div class="controls"><span>${number(current)}</span>${controls}</div></figcaption></figure></section>
 <div class="split"><section>${title('研究笔记','Research','research','h2')}${noteRows()}</section><section>${title('旅行相册','Photography','photos','h2')}<div class="tiles">${[1,2,3].map(i=>tile(i)).join('')}</div></section></div>`;
}
function showPage(){
 if(dialog.open) dialog.close();
 const [section,id]=location.hash.slice(1).split('/');
 let html,active=section;
 const note=notes.find(n=>n.id===id),story=stories.find(s=>s.id===id);
 if(section==='research'){
 html=note?`<article><a href="#research" class="back">全部研究笔记</a><h1>${note.title}</h1><h2>${note.sub}</h2>${diagram(notes.indexOf(note))}${note.text.map(t=>'<p>'+t+'</p>').join('')}<div class="links"><a target="_blank" rel="noopener" href="https://arxiv.org/abs/${note.paper}">阅读原论文 ${expand}</a><a target="_blank" rel="noopener" href="https://github.com/Xqbilience/${note.repo}">查看代码 ${expand}</a></div></article>`:`<section class="page studies">${title('研究笔记','Research')}${noteRows()}</section>`;
 } else if(section==='photos'){
 html=`<section class="page">${title('旅行相册','Photography')}<div class="album">${photos.map((p,i)=>tile(i,true)).join('')}</div></section>`;
 } else if(section==='journal'){
 html=story?`<article><a href="#journal" class="back">全部随笔</a><h1>${story.title}</h1>${tile(story.photo)}${story.body.map(t=>'<p>'+t+'</p>').join('')}</article>`:`<section class="page">${title('随笔','Journal')}<div class="stories">${stories.map(s=>`<a href="#journal/${s.id}"><span class="frame"><img src="${src(s.photo)}" alt="${photos[s.photo].alt}"></span><h2>${s.title}</h2><p>${s.body[0]}</p></a>`).join('')}</div></section>`;
 } else if(section==='about'){
 html=`<section class="page about">${title('关于我','About')}<div>${tile(2)}<div><h2>你好，我是 Xqbilience<span>.</span></h2><p>我喜欢研究模型怎样从很少的例子里学到东西。这里的两篇笔记，一篇从论文的引用关系讲起，另一篇借旅行照片聊分类。</p><p>合上电脑，我喜欢带着相机散步。偶尔也写几行字，记下照片里听不见的声音。</p><div class="links"><a href="#journal">读随笔 ${expand}</a><a href="https://github.com/Xqbilience" target="_blank" rel="noopener">GitHub ${expand}</a></div></div></div></section>`;
 } else {active='home';html=home()}
 main.innerHTML=html;
 document.querySelectorAll('nav a').forEach(a=>a.hash==='#'+active?a.setAttribute('aria-current','page'):a.removeAttribute('aria-current'));
 document.title=active==='home'?'Xqbilience · 研究与旅行':main.querySelector('h1').textContent+' · Xqbilience';
 window.scrollTo(0,0);
}
function view(i){
 enlarged=i;
 $('.stage img').src=src(i);$('.stage img').alt=photos[i].alt;
 $('#counter').textContent=number(i);$('#legend').textContent=caption(i);
 if(!dialog.open)dialog.showModal();
}
function move(step){
 if(dialog.open)return view((enlarged+step+4)%4);
 if(!$('.cover'))return;
 current=(current+step+4)%4;
 $('.cover').dataset.photo=current;$('.cover img').src=src(current);$('.cover img').alt=photos[current].alt;
 $('figcaption > span').textContent=caption(current);$('figcaption .controls span').textContent=number(current);
}
document.addEventListener('click',e=>{
 const b=e.target.closest('button');
 if(b?.hasAttribute('data-step'))move(+b.dataset.step);
 else if(b?.hasAttribute('data-photo'))view(+b.dataset.photo);
 else if(b?.matches('.close') || e.target.matches('dialog,.stage,.stage img'))dialog.close();
});
document.addEventListener('keydown',e=>{
 if(e.altKey||e.ctrlKey||e.metaKey)return;
 if(e.key==='ArrowLeft'||e.key==='ArrowRight')move(e.key==='ArrowLeft'?-1:1);
});
let finger;
document.addEventListener('touchstart',e=>{finger=e.target.closest('.stage,.cover')&&e.touches.length===1?e.touches[0]:null},{passive:true});
document.addEventListener('touchend',e=>{
 if(!finger)return;
 const dx=e.changedTouches[0].clientX-finger.clientX,dy=e.changedTouches[0].clientY-finger.clientY;
 if(Math.abs(dx)>45&&Math.abs(dx)>Math.abs(dy)*1.5)move(dx<0?1:-1);
 finger=null;
},{passive:true});
window.addEventListener('hashchange',()=>{showPage();main.focus({preventScroll:true})});
showPage();
