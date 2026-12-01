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
  {id:'goodness',title:'Goodness of God',artist:'Bethel Music',album:'peace',duration:296,publicId:'',audioUrl:'',tags:['morning'],lyrics:''},
  {id:'jireh',title:'Jireh',artist:'Elevation Worship, Maverick City Music',album:'elevation',duration:586,publicId:'',audioUrl:'',tags:['quiet'],lyrics:''},
  {id:'beautiful',title:'What a Beautiful Name',artist:'Hillsong Worship',album:'hillsong',duration:341,publicId:'',audioUrl:'',tags:['quiet'],lyrics:''},
  {id:'living',title:'Land of the Living',artist:'UPPERROOM',album:'upperroom',duration:454,publicId:'',audioUrl:'',tags:['quiet'],lyrics:''},
  {id:'promises',title:'Promises',artist:'Maverick City Music',album:'maverick',duration:645,publicId:'',audioUrl:'',tags:['morning'],lyrics:''},
  {id:'worthy',title:'Worthy of It All',artist:'Bethel Music',album:'peace',duration:329,publicId:'',audioUrl:'',tags:['morning','quiet'],lyrics:''},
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
 timer:'<circle cx="12" cy="13" r="8"/><path d="M12 9v4l3 2M9 2h6m-3 0v3"/>',
 volume:'<path d="M3 9h4l5-5v16l-5-5H3ZM16 8c3 2 3 6 0 8m3-11c5 4 5 10 0 14"/>',
 queue:'<path d="M3 5h18M3 11h18M3 17h11m3-2 4 3-4 3"/>',
 add:'<path d="M12 5v14M5 12h14"/>',
 playlist:'<path d="M4 6h12M4 11h12M4 16h7m4-1 5 5m0-5-5 5"/>',
 image:'<rect x="3" y="3" width="18" height="18" rx="3"/><circle cx="8.5" cy="8.5" r="1.5"/><path d="m21 15-5-5L5 21"/>',
 download:'<path d="M12 3v12m-5-5 5 5 5-5M4 20h16"/>',
 check:'<path d="m5 12 4 4L19 6"/>',
 up:'<path d="m6 15 6-6 6 6"/>',
 down:'<path d="m6 9 6 6 6-6"/>',
};
const icon = (name) => `<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${icons[name] || icons.song}</svg>`;
const $ = (id) => document.getElementById(id);
const sampleAlbums = albums.slice();
const sampleSongs = songs.slice();
let view='home', selected=0, activeAlbum=null, downloadedOnly=false, songSearchMode='all', songSearchQuery='', albumSearchQuery='', shuffled=false, repeatMode='off', customQueue=[], playbackContextIds=null, queueReturnSongId=null, currentIsQueueItem=false, activeLyricLine=null, playlists=[], toastTimer, authUser=null, pictureViewerTrigger=null, pictureViewerIndex=-1, pictureScale=1, pictureOffsetX=0, pictureOffsetY=0, playbackRequest=0, playbackErrorHandler=null;
const unavailableTracks=new Set();
const offlineDownloads=new Set();
const offlineDownloadSizes=new Map();
const offlineObjectUrls=new Map();
const offlineSaving=new Set();
const offlineProgress=new Map();
let offlineDatabasePromise=null;
let offlineDownloadsReady=Promise.resolve();
let lastProgressSavedAt=0,pendingResumeRequest=0,sleepTimerDeadline=0,sleepTimerInterval=null,sleepTimerTimeout=null;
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
 'Home':'ទំព័រដើម','Song':'ចម្រៀង','Songs':'ចម្រៀង','songs':'បទចម្រៀង','Album':'អាល់ប៊ុម','Albums':'អាល់ប៊ុម','Setting':'ការកំណត់',
 'A LITTLE CLOSER.':'កាន់តែជិតព្រះ','Make room for what matters.':'សូមទុកពេលសម្រាប់អ្វីដែលសំខាន់។','One song at a time.':'ម្តងមួយបទ។',
 'Pause. Listen. Be renewed.':'ផ្អាក។ ស្តាប់។ ទទួលកម្លាំងឡើងវិញ។','Made for moments with Him.':'បង្កើតឡើងសម្រាប់ពេលវេលាជាមួយទ្រង់។',
 'Now playing':'កំពុងចាក់','Open now playing':'បើកបទកំពុងចាក់','Favorite song':'ចូលចិត្តបទនេះ','Favorite':'បទដែលចូលចិត្ត','Shuffle':'ចាក់ចៃដន្យ',
 'Continue listening':'បន្តស្តាប់','Pick up where you left off.':'បន្តពីកន្លែងដែលអ្នកបានឈប់។','Continue from':'បន្តពី',
 'Sleep timer':'កំណត់ម៉ោងគេង','Stop playback after':'បញ្ឈប់ការចាក់ក្រោយ','15 minutes':'១៥ នាទី','30 minutes':'៣០ នាទី','45 minutes':'៤៥ នាទី','60 minutes':'៦០ នាទី','Turn off timer':'បិទម៉ោងគេង','Sleep timer ended.':'បានដល់ពេលកំណត់—បានផ្អាកការចាក់។',
 'Main navigation':'ម៉ឺនុយចម្បង','Mobile navigation':'ម៉ឺនុយទូរស័ព្ទ','Loading Selah':'កំពុងបើក Selah',
 'Quiet mountain lake surrounded by forest':'បឹងស្ងប់ស្ងាត់ហ៊ុំព័ទ្ធដោយព្រៃឈើ',
 'Previous track':'បទមុន','Next track':'បទបន្ទាប់','Play':'ចាក់','Pause':'ផ្អាក','Repeat':'ចាក់ម្ដងទៀត','Repeat: Off':'មិនចាក់ម្ដងទៀត','Repeat: All':'ចាក់បញ្ជីឡើងវិញ','Repeat: One':'ចាក់បទនេះឡើងវិញ','Seek playback':'រំកិលបទចម្រៀង',
 'Volume':'កម្រិតសំឡេង','View song queue':'មើលបញ្ជីចាក់','Minimize player':'បង្រួមកម្មវិធីចាក់','Browse song pictures':'មើលរូបភាពបទចម្រៀង',
 'Playback speed':'ល្បឿនចាក់','Lyrics / Notes':'ទំនុកច្រៀង / កំណត់ចំណាំ','No lyrics or notes for this song.':'មិនមានទំនុកច្រៀង ឬកំណត់ចំណាំសម្រាប់បទនេះទេ។','Your queue':'បញ្ជីចាក់របស់អ្នក','UP NEXT':'បទបន្ទាប់','Close queue':'បិទបញ្ជីចាក់','Remove from queue':'លុបចេញពីបញ្ជីចាក់','Queue is empty. Add songs from the song list.':'មិនទាន់មានបទក្នុងបញ្ជីទេ។ បន្ថែមបទពីបញ្ជីចម្រៀង។','Clear queue':'លុបបទទាំងអស់ចេញពីបញ្ជី','Add to queue':'បន្ថែមទៅបញ្ជីចាក់','Add to playlist':'បន្ថែមទៅ Playlist','Create playlist':'បង្កើត Playlist','Your playlists':'Playlist របស់អ្នក','No playlists yet. Create one to collect your songs.':'មិនទាន់មាន Playlist ទេ។ បង្កើត Playlist ដើម្បីប្រមូលបទចម្រៀង។','Playlist name':'ឈ្មោះ Playlist','Play playlist':'ចាក់ Playlist','Delete playlist':'លុប Playlist','Remove from playlist':'លុបចេញពី Playlist','A playlist with that name already exists.':'មាន Playlist ឈ្មោះនេះរួចហើយ។','Create a playlist in Settings first.':'សូមបង្កើត Playlist នៅក្នុងការកំណត់ជាមុនសិន។','Choose a playlist number from the list.':'សូមជ្រើសរើសលេខ Playlist ពីបញ្ជី។','There are no playable songs in this playlist.':'មិនមានបទដែលអាចចាក់បានក្នុង Playlist នេះទេ។','Song is already in your queue.':'បទនេះមានក្នុងបញ្ជីចាក់រួចហើយ។','Playlist created':'បានបង្កើត Playlist','Song added to playlist':'បានបន្ថែមបទទៅ Playlist','Song added to queue':'បានបន្ថែមបទទៅបញ្ជីចាក់','Queue cleared':'បានលុបបទចេញពីបញ្ជីចាក់','No songs found.':'រកមិនឃើញបទចម្រៀងទេ។','Mood tags':'ស្លាកអារម្មណ៍','Lyrics or notes':'ទំនុកច្រៀង ឬកំណត់ចំណាំ',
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
 'Search albums or artists':'ស្វែងរកអាល់ប៊ុម ឬអ្នកចម្រៀង','Search albums':'ស្វែងរកអាល់ប៊ុម','Search tracks in album':'ស្វែងរកបទក្នុងអាល់ប៊ុម','Go to search':'ចូលទៅស្វែងរក',
 'No albums found. Try another title or artist.':'រកមិនឃើញអាល់ប៊ុមទេ។ សូមសាកល្បងចំណងជើង ឬអ្នកចម្រៀងផ្សេង។',
 'ROOM FOR ENCOUNTER':'ទីកន្លែងសម្រាប់ជួបព្រះ','Listen deeper. Stay a little longer.':'ស្តាប់ឲ្យជ្រាលជ្រៅ និងស្នាក់នៅយូរបន្តិច។','All albums':'អាល់ប៊ុមទាំងអស់',
 'No songs in this album yet.':'មិនទាន់មានបទចម្រៀងក្នុងអាល់ប៊ុមនេះទេ។','Play album':'ចាក់អាល់ប៊ុម','← All albums':'← អាល់ប៊ុមទាំងអស់','MAKE YOURSELF AT HOME':'សូមមានអារម្មណ៍ដូចនៅផ្ទះ',
 'Your space. Your listening experience.':'កន្លែងរបស់អ្នក និងបទពិសោធន៍ស្តាប់របស់អ្នក។','App preferences':'ចំណូលចិត្តកម្មវិធី',
 'Appearance':'រូបរាង','A little light, or a little less.':'ជ្រើសរើសរូបរាងភ្លឺ ឬងងឹត។','Language':'ភាសា','Choose the language for the app.':'ជ្រើសរើសភាសាសម្រាប់កម្មវិធី។','Offline listening':'ស្តាប់ក្រៅអ៊ីនធឺណិត','Tap the download icon on a song to save it on this device.':'ចុចរូបទាញយកនៅជាប់បទចម្រៀង ដើម្បីរក្សាទុកក្នុងឧបករណ៍នេះ។','App updates':'ធ្វើបច្ចុប្បន្នភាពកម្មវិធី','Clear cached app files and reload to get the latest version. Your downloads and settings will be kept.':'សម្អាតឯកសារ cache របស់កម្មវិធី ហើយផ្ទុកឡើងវិញដើម្បីទទួលបានកំណែថ្មី។ បទដែលបានទាញយក និងការកំណត់របស់អ្នកនឹងនៅដដែល។','Clear cache & refresh':'សម្អាត cache និងផ្ទុកឡើងវិញ','Could not clear app cache. Please try again.':'មិនអាចសម្អាត cache របស់កម្មវិធីបានទេ។ សូមព្យាយាមម្ដងទៀត។','App cache clearing is not supported in this browser.':'កម្មវិធីរុករកនេះមិនគាំទ្រការសម្អាត cache របស់ app ទេ។','About Selah':'អំពី Selah',
 'Dark':'ងងឹត','Light':'ភ្លឺ','English':'អង់គ្លេស','Khmer':'ខ្មែរ','Library manager':'គ្រប់គ្រងបណ្ណាល័យ','Selah — A little closer.':'Selah — កាន់តែជិតព្រះ។',
 'Manage albums, artwork, Cloudinary audio links, lyrics, and mood tags. Sign in with an approved admin account to edit your library.':'គ្រប់គ្រងអាល់ប៊ុម រូបភាព តំណសំឡេង Cloudinary ទំនុកច្រៀង និងស្លាកអារម្មណ៍។ សូមចូលដោយគណនីអ្នកគ្រប់គ្រងដែលបានអនុម័ត។',
 'Firebase could not be initialized. Check your connection and project settings, then reload.':'មិនអាចភ្ជាប់ Firebase បានទេ។ សូមពិនិត្យអ៊ីនធឺណិត និងការកំណត់គម្រោង រួចផ្ទុកទំព័រឡើងវិញ។',
 'Continue with Google':'បន្តដោយប្រើ Google','Sign in with your approved Google account to manage the library. Public catalog visitors do not need to sign in.':'ចូលដោយគណនី Google ដែលបានអនុម័ត ដើម្បីគ្រប់គ្រងបណ្ណាល័យ។ អ្នកស្តាប់មិនចាំបាច់ចូលទេ។',
 'Sign out':'ចាកចេញ','Choose an album to edit':'ជ្រើសរើសអាល់ប៊ុមដើម្បីកែ','Add an album':'បន្ថែមអាល់ប៊ុម','Choose a song to edit':'ជ្រើសរើសបទចម្រៀងដើម្បីកែ',
 'Add a song':'បន្ថែមបទចម្រៀង','Title':'ចំណងជើង','Artist':'អ្នកចម្រៀង','Year':'ឆ្នាំ','Cover color':'ពណ៌គម្រប','Cover image URL':'តំណរូបភាពគម្រប',
 'Upload cover image':'បង្ហោះរូបភាពគម្រប','Duration (seconds)':'រយៈពេល (វិនាទី)','Cloudinary audio URL':'តំណសំឡេង Cloudinary',
 'Cloudinary public ID (optional)':'Public ID របស់ Cloudinary (មិនចាំបាច់)','Test audio link':'សាកល្បងតំណសំឡេង','Save album':'រក្សាទុកអាល់ប៊ុម',
 'Delete album':'លុបអាល់ប៊ុម','Save song':'រក្សាទុកបទចម្រៀង','Delete song':'លុបបទចម្រៀង','Search':'ស្វែងរក',
 'READY TO PLAY':'រួចរាល់សម្រាប់ចាក់','PICTURE ONLY':'មានតែរូបភាព','LINK UNAVAILABLE':'តំណមិនអាចប្រើបាន','NO MEDIA':'មិនមានមេឌៀ',
 'No songs found. Try another title or artist.':'រកមិនឃើញបទចម្រៀងទេ។ សូមសាកល្បងចំណងជើង ឬអ្នកចម្រៀងផ្សេង។',
 'No favorite songs yet. Tap the heart in the player to save one.':'មិនទាន់មានបទដែលចូលចិត្តទេ។ ចុចរូបបេះដូងក្នុងកម្មវិធីចាក់ ដើម្បីរក្សាទុកបទ។',
 'Downloaded':'បានទាញយក','Downloaded songs':'បទចម្រៀងដែលបានទាញយក','All songs':'បទចម្រៀងទាំងអស់',
 'No downloaded songs yet.':'មិនទាន់មានបទចម្រៀងដែលបានទាញយកទេ។','Browse songs':'រកមើលបទចម្រៀង',
 'Saved on this device for offline listening.':'បានរក្សាទុកក្នុងឧបករណ៍នេះសម្រាប់ស្តាប់ក្រៅអ៊ីនធឺណិត។',
 'All':'ទាំងអស់','Artists':'អ្នកចម្រៀង','Search by':'ស្វែងរកតាម','Clear all':'លុបទាំងអស់',
 'used':'បានប្រើ','Downloading':'កំពុងទាញយក','Could not remove offline downloads.':'មិនអាចលុបទាញយកក្រៅបណ្ដាញបានទេ។',
 'Remove all downloaded songs from this device?':'តើអ្នកចង់លុបបទដែលបានទាញយកទាំងអស់ចេញពីឧបករណ៍នេះឬ?',
 'Wait for downloads to finish before clearing saved songs.':'សូមរង់ចាំឲ្យការទាញយកចប់សិន មុនពេលលុបបទដែលបានរក្សាទុក។',
 'Removed all offline downloads':'បានលុបទាំងអស់ដែលបានទាញយក',
 'Download for offline':'រក្សាទុកស្តាប់ក្រៅអ៊ីនធឺណិត','Remove offline download':'លុបបទដែលបានរក្សាទុក','Saving for offline…':'កំពុងរក្សាទុកស្តាប់ក្រៅអ៊ីនធឺណិត…',
 'Personal data backup':'បម្រុងទុកទិន្នន័យផ្ទាល់ខ្លួន','Export or restore favorites and playlists as a JSON file.':'នាំចេញ ឬស្ដារបទដែលចូលចិត្ត និង Playlist ជាឯកសារ JSON។','Download backup':'ទាញយកឯកសារបម្រុងទុក','Import backup':'នាំចូលឯកសារបម្រុងទុក','Backup imported':'បាននាំចូលឯកសារបម្រុងទុក','Move up':'ផ្លាស់ទីឡើងលើ','Move down':'ផ្លាស់ទីចុះក្រោម',
 'This signed-in account is not authorized to manage the library.':'គណនីដែលបានចូលនេះមិនមានសិទ្ធិគ្រប់គ្រងបណ្ណាល័យទេ។',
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
 let match=content.match(/^(\d+) downloaded songs?$/);
 if(match)return `${leading}${match[1]} បទដែលបានទាញយក${trailing}`;
 match=content.match(/^(\d+) songs? · (.+) used$/);
 if(match)return `${leading}${match[1]} បទចម្រៀង · បានប្រើ ${match[2]}${trailing}`;
 match=content.match(/^(\d+) songs · Curated for your quiet time$/);
 if(match)return `${leading}${match[1]} បទចម្រៀង · ជ្រើសរើសសម្រាប់ពេលស្ងប់ស្ងាត់របស់អ្នក${trailing}`;
 match=content.match(/^(\d+) songs · A moment of peace$/);
 if(match)return `${leading}${match[1]} បទចម្រៀង · ពេលវេលានៃសន្តិភាព${trailing}`;
 match=content.match(/^(\d+) songs?$/);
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
 const queueButton=hasAudio?`<button class="row-action-button" type="button" data-queue-song="${i}" aria-label="${translateText('Add to queue')}" title="${translateText('Add to queue')}">${icon('add')}</button>`:'';
 const playlistButton=hasAudio?`<button class="row-action-button playlist-add-button" type="button" data-playlist-song="${i}" aria-label="${translateText('Add to playlist')}" title="${translateText('Add to playlist')}">${icon('playlist')}</button>`:'';
 return `<div class="song-row-shell"><button class="song-row ${i===selected?'current':''} ${hasAudio?'':'image-only'}" ${action} aria-label="${escapeHtml(actionLabel)}"><span class="track-number">${String(i+1).padStart(2,'0')}</span>${art(a,'',s.imageUrl)}<span class="song-copy"><strong>${formatText(s.title)}</strong><span>${formatText(s.artist)}</span><span class="track-status" data-state="${status.state}">${translateText(status.label)}</span></span><span class="song-album">${formatText(a.title)}</span><span class="track-time">${hasAudio?time(s.duration):'—'}</span><span class="row-play">${hasAudio?icon('play'):hasPicture?icon('image'):''}</span></button>${queueButton}${playlistButton}${offlineButton}</div>`;
}
function matchingSongRows(query=songSearchQuery) {
 const normalizedQuery=query.trim().toLowerCase();
 return songs.map((song,index)=>({song,index})).filter(({song})=>{
  if(downloadedOnly&&!offlineDownloads.has(song.id))return false;
  if(songSearchMode==='favorite'&&getPref(`selah-favorite-${song.id}`)!=='true')return false;
  const albumTitle=albumFor(song).title;
  const searchable=songSearchMode==='song'?song.title:songSearchMode==='artist'?song.artist:songSearchMode==='album'?albumTitle:`${song.title} ${song.artist} ${albumTitle}`;
  return searchable.toLowerCase().includes(normalizedQuery);
 });
}
function songCountLabel(count) {
 return translateText(downloadedOnly
  ?`${count} downloaded ${count===1?'song':'songs'}`
  :`${count} ${count===1?'song':'songs'}`);
}
function formatBytes(bytes) {
 const units=['B','KB','MB','GB','TB'];
 let size=Math.max(0,Number(bytes)||0),unitIndex=0;
 while(size>=1024&&unitIndex<units.length-1){size/=1024;unitIndex++;}
 const precision=unitIndex===0||size>=100?0:1;
 return `${size.toFixed(precision)} ${units[unitIndex]}`;
}
function downloadedStorageLabel() {
 const bytes=[...offlineDownloadSizes.values()].reduce((total,size)=>total+size,0);
 const count=offlineDownloads.size;
 return translateText(`${count} ${count===1?'song':'songs'} · ${formatBytes(bytes)} used`);
}
function renderSongList(query=songSearchQuery) {
 const matches=matchingSongRows(query);
 const emptyMessage=downloadedOnly&&!query.trim()
  ?`<div class="empty-state"><p>No downloaded songs yet.</p><button class="text-action" data-view="song" data-song-filter="all">Browse songs ${icon('arrow')}</button></div>`
  :songSearchMode==='favorite'&&!query.trim()
   ?'<div class="empty-state">No favorite songs yet. Tap the heart in the player to save one.</div>'
  :'<div class="empty-state">No songs found. Try another title or artist.</div>';
 $('song-list').innerHTML=matches.length?matches.map(({song,index})=>songRow(song,index)).join(''):emptyMessage;
 $('song-count').textContent=songCountLabel(matches.length);
 document.querySelectorAll('[data-search-mode]').forEach(button=>button.setAttribute('aria-pressed',String(button.dataset.searchMode===songSearchMode)));
 applyTranslations($('song-list'));
 updateOfflineButtons();
}
function matchingAlbumSongs(query=albumSearchQuery) {
 const normalizedQuery=query.trim().toLowerCase();
 return songs.map((song,index)=>({song,index})).filter(({song})=>
  song.album===activeAlbum&&`${song.title} ${song.artist}`.toLowerCase().includes(normalizedQuery)
 );
}
function renderAlbumSearch(query=albumSearchQuery) {
 const normalizedQuery=query.trim().toLowerCase();
 if(activeAlbum){
  const list=$('album-song-list');
  if(!list)return;
  const matches=matchingAlbumSongs(query);
  const emptyMessage=query.trim()
   ?'<div class="empty-state">No songs found. Try another title or artist.</div>'
   :'<div class="empty-state">No songs in this album yet.</div>';
  list.innerHTML=matches.length?matches.map(({song,index})=>songRow(song,index)).join(''):emptyMessage;
  applyTranslations(list);
  updateOfflineButtons();
  return;
 }
 const grid=$('album-grid');
 if(!grid)return;
 const matches=albums.filter(album=>`${album.title} ${album.artist}`.toLowerCase().includes(normalizedQuery));
 grid.innerHTML=matches.map(coverCard).join('')||'<div class="empty-state">No albums found. Try another title or artist.</div>';
 applyTranslations(grid);
}
function playableSongIndices() {
 return songs.map((song,index)=>sourceFor(song)?index:-1).filter(index=>index>=0);
}
function moodSongIndices(mood) {
 const tagged=songs.map((song,index)=>song.tags.includes(mood)&&sourceFor(song)?index:-1).filter(index=>index>=0);
 if(tagged.length)return tagged;
 // Legacy catalogs without tags use title hints and a stable split until songs are curated.
 const keywords=mood==='morning'
  ?/(morning|gratitude|grateful|thank|goodness|praise|joy|mercy|អរព្រះគុណ|សរសើរ|អំណរ|ព្រះគុណ|មេត្តា|ថ្ងៃ)/i
  :/(quiet|peace|still|rest|prayer|pray|presence|worship|trust|shepherd|ស្ងប់|សន្តិភាព|សម្រាក|អធិស្ឋាន|វត្តមាន|គង្វាល|ទុកចិត្ត|ក្តាន់)/i;
 const inferred=songs.map((song,index)=>{
  const searchText=`${song.title} ${song.artist} ${albumFor(song).title}`;
  return !song.tags.length&&sourceFor(song)&&keywords.test(searchText)?index:-1;
 }).filter(index=>index>=0);
 if(inferred.length)return inferred;
 const playable=playableSongIndices();
 return playable.filter((_,position)=>mood==='morning'?position%2===0:position%2===1);
}
function sectionHeading(title,detail,action='See all') {
 return `<div class="section-heading"><div><h2>${title}</h2>${detail?`<p>${detail}</p>`:''}</div><button class="text-action" data-view="album">${action} ${icon('arrow')}</button></div>`;
}
function playlistsMarkup() {
 if(!playlists.length)return `<p class="playlist-empty">${translateText('No playlists yet. Create one to collect your songs.')}</p>`;
 return `<div class="personal-playlists">${playlists.map(playlist=>{
  const playlistSongs=playlist.songIds.map(id=>songs.find(song=>song.id===id)).filter(Boolean);
  return `<details class="personal-playlist"><summary><span>${escapeHtml(playlist.name)}</span><span>${playlistSongs.length}</span></summary><div class="playlist-actions"><button class="text-action" type="button" data-play-playlist="${escapeHtml(playlist.id)}">${icon('play')} ${translateText('Play playlist')}</button><button class="text-action playlist-delete" type="button" data-delete-playlist="${escapeHtml(playlist.id)}">${translateText('Delete playlist')}</button></div><div class="playlist-song-list">${playlistSongs.map(song=>`<div><span>${formatText(song.title)} · ${formatText(song.artist)}</span><button class="icon-button" type="button" data-remove-playlist-song="${escapeHtml(playlist.id)}" data-song-id="${escapeHtml(song.id)}" aria-label="${translateText('Remove from playlist')} ${escapeHtml(song.title)}">${icon('close')}</button></div>`).join('')||`<p class="playlist-empty">${translateText('No songs found.')}</p>`}</div></details>`;
 }).join('')}</div>`;
}
function isAdminUser() {
 const email=String(authUser?.email||'').trim().toLowerCase();
 const allowedEmails=window.SELAH_CONFIG?.adminEmails;
 return authUser?.emailVerified===true&&Array.isArray(allowedEmails)&&allowedEmails.some(value=>String(value).trim().toLowerCase()===email);
}
function adminPanel() {
 if(!window.SELAH_FIREBASE||!window.SELAH_DATA)return `<section class="settings-panel admin-panel"><h2>Library manager</h2><p class="admin-description">Firebase could not be initialized. Check your connection and project settings, then reload.</p></section>`;
 const albumOptions=albums.map(a=>`<option${langAttribute(a.title)} value="${escapeHtml(a.id)}">${escapeHtml(a.title)}</option>`).join('');
 const songOptions=songs.map(s=>`<option${langAttribute(s.title)} value="${escapeHtml(s.id)}">${escapeHtml(s.title)}</option>`).join('');
 const albumChoices=albums.map(a=>`<option${langAttribute(a.title)} value="${escapeHtml(a.id)}">${escapeHtml(a.title)}</option>`).join('');
 return `<section class="settings-panel admin-panel"><h2>Library manager</h2>
 <p class="admin-description">Manage albums, artwork, Cloudinary audio links, lyrics, and mood tags. Sign in with an approved admin account to edit your library.${authUser&&!isAdminUser()?` ${translateText('This signed-in account is not authorized to manage the library.')}`:''}</p>
 ${authUser&&!isAdminUser()?`<div class="admin-account"><span>Signed in as ${formatText(authUser.email||'admin')}</span><button type="button" class="text-action" id="sign-out">Sign out</button></div>`:''}
 ${isAdminUser()?`<div class="admin-account"><span>Signed in as ${formatText(authUser.email||'admin')}</span><button type="button" class="text-action" id="sign-out">Sign out</button></div>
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
 <label>Mood tags<input id="song-tags" maxlength="240" placeholder="morning, quiet"></label>
 <label>Lyrics or notes<textarea id="song-lyrics" rows="6" maxlength="12000"></textarea></label>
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
 let html='';
 if(view==='home') {
 html=`<div class="page-heading home-heading"><div><p class="eyebrow">MUSIC FOR EVERY MOMENT</p><h1>A little closer<span>.</span></h1><p class="home-tagline">A soundtrack for your faith. A space for your soul.</p></div><div class="home-heading-actions"><button class="round-button home-download-button" data-view="song" data-song-filter="downloaded" aria-label="Downloaded songs" title="Downloaded songs">${icon('download')}<span class="home-download-count" id="home-download-count">0</span></button><button class="round-button" data-view="song" aria-label="Search songs">${icon('search')}</button></div></div>
 <section class="hero home-hero"><img class="hero-image" src="${photo('photo-1470770841072-f978cf4d019e')}" alt="Quiet mountain lake surrounded by forest"><div class="hero-shade"></div><div class="hero-copy"><span class="hero-badge"><span></span> THE SELAH SELECTION</span><h2 class="hero-scripture">${formatText(bannerVerse.text)}</h2><p class="hero-verse-reference">${formatText(bannerVerse.reference)}</p><button class="primary-button" ${firstPlayable>=0?`data-song="${firstPlayable}"`:'disabled'}>${icon('play')} Listen now</button><span class="hero-meta">${songs.length} songs <b>·</b> A moment of peace</span></div><div class="hero-bottom">PAUSE. BREATHE. BE PRESENT. <span>01 — 03</span></div></section><div id="continue-listening-slot">${continueListeningMarkup()}</div>
 <section>${sectionHeading('On repeat','Songs that meet you where you are.')}<div class="album-scroll">${albums.map(coverCard).join('')}</div></section>
 <section class="lower-grid"><div>${sectionHeading('A moment for you','However you’re feeling, there’s a song.','Explore')}<div class="mood-grid">${[{title:'Morning with Him',label:'START WITH GRATITUDE',class:'morning',sub:'A fresh day. A faithful God.',mood:'morning'},{title:'In the quiet',label:'REST IN HIS PRESENCE',class:'quiet',sub:'Less noise. More of Him.',mood:'quiet'}].map(m=>{const moodIndices=moodSongIndices(m.mood);return `<button class="mood-card ${m.class}" data-mood="${m.mood}" ${moodIndices.length?'':'disabled'}><span>${m.label}</span><strong>${m.title}</strong><p>${m.sub}</p><span class="mood-count">${moodIndices.length} ${translateText('songs')}</span><span class="mood-play">${icon('play')}</span></button>`;}).join('')}</div></div><div class="recent">${sectionHeading('Recently added','','View all')}<div>${songs.slice(0,3).map(songRow).join('')}</div></div></section>`;
 } else if(view==='song') {
 const visibleSongs=matchingSongRows(songSearchQuery);
 const pageTitle=downloadedOnly?'Downloaded':'Songs';
 const pageTagline=downloadedOnly?'Saved on this device for offline listening.':'Familiar words. Fresh encounters.';
 const searchModes=[['all','All'],['song','Songs'],['artist','Artists'],['album','Albums'],['favorite','Favorite']];
 const searchFilters=searchModes.map(([mode,label])=>`<button class="song-search-filter" type="button" data-search-mode="${mode}" aria-pressed="${songSearchMode===mode}">${label}</button>`).join('');
 const downloadStorage=downloadedOnly?`<div class="download-storage-summary"><span id="offline-storage-summary">${downloadedStorageLabel()}</span><button class="text-action" type="button" id="clear-offline-downloads">${translateText('Clear all')}</button></div>`:'';
 const pageAction=downloadedOnly
  ?`<button class="text-action" data-view="song" data-song-filter="all">All songs ${icon('arrow')}</button>`
  :`<button class="primary-button" ${firstPlayable>=0?`data-song="${firstPlayable}"`:'disabled'}>${icon('play')} Play all</button>`;
 const emptyMessage=downloadedOnly&&!visibleSongs.length
  ?`<div class="empty-state"><p>No downloaded songs yet.</p><button class="text-action" data-view="song" data-song-filter="all">Browse songs ${icon('arrow')}</button></div>`
  :'<div class="empty-state">No songs found. Try another title or artist.</div>';
 html=`<section class="song-page"><div class="page-heading song-heading"><div><p class="eyebrow">YOUR WORSHIP COLLECTION</p><h1>${pageTitle}<span>.</span></h1><p class="song-tagline">${pageTagline}</p></div>${pageAction}</div><label class="search-box song-search">${icon('search')}<input id="search" type="search" value="${escapeHtml(songSearchQuery)}" placeholder="Search songs, artists, or albums" aria-label="Search songs"></label><div class="song-search-filters" role="group" aria-label="Search by">${searchFilters}</div>${downloadStorage}<p class="list-caption song-list-caption" id="song-count">${songCountLabel(visibleSongs.length)}</p><div id="song-list" class="song-list">${visibleSongs.length?visibleSongs.map(({song,index})=>songRow(song,index)).join(''):emptyMessage}</div></section>`;
 } else if(view==='album') {
 const a=albums.find(a=>a.id===activeAlbum);
 const firstTrack=a?songs.findIndex(s=>s.album===a.id&&sourceFor(s)):-1;
 const albumMatches=a?matchingAlbumSongs(albumSearchQuery):[];
 const albumSongs=albumMatches.map(({song,index})=>songRow(song,index)).join('');
 const albumEmptyMessage=albumSearchQuery.trim()?'<div class="empty-state">No songs found. Try another title or artist.</div>':'<div class="empty-state">No songs in this album yet.</div>';
 const visibleAlbums=albums.filter(album=>`${album.title} ${album.artist}`.toLowerCase().includes(albumSearchQuery.trim().toLowerCase()));
 html=a?`<button class="text-action back" id="back-albums">← All albums</button><div class="album-detail">${art(a)}<div><p class="eyebrow">${escapeHtml(a.type)} · ${a.year}</p><h1>${escapeHtml(a.title)}</h1><p>${escapeHtml(a.artist)}</p><div class="album-detail-actions"><button class="primary-button" data-song="${firstTrack}" ${firstTrack<0?'disabled':''}>${icon('play')} Play album</button></div></div></div><label class="search-box album-search">${icon('search')}<input id="album-search" type="search" value="${escapeHtml(albumSearchQuery)}" placeholder="Search tracks in album" aria-label="Search tracks in album"></label><div id="album-song-list" class="album-song-list">${albumSongs||albumEmptyMessage}</div>`:`<div class="page-heading"><div><p class="eyebrow">ROOM FOR ENCOUNTER</p><h1>Albums<span>.</span></h1><p>Listen deeper. Stay a little longer.</p></div></div><label class="search-box album-search">${icon('search')}<input id="album-search" type="search" value="${escapeHtml(albumSearchQuery)}" placeholder="Search albums or artists" aria-label="Search albums or artists"></label><div id="album-grid" class="album-grid">${visibleAlbums.map(coverCard).join('')||'<div class="empty-state">No albums found. Try another title or artist.</div>'}</div>`;
 } else {
 html=`<div class="page-heading"><div><p class="eyebrow">MAKE YOURSELF AT HOME</p><h1>Setting<span>.</span></h1><p>Your space. Your listening experience.</p></div></div><div class="settings-panel"><h2>App preferences</h2><div class="setting-row"><div><strong>Appearance</strong><p>A little light, or a little less.</p></div><select id="theme" aria-label="Theme"><option value="dark">Dark</option><option value="light">Light</option></select></div><div class="setting-row"><div><strong>Language</strong><p>Choose the language for the app.</p></div><select id="language" aria-label="Language"><option value="en">English</option><option value="km">Khmer</option></select></div><div class="setting-row"><div><strong>Offline listening</strong><p>Tap the download icon on a song to save it on this device.</p></div></div><div class="setting-row"><div><strong>${translateText('Personal data backup')}</strong><p>${translateText('Export or restore favorites and playlists as a JSON file.')}</p></div><div class="backup-actions"><button class="text-action" id="export-personal-data" type="button">${translateText('Download backup')}</button><button class="text-action" id="select-personal-data-import" type="button">${translateText('Import backup')}</button><input id="personal-data-import" type="file" accept="application/json,.json" hidden></div></div><div class="setting-row cache-setting-row"><div><strong>App updates</strong><p>Clear cached app files and reload to get the latest version. Your downloads and settings will be kept.</p></div><button class="primary-button" id="clear-app-cache" type="button">Clear cache &amp; refresh</button></div><div class="setting-row"><div><strong>About Selah</strong><p>A little closer. One song at a time.</p></div><span class="version">v1.0</span></div></div><section class="settings-panel playlist-panel"><div class="playlist-heading"><h2>${translateText('Your playlists')}</h2><button class="primary-button" id="create-playlist" type="button">${icon('add')} ${translateText('Create playlist')}</button></div>${playlistsMarkup()}</section>${adminPanel()}`;
 }
 $('main').innerHTML=html;
 const theme=$('theme'); if(theme) theme.value=document.documentElement.dataset.theme||'dark';
 const languageSelect=$('language'); if(languageSelect)languageSelect.value=language;
 document.querySelectorAll('img').forEach(img=>img.onerror=()=>{img.style.display='none';});
 applyTranslations();
 updateOfflineButtons();
 syncScrollSearchContext();
}
function closeScrollSearch() {
 const dock=$('scroll-search');
 dock.classList.remove('is-visible');
 dock.setAttribute('aria-hidden','true');
}
function syncScrollSearchContext() {
 const dock=$('scroll-search'),title=$('scroll-page-title');
 const heading=$('main').querySelector('.page-heading, .album-detail');
 if(!dock||!title||!heading){closeScrollSearch();return;}
 title.textContent=translateText(({home:'Home',song:'Song',album:'Album',setting:'Setting'})[view]||'Home');
 const show=heading.getBoundingClientRect().bottom<=0;
 dock.classList.toggle('is-visible',show);
 dock.setAttribute('aria-hidden',String(!show));
}
function openScrollSearch() {
 let input=view==='song'?$('search'):view==='album'?$('album-search'):null;
 if(!input){
  view='song';downloadedOnly=false;songSearchMode='all';songSearchQuery='';albumSearchQuery='';activeAlbum=null;
  render();
  input=$('search');
 }
 if(!input)return;
 closeScrollSearch();
 input.scrollIntoView({behavior:'smooth',block:'center'});
 input.focus({preventScroll:true});
}
function getPref(key) { try{return localStorage.getItem(key);}catch{return null;} }
function setPref(key,value) {try{localStorage.setItem(key,value);}catch{/* Storage may be blocked in private browsing. */}}
function loadSavedPreferences() {
 const savedRepeat=getPref('selah-repeat-mode');
 if(['off','all','one'].includes(savedRepeat))repeatMode=savedRepeat;
 const savedSpeed=Number(getPref('selah-playback-speed'));
 if([0.75,1,1.25,1.5,2].includes(savedSpeed))audio.playbackRate=savedSpeed;
 for(const [key,assign] of [['selah-queue',value=>customQueue=value],['selah-playlists',value=>playlists=value]]){
  const serialized=getPref(key);
  if(!serialized)continue;
  try{
   const value=JSON.parse(serialized);
   if(key==='selah-queue'&&Array.isArray(value))assign([...new Set(value.filter(id=>typeof id==='string'))]);
   else if(key==='selah-playlists'&&Array.isArray(value))assign(value.filter(item=>item&&typeof item.id==='string'&&typeof item.name==='string'&&Array.isArray(item.songIds)).map(item=>({...item,songIds:[...new Set(item.songIds.filter(id=>typeof id==='string'))]})));
  }catch(error){console.warn(`Saved ${key==='selah-queue'?'queue':'playlists'} could not be read:`,error);}
 }
}
function saveQueue() {setPref('selah-queue',JSON.stringify(customQueue));}
function savePlaylists() {setPref('selah-playlists',JSON.stringify(playlists));}
function exportPersonalData() {
 const backup={
  format:'selah-personal-data',
  version:1,
  exportedAt:new Date().toISOString(),
  favoriteSongIds:songs.filter(song=>getPref(`selah-favorite-${song.id}`)==='true').map(song=>song.id),
  playlists:playlists.map(playlist=>({id:playlist.id,name:playlist.name,songIds:playlist.songIds.slice()})),
 };
 const url=URL.createObjectURL(new Blob([JSON.stringify(backup,null,2)],{type:'application/json'}));
 const link=document.createElement('a');
 link.href=url;
 link.download=`selah-backup-${new Date().toISOString().slice(0,10)}.json`;
 link.click();
 setTimeout(()=>URL.revokeObjectURL(url),1000);
}
async function importPersonalData(file) {
 const backup=JSON.parse(await file.text());
 if(!backup||backup.format!=='selah-personal-data'||backup.version!==1||!Array.isArray(backup.favoriteSongIds)||!Array.isArray(backup.playlists)){
  throw new Error('This is not a supported Selah backup file.');
 }
 if(!backup.favoriteSongIds.every(id=>typeof id==='string')||!backup.playlists.every(item=>
  item&&typeof item.id==='string'&&typeof item.name==='string'&&Array.isArray(item.songIds)&&item.songIds.every(id=>typeof id==='string')
 )){
  throw new Error('The Selah backup contains invalid personal data.');
 }
 for(const id of backup.favoriteSongIds)setPref(`selah-favorite-${id}`,'true');
 for(const imported of backup.playlists){
  const existing=playlists.find(playlist=>playlist.id===imported.id||playlist.name.toLowerCase()===imported.name.toLowerCase());
  if(existing)existing.songIds=[...new Set([...existing.songIds,...imported.songIds])];
  else playlists.push({...imported,songIds:[...new Set(imported.songIds)]});
 }
 savePlaylists();
 updatePlaylistPanel();
 updatePlayer();
 if(view==='song'&&songSearchMode==='favorite')renderSongList(songSearchQuery);
}
function getLastPlayedEntry() {
 const serialized=getPref('selah-last-played');
 if(!serialized)return null;
 let saved;
 try{saved=JSON.parse(serialized);}catch(error){console.warn('Saved playback progress could not be read:',error);return null;}
 if(!saved||typeof saved.songId!=='string'||!Number.isFinite(saved.position)||saved.position<0)return null;
 const index=songs.findIndex(song=>song.id===saved.songId);
 return index<0?null:{index,song:songs[index],position:saved.position};
}
function continueListeningMarkup() {
 const entry=getLastPlayedEntry();
 if(!entry)return '';
 return `<section class="continue-listening"><div class="section-heading"><div><h2>${translateText('Continue listening')}</h2><p>${translateText('Pick up where you left off.')}</p></div></div><button class="continue-listening-card" type="button" data-continue-song="${entry.index}" aria-label="${translateText('Continue listening')} ${escapeHtml(entry.song.title)}">${art(albumFor(entry.song),'continue-art',entry.song.imageUrl)}<span class="continue-song-copy"><strong>${formatText(entry.song.title)}</strong><span>${formatText(entry.song.artist)}</span><span id="continue-progress">${translateText('Continue from')} ${time(entry.position)}</span></span><span class="continue-play">${icon('play')}</span></button></section>`;
}
function updateContinueListeningCard() {
 const slot=$('continue-listening-slot');
 if(!slot)return;
 slot.innerHTML=continueListeningMarkup();
 applyTranslations(slot);
}
function updateContinueProgressLabel(position=audio.currentTime) {
 const entry=getLastPlayedEntry(),label=$('continue-progress');
 if(entry&&entry.index===selected&&label)label.textContent=`${translateText('Continue from')} ${time(position)}`;
}
function savePlaybackProgress(force=false) {
 if(!songs[selected]||(pendingResumeRequest&&pendingResumeRequest===playbackRequest)||(!audio.getAttribute('src')&&audio.currentTime<=0))return;
 const now=Date.now();
 if(!force&&now-lastProgressSavedAt<5000)return;
 const position=Number.isFinite(audio.currentTime)?Math.max(0,audio.currentTime):0;
 setPref('selah-last-played',JSON.stringify({songId:songs[selected].id,position,updatedAt:now}));
 lastProgressSavedAt=now;
 updateContinueProgressLabel(position);
}
function formatTimerCountdown(milliseconds) {
 const seconds=Math.max(0,Math.ceil(milliseconds/1000));
 return `${Math.floor(seconds/60)}:${String(seconds%60).padStart(2,'0')}`;
}
function updateSleepTimerUI() {
 const button=$('sleep-timer-toggle'),label=$('sleep-timer-label'),cancel=$('sleep-timer-cancel');
 if(!button||!label)return;
 const active=sleepTimerDeadline>Date.now();
 label.textContent=active?`${translateText('Sleep timer')} · ${formatTimerCountdown(sleepTimerDeadline-Date.now())}`:translateText('Sleep timer');
 button.setAttribute('aria-pressed',String(active));
 if(cancel)cancel.hidden=!active;
}
function checkSleepTimer() {
 if(!sleepTimerDeadline)return;
 if(Date.now()>=sleepTimerDeadline){
  clearSleepTimer();
  savePlaybackProgress(true);
  if(!audio.paused)audio.pause();
  toast('Sleep timer ended.');
  return;
 }
 updateSleepTimerUI();
}
function startSleepTimer(deadline) {
 clearInterval(sleepTimerInterval);
 clearTimeout(sleepTimerTimeout);
 sleepTimerDeadline=deadline;
 setPref('selah-sleep-timer-deadline',String(deadline));
 sleepTimerInterval=setInterval(checkSleepTimer,1000);
 sleepTimerTimeout=setTimeout(checkSleepTimer,Math.max(0,deadline-Date.now()));
 updateSleepTimerUI();
}
function setSleepTimer(minutes) {
 if(![15,30,45,60].includes(minutes)){console.error('Unsupported sleep timer duration:',minutes);return;}
 startSleepTimer(Date.now()+minutes*60*1000);
}
function clearSleepTimer() {
 clearInterval(sleepTimerInterval);
 clearTimeout(sleepTimerTimeout);
 sleepTimerInterval=null;
 sleepTimerTimeout=null;
 sleepTimerDeadline=0;
 setPref('selah-sleep-timer-deadline','');
 updateSleepTimerUI();
}
function restoreSleepTimer() {
 const deadline=Number(getPref('selah-sleep-timer-deadline'));
 if(!Number.isFinite(deadline)||deadline<=0){updateSleepTimerUI();return;}
 if(deadline<=Date.now()){setPref('selah-sleep-timer-deadline','');updateSleepTimerUI();return;}
 startSleepTimer(deadline);
}
function toast(message) {$('toast').textContent=translateText(message);$('toast').classList.add('visible');clearTimeout(toastTimer);toastTimer=setTimeout(()=>$('toast').classList.remove('visible'),5000);}
async function clearAppCacheAndReload() {
 if(!('caches' in window)){toast('App cache clearing is not supported in this browser.');return;}
 const button=$('clear-app-cache');
 if(button)button.disabled=true;
 try {
  const cacheNames=await caches.keys();
  const appCacheNames=cacheNames.filter(name=>name.startsWith('selah-'));
  const deleted=await Promise.all(appCacheNames.map(name=>caches.delete(name)));
  if(deleted.some(success=>!success))throw new Error('One or more app caches could not be deleted.');
  window.location.reload();
 } catch(error) {
  console.error('App cache could not be cleared:',error);
  if(button)button.disabled=false;
  toast('Could not clear app cache. Please try again.');
 }
}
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
function clearOfflineTracks() {
 return offlineStoreRequest('readwrite',store=>store.clear());
}
async function loadOfflineDownloads() {
 const records=await offlineStoreRequest('readonly',store=>store.getAll());
 records.forEach(record=>{
  if(record?.id==null)return;
  const id=String(record.id);
  offlineDownloads.add(id);
  if(Number.isFinite(record.blob?.size))offlineDownloadSizes.set(id,record.blob.size);
 });
 updateOfflineButtons();
 if(downloadedOnly&&view==='song')renderSongList($('search')?.value||'');
}
function updateOfflineButtons() {
 updateHomeDownloadButton();
 updateOfflineStorageSummary();
 document.querySelectorAll('[data-offline-song]').forEach(updateOfflineButton);
}
function updateOfflineButton(button) {
 const song=songs[Number(button.dataset.offlineSong)];
 if(!song)return;
 const saved=offlineDownloads.has(song.id);
 const saving=offlineSaving.has(song.id);
 const progress=offlineProgress.get(song.id);
 const percent=progress?.total?Math.min(100,Math.floor(progress.loaded/progress.total*100)):null;
 button.disabled=saving;
 button.classList.toggle('is-saved',saved);
 button.classList.toggle('is-saving',saving);
 if(saving)button.textContent=percent!==null?`${percent}%`:progress?.loaded?formatBytes(progress.loaded):'…';
 else button.innerHTML=icon(saved?'check':'download');
 const label=translateText(saving?'Saving for offline…':saved?'Remove offline download':'Download for offline');
 const progressLabel=percent!==null?`${percent}%`:progress?.loaded?formatBytes(progress.loaded):'';
 const savingLabel=progressLabel?`${translateText('Downloading')} ${progressLabel}`:label;
 button.setAttribute('aria-label',saving?savingLabel:label);
 button.title=saving?savingLabel:label;
}
function updateHomeDownloadButton() {
 const countElement=$('home-download-count');
 if(!countElement)return;
 const count=offlineDownloads.size;
 countElement.textContent=String(count);
 const label=`${translateText('Downloaded songs')} (${count})`;
 countElement.parentElement.setAttribute('aria-label',label);
 countElement.parentElement.title=label;
}
function updateOfflineStorageSummary() {
 const summary=$('offline-storage-summary');
 if(summary)summary.textContent=downloadedStorageLabel();
 const clearButton=$('clear-offline-downloads');
 if(clearButton)clearButton.disabled=offlineDownloads.size===0||offlineSaving.size>0;
}
function updateOfflineProgress(id,loaded,total) {
 const previous=offlineProgress.get(id);
 const percent=total?Math.min(100,Math.floor(loaded/total*100)):null;
 const now=Date.now();
 const shouldRender=!previous||percent!==previous.percent||now-previous.updatedAt>=250;
 offlineProgress.set(id,{loaded,total,percent,updatedAt:shouldRender?now:previous.updatedAt});
 if(shouldRender){
  const index=songs.findIndex(song=>song.id===id);
  if(index>=0)document.querySelectorAll(`[data-offline-song="${index}"]`).forEach(updateOfflineButton);
 }
}
async function readOfflineAudio(response,id) {
 const declaredTotal=Number(response.headers.get('content-length'));
 const total=Number.isFinite(declaredTotal)&&declaredTotal>0?declaredTotal:0;
 if(!response.body?.getReader){
  const blob=await response.blob();
  updateOfflineProgress(id,blob.size,blob.size);
  return blob;
 }
 const reader=response.body.getReader();
 const chunks=[];
 let loaded=0;
 try {
  while(true){
   const {done,value}=await reader.read();
   if(done)break;
   chunks.push(value);
   loaded+=value.byteLength;
   updateOfflineProgress(id,loaded,total);
  }
 } catch(error) {
  await reader.cancel().catch(()=>{});
  throw error;
 }
 const blob=new Blob(chunks,{type:response.headers.get('content-type')||'application/octet-stream'});
 updateOfflineProgress(id,blob.size,blob.size);
 return blob;
}
async function toggleOfflineDownload(index) {
 const song=songs[index];
 if(!song)return;
 if(offlineDownloads.has(song.id)){
  await removeOfflineTrack(song.id);
  offlineDownloads.delete(song.id);
  offlineDownloadSizes.delete(song.id);
  const objectUrl=offlineObjectUrls.get(song.id);
  if(objectUrl){
   offlineObjectUrls.delete(song.id);
   if(audio.getAttribute('src')!==objectUrl)URL.revokeObjectURL(objectUrl);
  }
  updateOfflineButtons();
  if(downloadedOnly&&view==='song')renderSongList($('search')?.value||'');
  toast('Removed offline download');
  return;
 }
 const source=sourceFor(song);
 if(!source)throw new Error('This song does not have an audio link to save.');
 offlineSaving.add(song.id);
 offlineProgress.set(song.id,{loaded:0,total:0,percent:null,updatedAt:Date.now()});
 updateOfflineButtons();
 try {
  const response=await fetch(source);
  if(!response.ok||response.type==='opaque')throw new Error(`The audio file could not be downloaded (${response.status||'no access'}).`);
  const blob=await readOfflineAudio(response,song.id);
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
  offlineDownloadSizes.set(song.id,blob.size);
  toast('Saved for offline');
 } finally {
  offlineSaving.delete(song.id);
  offlineProgress.delete(song.id);
  updateOfflineButtons();
  if(offlineDownloads.has(song.id)&&downloadedOnly&&view==='song')renderSongList($('search')?.value||'');
 }
}
async function clearOfflineDownloads() {
 if(offlineSaving.size)throw new Error('Wait for downloads to finish before clearing saved songs.');
 if(!offlineDownloads.size||!window.confirm(translateText('Remove all downloaded songs from this device?')))return;
 await clearOfflineTracks();
 offlineDownloads.clear();
 offlineDownloadSizes.clear();
 offlineObjectUrls.forEach((url,id)=>{
  if(audio.getAttribute('src')!==url)URL.revokeObjectURL(url);
  offlineObjectUrls.delete(id);
 });
 updateOfflineButtons();
 if(downloadedOnly&&view==='song')renderSongList($('search')?.value||'');
 toast('Removed all offline downloads');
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
 const sampleTags=song.tags===undefined&&song.mood===undefined?(sampleSongs.find(sample=>sample.id===String(song.id))?.tags||[]):[];
 const rawTags=song.tags??song.mood??sampleTags;
 const tags=Array.isArray(rawTags)?rawTags:typeof rawTags==='string'?rawTags.split(','):[];
 return {id:String(song.id),title:String(song.title||'Untitled song'),artist:String(song.artist||'Unknown artist'),album:albumIdForValue(song.album),duration:Math.max(1,Number(song.duration)||1),publicId:String(song.publicId||''),audioUrl:audioUrlFromSong(song),imageUrl:imageUrl(song.imageUrl||''),tags:tags.map(tag=>String(tag).trim().toLowerCase()).filter(Boolean),lyrics:String(song.lyrics||'')};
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
 const lastPlayed=getLastPlayedEntry();
 selected=lastPlayed?.index??(previousIndex>=0?previousIndex:0);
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
 $('song-tags').value=song?.tags?.join(', ')||'';
 $('song-lyrics').value=song?.lyrics||'';
 $('delete-song').hidden=!song;
 $('song-audio-test-status').textContent='';
 $('song-audio-test-status').dataset.state='';
}
function cycleRepeatMode() {
 repeatMode=repeatMode==='off'?'all':repeatMode==='all'?'one':'off';
 audio.loop=repeatMode==='one';
 setPref('selah-repeat-mode',repeatMode);
 updateRepeatControls();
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
function updateRepeatControls() {
 const label=translateText(`Repeat: ${repeatMode[0].toUpperCase()+repeatMode.slice(1)}`);
 for(const id of ['repeat','expanded-repeat']){
  const control=$(id);
  control.dataset.repeatMode=repeatMode;
  control.setAttribute('aria-pressed',String(repeatMode!=='off'));
  control.setAttribute('aria-label',label);
  control.title=label;
 }
}
function updatePlayer() {
 const s=songs[selected],a=albumFor(s);
 $('playing-title').textContent=s.title;
 $('playing-artist').textContent=`${s.artist} · ${a.title}`;
 $('mini-art').innerHTML=art(a,'',s.imageUrl);
 $('expanded-art').innerHTML=art(a,'expanded-cover',s.imageUrl);
 $('expanded-title').textContent=s.title;
 $('expanded-artist').textContent=`${s.artist} · ${a.title}`;
 activeLyricLine=null;
 $('expanded-lyrics').innerHTML=lyricsMarkup(s.lyrics||translateText('No lyrics or notes for this song.'));
 $('expanded-lyrics').lang=hasKhmer(s.lyrics)?'km':'en';
 $('expanded-lyrics').classList.toggle('khmer-text',hasKhmer(s.lyrics));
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
 updateRepeatControls();
 $('expanded-volume').value=audio.volume;
 $('playback-speed').value=String(audio.playbackRate);
 updateTimeline();
 updateMediaSession();
 document.querySelectorAll('.song-row').forEach(row=>row.classList.toggle('current',Number(row.dataset.song)===selected));
}
function lyricsMarkup(lyrics) {
 const lines=String(lyrics||'').split(/\r?\n/);
 const timestamp=/\[(\d{1,2}):(\d{2})(?:\.(\d{1,3}))?\]/g;
 const timedLines=[];
 for(const line of lines){
  const matches=[...line.matchAll(timestamp)];
  const text=line.replace(timestamp,'').trim();
  for(const match of matches){
   const seconds=Number(match[1])*60+Number(match[2])+Number(`0.${match[3]||0}`);
   if(Number.isFinite(seconds))timedLines.push({seconds,text});
  }
 }
 if(!timedLines.length)return escapeHtml(lyrics).replace(/\r?\n/g,'<br>');
 timedLines.sort((a,b)=>a.seconds-b.seconds);
 return timedLines.map(line=>`<button class="lyric-line" type="button" data-lyric-time="${line.seconds}">${escapeHtml(line.text)}</button>`).join('');
}
function updateSyncedLyrics() {
 const lines=$('expanded-lyrics')?.querySelectorAll('[data-lyric-time]');
 if(!lines?.length)return;
 let active=null;
 for(const line of lines){
  const isActive=Number(line.dataset.lyricTime)<=audio.currentTime;
  line.classList.toggle('is-active',isActive);
  if(isActive)active=line;
 }
 if(active&&$('lyrics-panel').open&&active!==activeLyricLine){
  active.scrollIntoView({block:'nearest'});
  activeLyricLine=active;
 }
}
function updateTimeline() {
 const current=Number.isFinite(audio.currentTime)?audio.currentTime:0;
 const progress=Number.isFinite(audio.duration)&&audio.duration>0?current/audio.duration*100:0;
 $('elapsed').textContent=time(current);
 $('expanded-elapsed').textContent=time(current);
 $('seek').value=progress;
 $('expanded-seek').value=progress;
 updateSyncedLyrics();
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
  play:()=>playSelectedSong(),
  pause:()=>audio.pause(),
  stop:()=>{audio.pause();if(Number.isFinite(audio.duration))audio.currentTime=0;updateTimeline();},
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
function playSelectedSong() {
 const lastPlayed=getLastPlayedEntry();
 const resumePosition=!audio.getAttribute('src')&&lastPlayed?.index===selected?lastPlayed.position:0;
 void playSong(selected,new Set(),resumePosition);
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
 if(Array.isArray(playbackContextIds))return playbackContextIds.map(id=>songs.findIndex(song=>song.id===id)).filter(index=>index>=0&&sourceFor(songs[index]));
 let indices=playableSongIndices();
 if(view==='album'&&activeAlbum){
  const albumIndices=indices.filter(index=>songs[index].album===activeAlbum);
  if(albumIndices.length)indices=albumIndices;
 }
 return indices;
}
function renderQueue() {
 const queue=customQueue.map(id=>songs.findIndex(song=>song.id===id)).filter(index=>index>=0);
 $('queue-list').innerHTML=queue.length?queue.map((index,position)=>{
  const song=songs[index];
  return `<div class="queue-song ${index===selected?'current':''}"><button type="button" class="queue-song-select" data-queue-play="${index}"><span class="queue-position">${String(position+1).padStart(2,'0')}</span><span><strong>${formatText(song.title)}</strong><small>${formatText(song.artist)}</small></span></button><button type="button" class="queue-order-button" data-queue-move="up" data-queue-id="${escapeHtml(song.id)}" aria-label="${translateText('Move up')}">${icon('up')}</button><button type="button" class="queue-order-button" data-queue-move="down" data-queue-id="${escapeHtml(song.id)}" aria-label="${translateText('Move down')}">${icon('down')}</button><button type="button" class="icon-button" data-queue-remove="${escapeHtml(song.id)}" aria-label="${translateText('Remove from queue')} ${escapeHtml(song.title)}">${icon('close')}</button></div>`;
 }).join(''):`<p class="queue-empty">${translateText('Queue is empty. Add songs from the song list.')}</p>`;
 $('clear-queue').hidden=!customQueue.length;
 applyTranslations($('queue-list'));
}
let queueTrigger=null;
function openQueue(trigger) {
 queueTrigger=trigger||$('queue');
 const dialog=$('queue-dialog'),sheet=dialog.querySelector('.queue-dialog-sheet');
 renderQueue();
 dialog.classList.add('is-open');
 dialog.setAttribute('aria-hidden','false');
 sheet.inert=false;
 document.body.classList.add('queue-open');
 $('close-queue').focus();
}
function closeQueue() {
 const dialog=$('queue-dialog'),sheet=dialog.querySelector('.queue-dialog-sheet');
 if(!dialog.classList.contains('is-open'))return;
 dialog.classList.remove('is-open');
 dialog.setAttribute('aria-hidden','true');
 sheet.inert=true;
 document.body.classList.remove('queue-open');
 if(queueTrigger?.isConnected)queueTrigger.focus();
}
function addToQueue(index) {
 if(!Number.isInteger(index)||!sourceFor(songs[index]))return;
 const id=songs[index].id;
 if(customQueue.includes(id)){toast('Song is already in your queue.');return;}
 customQueue.push(id);
 saveQueue();
 renderQueue();
 toast('Song added to queue');
}
function moveQueueItem(id,direction) {
 const index=customQueue.indexOf(id);
 const target=index+(direction==='up'?-1:1);
 if(index<0||target<0||target>=customQueue.length)return;
 [customQueue[index],customQueue[target]]=[customQueue[target],customQueue[index]];
 saveQueue();
 renderQueue();
}
function addSongToPlaylist(index) {
 if(!Number.isInteger(index)||!songs[index])return;
 if(!playlists.length){toast('Create a playlist in Settings first.');return;}
 const choices=playlists.map((playlist,position)=>`${position+1}. ${playlist.name}`).join('\n');
 const choice=window.prompt(`${translateText('Add to playlist')}\n${choices}`);
 if(choice===null)return;
 const position=Number(choice.trim())-1,playlist=playlists[position];
 if(!playlist){toast('Choose a playlist number from the list.');return;}
 const songId=songs[index].id;
 if(!playlist.songIds.includes(songId))playlist.songIds.push(songId);
 savePlaylists();
 updatePlaylistPanel();
 toast('Song added to playlist');
}
function updatePlaylistPanel() {
 const panel=document.querySelector('.playlist-panel');
 if(panel)panel.innerHTML=`<div class="playlist-heading"><h2>${translateText('Your playlists')}</h2><button class="primary-button" id="create-playlist" type="button">${icon('add')} ${translateText('Create playlist')}</button></div>${playlistsMarkup()}`;
 if(panel)applyTranslations(panel);
}
function nextUnfailedIndex(current,failedIndices,allowWrap=repeatMode==='all') {
 let removedQueueItem=false;
 while(customQueue.length){
  const id=customQueue.shift();
  removedQueueItem=true;
  const index=songs.findIndex(song=>song.id===id);
  if(index<0||!sourceFor(songs[index])||failedIndices.has(index))continue;
  if(!currentIsQueueItem)queueReturnSongId=songs[current]?.id||null;
  currentIsQueueItem=true;
  saveQueue();
  renderQueue();
  return index;
 }
 if(removedQueueItem){saveQueue();renderQueue();}
 let contextCurrent=current;
 if(currentIsQueueItem){
  const returnIndex=songs.findIndex(song=>song.id===queueReturnSongId);
  if(returnIndex>=0)contextCurrent=returnIndex;
  currentIsQueueItem=false;
  queueReturnSongId=null;
 }
 const queue=queueIndices();
 if(!queue.length)return -1;
 if(shuffled){
  const available=queue.filter(index=>index!==contextCurrent&&!failedIndices.has(index));
  if(available.length)return available[Math.floor(Math.random()*available.length)];
 }
 const currentPosition=queue.indexOf(contextCurrent);
 if(currentPosition<0)return queue.find(index=>!failedIndices.has(index))??-1;
 const remaining=allowWrap?queue.length:queue.length-currentPosition-1;
 for(let offset=1;offset<=remaining;offset++){
  const candidate=queue[allowWrap?(currentPosition+offset)%queue.length:currentPosition+offset];
  if(!failedIndices.has(candidate))return candidate;
 }
 return -1;
}
async function playSong(index,failedIndices=new Set(),resumePosition=0,queuePlayback=false) {
 if(!Number.isInteger(index)||index<0||index>=songs.length)return;
 if(queuePlayback)currentIsQueueItem=true;
 else{currentIsQueueItem=false;queueReturnSongId=null;}
 if(playbackErrorHandler)audio.removeEventListener('error',playbackErrorHandler);
 playbackErrorHandler=null;
 const request=++playbackRequest;
 pendingResumeRequest=0;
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
  savePlaybackProgress(true);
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
  if(pendingResumeRequest===request)pendingResumeRequest=0;
  audio.removeEventListener('error',skipFailedTrack);
  if(playbackErrorHandler===skipFailedTrack)playbackErrorHandler=null;
  failedIndices.add(index);
  if(src)unavailableTracks.add(songs[index].id);
  refreshTrackStatus(index);
  const next=nextUnfailedIndex(index,failedIndices);
  if(next<0){toast('No playable Cloudinary tracks are available.');updatePlayer();return;}
  toast('Track unavailable. Skipping to the next song…');
  void playSong(next,failedIndices,0,currentIsQueueItem);
 };
 if(!src){skipFailedTrack();return;}
 if(audio.getAttribute('src')!==src){
  const previousSource=audio.getAttribute('src');
  audio.src=src;
  if(previousSource?.startsWith('blob:'))URL.revokeObjectURL(previousSource);
 }
 const restoreResumePosition=()=>{
  if(request!==playbackRequest||pendingResumeRequest!==request||audio.readyState<1)return;
  try{
   const maxPosition=Number.isFinite(audio.duration)&&audio.duration>0?Math.max(0,audio.duration-1):resumePosition;
   audio.currentTime=Math.min(resumePosition,maxPosition);
   pendingResumeRequest=0;
   savePlaybackProgress(true);
  }catch(error){
   pendingResumeRequest=0;
   console.warn('Saved playback position could not be restored:',error);
  }
 };
 if(resumePosition>0){
  pendingResumeRequest=request;
  if(audio.readyState>=1)restoreResumePosition();
  else audio.addEventListener('loadedmetadata',restoreResumePosition,{once:true});
 }
 playbackErrorHandler=skipFailedTrack;
 audio.addEventListener('error',skipFailedTrack);
 try{
  await audio.play();
  if(request===playbackRequest){
   if(pendingResumeRequest===request)restoreResumePosition();
   unavailableTracks.delete(songs[index].id);
   refreshTrackStatus(index);
  }
 }catch(error){
  if(request===playbackRequest)console.warn('Track could not be played; trying the next track:',songs[index].id,error);
  skipFailedTrack();
 }
 if(request===playbackRequest)updatePlayer();
}
function step(delta,wrap=true) {
 if(delta>0){
  const next=nextUnfailedIndex(selected,new Set(),wrap);
  if(next<0){
   if(!customQueue.length)toast('There are no playable audio tracks in this collection.');
   updatePlayer();
   return;
  }
  playSong(next,new Set(),0,currentIsQueueItem);
  return;
 }
 let current=selected;
 if(currentIsQueueItem){
  const returnIndex=songs.findIndex(song=>song.id===queueReturnSongId);
  if(returnIndex>=0)current=returnIndex;
 }
 const indices=queueIndices();
 if(!indices.length){toast('There are no playable audio tracks in this collection.');return;}
 const position=indices.indexOf(current);
 const target=position<0?indices.length-1:position+delta;
 if(!wrap&&(target<0||target>=indices.length)){updatePlayer();return;}
 const nextPosition=(target+indices.length)%indices.length;
 const next=shuffled?indices[Math.floor(Math.random()*indices.length)]:indices[nextPosition];
 playSong(next);
}
document.addEventListener('click',event=>{
 const tab=event.target.closest('[data-view]'),card=event.target.closest('[data-album]'),song=event.target.closest('[data-song]'),moodCard=event.target.closest('[data-mood]');
 if(moodCard){
  playbackContextIds=moodSongIndices(moodCard.dataset.mood).map(index=>songs[index].id);
  const first=songs.findIndex(item=>item.id===playbackContextIds[0]);
  if(first>=0)playSong(first);
 }else if(tab){view=tab.dataset.view;downloadedOnly=tab.dataset.songFilter==='downloaded';songSearchMode='all';songSearchQuery='';albumSearchQuery='';activeAlbum=null;render();window.scrollTo({top:0});}
 else if(card){activeAlbum=card.dataset.album;albumSearchQuery='';view='album';render();window.scrollTo({top:0});}
 else if(song){
  const index=Number(song.dataset.song);
  if(view==='album'&&activeAlbum)playbackContextIds=songs.filter(item=>item.album===activeAlbum&&sourceFor(item)).map(item=>item.id);
  else if(view==='song')playbackContextIds=matchingSongRows(songSearchQuery).filter(({song:item})=>sourceFor(item)).map(({song:item})=>item.id);
  else playbackContextIds=playableSongIndices().map(item=>songs[item].id);
  playSong(index);
 }
 const continueButton=event.target.closest('[data-continue-song]');
 if(continueButton){
  const index=Number(continueButton.dataset.continueSong),entry=getLastPlayedEntry();
  const position=entry&&entry.index===index?entry.position:0;
  void playSong(index,new Set(),position);
 }
 const sleepTimerPanel=$('sleep-timer-panel'),sleepTimerToggle=event.target.closest('#sleep-timer-toggle');
 if(sleepTimerToggle){
  sleepTimerPanel.hidden=!sleepTimerPanel.hidden;
  sleepTimerToggle.setAttribute('aria-expanded',String(!sleepTimerPanel.hidden));
 }
 const sleepTimerOption=event.target.closest('[data-sleep-minutes]');
 if(sleepTimerOption){
  setSleepTimer(Number(sleepTimerOption.dataset.sleepMinutes));
  sleepTimerPanel.hidden=true;
  $('sleep-timer-toggle').setAttribute('aria-expanded','false');
 }
 if(event.target.closest('#sleep-timer-cancel')){
  clearSleepTimer();
  sleepTimerPanel.hidden=true;
  $('sleep-timer-toggle').setAttribute('aria-expanded','false');
 }
 if(!event.target.closest('.sleep-timer-control')){
  sleepTimerPanel.hidden=true;
  $('sleep-timer-toggle').setAttribute('aria-expanded','false');
 }
 if(event.target.closest('#scroll-search-toggle'))openScrollSearch();
 const queueAdd=event.target.closest('[data-queue-song]');
 if(queueAdd)addToQueue(Number(queueAdd.dataset.queueSong));
 const playlistAdd=event.target.closest('[data-playlist-song]');
 if(playlistAdd)addSongToPlaylist(Number(playlistAdd.dataset.playlistSong));
 const queuePlay=event.target.closest('[data-queue-play]');
 if(queuePlay){
  const index=Number(queuePlay.dataset.queuePlay),id=songs[index]?.id;
  if(id){
   if(!currentIsQueueItem)queueReturnSongId=songs[selected]?.id||null;
   customQueue=customQueue.filter(songId=>songId!==id);
   saveQueue();renderQueue();
   playSong(index,new Set(),0,true);
  }
 }
 const queueRemove=event.target.closest('[data-queue-remove]');
 if(queueRemove){customQueue=customQueue.filter(id=>id!==queueRemove.dataset.queueRemove);saveQueue();renderQueue();}
 const queueMove=event.target.closest('[data-queue-move]');
 if(queueMove)moveQueueItem(queueMove.dataset.queueId,queueMove.dataset.queueMove);
 const lyricLine=event.target.closest('[data-lyric-time]');
 if(lyricLine&&Number.isFinite(Number(lyricLine.dataset.lyricTime))){
  audio.currentTime=Number(lyricLine.dataset.lyricTime);
  updateTimeline();
 }
 if(event.target.closest('#create-playlist')){
  const name=window.prompt(translateText('Playlist name'));
  const normalizedName=name?.trim();
  if(normalizedName){
   if(playlists.some(item=>item.name.toLowerCase()===normalizedName.toLowerCase()))toast('A playlist with that name already exists.');
   else{playlists.push({id:`playlist-${Date.now()}-${Math.random().toString(36).slice(2,8)}`,name:normalizedName,songIds:[]});savePlaylists();updatePlaylistPanel();toast('Playlist created');}
  }
 }
 const playPlaylist=event.target.closest('[data-play-playlist]');
 if(playPlaylist){
  const playlist=playlists.find(item=>item.id===playPlaylist.dataset.playPlaylist);
  playbackContextIds=playlist?playlist.songIds.filter(id=>songs.some(songItem=>songItem.id===id&&sourceFor(songItem))):[];
  const first=playbackContextIds.length?songs.findIndex(item=>item.id===playbackContextIds[0]):-1;
  if(first>=0)playSong(first);else toast('There are no playable songs in this playlist.');
 }
 const deletePlaylist=event.target.closest('[data-delete-playlist]');
 if(deletePlaylist){
  playlists=playlists.filter(item=>item.id!==deletePlaylist.dataset.deletePlaylist);
  savePlaylists();updatePlaylistPanel();
 }
 const removePlaylistSong=event.target.closest('[data-remove-playlist-song]');
 if(removePlaylistSong){
  const playlist=playlists.find(item=>item.id===removePlaylistSong.dataset.removePlaylistSong);
  if(playlist)playlist.songIds=playlist.songIds.filter(id=>id!==removePlaylistSong.dataset.songId);
  savePlaylists();updatePlaylistPanel();
 }
 const searchMode=event.target.closest('[data-search-mode]');
 if(searchMode&&['all','song','artist','album','favorite'].includes(searchMode.dataset.searchMode)){
  songSearchMode=searchMode.dataset.searchMode;
  renderSongList(songSearchQuery);
 }
 const offlineButton=event.target.closest('[data-offline-song]');
 if(offlineButton)void toggleOfflineDownload(Number(offlineButton.dataset.offlineSong)).catch(error=>{
  console.error('Offline song operation failed:',error);
  toast(error.message||'Could not save this song for offline listening.');
 });
 if(event.target.closest('#clear-offline-downloads'))void clearOfflineDownloads().catch(error=>{
  console.error('Could not clear offline downloads:',error);
  toast(error.message||'Could not remove offline downloads.');
 });
 if(event.target.closest('#clear-app-cache'))void clearAppCacheAndReload();
 if(event.target.closest('#export-personal-data')){
  try{exportPersonalData();}catch(error){console.error('Personal data export failed:',error);toast('Could not export personal data.');}
 }
 if(event.target.closest('#select-personal-data-import'))$('personal-data-import')?.click();
 if(event.target.closest('#back-albums')){activeAlbum=null;albumSearchQuery='';render();}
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
 if(event.target===$('queue-dialog'))closeQueue();
 if(event.target.closest('#close-queue'))closeQueue();
 if(event.target.closest('#clear-queue')){customQueue=[];saveQueue();renderQueue();toast('Queue cleared');}
 if(event.target.closest('#picture-viewer-previous'))movePictureViewer(-1);
 if(event.target.closest('#picture-viewer-next'))movePictureViewer(1);
 const playerControl=event.target.closest('[data-player-control]');
 if(playerControl){
  const controlIds={play:'play',previous:'previous',next:'next',favorite:'favorite',shuffle:'shuffle',repeat:'repeat'};
  if(playerControl.dataset.playerControl==='queue')openQueue(playerControl);
  else $(controlIds[playerControl.dataset.playerControl]).click();
 }
});
document.addEventListener('keydown',event=>{
 if(event.key==='Escape'&&$('queue-dialog').classList.contains('is-open')){closeQueue();return;}
 if(event.key==='Escape'&&$('picture-viewer').classList.contains('is-open')){setPictureViewer(false);return;}
 if(event.key==='Escape'&&$('expanded-player').classList.contains('is-open'))setExpandedPlayer(false);
 if($('picture-viewer').classList.contains('is-open')&&event.key==='ArrowLeft')movePictureViewer(-1);
 if($('picture-viewer').classList.contains('is-open')&&event.key==='ArrowRight')movePictureViewer(1);
});
window.addEventListener('scroll',()=>{
 syncScrollSearchContext();
},{passive:true});
window.addEventListener('resize',syncScrollSearchContext,{passive:true});
document.addEventListener('submit',async event=>{
 if(!['album-form','song-form'].includes(event.target.id))return;
 event.preventDefault();
 try {
  if(!isAdminUser())throw new Error('This account is not authorized to edit the catalog.');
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
  const tags=$('song-tags').value.split(',').map(tag=>tag.trim().toLowerCase()).filter(Boolean);
  const lyrics=$('song-lyrics').value.trim();
  const existingSong=songs.find(item=>item.id===selectedId);
  const album=albums.find(item=>item.id===$('song-album').value);
  if(!album)throw new Error('Choose a valid album.');
  if(audioUrl&&!cloudinaryAudioUrl(audioUrl))throw new Error('Use a Cloudinary video or raw audio delivery URL.');
  if(!audioUrl&&!publicId&&!(existingSong?.imageUrl||album.image))throw new Error('Add a Cloudinary audio link, public ID, or an album cover for this picture-only song.');
  if(!Number.isFinite(duration)||duration<1)throw new Error('Enter a duration in seconds.');
  adminStatus('Saving song…');
  const id=await window.SELAH_DATA.saveSong(selectedId||null,{
   title,artist,album:album.title,duration,publicId,mediaUrl:webUrl(audioUrl),imageUrl:existingSong?.imageUrl||album.image||'',tags,lyrics,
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
 if(!isAdminUser()||!id)return;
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
  songSearchQuery=event.target.value;
  renderSongList(songSearchQuery);
 }
 if(event.target.id==='album-search'){
  albumSearchQuery=event.target.value;
  renderAlbumSearch(albumSearchQuery);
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
 if(event.target.id==='personal-data-import'){
  const file=event.target.files?.[0];
  if(file)void importPersonalData(file).then(()=>toast('Backup imported')).catch(error=>{
   console.error('Personal data import failed:',error);
   toast(error.message||'Could not import personal data.');
  }).finally(()=>{event.target.value='';});
 }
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
$('close-queue').innerHTML=icon('close');
$('sleep-timer-icon').innerHTML=icon('timer');
setupPlayerSwipeToClose();
setupPictureViewerZoom();
 audio.volume=.8;
 $('play').onclick=()=>{if(audio.paused)playSelectedSong();else{savePlaybackProgress(true);audio.pause();}};
$('previous').onclick=()=>{if(audio.currentTime>3)audio.currentTime=0;else step(-1);};
$('next').onclick=()=>step(1);
$('volume').oninput=event=>{audio.volume=Number(event.target.value);$('expanded-volume').value=audio.volume;};
$('expanded-volume').oninput=event=>{audio.volume=Number(event.target.value);$('volume').value=audio.volume;};
$('playback-speed').onchange=event=>{
 audio.playbackRate=Number(event.target.value);
 setPref('selah-playback-speed',String(audio.playbackRate));
 updateMediaSessionPosition();
};
const seekTo=event=>{if(Number.isFinite(audio.duration)){audio.currentTime=Number(event.target.value)/100*audio.duration;updateTimeline();}};
$('seek').oninput=seekTo;
$('expanded-seek').oninput=seekTo;
$('favorite').onclick=()=>{const value=$('favorite').getAttribute('aria-pressed')!=='true';setPref(`selah-favorite-${songs[selected].id}`,String(value));updatePlayer();if(view==='song'&&songSearchMode==='favorite')renderSongList(songSearchQuery);};
$('shuffle').onclick=()=>{shuffled=!shuffled;$('shuffle').setAttribute('aria-pressed',shuffled);$('expanded-shuffle').setAttribute('aria-pressed',shuffled);};
$('repeat').onclick=cycleRepeatMode;
$('queue').onclick=event=>openQueue(event.currentTarget);
setupMediaSession();
audio.addEventListener('timeupdate',()=>{updateTimeline();savePlaybackProgress();checkSleepTimer();});
audio.addEventListener('play',()=>{savePlaybackProgress(true);updateContinueListeningCard();});
audio.addEventListener('pause',()=>{if(audio.getAttribute('src'))savePlaybackProgress(true);});
['play','pause','loadedmetadata'].forEach(event=>audio.addEventListener(event,updatePlayer));
audio.addEventListener('ended',()=>{savePlaybackProgress(true);if(repeatMode==='all')step(1,true);else if(repeatMode==='off')step(1,false);});
document.addEventListener('visibilitychange',()=>{if(document.hidden)savePlaybackProgress(true);checkSleepTimer();});
window.addEventListener('pagehide',()=>savePlaybackProgress(true));
document.documentElement.dataset.theme=getPref('selah-theme')||'dark';
loadSavedPreferences();
const lastPlayedAtStartup=getLastPlayedEntry();
if(lastPlayedAtStartup)selected=lastPlayedAtStartup.index;
audio.loop=repeatMode==='one';
render();updatePlayer();
restoreSleepTimer();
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
