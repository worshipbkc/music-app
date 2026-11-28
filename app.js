/* Firestore-backed catalog with local demo data as a fallback. */
const photo = (id) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=800&q=85`;
let albums = [
  { id:'peace', title:'Peace, Vol. II', artist:'Bethel Music', type:'ALBUM', year:2021, color:'#64725b', image:photo('photo-1472396961693-142e6e269027'), style:'peace', cover:'PEACE', subtitle:'VOLUME II' },
  { id:'elevation', title:'Old Church Basement', artist:'Elevation Worship & Maverick City', type:'ALBUM', year:2021, color:'#9c4c27', image:photo('photo-1519681393784-d120267933ba'), style:'church', cover:'OLD CHURCH\nBASEMENT', subtitle:'ELEVATION WORSHIP & MAVERICK CITY' },
  { id:'hillsong', title:'These Same Skies', artist:'Hillsong Worship', type:'ALBUM', year:2021, color:'#727da9', image:photo('photo-1470071459604-3b5ec3a7fe05'), style:'skies', cover:'THESE\nSAME SKIES', subtitle:'HILLSONG WORSHIP' },
  { id:'upperroom', title:'Land of the Living', artist:'UPPERROOM', type:'ALBUM', year:2022, color:'#9a6646', image:photo('photo-1464822759023-fed622ff2c3b'), style:'living', cover:'LAND OF\nTHE LIVING', subtitle:'UPPERROOM' },
  { id:'maverick', title:'Jubilee', artist:'Maverick City Music', type:'ALBUM', year:2021, color:'#5b696c', image:photo('photo-1518837695005-2083093ee35b'), style:'jubilee', cover:'jubilee', subtitle:'MAVERICK CITY MUSIC' },
];
let songs = [
  {id:'goodness',title:'Goodness of God',artist:'Bethel Music',album:'peace',duration:296,publicId:'',audioUrl:''},
  {id:'jireh',title:'Jireh',artist:'Elevation Worship, Maverick City Music',album:'elevation',duration:586,publicId:'',audioUrl:''},
  {id:'beautiful',title:'What a Beautiful Name',artist:'Hillsong Worship',album:'hillsong',duration:341,publicId:'',audioUrl:''},
  {id:'living',title:'Land of the Living',artist:'UPPERROOM',album:'upperroom',duration:454,publicId:'',audioUrl:''},
  {id:'promises',title:'Promises',artist:'Maverick City Music',album:'maverick',duration:645,publicId:'',audioUrl:''},
  {id:'worthy',title:'Worthy of It All',artist:'Bethel Music',album:'peace',duration:329,publicId:'',audioUrl:''},
];
const icons = {
 home:'<path d="m3 10 9-7 9 7v10H15v-7H9v7H3Z"/>',
 song:'<path d="M9 18V5l12-2v13M9 8l12-2"/><ellipse cx="6" cy="18" rx="3" ry="3"/><ellipse cx="18" cy="16" rx="3" ry="3"/>',
 album:'<rect x="3" y="3" width="18" height="18" rx="4"/><circle cx="12" cy="12" r="5"/><circle cx="12" cy="12" r="1"/>',
 setting:'<path d="m10 3-1 3-3 1-3 3 2 3-1 3 3 3 3-1 3 2 3-2 3-1 1-4-2-2 1-3-3-3-3 1Z"/><circle cx="12" cy="12" r="3"/>',
 play:'<path d="m9 5 11 7-11 7Z" fill="currentColor" stroke="none"/>',
 pause:'<path d="M8 5v14M16 5v14" stroke-width="4"/>',
 next:'<path d="m5 5 10 7-10 7Z" fill="currentColor"/><path d="M19 5v14" stroke-width="3"/>',
 previous:'<path d="m19 5-10 7 10 7Z" fill="currentColor"/><path d="M5 5v14" stroke-width="3"/>',
 heart:'<path d="M20 5c-3-3-7-1-8 1-2-3-6-4-9-1-4 5 3 10 9 15 6-5 13-10 8-15Z"/>',
 search:'<circle cx="10" cy="10" r="6"/><path d="m15 15 5 5"/>',
 arrow:'<path d="m9 5 7 7-7 7"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
 close:'<path d="m18 6-12 12M6 6l12 12"/>',
 shuffle:'<path d="M3 6h3c5 0 7 12 12 12h3m-4-4 4 4-4 4M3 18h3c2 0 3-2 5-5m3-5c1-2 2-2 4-2h3m-4-4 4 4-4 4"/>',
 repeat:'<path d="M5 8h14l-4-4M19 16H5l4 4M19 8v5M5 16v-5"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
 queue:'<path d="M3 5h18M3 11h18M3 17h11m3-2 4 3-4 3"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.song}</svg>`;
const $ = (id) => document.getElementById(id);
const sampleAlbums = albums.slice();
const sampleSongs = songs.slice();
let view='home', selected=0, activeAlbum=null, shuffled=false, repeat=false, toastTimer, authUser=null, pictureViewerTrigger=null, pictureViewerIndex=-1, pictureScale=1, pictureOffsetX=0, pictureOffsetY=0, playbackRequest=0, playbackErrorHandler=null;
const unavailableTracks=new Set();
const offlineDownloads=new Set();
const offlineObjectUrls=new Map();
const offlineSaving=new Set();
let offlineDatabasePromise=null;
let offlineDownloadsReady=Promise.resolve();
const audio=$('audio');
const splashStartedAt=Date.now();
let splashHideScheduled=false;
let appInitialized=false;
function tryDismissSplash(force=false) {
 if(splashHideScheduled||(!force&&!appInitialized))return;
 splashHideScheduled=true;
 const delay=Math.max(0,850-(Date.now()-splashStartedAt));
 setTimeout(()=>{
  const splash=$('splash-screen');
  if(!splash)return;
  splash.classList.add('is-hidden');
  setTimeout(()=>splash.remove(),500);
 },delay);
}
setTimeout(()=>tryDismissSplash(true),4500);
function markAppInitialized() {
 appInitialized=true;
 tryDismissSplash();
}
const albumFor = song => albums.find(a=>a.id===song.album||a.title.toLowerCase()===String(song.album).toLowerCase()) || sampleAlbums.find(a=>a.id===song.album||a.title.toLowerCase()===String(song.album).toLowerCase()) || albums[0] || sampleAlbums[0];
const time = seconds => `${Math.floor((seconds||0)/60)}:${String(Math.floor((seconds||0)%60)).padStart(2,'0')}`;
const escapeHtml = value => String(value).replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const hasKhmer = value => /[\u1780-\u17FF\u19E0-\u19FF]/.test(String(value));
const khmerTranslations = {
 'Home':'ទំព័រដើម','Song':'ចម្រៀង','Songs':'ចម្រៀង','Album':'អាល់ប៊ុម','Albums':'អាល់ប៊ុម','Setting':'ការកំណត់',
 'A LITTLE CLOSER.':'កាន់តែជិតព្រះ','Make room for what matters.':'សូមទុកពេលសម្រាប់អ្វីដែលសំខាន់។','One song at a time.':'ម្តងមួយបទ។',
 'Pause. Listen. Be renewed.':'ផ្អាក។ ស្តាប់។ ទទួលកម្លាំងឡើងវិញ។','Made for moments with Him.':'បង្កើតឡើងសម្រាប់ពេលវេលាជាមួយទ្រង់។',
 'Now playing':'កំពុងចាក់','Open now playing':'បើកបទកំពុងចាក់','Favorite song':'ចូលចិត្តបទនេះ','Shuffle':'ចាក់ចៃដន្យ',
 'Main navigation':'ម៉ឺនុយចម្បង','Mobile navigation':'ម៉ឺនុយទូរស័ព្ទ','Loading Selah':'កំពុងបើក Selah',
 'Quiet mountain lake surrounded by forest':'បឹងស្ងប់ស្ងាត់ហ៊ុំព័ទ្ធដោយព្រៃឈើ',
 'Previous track':'បទមុន','Next track':'បទបន្ទាប់','Play':'ចាក់','Pause':'ផ្អាក','Repeat':'ចាក់ម្ដងទៀត','Seek playback':'រំកិលបទចម្រៀង',
 'Volume':'កម្រិតសំឡេង','View song queue':'មើលបញ្ជីចាក់','Minimize player':'បង្រួមកម្មវិធីចាក់','Browse song pictures':'មើលរូបភាពបទចម្រៀង',
 'NOW PLAYING':'កំពុងចាក់','Artwork preview':'មើលរូបភាព','Close picture':'បិទរូបភាព','Previous picture':'រូបភាពមុន','Next picture':'រូបភាពបន្ទាប់',
 'MUSIC FOR EVERY MOMENT':'តន្ត្រីសម្រាប់គ្រប់ពេលវេលា','A little closer':'កាន់តែជិតព្រះ','A soundtrack for your faith. A space for your soul.':'បទភ្លេងសម្រាប់ជំនឿ និងទីសម្រាកសម្រាប់ព្រលឹង។',
 'Search songs':'ស្វែងរកបទចម្រៀង','THE SELAH SELECTION':'បទជ្រើសរើសរបស់ Selah','Listen now':'ស្តាប់ឥឡូវនេះ','A moment of peace':'ពេលវេលានៃសន្តិភាព',
 'PAUSE. BREATHE. BE PRESENT.':'ផ្អាក។ ដកដង្ហើម។ រស់នៅក្នុងពេលនេះ។','On repeat':'បទដែលកំពុងពេញនិយម',
 'Songs that meet you where you are.':'បទចម្រៀងសម្រាប់គ្រប់អារម្មណ៍របស់អ្នក។','A moment for you':'ពេលវេលាសម្រាប់អ្នក','See all':'មើលទាំងអស់',
 'However you’re feeling, there’s a song.':'មិនថាអ្នកមានអារម្មណ៍បែបណា ក៏មានបទចម្រៀងសម្រាប់អ្នក។','Explore':'ស្វែងយល់','Recently added':'ទើបបន្ថែមថ្មីៗ','View all':'មើលទាំងអស់',
 'START WITH GRATITUDE':'ចាប់ផ្តើមដោយការអរព្រះគុណ','Morning with Him':'ពេលព្រឹកជាមួយទ្រង់','A fresh day. A faithful God.':'ថ្ងៃថ្មី និងព្រះដ៏ស្មោះត្រង់។',
 'REST IN HIS PRESENCE':'សម្រាកក្នុងវត្តមានទ្រង់','In the quiet':'ក្នុងភាពស្ងប់ស្ងាត់','Less noise. More of Him.':'សំឡេងរំខានតិច ចំណាយពេលជាមួយទ្រង់ច្រើន។',
 'YOUR WORSHIP COLLECTION':'បណ្ណាល័យចម្រៀងថ្វាយបង្គំរបស់អ្នក','Familiar words. Fresh encounters.':'ពាក្យដែលស្គាល់ ប៉ុន្តែជួបព្រះជាថ្មី។','Play all':'ចាក់បទទាំងអស់',
 'Search songs, artists, or albums':'ស្វែងរកបទចម្រៀង អ្នកចម្រៀង ឬអាល់ប៊ុម','Curated for your quiet time':'ជ្រើសរើសសម្រាប់ពេលស្ងប់ស្ងាត់របស់អ្នក',
 'ROOM FOR ENCOUNTER':'ទីកន្លែងសម្រាប់ជួបព្រះ','Listen deeper. Stay a little longer.':'ស្តាប់ឲ្យជ្រាលជ្រៅ និងស្នាក់នៅយូរបន្តិច។','All albums':'អាល់ប៊ុមទាំងអស់',
 'No songs in this album yet.':'មិនទាន់មានបទចម្រៀងក្នុងអាល់ប៊ុមនេះទេ។','Play album':'ចាក់អាល់ប៊ុម','← All albums':'← អាល់ប៊ុមទាំងអស់','MAKE YOURSELF AT HOME':'សូមមានអារម្មណ៍ដូចនៅផ្ទះ',
 'Your space. Your listening experience.':'កន្លែងរបស់អ្នក និងបទពិសោធន៍ស្តាប់របស់អ្នក។','App preferences':'ចំណូលចិត្តកម្មវិធី',
 'Appearance':'រូបរាង','A little light, or a little less.':'ជ្រើសរើសរូបរាងភ្លឺ ឬងងឹត។','Language':'ភាសា','Choose the language for the app.':'ជ្រើសរើសភាសាសម្រាប់កម្មវិធី។','Offline listening':'ស្តាប់ក្រៅអ៊ីនធឺណិត','Tap the download icon on a song to save it on this device.':'ចុចរូបទាញយកនៅជាប់បទចម្រៀង ដើម្បីរក្សាទុកក្នុងឧបករណ៍នេះ។','About Selah':'អំពី Selah',
 'Dark':'ងងឹត','Light':'ភ្លឺ','English':'អង់គ្លេស','Khmer':'ខ្មែរ','Library manager':'គ្រប់គ្រងបណ្ណាល័យ','Selah — A little closer.':'Selah — កាន់តែជិតព្រះ។',
 'Manage albums, artwork, and Cloudinary audio links. Sign in with an approved admin account to edit your library.':'គ្រប់គ្រងអាល់ប៊ុម រូបភាព និងតំណសំឡេង Cloudinary។ សូមចូលដោយគណនីអ្នកគ្រប់គ្រងដែលបានអនុម័ត។',
 'Firebase could not be initialized. Check your connection and project settings, then reload.':'មិនអាចភ្ជាប់ Firebase បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត និងការកំណត់គម្រោង រួចផ្ទុកទំព័រឡើងវិញ។',
 'Continue with Google':'បន្តដោយប្រើ Google','Sign in with your approved Google account to manage the library. Public catalog visitors do not need to sign in.':'ចូលដោយគណនី Google ដែលបានអនុម័ត ដើម្បីគ្រប់គ្រងបណ្ណាល័យ។ អ្នកស្តាប់មិនចាំបាច់ចូលទេ។',
 'Sign out':'ចាកចេញ','Choose an album to edit':'ជ្រើសរើសអាល់ប៊ុមដើម្បីកែ','Add an album':'បន្ថែមអាល់ប៊ុម','Choose a song to edit':'ជ្រើសរើសបទចម្រៀងដើម្បីកែ',
 'Add a song':'បន្ថែមបទចម្រៀង','Title':'ចំណងជើង','Artist':'អ្នកចម្រៀង','Year':'ឆ្នាំ','Cover color':'ពណ៌គម្រប','Cover image URL':'តំណរូបភាពគម្រប',
 'Upload cover image':'បង្ហោះរូបភាពគម្រប','Duration (seconds)':'រយៈពេល (វិនាទី)','Cloudinary audio URL':'តំណសំឡេង Cloudinary',
 'Cloudinary public ID (optional)':'Public ID របស់ Cloudinary (មិនចាំបាច់)','Test audio link':'សាកល្បងតំណសំឡេង','Save album':'រក្សាទុកអាល់ប៊ុម',
 'Delete album':'លុបអាល់ប៊ុម','Save song':'រក្សាទុកបទចម្រៀង','Delete song':'លុបបទចម្រៀង','Search':'ស្វែងរក',
 'READY TO PLAY':'រួចរាល់សម្រាប់ចាក់','PICTURE ONLY':'មានតែរូបភាព','LINK UNAVAILABLE':'តំណមិនអាចប្រើបាន','NO MEDIA':'មិនមានមេឌៀ',
 'No songs found. Try another title or artist.':'រកមិនឃើញបទចម្រៀងទេ។ សូមសាកល្បងចំណងជើង ឬអ្នកចម្រៀងផ្សេង។',
 'Download for offline':'រក្សាទុកស្តាប់ក្រៅអ៊ីនធឺណិត','Remove offline download':'លុបបទដែលបានរក្សាទុក','Saving for offline…':'កំពុងរក្សាទុកស្តាប់ក្រៅអ៊ីនធឺណិត…',
 'Saved for offline':'បានរក្សាទុកសម្រាប់ស្តាប់ក្រៅអ៊ីនធឺណិត','Removed offline download':'បានលុបបទដែលបានរក្សាទុក','Offline song unavailable':'បទនេះមិនទាន់បានរក្សាទុកសម្រាប់ស្តាប់ក្រៅអ៊ីនធឺណិតទេ',
 'Offline mode: showing the saved library.':'របៀបក្រៅអ៊ីនធឺណិត៖ កំពុងបង្ហាញបណ្ណាល័យដែលបានរក្សាទុក។',
 'Download audio for offline listening':'ទាញយកសំឡេងដើម្បីស្តាប់ក្រៅអ៊ីនធឺណិត',
 'There is not enough device storage for this song.':'ទំហំផ្ទុកក្នុងឧបករណ៍មិនគ្រប់គ្រាន់សម្រាប់បទនេះទេ។',
 'This browser does not support offline song storage.':'កម្មវិធីរុករកនេះមិនគាំទ្រការរក្សាទុកបទសម្រាប់ស្តាប់ក្រៅអ៊ីនធឺណិតទេ។',
 'This song does not have an audio link to save.':'បទនេះមិនមានតំណសំឡេងសម្រាប់រក្សាទុកទេ។',
 'Theme':'រូបរាង','Enter a Cloudinary video/upload or raw/upload audio URL.':'សូមបញ្ចូលតំណសំឡេង Cloudinary ប្រភេទ video/upload ឬ raw/upload។',
 'Enter a Cloudinary audio URL or public ID to test.':'សូមបញ្ចូលតំណសំឡេង Cloudinary ឬ Public ID ដើម្បីសាកល្បង។',
 'Testing audio link…':'កំពុងសាកល្បងតំណសំឡេង…','Audio link loaded successfully.':'តំណសំឡេងដំណើរការត្រឹមត្រូវ។','Could not load audio from this link.':'មិនអាចចាក់សំឡេងពីតំណនេះបានទេ។',
 'Opening Google sign-in…':'កំពុងបើកការចូលដោយ Google…','Signed in with Google.':'បានចូលដោយប្រើ Google។','No playable Cloudinary tracks are available.':'មិនមានបទ Cloudinary ដែលអាចចាក់បានទេ។',
 'Track unavailable. Skipping to the next song…':'មិនអាចចាក់បទនេះបានទេ។ កំពុងរំលងទៅបទបន្ទាប់…','There are no playable audio tracks in this collection.':'មិនមានបទសំឡេងដែលអាចចាក់បានក្នុងបណ្ណាល័យនេះទេ។',
 'Could not save this song for offline listening.':'មិនអាចរក្សាទុកបទនេះសម្រាប់ស្តាប់ក្រៅអ៊ីនធឺណិតបានទេ។','Uploading cover image…':'កំពុងបង្ហោះរូបភាពគម្រប…',
 'Saving album…':'កំពុងរក្សាទុកអាល់ប៊ុម…','Album saved to Firestore.':'បានរក្សាទុកអាល់ប៊ុមទៅ Firestore។',
 'Album saved, but the catalog could not refresh. Reload the page to retry.':'បានរក្សាទុកអាល់ប៊ុម ប៉ុន្តែមិនអាចធ្វើបច្ចុប្បន្នភាពបណ្ណាល័យបានទេ។ សូមផ្ទុកទំព័រឡើងវិញ។',
 'Saving song…':'កំពុងរក្សាទុកបទចម្រៀង…','Song saved to Firestore.':'បានរក្សាទុកបទចម្រៀងទៅ Firestore។',
 'Song saved, but the catalog could not refresh. Reload the page to retry.':'បានរក្សាទុកបទចម្រៀង ប៉ុន្តែមិនអាចធ្វើបច្ចុប្បន្នភាពបណ្ណាល័យបានទេ។ សូមផ្ទុកទំព័រឡើងវិញ។',
 'The operation failed. Check Firebase and Cloudinary settings.':'ប្រតិបត្តិការមិនបានសម្រេចទេ។ សូមពិនិត្យការកំណត់ Firebase និង Cloudinary។',
 'Deleting song…':'កំពុងលុបបទចម្រៀង…','Deleting album…':'កំពុងលុបអាល់ប៊ុម…','Song deleted.':'បានលុបបទចម្រៀង។','Album deleted.':'បានលុបអាល់ប៊ុម។',
};
let language=getPref('selah-language')==='km'?'km':'en';
const originalTextNodes=new WeakMap();
const originalAttributes=new WeakMap();
function translateText(value) {
 const text=String(value);
 if(language!=='km')return text;
 const content=text.trim();
 const leading=text.slice(0,text.indexOf(content));
 const trailing=text.slice(text.indexOf(content)+content.length);
 if(khmerTranslations[content])return `${leading}${khmerTranslations[content]}${trailing}`;
 let match=content.match(/^(\d+) songs · Curated for your quiet time$/);
 if(match)return `${leading}${match[1]} បទចម្រៀង · ជ្រើសរើសសម្រាប់ពេលស្ងប់ស្ងាត់របស់អ្នក${trailing}`;
 match=content.match(/^(\d+) songs · A moment of peace$/);
 if(match)return `${leading}${match[1]} បទចម្រៀង · ពេលវេលានៃសន្តិភាព${trailing}`;
 match=content.match(/^(\d+) songs$/);
 if(match)return `${leading}${match[1]} បទចម្រៀង${trailing}`;
 return text;
}
function applyTranslations(root=document.body) {
 const walker=document.createTreeWalker(root,NodeFilter.SHOW_TEXT);
 const catalogTextSelector='.song-copy strong,.song-copy>span:not(.track-status),.song-album,.album-card>strong,.album-card>span,.cover-type,#playing-title,#playing-artist,#expanded-title,#expanded-artist,#picture-viewer-title,.album-detail h1,.album-detail p:not(.eyebrow),#album-edit-id option:not([value=""]),#song-edit-id option:not([value=""]),#song-album option';
 let node;
 while((node=walker.nextNode())){
  if(node.parentElement?.closest(catalogTextSelector))continue;
  if(!originalTextNodes.has(node))originalTextNodes.set(node,node.nodeValue);
  node.nodeValue=translateText(originalTextNodes.get(node));
 }
 const elements=[root,...root.querySelectorAll('*')];
 for(const element of elements){
  if(!element.getAttribute)continue;
  for(const name of ['aria-label','placeholder','title']){
   if(!element.hasAttribute(name))continue;
   let originals=originalAttributes.get(element);
   if(!originals){originals=new Map();originalAttributes.set(element,originals);}
   if(!originals.has(name))originals.set(name,element.getAttribute(name));
   element.setAttribute(name,translateText(originals.get(name)));
  }
 }
 document.documentElement.lang=language;
 document.title=translateText('Selah — A little closer.');
}
const formatText = value => String(value).split(/([\u1780-\u17FF\u19E0-\u19FF]+)/g).map(part=>hasKhmer(part)?`<span class="khmer-text" lang="km">${escapeHtml(part)}</span>`:escapeHtml(part)).join('');
const setFormattedText = (id,value) => {
 const element=$(id),text=String(value);
 const isKhmer=hasKhmer(text);
 element.lang=isKhmer?'km':'en';
 element.style.fontFamily=isKhmer?'"Kantumruy Pro","Noto Sans Khmer",sans-serif':'';
 element.innerHTML=formatText(text);
};
const langAttribute = value => hasKhmer(value)?' lang="km"':'';
const bannerVerses=[
 {text:'ចូរនៅស្ងៀម ហើយដឹងថា ខ្ញុំជាព្រះជាម្ចាស់។',reference:'ទំនុកតម្កើង ៤៦:១០'},
 {text:'ចូរថ្វាយបង្គំព្រះអម្ចាស់ដោយអំណរ។',reference:'ទំនុកតម្កើង ១០០:២'},
 {text:'អ្វីៗដែលមានដង្ហើមទាំងអស់ ចូរសរសើរតម្កើងព្រះអម្ចាស់។',reference:'ទំនុកតម្កើង ១៥០:៦'},
 {text:'ខ្ញុំនឹងសរសើរតម្កើងព្រះអម្ចាស់គ្រប់ពេល។',reference:'ទំនុកតម្កើង ៣៤:១'},
 {text:'សេចក្ដីសប្បុរសរបស់ទ្រង់ប្រសើរជាងជីវិត។',reference:'ទំនុកតម្កើង ៦៣:៣'},
 {text:'ចូរយើងច្រៀងថ្វាយព្រះអម្ចាស់ដោយអំណរ។',reference:'ទំនុកតម្កើង ៩៥:១'},
 {text:'ចូរច្រៀងបទថ្មីថ្វាយព្រះអម្ចាស់។',reference:'ទំនុកតម្កើង ៩៦:១'},
 {text:'នេះជាថ្ងៃដែលព្រះអម្ចាស់បានធ្វើ; ចូរយើងអរសប្បាយ។',reference:'ទំនុកតម្កើង ១១៨:២៤'},
 {text:'អ្នកថ្វាយបង្គំទ្រង់ ត្រូវថ្វាយបង្គំដោយវិញ្ញាណ និងសេចក្ដីពិត។',reference:'យ៉ូហាន ៤:២៤'},
];
function chooseBannerVerse() {
 const savedIndex=getPref('selah-banner-verse-index');
 const previousIndex=savedIndex===null?-1:Number(savedIndex);
 const choices=bannerVerses.map((_,index)=>index).filter(index=>index!==previousIndex);
 const index=choices[Math.floor(Math.random()*choices.length)];
 setPref('selah-banner-verse-index',index);
 return bannerVerses[index];
}
const bannerVerse=chooseBannerVerse();
function art(a, extra='', imageOverride='') {
 const coverText=formatText(a.cover).replace(/\n/g,'<br>');
 const image=imageOverride||a.image;
 return `<div class="art ${escapeHtml(a.style)} ${escapeHtml(extra)}" style="--cover-color:${escapeHtml(a.color)}"><img src="${escapeHtml(image)}" alt="" loading="lazy"><div class="cover-type"><span>${formatText(a.subtitle)}</span><strong>${coverText}</strong></div></div>`;
}
function coverCard(a) {
 return `<button class="album-card" data-album="${escapeHtml(a.id)}">${art(a)}<strong>${formatText(a.title)}</strong><span>${formatText(a.artist)}</span></button>`;
}
function songRow(s,i) {
 const a=albumFor(s);
 const hasAudio=Boolean(sourceFor(s));
 const hasPicture=Boolean(s.imageUrl||a.image);
 const status=trackStatus(s);
 const action=hasAudio?`data-song="${i}"`:hasPicture?`data-picture-song="${i}"`:'disabled';
 const actionLabel=hasAudio?`${translateText('Play')} ${s.title}, ${translateText(status.label)}`:hasPicture?`View artwork for ${s.title}, ${translateText(status.label)}`:`${s.title}, ${translateText(status.label)}`;
 const offlineButton=hasAudio?`<button class="offline-save-button" type="button" data-offline-song="${i}" aria-label="${translateText('Download for offline')}" title="${translateText('Download for offline')}">${icon('download')}</button>`:'';
 return `<div class="song-row-shell"><button class="song-row ${i===selected?'current':''} ${hasAudio?'':'image-only'}" ${action} aria-label="${escapeHtml(actionLabel)}"><span class="track-number">${String(i+1).padStart(2,'0')}</span>${art(a,'',s.imageUrl)}<span class="song-copy"><strong>${formatText(s.title)}</strong><span>${formatText(s.artist)}</span><span class="track-status" data-state="${status.state}">${translateText(status.label)}</span></span><span class="song-album">${formatText(a.title)}</span><span class="track-time">${hasAudio?time(s.duration):'—'}</span><span class="row-play">${hasAudio?icon('play'):''}</span></button>${offlineButton}</div>`;
}
function playableSongIndices() {
 return songs.map((song,index)=>sourceFor(song)?index:-1).filter(index=>index>=0);
}
function sectionHeading(title,detail,action='See all') {
 return `<div class="section-heading"><div><h2>${title}</h2>${detail?`<p>${detail}</p>`:''}</div><button class="text-action" data-view="album">${action} ${icon('arrow')}</button></div>`;
}
function adminPanel() {
 if(!window.SELAH_FIREBASE||!window.SELAH_DATA)return `<section class="settings-panel admin-panel"><h2>Library manager</h2><p class="admin-description">Firebase could not be initialized. Check your connection and project settings, then reload.</p></section>`;
 const albumOptions=albums.map(a=>`<option${langAttribute(a.title)} value="${escapeHtml(a.id)}">${escapeHtml(a.title)}</option>`).join('');
 const songOptions=songs.map(s=>`<option${langAttribute(s.title)} value="${escapeHtml(s.id)}">${escapeHtml(s.title)}</option>`).join('');
 const albumChoices=albums.map(a=>`<option${langAttribute(a.title)} value="${escapeHtml(a.id)}">${escapeHtml(a.title)}</option>`).join('');
 return `<section class="settings-panel admin-panel"><h2>Library manager</h2>
 <p class="admin-description">Manage albums, artwork, and Cloudinary audio links. Sign in with an approved admin account to edit your library.</p>
 ${authUser?`<div class="admin-account"><span>Signed in as ${formatText(authUser.email||'admin')}</span><button type="button" class="text-action" id="sign-out">Sign out</button></div>
 <form id="album-form" class="admin-form">
 <h3>Album</h3><label>Choose an album to edit<select id="album-edit-id"><option value="">Add an album</option>${albumOptions}</select></label>
 <div class="admin-fields"><label>Title<input id="album-title" required maxlength="120"></label><label>Artist<input id="album-artist" required maxlength="120"></label><label>Year<input id="album-year" type="number" min="1900" max="2100"></label><label>Cover color<input id="album-color" type="color" value="#64725b"></label></div>
 <label>Cover image URL<input id="album-image" type="url" placeholder="https://..."></label>
 <label>Upload cover image<input id="album-file" type="file" accept="image/*"></label>
 <div class="admin-actions"><button class="primary-button" type="submit">Save album</button><button class="delete-button" id="delete-album" type="button" hidden>Delete album</button></div>
 </form>
 <form id="song-form" class="admin-form">
 <h3>Song</h3><label>Choose a song to edit<select id="song-edit-id"><option value="">Add a song</option>${songOptions}</select></label>
 <div class="admin-fields"><label>Title<input id="song-title" required maxlength="120"></label><label>Artist<input id="song-artist" required maxlength="120"></label><label>Album<select id="song-album" required>${albumChoices}</select></label><label>Duration (seconds)<input id="song-duration" type="number" min="1" step="1" required></label></div>
 <label>Cloudinary audio URL<input id="song-audio-url" type="url" placeholder="https://res.cloudinary.com/.../video/upload/...mp3"></label>
 <label>Cloudinary public ID (optional)<input id="song-public-id" maxlength="240" placeholder="worship/my-song"></label>
 <div class="audio-test-controls"><button id="test-song-audio" class="text-action" type="button">Test audio link</button><span id="song-audio-test-status" class="audio-test-status" role="status" aria-live="polite"></span></div>
 <div class="admin-actions"><button class="primary-button" type="submit">Save song</button><button class="delete-button" id="delete-song" type="button" hidden>Delete song</button></div>
 </form><p id="admin-status" role="status" aria-live="polite"></p>`:
 `<div class="admin-form"><button class="google-sign-in-button" id="google-sign-in" type="button"><svg aria-hidden="true" viewBox="0 0 24 24"><path fill="#4285F4" d="M23.49 12.27c0-.79-.07-1.54-.2-2.27H12v4.3h6.46a5.52 5.52 0 0 1-2.4 3.62v2.77h3.88c2.27-2.09 3.55-5.17 3.55-8.42Z"/><path fill="#34A853" d="M12 24c3.24 0 5.96-1.07 7.95-2.91l-3.88-3.01c-1.07.72-2.44 1.15-4.07 1.15-3.13 0-5.78-2.11-6.73-4.96H1.27v3.1A12 12 0 0 0 12 24Z"/><path fill="#FBBC05" d="M5.27 14.27a7.22 7.22 0 0 1 0-4.54v-3.1H1.27a12 12 0 0 0 0 10.74l4-3.1Z"/><path fill="#EA4335" d="M12 4.77c1.77 0 3.36.61 4.61 1.82l3.45-3.45A11.55 11.55 0 0 0 12 0 12 12 0 0 0 1.27 6.63l4 3.1C6.22 6.88 8.87 4.77 12 4.77Z"/></svg><span>Continue with Google</span></button><p class="admin-description">Sign in with your approved Google account to manage the library. Public catalog visitors do not need to sign in.</p><p id="admin-status" role="status" aria-live="polite"></p></div>`}
 </section>`;
}
function render() {
 document.querySelectorAll('nav').forEach(nav=>{
   nav.innerHTML=['home','song','album','setting'].map(tab=>`<button class="nav-item ${view===tab?'active':''}" data-view="${tab}" ${view===tab?'aria-current="page"':''}>${icon(tab)}<span>${tab[0].toUpperCase()+tab.slice(1)}</span>${view===tab?'<i></i>':''}</button>`).join('');
 });
 const playable=playableSongIndices();
 const firstPlayable=playable.length?playable[0]:-1;
 const secondPlayable=playable.length>1?playable[1]:firstPlayable;
 let html='';
 if(view==='home') {
 html=`<div class="page-heading home-heading"><div><p class="eyebrow">MUSIC FOR EVERY MOMENT</p><h1>A little closer<span>.</span></h1><p class="home-tagline">A soundtrack for your faith. A space for your soul.</p></div><button class="round-button" data-view="song" aria-label="Search songs">${icon('search')}</button></div>
 <section class="hero home-hero"><img class="hero-image" src="${photo('photo-1470770841072-f978cf4d019e')}" alt="Quiet mountain lake surrounded by forest"><div class="hero-shade"></div><div class="hero-copy"><span class="hero-badge"><span></span> THE SELAH SELECTION</span><h2 class="hero-scripture">${formatText(bannerVerse.text)}</h2><p class="hero-verse-reference">${formatText(bannerVerse.reference)}</p><button class="primary-button" ${firstPlayable>=0?`data-song="${firstPlayable}"`:'disabled'}>${icon('play')} Listen now</button><span class="hero-meta">${songs.length} songs <b>·</b> A moment of peace</span></div><div class="hero-bottom">PAUSE. BREATHE. BE PRESENT. <span>01 — 03</span></div></section>
 <section>${sectionHeading('On repeat','Songs that meet you where you are.')}<div class="album-scroll">${albums.map(coverCard).join('')}</div></section>
 <section class="lower-grid"><div>${sectionHeading('A moment for you','However you’re feeling, there’s a song.','Explore')}<div class="mood-grid">${[{title:'Morning with Him',label:'START WITH GRATITUDE',class:'morning',sub:'A fresh day. A faithful God.',song:firstPlayable},{title:'In the quiet',label:'REST IN HIS PRESENCE',class:'quiet',sub:'Less noise. More of Him.',song:secondPlayable}].map(m=>`<button class="mood-card ${m.class}" ${m.song>=0?`data-song="${m.song}"`:'disabled'}><span>${m.label}</span><strong>${m.title}</strong><p>${m.sub}</p><span class="mood-play">${icon('play')}</span></button>`).join('')}</div></div><div class="recent">${sectionHeading('Recently added','','View all')}<div>${songs.slice(0,3).map(songRow).join('')}</div></div></section>`;
 } else if(view==='song') {
 html=`<section class="song-page"><div class="page-heading song-heading"><div><p class="eyebrow">YOUR WORSHIP COLLECTION</p><h1>Songs<span>.</span></h1><p class="song-tagline">Familiar words. Fresh encounters.</p></div><button class="primary-button" ${firstPlayable>=0?`data-song="${firstPlayable}"`:'disabled'}>${icon('play')} Play all</button></div><label class="search-box song-search">${icon('search')}<input id="search" type="search" placeholder="Search songs, artists, or albums" aria-label="Search songs"></label><p class="list-caption song-list-caption" id="song-count">${songs.length} songs · Curated for your quiet time</p><div id="song-list" class="song-list">${songs.map(songRow).join('')}</div></section>`;
 } else if(view==='album') {
 const a=albums.find(a=>a.id===activeAlbum);
 const firstTrack=a?songs.findIndex(s=>s.album===a.id&&sourceFor(s)):-1;
 const albumSongs=a?songs.map((s,i)=>s.album===a.id?songRow(s,i):'').join(''):'';
 html=a?`<button class="text-action back" id="back-albums">← All albums</button><div class="album-detail">${art(a)}<div><p class="eyebrow">${escapeHtml(a.type)} · ${a.year}</p><h1>${escapeHtml(a.title)}</h1><p>${escapeHtml(a.artist)}</p><button class="primary-button" data-song="${firstTrack}" ${firstTrack<0?'disabled':''}>${icon('play')} Play album</button></div></div><div>${albumSongs||'<div class="empty-state">No songs in this album yet.</div>'}</div>`:`<div class="page-heading"><div><p class="eyebrow">ROOM FOR ENCOUNTER</p><h1>Albums<span>.</span></h1><p>Listen deeper. Stay a little longer.</p></div></div><div class="album-grid">${albums.map(coverCard).join('')}</div>`;
 } else {
 html=`<div class="page-heading"><div><p class="eyebrow">MAKE YOURSELF AT HOME</p><h1>Setting<span>.</span></h1><p>Your space. Your listening experience.</p></div></div><div class="settings-panel"><h2>App preferences</h2><div class="setting-row"><div><strong>Appearance</strong><p>A little light, or a little less.</p></div><select id="theme" aria-label="Theme"><option value="dark">Dark</option><option value="light">Light</option></select></div><div class="setting-row"><div><strong>Language</strong><p>Choose the language for the app.</p></div><select id="language" aria-label="Language"><option value="en">English</option><option value="km">Khmer</option></select></div><div class="setting-row"><div><strong>Offline listening</strong><p>Tap the download icon on a song to save it on this device.</p></div></div><div class="setting-row"><div><strong>About Selah</strong><p>A little closer. One song at a time.</p></div><span class="version">v1.0</span></div></div>${adminPanel()}`;
 }
 $('main').innerHTML=html;
 const theme=$('theme'); if(theme) theme.value=document.documentElement.dataset.theme||'dark';
 const languageSelect=$('language'); if(languageSelect)languageSelect.value=language;
 document.querySelectorAll('img').forEach(img=>img.onerror=()=>{img.style.display='none';});
 applyTranslations();
 updateOfflineButtons();
}
function getPref(key) { try{return localStorage.getItem(key);}catch{return null;} }
function setPref(key,value) {try{localStorage.setItem(key,value);}catch{/* Storage may be blocked in private browsing. */}}
function toast(message) {$('toast').textContent=translateText(message);$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),5000);}
function openOfflineDatabase() {
 if(offlineDatabasePromise)return offlineDatabasePromise;
 offlineDatabasePromise=new Promise((resolve,reject)=>{
  if(!('indexedDB' in window)){reject(new Error('This browser does not support offline song storage.'));return;}
  const request=indexedDB.open('selah-offline-library',1);
  request.onupgradeneeded=()=>request.result.createObjectStore('tracks',{keyPath:'id'});
  request.onsuccess=()=>resolve(request.result);
  request.onerror=()=>reject(request.error||new Error('Could not open offline song storage.'));
  request.onblocked=()=>reject(new Error('Offline song storage is busy in another tab. Close other Selah tabs and try again.'));
 });
 return offlineDatabasePromise;
}
async function offlineStoreRequest(mode,operation) {
 const database=await openOfflineDatabase();
 return new Promise((resolve,reject)=>{
  const transaction=database.transaction('tracks',mode);
  const request=operation(transaction.objectStore('tracks'));
  let result;
  request.onsuccess=()=>{result=request.result;};
  request.onerror=()=>reject(request.error||new Error('Offline song storage request failed.'));
  transaction.oncomplete=()=>resolve(result);
  transaction.onabort=()=>reject(transaction.error||new Error('Offline song storage transaction failed.'));
 });
}
function getOfflineTrack(id) {
 return offlineStoreRequest('readonly',store=>store.get(id));
}
function saveOfflineTrack(record) {
 return offlineStoreRequest('readwrite',store=>store.put(record));
}
function removeOfflineTrack(id) {
 return offlineStoreRequest('readwrite',store=>store.delete(id));
}
async function loadOfflineDownloads() {
 const ids=await offlineStoreRequest('readonly',store=>store.getAllKeys());
 ids.forEach(id=>offlineDownloads.add(String(id)));
 updateOfflineButtons();
}
function updateOfflineButtons() {
 document.querySelectorAll('[data-offline-song]').forEach(button=>{
  const song=songs[Number(button.dataset.offlineSong)];
  if(!song)return;
  const saved=offlineDownloads.has(song.id);
  const saving=offlineSaving.has(song.id);
  button.disabled=saving;
  button.classList.toggle('is-saved',saved);
  button.innerHTML=icon(saved?'check':'download');
  const label=translateText(saving?'Saving for offline…':saved?'Remove offline download':'Download for offline');
  button.setAttribute('aria-label',label);
  button.title=label;
 });
}
async function toggleOfflineDownload(index) {
 const song=songs[index];
 if(!song)return;
 if(offlineDownloads.has(song.id)){
  await removeOfflineTrack(song.id);
  offlineDownloads.delete(song.id);
  const objectUrl=offlineObjectUrls.get(song.id);
  if(objectUrl){
   offlineObjectUrls.delete(song.id);
   if(audio.getAttribute('src')!==objectUrl)URL.revokeObjectURL(objectUrl);
  }
  updateOfflineButtons();
  toast('Removed offline download');
  return;
 }
 const source=sourceFor(song);
 if(!source)throw new Error('This song does not have an audio link to save.');
 offlineSaving.add(song.id);
 updateOfflineButtons();
 try {
  const response=await fetch(source);
  if(!response.ok||response.type==='opaque')throw new Error(`The audio file could not be downloaded (${response.status||'no access'}).`);
  const blob=await response.blob();
  if(!blob.size)throw new Error('The downloaded audio file is empty.');
  if(navigator.storage?.estimate){
   const estimate=await navigator.storage.estimate();
   if(Number.isFinite(estimate.quota)&&Number.isFinite(estimate.usage)&&estimate.quota-estimate.usage<blob.size){
    throw new Error('There is not enough device storage for this song.');
   }
  }
  if(navigator.storage?.persist){
   const persistent=await navigator.storage.persist();
   if(!persistent)console.warn('The browser may clear saved songs when device storage is low.');
  }
  await saveOfflineTrack({id:song.id,title:song.title,artist:song.artist,blob,savedAt:Date.now()});
  offlineDownloads.add(song.id);
  toast('Saved for offline');
 } finally {
  offlineSaving.delete(song.id);
  updateOfflineButtons();
 }
}
function webUrl(value) {
 try {const url=new URL(value);return ['http:','https:'].includes(url.protocol)?url.href:'';} catch{return '';}
}
function imageUrl(value) {
 const candidate=String(value||'').trim();
 return /^data:image\/(?:png|jpe?g|gif|webp);base64,/i.test(candidate)?candidate:webUrl(candidate);
}
function normalizeAlbum(album) {
 const style=['peace','church','skies','living','jubilee'].includes(album.style)?album.style:'';
 const color=/^#[\da-f]{6}$/i.test(album.color)?album.color:'#64725b';
 const title=String(album.title||album.name||'Untitled album');
 return {id:String(album.id),title,artist:String(album.artist||'Unknown artist'),type:'ALBUM',year:Number(album.year)||new Date().getFullYear(),color,image:imageUrl(album.image||album.imageUrl||''),style,cover:String(album.cover||title),subtitle:String(album.subtitle||album.artist||'')};
}
function audioUrlFromSong(song) {
 const aliases=['mediaUrl','URL mp3','audioUrl','urlMp3','mp3Url','cloudinaryUrl','url'];
 for(const alias of aliases){
  if(typeof song[alias]==='string'&&song[alias].trim())return webUrl(song[alias].trim());
 }
 const matchingField=Object.entries(song).find(([key,value])=>{
  const normalized=key.toLowerCase().replace(/[^a-z0-9]/g,'');
  return ['mediaurl','urlmp3','mp3url','audiourl','cloudinaryurl'].includes(normalized)&&typeof value==='string'&&value.trim();
 });
 return matchingField?webUrl(matchingField[1].trim()):'';
}
function albumIdForValue(value) {
 const albumValue=String(value||'').trim();
 const album=albums.find(item=>item.id===albumValue||item.title.trim().toLowerCase()===albumValue.toLowerCase());
 return album?album.id:albumValue;
}
function normalizeSong(song) {
 return {id:String(song.id),title:String(song.title||'Untitled song'),artist:String(song.artist||'Unknown artist'),album:albumIdForValue(song.album),duration:Math.max(1,Number(song.duration)||1),publicId:String(song.publicId||''),audioUrl:audioUrlFromSong(song),imageUrl:imageUrl(song.imageUrl||'')};
}
function readCachedCatalog() {
 const serialized=getPref('selah-cached-catalog');
 if(!serialized)return null;
 try {
  const cached=JSON.parse(serialized);
  if(!Array.isArray(cached.albums)||!Array.isArray(cached.songs))throw new Error('Saved library has an invalid format.');
  return cached;
 } catch(error) {
  console.error('Saved offline library could not be read:',error);
  return null;
 }
}
function applyCatalog(remoteAlbums,remoteSongs) {
 const selectedId=songs[selected]?.id;
 const loadedAlbums=remoteAlbums.map(normalizeAlbum);
 if(remoteSongs.length){
  for(const item of remoteSongs){
   const name=String(item.album||'').trim();
   if(name&&!loadedAlbums.some(album=>album.id===name||album.title.trim().toLowerCase()===name.toLowerCase())){
    loadedAlbums.push({id:`legacy-${name}`,title:name,artist:String(item.artist||''),type:'ALBUM',year:new Date().getFullYear(),color:'#64725b',image:imageUrl(item.imageUrl||''),style:'',cover:name,subtitle:String(item.artist||'')});
   }
  }
 }
 albums=loadedAlbums.length?loadedAlbums:sampleAlbums.slice();
 songs=remoteSongs.length?remoteSongs.map(normalizeSong):sampleSongs.slice();
 unavailableTracks.clear();
 albums=albums.map(album=>({
  ...album,
  image:album.image||songs.find(song=>song.album===album.id&&song.imageUrl)?.imageUrl||'',
 }));
 const previousIndex=songs.findIndex(song=>song.id===selectedId);
 selected=previousIndex>=0?previousIndex:0;
 render();
 updatePlayer();
}
function loadCachedCatalog() {
 const cached=readCachedCatalog();
 if(!cached)return false;
 applyCatalog(cached.albums,cached.songs);
 toast('Offline mode: showing the saved library.');
 return true;
}
async function loadRemoteCatalog() {
 let remoteAlbums,remoteSongs,fromCache=false;
 try {
  [remoteAlbums,remoteSongs]=await Promise.all([
   window.SELAH_DATA.loadCollection('albums'),
   window.SELAH_DATA.loadCollection('songs'),
  ]);
   if(!navigator.onLine&&!remoteAlbums.length&&!remoteSongs.length){
    const cached=readCachedCatalog();
    if(cached){
     remoteAlbums=cached.albums;
     remoteSongs=cached.songs;
     fromCache=true;
     toast('Offline mode: showing the saved library.');
    }
   }
 } catch(error) {
  const cached=readCachedCatalog();
  if(!cached)throw error;
  remoteAlbums=cached.albums;
  remoteSongs=cached.songs;
  fromCache=true;
  console.warn('Using the saved library because Firestore could not be reached:',error);
  toast('Offline mode: showing the saved library.');
 }
 applyCatalog(remoteAlbums,remoteSongs);
 if(!fromCache){
  try {
   localStorage.setItem('selah-cached-catalog',JSON.stringify({albums,songs}));
  } catch(error) {
   console.warn('The library could not be saved for offline use:',error);
  }
 }
}
function adminStatus(message,isError=false) {
 const status=$('admin-status');
 if(status){status.textContent=translateText(message);status.classList.toggle('error',isError);}
}
async function signInWithGoogle() {
 const button=$('google-sign-in');
 if(button){button.disabled=true;button.setAttribute('aria-busy','true');}
 adminStatus('Opening Google sign-in…');
 try {
  await window.SELAH_FIREBASE.signInWithGoogle();
  toast('Signed in with Google.');
 } catch(error) {
  console.error('Google sign-in failed:',error);
  const messages={
   'auth/popup-closed-by-user':'Google sign-in was cancelled.',
   'auth/popup-blocked':'Allow pop-ups for this site to sign in with Google, then try again.',
   'auth/unauthorized-domain':'This site domain is not authorized. Add it in Firebase Authentication settings.',
   'auth/operation-not-allowed':'Google sign-in is not enabled for this Firebase project.',
  };
  adminStatus(messages[error.code]||`Google sign-in failed: ${error.message}`,true);
 } finally {
  if(button?.isConnected){button.disabled=false;button.removeAttribute('aria-busy');}
 }
}
function probeAudioSource(source) {
 return new Promise((resolve,reject)=>{
  const probe=new Audio();
  let settled=false;
  const timeout=setTimeout(()=>finish(new Error('The audio link timed out.')),15000);
  const cleanup=()=>{
   clearTimeout(timeout);
   probe.removeEventListener('loadedmetadata',onLoaded);
   probe.removeEventListener('error',onError);
   probe.pause();
   probe.removeAttribute('src');
   probe.load();
  };
  const finish=error=>{
   if(settled)return;
   settled=true;
   cleanup();
   if(error)reject(error);
   else resolve();
  };
  const onLoaded=()=>finish();
  const onError=()=>finish(new Error('Cloudinary could not load playable audio from this link.'));
  probe.preload='metadata';
  probe.addEventListener('loadedmetadata',onLoaded);
  probe.addEventListener('error',onError);
  probe.src=source;
  probe.load();
 });
}
async function testSongAudioLink() {
 const button=$('test-song-audio');
 const status=$('song-audio-test-status');
 const enteredUrl=$('song-audio-url').value.trim();
 const publicId=$('song-public-id').value.trim();
 const source=enteredUrl?cloudinaryAudioUrl(enteredUrl):publicId?sourceFor({publicId}):'';
 status.dataset.state='';
 if(enteredUrl&&!source){
  status.textContent=translateText('Enter a Cloudinary video/upload or raw/upload audio URL.');
  status.dataset.state='unavailable';
  return;
 }
 if(!source){
  status.textContent=translateText('Enter a Cloudinary audio URL or public ID to test.');
  status.dataset.state='unavailable';
  return;
 }
 button.disabled=true;
 status.textContent=translateText('Testing audio link…');
 try{
  await probeAudioSource(source);
  status.textContent=translateText('Audio link loaded successfully.');
  status.dataset.state='ready';
 }catch(error){
  console.warn('Cloudinary audio link test failed:',error);
  status.textContent=translateText(error.message||'Could not load audio from this link.');
  status.dataset.state='unavailable';
 }finally{
  button.disabled=false;
 }
}
function fillAlbumForm(id) {
 const album=albums.find(item=>item.id===id);
 $('album-title').value=album?.title||'';
 $('album-artist').value=album?.artist||'';
 $('album-year').value=album?.year||'';
 $('album-color').value=album?.color||'#64725b';
 $('album-image').value=album?.image||'';
 $('album-file').value='';
 $('delete-album').hidden=!album;
}
function fillSongForm(id) {
 const song=songs.find(item=>item.id===id);
 $('song-title').value=song?.title||'';
 $('song-artist').value=song?.artist||'';
 $('song-album').value=song?.album||albums[0]?.id||'';
 $('song-duration').value=song?.duration||'';
 $('song-audio-url').value=song?.audioUrl||'';
 $('song-public-id').value=song?.publicId||'';
 $('delete-song').hidden=!song;
 $('song-audio-test-status').textContent='';
 $('song-audio-test-status').dataset.state='';
}
function cloudinaryAudioUrl(value) {
 const candidate=webUrl(value);
 if(!candidate)return '';
 try {
  const url=new URL(candidate);
  return url.hostname.toLowerCase()==='res.cloudinary.com'&&/^\/[^/]+\/(?:video|raw)\/upload\/.+/i.test(url.pathname)?url.href:'';
 } catch {
  return '';
 }
}
function sourceFor(song) {
 const audioUrl=cloudinaryAudioUrl(song.audioUrl);
 if(audioUrl)return audioUrl;
 return song.publicId?`https://res.cloudinary.com/${encodeURIComponent(window.SELAH_CONFIG.cloudName)}/video/upload/${song.publicId.split('/').map(encodeURIComponent).join('/')}.mp3`:'';
}
function trackStatus(song) {
 if(unavailableTracks.has(song.id))return {label:'LINK UNAVAILABLE',state:'unavailable'};
 if(sourceFor(song))return {label:'READY TO PLAY',state:'ready'};
 if(song.audioUrl||song.publicId)return {label:'LINK UNAVAILABLE',state:'unavailable'};
 if(song.imageUrl||albumFor(song).image)return {label:'PICTURE ONLY',state:'picture'};
 return {label:'NO MEDIA',state:'none'};
}
function refreshTrackStatus(index) {
 const status=trackStatus(songs[index]);
 document.querySelectorAll(`.song-row[data-song="${index}"],.song-row[data-picture-song="${index}"]`).forEach(row=>{
  const label=row.querySelector('.track-status');
  if(label){label.textContent=translateText(status.label);label.dataset.state=status.state;}
 });
}
function updatePlayer() {
 const s=songs[selected],a=albumFor(s);
 $('playing-title').textContent=s.title;
 $('playing-artist').textContent=`${s.artist} · ${a.title}`;
 $('mini-art').innerHTML=art(a,'',s.imageUrl);
 $('expanded-art').innerHTML=art(a,'expanded-cover',s.imageUrl);
 $('expanded-title').textContent=s.title;
 $('expanded-artist').textContent=`${s.artist} · ${a.title}`;
 $('play').innerHTML=icon(audio.paused?'play':'pause');
 $('play').setAttribute('aria-label',translateText(audio.paused?'Play':'Pause'));
 const duration=Number.isFinite(audio.duration)?audio.duration:s.duration;
 $('duration').textContent=time(duration);
 $('expanded-duration').textContent=time(duration);
 $('expanded-play').innerHTML=icon(audio.paused?'play':'pause');
 $('expanded-play').setAttribute('aria-label',translateText(audio.paused?'Play':'Pause'));
 const favorite=getPref(`selah-favorite-${s.id}`)==='true';
 $('favorite').setAttribute('aria-pressed',favorite);
 $('expanded-favorite').setAttribute('aria-pressed',favorite);
 $('expanded-shuffle').setAttribute('aria-pressed',shuffled);
 $('expanded-repeat').setAttribute('aria-pressed',repeat);
 $('expanded-volume').value=audio.volume;
 updateTimeline();
 updateMediaSession();
 document.querySelectorAll('.song-row').forEach(row=>row.classList.toggle('current',Number(row.dataset.song)===selected));
}
function updateTimeline() {
 const current=Number.isFinite(audio.currentTime)?audio.currentTime:0;
 const progress=Number.isFinite(audio.duration)&&audio.duration>0?current/audio.duration*100:0;
 $('elapsed').textContent=time(current);
 $('expanded-elapsed').textContent=time(current);
 $('seek').value=progress;
 $('expanded-seek').value=progress;
 updateMediaSessionPosition();
}
function updateMediaSession() {
 if(!('mediaSession' in navigator)||typeof MediaMetadata!=='function')return;
 const song=songs[selected],album=albumFor(song),image=song.imageUrl||album.image;
 navigator.mediaSession.metadata=new MediaMetadata({
  title:song.title,
  artist:song.artist,
  album:album.title,
  artwork:image?[{src:image,sizes:'512x512'}]:[],
 });
 navigator.mediaSession.playbackState=audio.paused?'paused':'playing';
 updateMediaSessionPosition();
}
function updateMediaSessionPosition() {
 if(!('mediaSession' in navigator)||typeof navigator.mediaSession.setPositionState!=='function'||!Number.isFinite(audio.duration)||audio.duration<=0)return;
 try {
  navigator.mediaSession.setPositionState({
   duration:audio.duration,
   playbackRate:audio.playbackRate,
   position:Math.min(audio.currentTime,audio.duration),
  });
 } catch(error) {
  console.warn('Unable to update lock-screen playback position:',error);
 }
}
function setupMediaSession() {
 if(!('mediaSession' in navigator))return;
 const actions={
  play:()=>playSong(selected),
  pause:()=>audio.pause(),
  previoustrack:()=>audio.currentTime>3?audio.currentTime=0:step(-1),
  nexttrack:()=>step(1),
  seekto:details=>{
   if(Number.isFinite(details.seekTime)&&Number.isFinite(audio.duration))audio.currentTime=details.seekTime;
  },
  seekbackward:details=>{
   if(Number.isFinite(audio.duration))audio.currentTime=Math.max(0,audio.currentTime-(details.seekOffset||10));
  },
  seekforward:details=>{
   if(Number.isFinite(audio.duration))audio.currentTime=Math.min(audio.duration,audio.currentTime+(details.seekOffset||10));
  },
 };
 for(const [action,handler] of Object.entries(actions)){
  try {
   navigator.mediaSession.setActionHandler(action,handler);
  } catch(error) {
   if(error.name!=='NotSupportedError')console.warn(`Lock-screen action ${action} is unavailable:`,error);
  }
 }
}
function setExpandedPlayer(open) {
 const panel=$('expanded-player');
 const sheet=panel.querySelector('.expanded-player-sheet');
 if(open){
  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden','false');
  sheet.inert=false;
  document.body.classList.add('player-expanded');
  $('collapse-player').focus();
 }else if(panel.classList.contains('is-open')){
  panel.classList.remove('is-open');
  panel.setAttribute('aria-hidden','true');
  sheet.inert=true;
  document.body.classList.remove('player-expanded');
  $('open-player').focus();
 }
}
function setupPlayerSwipeToClose() {
 const panel=$('expanded-player');
 const sheet=panel.querySelector('.expanded-player-sheet');
 const handle=sheet.querySelector('.expanded-player-drag-handle');
 const title=sheet.querySelector('.expanded-player-header span');
 let start=null;
 const begin=event=>{
  if(event.button!==0&&event.pointerType==='mouse')return;
  start={id:event.pointerId,y:event.clientY,time:Date.now()};
  event.currentTarget.setPointerCapture(event.pointerId);
  sheet.style.transition='none';
 };
 const move=event=>{
  if(!start||event.pointerId!==start.id)return;
  const distance=event.clientY-start.y;
  if(distance>0){
   sheet.style.transform=`translate3d(0,${distance}px,0) scale(1)`;
   event.preventDefault();
  }
 };
 const finish=event=>{
  if(!start||event.pointerId!==start.id)return;
  const distance=event.clientY-start.y;
  const velocity=distance/Math.max(1,Date.now()-start.time);
  start=null;
  sheet.style.transition='transform .22s cubic-bezier(.2,.8,.2,1)';
  sheet.style.transform='';
  if(distance>100||(distance>35&&velocity>.6))setExpandedPlayer(false);
  setTimeout(()=>sheet.style.removeProperty('transition'),250);
 };
 [handle,title].forEach(target=>{
  target.addEventListener('pointerdown',begin);
  target.addEventListener('pointermove',move);
  target.addEventListener('pointerup',finish);
  target.addEventListener('pointercancel',finish);
 });
}
function pictureIndices() {
 return songs.map((song,index)=>song.imageUrl||albumFor(song).image?index:-1).filter(index=>index>=0);
}
function renderPictureViewer() {
 const song=songs[pictureViewerIndex];
 if(!song)return;
 const image=$('picture-viewer-image');
 image.src=song.imageUrl||albumFor(song).image;
 image.alt=song.title;
 resetPictureZoom();
 $('picture-viewer-title').textContent=`${song.title} · ${song.artist}`;
}
function applyPictureZoom() {
 const image=$('picture-viewer-image');
 const area=image.parentElement.getBoundingClientRect();
 const maxX=Math.max(0,(image.offsetWidth*pictureScale-area.width)/2);
 const maxY=Math.max(0,(image.offsetHeight*pictureScale-area.height)/2);
 pictureOffsetX=Math.max(-maxX,Math.min(maxX,pictureOffsetX));
 pictureOffsetY=Math.max(-maxY,Math.min(maxY,pictureOffsetY));
 image.style.transform=`translate(${pictureOffsetX}px,${pictureOffsetY}px) scale(${pictureScale})`;
 image.classList.toggle('is-zoomed',pictureScale>1);
}
function resetPictureZoom() {
 pictureScale=1;
 pictureOffsetX=0;
 pictureOffsetY=0;
 applyPictureZoom();
}
function setupPictureViewerZoom() {
 const image=$('picture-viewer-image');
 const pointers=new Map();
 let pinchStartDistance=0,pinchStartScale=1,panStart=null,lastTap=0,tapStart=null;
 const distance=points=>Math.hypot(points[0].x-points[1].x,points[0].y-points[1].y);
 image.addEventListener('pointerdown',event=>{
  if(event.pointerType==='mouse'&&event.button!==0)return;
  event.preventDefault();
  image.setPointerCapture(event.pointerId);
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointers.size===2){
   pinchStartDistance=distance([...pointers.values()]);
   pinchStartScale=pictureScale;
   tapStart=null;
  }else if(pointers.size===1){
   panStart={x:event.clientX,y:event.clientY,offsetX:pictureOffsetX,offsetY:pictureOffsetY};
   tapStart={x:event.clientX,y:event.clientY,time:Date.now(),pointerType:event.pointerType};
  }
 });
 image.addEventListener('pointermove',event=>{
  if(!pointers.has(event.pointerId))return;
  pointers.set(event.pointerId,{x:event.clientX,y:event.clientY});
  if(pointers.size>1&&pinchStartDistance){
   pictureScale=Math.max(1,Math.min(4,pinchStartScale*distance([...pointers.values()])/pinchStartDistance));
   applyPictureZoom();
  }else if(pointers.size===1&&pictureScale>1&&panStart){
   pictureOffsetX=panStart.offsetX+event.clientX-panStart.x;
   pictureOffsetY=panStart.offsetY+event.clientY-panStart.y;
   applyPictureZoom();
  }
 });
 const finishPointer=event=>{
  const point=pointers.get(event.pointerId);
  if(point&&tapStart&&tapStart.pointerType==='touch'&&Date.now()-tapStart.time<250&&Math.hypot(point.x-tapStart.x,point.y-tapStart.y)<12){
   const now=Date.now();
   if(now-lastTap<350){
    if(pictureScale>1)resetPictureZoom();
    else{pictureScale=2.5;applyPictureZoom();}
    lastTap=0;
   }else lastTap=now;
  }
  pointers.delete(event.pointerId);
  if(pointers.size===1){
   const [remaining]=pointers.values();
   panStart={x:remaining.x,y:remaining.y,offsetX:pictureOffsetX,offsetY:pictureOffsetY};
   pinchStartDistance=0;
  }else if(!pointers.size){
   panStart=null;
   pinchStartDistance=0;
  }
  tapStart=null;
 };
 image.addEventListener('pointerup',finishPointer);
 image.addEventListener('pointercancel',finishPointer);
 image.addEventListener('lostpointercapture',finishPointer);
 image.addEventListener('dblclick',event=>{
  event.preventDefault();
  if(pictureScale>1)resetPictureZoom();
  else{pictureScale=2.5;applyPictureZoom();}
 });
}
function movePictureViewer(delta) {
 const indices=pictureIndices();
 if(!indices.length)return;
 const position=indices.indexOf(pictureViewerIndex);
 pictureViewerIndex=indices[(position+delta+indices.length)%indices.length];
 renderPictureViewer();
}
function setPictureViewer(open,index,trigger) {
 const panel=$('picture-viewer');
 const dialog=panel.querySelector('.picture-viewer-dialog');
 if(open){
  const indices=pictureIndices();
  if(!indices.length)return;
  pictureViewerIndex=indices.includes(index)?index:indices[0];
  pictureViewerTrigger=trigger;
  renderPictureViewer();
  panel.classList.add('is-open');
  panel.setAttribute('aria-hidden','false');
  dialog.inert=false;
  document.body.classList.add('picture-preview-open');
  $('close-picture').focus();
 }else if(panel.classList.contains('is-open')){
  panel.classList.remove('is-open');
  panel.setAttribute('aria-hidden','true');
  dialog.inert=true;
  document.body.classList.remove('picture-preview-open');
  if(pictureViewerTrigger?.isConnected)pictureViewerTrigger.focus();
 }
}
function queueIndices() {
 let indices=playableSongIndices();
 if(view==='album'&&activeAlbum){
  const albumIndices=indices.filter(index=>songs[index].album===activeAlbum);
  if(albumIndices.length)indices=albumIndices;
 }
 return indices;
}
function nextUnfailedIndex(current,failedIndices) {
 const queue=queueIndices();
 if(!queue.length)return -1;
 if(shuffled){
  const available=queue.filter(index=>!failedIndices.has(index));
  return available.length?available[Math.floor(Math.random()*available.length)]:-1;
 }
 const currentPosition=queue.indexOf(current);
 if(currentPosition<0)return queue.find(index=>!failedIndices.has(index))??-1;
 for(let offset=1;offset<=queue.length;offset++){
  const candidate=queue[(currentPosition+offset)%queue.length];
  if(!failedIndices.has(candidate))return candidate;
 }
 return -1;
}
async function playSong(index,failedIndices=new Set()) {
 if(!Number.isInteger(index)||index<0||index>=songs.length)return;
 if(playbackErrorHandler)audio.removeEventListener('error',playbackErrorHandler);
 playbackErrorHandler=null;
 const request=++playbackRequest;
 const song=songs[index];
 let savedTrack=null;
 await offlineDownloadsReady;
 try {
  if(offlineDownloads.has(song.id))savedTrack=await getOfflineTrack(song.id);
 } catch(error) {
  console.warn('Saved audio could not be read; using the online track if available:',error);
 }
 if(request!==playbackRequest)return;
 let src=sourceFor(song);
 if(savedTrack?.blob){
  src=offlineObjectUrls.get(song.id)||URL.createObjectURL(savedTrack.blob);
  offlineObjectUrls.set(song.id,src);
 }else if(!navigator.onLine&&src){
  toast('Offline song unavailable');
  return;
 }
 if(index!==selected){
  const previousSource=audio.getAttribute('src');
  selected=index;
  audio.pause();
  audio.removeAttribute('src');
  audio.load();
  if(previousSource?.startsWith('blob:'))URL.revokeObjectURL(previousSource);
  $('seek').value=0;$('expanded-seek').value=0;$('elapsed').textContent='0:00';$('expanded-elapsed').textContent='0:00';
 }
 else if(audio.ended)audio.currentTime=0;
 updatePlayer();
 const skipFailedTrack=()=>{
  if(request!==playbackRequest)return;
  audio.removeEventListener('error',skipFailedTrack);
  if(playbackErrorHandler===skipFailedTrack)playbackErrorHandler=null;
  failedIndices.add(index);
  if(src)unavailableTracks.add(songs[index].id);
  refreshTrackStatus(index);
  const next=nextUnfailedIndex(index,failedIndices);
  if(next<0){toast('No playable Cloudinary tracks are available.');updatePlayer();return;}
  toast('Track unavailable. Skipping to the next song…');
  void playSong(next,failedIndices);
 };
 if(!src){skipFailedTrack();return;}
 if(audio.getAttribute('src')!==src){
  const previousSource=audio.getAttribute('src');
  audio.src=src;
  if(previousSource?.startsWith('blob:'))URL.revokeObjectURL(previousSource);
 }
 playbackErrorHandler=skipFailedTrack;
 audio.addEventListener('error',skipFailedTrack);
 try{
  await audio.play();
  if(request===playbackRequest){
   unavailableTracks.delete(songs[index].id);
   refreshTrackStatus(index);
  }
 }catch(error){
  if(request===playbackRequest)console.warn('Track could not be played; trying the next track:',songs[index].id,error);
  skipFailedTrack();
 }
 if(request===playbackRequest)updatePlayer();
}
function step(delta) {
 const indices=queueIndices();
 if(!indices.length){toast('There are no playable audio tracks in this collection.');return;}
 const position=indices.indexOf(selected);
 const nextPosition=position<0?(delta>0?0:indices.length-1):(position+delta+indices.length)%indices.length;
 const next=shuffled?indices[Math.floor(Math.random()*indices.length)]:indices[nextPosition];
 playSong(next);
}
document.addEventListener('click',event=>{
 const tab=event.target.closest('[data-view]'),card=event.target.closest('[data-album]'),song=event.target.closest('[data-song]');
 if(tab){view=tab.dataset.view;activeAlbum=null;render();window.scrollTo({top:0});}
 else if(card){activeAlbum=card.dataset.album;view='album';render();window.scrollTo({top:0});}
 else if(song)playSong(Number(song.dataset.song));
 const offlineButton=event.target.closest('[data-offline-song]');
 if(offlineButton)void toggleOfflineDownload(Number(offlineButton.dataset.offlineSong)).catch(error=>{
  console.error('Offline song operation failed:',error);
  toast(error.message||'Could not save this song for offline listening.');
 });
 if(event.target.closest('#back-albums')){activeAlbum=null;render();}
 if(event.target.closest('#google-sign-in'))void signInWithGoogle();
 if(event.target.closest('#sign-out'))window.SELAH_FIREBASE.auth.signOut().catch(error=>toast(`Sign out failed: ${error.message}`));
 if(event.target.closest('#delete-song'))deleteCatalogItem('song');
 if(event.target.closest('#delete-album'))deleteCatalogItem('album');
 if(event.target.closest('#test-song-audio'))void testSongAudioLink();
 if(event.target.closest('#open-player'))setExpandedPlayer(true);
 if(event.target.closest('#collapse-player'))setExpandedPlayer(false);
 const gallery=event.target.closest('#picture-gallery');
 if(gallery)setPictureViewer(true,selected,gallery);
 if(event.target===$('expanded-player'))setExpandedPlayer(false);
 const picture=event.target.closest('[data-picture-song]');
 if(picture)setPictureViewer(true,Number(picture.dataset.pictureSong),picture);
 if(event.target.closest('#close-picture'))setPictureViewer(false);
 if(event.target===$('picture-viewer'))setPictureViewer(false);
 if(event.target.closest('#picture-viewer-previous'))movePictureViewer(-1);
 if(event.target.closest('#picture-viewer-next'))movePictureViewer(1);
 const playerControl=event.target.closest('[data-player-control]');
 if(playerControl){
  const controlIds={play:'play',previous:'previous',next:'next',favorite:'favorite',shuffle:'shuffle',repeat:'repeat',queue:'queue'};
  $(controlIds[playerControl.dataset.playerControl]).click();
  if(playerControl.dataset.playerControl==='queue')setExpandedPlayer(false);
 }
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&$('picture-viewer').classList.contains('is-open')){setPictureViewer(false);return;}
 if(event.key==='Escape'&&$('expanded-player').classList.contains('is-open'))setExpandedPlayer(false);
 if($('picture-viewer').classList.contains('is-open')&&event.key==='ArrowLeft')movePictureViewer(-1);
 if($('picture-viewer').classList.contains('is-open')&&event.key==='ArrowRight')movePictureViewer(1);
});
document.addEventListener('submit',async event=>{
 if(!['album-form','song-form'].includes(event.target.id))return;
 event.preventDefault();
 try {
  if(!authUser)throw new Error('Sign in before editing the catalog.');
  if(event.target.id==='album-form'){
   const title=$('album-title').value.trim(),artist=$('album-artist').value.trim();
   const year=Number($('album-year').value)||new Date().getFullYear();
   const selectedId=$('album-edit-id').value;
   const imageInput=$('album-image').value.trim();
   const file=$('album-file').files[0];
   if(imageInput&&!webUrl(imageInput))throw new Error('Cover image URL must use HTTP or HTTPS.');
   if(file){
    if(!file.type.startsWith('image/'))throw new Error('Choose an image file for the album cover.');
    if(file.size>10*1024*1024)throw new Error('Album cover images must be 10 MB or smaller.');
   }
   adminStatus(file?'Uploading cover image…':'Saving album…');
   const image=file?await window.SELAH_DATA.uploadCover(file):(imageInput||albums.find(a=>a.id===selectedId)?.image||'');
   const oldAlbum=albums.find(a=>a.id===selectedId);
   const id=await window.SELAH_DATA.saveAlbum(selectedId||null,{
    title,name:title,artist,type:'ALBUM',year,color:$('album-color').value,image,
    style:oldAlbum?.style||'',cover:title.toUpperCase(),subtitle:artist,
   });
   try {
    await loadRemoteCatalog();
    $('album-edit-id').value=id;
    fillAlbumForm(id);
    adminStatus('Album saved to Firestore.');
   } catch(error) {
    console.error('Album saved, but catalog refresh failed:',error);
    adminStatus('Album saved, but the catalog could not refresh. Reload the page to retry.',true);
   }
   return;
  }
  const selectedId=$('song-edit-id').value;
  const title=$('song-title').value.trim(),artist=$('song-artist').value.trim();
  const duration=Number($('song-duration').value);
  const audioUrl=$('song-audio-url').value.trim();
  const publicId=$('song-public-id').value.trim();
  const existingSong=songs.find(item=>item.id===selectedId);
  const album=albums.find(item=>item.id===$('song-album').value);
  if(!album)throw new Error('Choose a valid album.');
  if(audioUrl&&!cloudinaryAudioUrl(audioUrl))throw new Error('Use a Cloudinary video or raw audio delivery URL.');
  if(!audioUrl&&!publicId&&!(existingSong?.imageUrl||album.image))throw new Error('Add a Cloudinary audio link, public ID, or an album cover for this picture-only song.');
  if(!Number.isFinite(duration)||duration<1)throw new Error('Enter a duration in seconds.');
  adminStatus('Saving song…');
  const id=await window.SELAH_DATA.saveSong(selectedId||null,{
   title,artist,album:album.title,duration,publicId,mediaUrl:webUrl(audioUrl),imageUrl:existingSong?.imageUrl||album.image||'',
  });
  try {
   await loadRemoteCatalog();
   $('song-edit-id').value=id;
   fillSongForm(id);
   adminStatus('Song saved to Firestore.');
  } catch(error) {
   console.error('Song saved, but catalog refresh failed:',error);
   adminStatus('Song saved, but the catalog could not refresh. Reload the page to retry.',true);
  }
 } catch(error) {
  console.error('Library operation failed:',error);
  adminStatus(error.message||'The operation failed. Check Firebase and Cloudinary settings.',true);
 }
});
async function deleteCatalogItem(kind) {
 const isSong=kind==='song';
 const select=$(isSong?'song-edit-id':'album-edit-id');
 const id=select.value;
 if(!authUser||!id)return;
 if(!window.confirm(`Delete this ${kind}? This cannot be undone.`))return;
 try {
  adminStatus(`Deleting ${kind}…`);
  if(isSong)await window.SELAH_DATA.deleteSong(id);
  else await window.SELAH_DATA.deleteAlbum(id);
  await loadRemoteCatalog();
  adminStatus(`${kind[0].toUpperCase()+kind.slice(1)} deleted.`);
 } catch(error) {
  console.error(`Unable to delete ${kind}:`,error);
  adminStatus(error.message||`Unable to delete ${kind}.`,true);
 }
}
document.addEventListener('input',event=>{
 if(event.target.id==='search'){
  const query=event.target.value.toLowerCase();
  const filtered=songs.map((s,i)=>({s,i})).filter(({s})=>`${s.title} ${s.artist} ${albumFor(s).title}`.toLowerCase().includes(query));
  $('song-list').innerHTML=filtered.map(({s,i})=>songRow(s,i)).join('')||'<div class="empty-state">No songs found. Try another title or artist.</div>';
  $('song-count').textContent=translateText(`${filtered.length} songs`);
  applyTranslations($('song-list'));
  updateOfflineButtons();
 }
});
document.addEventListener('change',event=>{
 if(event.target.id==='theme'){document.documentElement.dataset.theme=event.target.value;setPref('selah-theme',event.target.value);}
 if(event.target.id==='language'){
  language=event.target.value==='km'?'km':'en';
  setPref('selah-language',language);
  render();
  updatePlayer();
 }
 if(event.target.id==='album-edit-id')fillAlbumForm(event.target.value);
 if(event.target.id==='song-edit-id')fillSongForm(event.target.value);
});
document.querySelectorAll('.brand,.footer-brand').forEach(link=>link.onclick=event=>{event.preventDefault();view='home';render();window.scrollTo({top:0});});
for(const [id,name] of Object.entries({play:'play',previous:'previous',next:'next',favorite:'heart',shuffle:'shuffle',repeat:'repeat',speaker:'volume',queue:'queue'}))$(id).innerHTML=icon(name);
for(const control of document.querySelectorAll('[data-player-control]')){
 const names={play:'play',previous:'previous',next:'next',favorite:'heart',shuffle:'shuffle',repeat:'repeat',queue:'queue'};
 control.innerHTML=icon(names[control.dataset.playerControl]);
}
$('collapse-player').innerHTML=icon('down');
$('close-picture').innerHTML=icon('close');
$('picture-gallery').innerHTML=icon('image');
$('picture-viewer-previous').innerHTML=icon('previous');
$('picture-viewer-next').innerHTML=icon('next');
setupPlayerSwipeToClose();
setupPictureViewerZoom();
 audio.volume=.8;
$('play').onclick=()=>audio.paused?playSong(selected):audio.pause();
$('previous').onclick=()=>{if(audio.currentTime>3)audio.currentTime=0;else step(-1);};
$('next').onclick=()=>step(1);
$('volume').oninput=event=>{audio.volume=Number(event.target.value);$('expanded-volume').value=audio.volume;};
$('expanded-volume').oninput=event=>{audio.volume=Number(event.target.value);$('volume').value=audio.volume;};
const seekTo=event=>{if(Number.isFinite(audio.duration)){audio.currentTime=Number(event.target.value)/100*audio.duration;updateTimeline();}};
$('seek').oninput=seekTo;
$('expanded-seek').oninput=seekTo;
$('favorite').onclick=()=>{const value=$('favorite').getAttribute('aria-pressed')!=='true';setPref(`selah-favorite-${songs[selected].id}`,value);updatePlayer();};
$('shuffle').onclick=()=>{shuffled=!shuffled;$('shuffle').setAttribute('aria-pressed',shuffled);$('expanded-shuffle').setAttribute('aria-pressed',shuffled);};
$('repeat').onclick=()=>{repeat=!repeat;audio.loop=repeat;$('repeat').setAttribute('aria-pressed',repeat);$('expanded-repeat').setAttribute('aria-pressed',repeat);};
$('queue').onclick=()=>{view='song';render();window.scrollTo({top:0});};
setupMediaSession();
audio.addEventListener('timeupdate',updateTimeline);
['play','pause','loadedmetadata'].forEach(event=>audio.addEventListener(event,updatePlayer));
audio.addEventListener('ended',()=>{if(!repeat)step(1);});
document.documentElement.dataset.theme=getPref('selah-theme')||'dark';
render();updatePlayer();
offlineDownloadsReady=loadOfflineDownloads().catch(error=>{
 console.warn('Offline song storage is unavailable:',error);
 return false;
});
if(window.SELAH_FIREBASE&&window.SELAH_DATA){
 window.SELAH_FIREBASE.auth.onAuthStateChanged(user=>{
  authUser=user;
  if(view==='setting')render();
 },error=>{
  console.error('Firebase authentication state failed:',error);
  toast(`Authentication unavailable: ${error.message}`);
 });
 loadRemoteCatalog().catch(error=>{
  console.error('Firestore catalog could not be loaded:',error);
  toast(`Could not load Firestore catalog; showing sample songs. ${error.message}`);
 }).finally(markAppInitialized);
}else{
 console.error('Firebase is unavailable; using the local sample catalog.');
 loadCachedCatalog();
 markAppInitialized();
}
if('serviceWorker' in navigator){
 window.addEventListener('load',()=>{
  navigator.serviceWorker.register('./sw.js').catch(error=>{
   console.error('Offline app support could not be installed:',error);
  });
 });
}
