// Rebuild the read-only, portable editorial snapshot. No network, profile data, env or database.
const path=require('node:path'), fs=require('node:fs'), crypto=require('node:crypto'), assert=require('node:assert/strict');
const base=path.join(__dirname,'..'), project=path.join(base,'../..');
const read=key=>fs.readFileSync(path.join(project,key)), digest=bytes=>crypto.createHash('sha256').update(bytes).digest('hex');
const sharp=require(require.resolve('sharp',{paths:[path.dirname(require.resolve('next/package.json'))]}));
const React=require('react'), {renderToStaticMarkup}=require('react-dom/server'), lucide=require('lucide-react');
function save(name,value){fs.writeFileSync(path.join(base,name),JSON.stringify(value,null,2)+'\n')}
const log={sources:{},images:{},method:'Точное совпадение URL, проверка ID Telegram. Без подстановки по названию или картинке.'};
function json(key){const v=read(key);log.sources[key]=digest(v);return JSON.parse(v)}
const entry=k=>json('src/content/catalogue/'+k+'.json');
const {importedOn}=entry('provenance'), places=entry('places'),categories=entry('categories'),collections=entry('collections'),publications=entry('publications'), assets=entry('assets');
const authors=json('output/playwright/telegram/posts.json').posts;
const quiz=json('src/app/quiz/data.json').questions;
const unique=(a,k)=>{const h=new Map(a.map(x=>[x[k],x]));assert.equal(h.size,a.length,k);return h}
const ps=unique(places,'slug'),cs=unique(categories,'slug'),pub=unique(publications,'id'),raw=unique(authors,'url');
unique(publications,'url');unique(collections,'slug');
const linked=new Set(),photos=new Set();
for(const c of collections){for(const slug of c.placeSlugs)assert(ps.has(slug));if(c.cover)photos.add(c.cover)}
for(const p of places){
  for(const slug of p.categorySlugs)assert(cs.has(slug));
  for(const id of p.publicationIds){assert(pub.has(id));assert(!linked.has(id));linked.add(id)}
  for(const src of [p.cover,...p.images]) if(src)photos.add(src)
  if(p.mapsUrl)assert.equal(new URL(p.mapsUrl).origin,'https://yandex.ru');
  delete p.legacyIds; delete p.rejectedMapUrls;
}
for(const c of categories)delete c.image; // category concept art is not venue evidence
const texts={};let rawMatches=0,rawBodies=0;
for(const v of publications) {
  const target=new URL(v.url);
  assert.equal(target.protocol,'https:');assert(!target.username&&!target.password&&!target.port);
  assert.equal(target.hostname,{'Telegram':'t.me','Дзен':'dzen.ru'}[v.platform]);
  const item=raw.get(v.url); if(!item)continue;
  assert.equal('telegram-'+item.id,v.id);if(v.date)assert.equal(item.date,v.date);
  rawMatches++;
  if(!item.text.trim()) continue;
  rawBodies++;
  // Do not ship unrelated posts, giveaways, contacts, counters or comments as bodies.
  if(!linked.has(v.id))continue;
  const body=item.text.trim().replace(/(?:\+7|8)[-\s()]*[0-9][-\s()0-9]{7,}[0-9]/g,'[номер в оригинале]');
  texts[v.id]=body;
}
const counts={places:ps.size,categories:categories.length,collections:collections.length,publications:pub.size,linked:linked.size,
  unlinked:pub.size-linked.size,mapped:places.filter(p=>p.mapsUrl).length,dated:publications.filter(v=>v.date).length,
  rawMatches,rawBodies,bodyCount:Object.keys(texts).length,placesWithBody:places.filter(p=>p.publicationIds.some(id=>texts[id])).length,photos:photos.size,
  noCover:places.filter(p=>!p.cover).map(p=>p.slug),withSeveral:places.filter(p=>p.publicationIds.length>1).length,
  multiPhoto:places.filter(p=>new Set([p.cover,...p.images].filter(Boolean)).size>1).length};
const iconNames='ArrowLeft ArrowRight ArrowUp ArrowUpRight ArrowDown ArrowDownRight ChevronLeft ChevronRight ChevronDown ChevronUp ChevronsUpDown Search X Check CheckCheck Plus Minus Bookmark BookmarkCheck Heart Star Share Share2 Send Copy Link Link2 SlidersHorizontal ListFilter ListFilterPlus Sliders List LayoutGrid Grid2X2 Grid3X3 Rows3 Rows2 Layers Compass MapPin Map MapPinned Navigation Locate LocateFixed Route Landmark CircleHelp Info Ellipsis Menu House BookOpen Library LibraryBig BookMarked NotebookPen NotebookText StickyNote Notebook BookmarkPlus FolderPlus Folder FolderOpen Folders Images Image ImageOff GalleryHorizontalEnd GalleryVerticalEnd Camera Aperture Play CirclePlay FileText Clock3 History RotateCcw RotateCw RefreshCcw RefreshCw Shuffle Dices Sparkle Sparkles Coffee CupSoda Utensils UtensilsCrossed Soup Martini Wine Citrus Croissant Cake CakeSlice IceCreamBowl Beef Sandwich Leaf Waves WavesLadder Flame FlameKindling Bath Droplets TreePine Trees Mountain MountainSnow Tent TentTree Sunrise Sunset Moon Sun HeartHandshake Users UsersRound UserRound Child Baby PawPrint Rabbit Cat Bike Dumbbell Volleyball Palette Paintbrush Pencil PaintRoller Brush Flower Flower2 Store ShoppingBag ShoppingBasket Gift Boxes Hotel Bed DoorOpen Building2 Building Pizza Truck TruckElectric BusFront TramFront TrainFront TrainFrontTunnel CircleParking Car Footprints Ticket TicketCheck Clapperboard Film Video MessageCircle MessageSquareText Quote TextQuote Trash2 Trash PencilLine PenLine Edit3 Save CheckCircle2 CircleCheck CircleX CircleAlert AlertTriangle CircleDashed LoaderCircle WifiOff CloudOff Lock LockKeyhole LogIn MoreHorizontal Smartphone Monitor ArrowLeftRight Maximize2 Minimize2 ZoomIn ZoomOut PanelsTopLeft Printer ExternalLink MousePointer2 Hand Pointer Eye EyeOff Calendar CalendarDays BadgeCheck ShieldCheck Hash Filter Settings2 SunMedium Clock Frown Inbox Expand Shrink SquareArrowOutUpRight Globe Book AudioLines Radio TicketPlus CirclePlus CircleMinus MoveRight MoveLeft MoveUpRight Dot Square MenuSquare Asterisk Snowflake XCircle Paperclip ArrowUpDown AlignLeft Wallet Tag SearchX Navigation2 MousePointerClick WandSparkles Archive Rotate3D GripVertical ScanLine PanelLeftClose PanelLeftOpen ScanSearch MoveDiagonal Loader CheckCircle Plane BicepsFlexed HandPlatter Drama Lamp LampDesk Bell Timer Gem PackageOpen Salad Sailboat Shirt Sprout HousePlus CircleEllipsis CircleArrowRight CircleChevronRight ChefHat Origami Footprints PanelTop Text StickyNote MapPinOff UserRoundCheck Eraser Delete SquarePen BadgeInfo UserPlus FileCheck2 ClipboardCheck Clipboard CopyCheck SendHorizontal SwatchBook Award Quiz Lightbulb BookHeart TrainTrack Quote RefreshCwDot Wand Club Edit ListChecks CircleDot ChevronFirst'.split(' ');
const icons={};
for(const key of new Set(iconNames)) {
  if(!lucide[key])continue;
  icons[key]=renderToStaticMarkup(React.createElement(lucide[key],{size:24})).replace(/^<svg[^>]*>|<\/svg>$/g,'');
}
fs.writeFileSync(path.join(base,'assets/icons/paths.js'),'// Lucide – see LICENSE.txt\nexport const paths='+JSON.stringify(icons,null,1)+'\n');
(async()=>{
 const files={};
 for(const source of photos){
  assert(/^\/(images|guide)\/[\w./-]+$/.test(source)&&!source.includes('..'));
  const data=read('public'+source),h=digest(data), name=path.basename(source,path.extname(source))+'-'+h.slice(0,6)+'.webp';
  const meta=await sharp(data).metadata();
  const medium=await sharp(data).rotate().resize({width:1480,height:1520,fit:'inside',withoutEnlargement:true}).webp({quality:87}).toFile(path.join(base,'assets/photos',name));
  await sharp(data).rotate().resize({width:460,height:570,fit:'inside',withoutEnlargement:true}).webp({quality:80}).toFile(path.join(base,'assets/thumbs',name));
  files[source]=name;
  const original=assets.find(x=>x.path===source);
  log.images[source]={name,sha256:h,sourceWidth:meta.width,sourceHeight:meta.height,width:medium.width,height:medium.height,publication:original?.publicationId||null};
 }
 save('data/catalogue.json',{importedOn,counts,categories,places,collections,publications,files,quiz});
 save('data/texts.json',texts);save('data/sources.json',log);console.log(counts, 'icons',Object.keys(icons).length);
})().catch(e=>{console.error(e);process.exitCode=1});
