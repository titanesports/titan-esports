// TITAN ESPORTS setup: paste your Supabase project URL and anon/public key below.
const SUPABASE_URL = "YOUR_SUPABASE_PROJECT_URL";
const SUPABASE_ANON_KEY = "YOUR_SUPABASE_ANON_PUBLIC_KEY";
const configured = !SUPABASE_URL.includes("YOUR_") && !SUPABASE_ANON_KEY.includes("YOUR_");
const db = configured ? window.supabase.createClient(SUPABASE_URL, SUPABASE_ANON_KEY) : null;
const $ = (id) => document.getElementById(id);
let tournaments = [];
let currentUser = null;

function toast(message){const el=$("toast");el.textContent=message;el.classList.add("show");setTimeout(()=>el.classList.remove("show"),2800)}
function safeDate(value){return value ? new Date(value).toLocaleString([], {dateStyle:"medium",timeStyle:"short"}) : "Date to be announced"}
function esc(value){return String(value ?? "").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]))}
function setupNotice(){if(!configured){$("tournamentList").innerHTML='<div class="info-card"><b>Website setup required</b><p>Add your Supabase URL and anon key in app.js, then follow SETUP.md. The website design is ready.</p></div>'; $("resultsList").innerHTML="";$("leaderboardBody").innerHTML='<tr><td colspan="4">Connect Supabase to load results.</td></tr>';}}
async function loadTournaments(){
 if(!db){setupNotice();return}
 const {data,error}=await db.from("tournaments").select("*").order("match_at",{ascending:true});
 if(error){$("tournamentList").innerHTML='<p class="muted">Could not load events. Check Supabase setup.</p>';return}
 tournaments=data||[];renderTournaments();populateTournamentSelect();
}
function renderTournaments(){
 const mode=$("modeFilter").value,entry=$("entryFilter").value;
 const list=tournaments.filter(t=>(!mode||t.mode===mode)&&(!entry||t.entry_type===entry));
 $("tournamentList").innerHTML=list.length?list.map(t=>`<article class="tournament-card"><div class="card-top"><span class="tag">${esc(t.mode)}</span><span class="tag ${t.entry_type==="Free"?"free":""}">${esc(t.entry_type)} entry</span></div><h3>${esc(t.title)}</h3><p>${esc(t.description||"Join this TITAN ESPORTS event.")}</p><div class="card-meta"><span>◷ ${esc(safeDate(t.match_at))}</span><span>♙ ${esc(t.max_slots)} slots</span><span>₹ ${t.entry_type==="Free"?"0":esc(t.entry_fee||0)}</span></div><button class="primary-btn card-button" onclick="selectTournament('${t.id}')">Register now →</button></article>`).join(""):'<p class="muted">No tournaments found. Please check again soon.</p>';
}
function populateTournamentSelect(){const select=$("regTournament");select.innerHTML='<option value="">Select tournament</option>'+tournaments.map(t=>`<option value="${esc(t.id)}">${esc(t.title)} — ${esc(t.mode)} / ${esc(t.entry_type)}</option>`).join("");}
window.selectTournament=(id)=>{$("regTournament").value=id;const t=tournaments.find(x=>x.id===id);$("squadFields").classList.toggle("hidden",!t||t.mode!=="Squad");$("register").scrollIntoView({behavior:"smooth"});}
$("modeFilter").addEventListener("change",renderTournaments);$("entryFilter").addEventListener("change",renderTournaments);
$("regTournament").addEventListener("change",()=>{const t=tournaments.find(x=>x.id===$("regTournament").value);$("squadFields").classList.toggle("hidden",!t||t.mode!=="Squad");});
$("registrationForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!db){$("registrationMessage").textContent="Admin: connect Supabase first.";return}
 const f=new FormData(e.target),t=tournaments.find(x=>x.id===f.get("tournament_id"));
 const tournamentId=f.get("tournament_id");const selected=tournaments.find(x=>x.id===tournamentId);
 if(!selected){$("registrationMessage").textContent="Please select a valid tournament.";return}
 const payload={tournament_id:tournamentId,team_name:f.get("team_name").trim(),captain_name:f.get("captain_name").trim(),contact:f.get("contact").trim(),captain_uid:f.get("captain_uid").trim(),player2:f.get("player2")||"",player3:f.get("player3")||"",player4:f.get("player4")||""};
 $("registrationMessage").textContent="Submitting…";
 const {error}=await db.from("registrations").insert(payload);
 $("registrationMessage").textContent=error?"Registration failed. Please check details and try again.":"Registration received! Admin will verify your entry.";
 if(!error)e.target.reset();$("squadFields").classList.add("hidden");
});
async function loadResults(){
 if(!db)return;
 const {data}=await db.from("results").select("*").order("created_at",{ascending:false}).limit(12);
 $("resultsList").innerHTML=(data||[]).length?data.map(r=>`<div class="result-card"><span class="tag">RESULT</span><strong>${esc(r.player_team)}</strong><small>${esc(r.tournament_name)} · ${esc(r.points)} points</small></div>`).join(""):'<p class="muted">Results will appear here after matches.</p>';
 const sorted=[...(data||[])].sort((a,b)=>Number(b.points)-Number(a.points)).slice(0,10);
 $("leaderboardBody").innerHTML=sorted.length?sorted.map((r,i)=>`<tr><td>#${i+1}</td><td>${esc(r.player_team)}</td><td>${esc(r.tournament_name)}</td><td>${esc(r.points)}</td></tr>`).join(""):'<tr><td colspan="4">Leaderboard will appear after results are published.</td></tr>';
}
function openAdmin(){ $("adminModal").classList.remove("hidden"); }
function closeAdmin(){ $("adminModal").classList.add("hidden"); }
$("adminOpen").addEventListener("click",openAdmin);$("adminClose").addEventListener("click",closeAdmin);
$("menuToggle").addEventListener("click",()=>$("nav").classList.toggle("open"));
$("nav").querySelectorAll("a").forEach(a=>a.addEventListener("click",()=>$("nav").classList.remove("open")));
$("loginForm").addEventListener("submit",async e=>{
 e.preventDefault();if(!db){$("loginMessage").textContent="Connect Supabase first. See SETUP.md.";return}
 const f=new FormData(e.target);$("loginMessage").textContent="Signing in…";
 const {data,error}=await db.auth.signInWithPassword({email:f.get("email"),password:f.get("password")});
 if(error){$("loginMessage").textContent="Login failed. Check your credentials.";return}
 currentUser=data.user;await checkAdmin();
});
async function checkAdmin(){
 if(!currentUser)return;
 const {data,error}=await db.from("profiles").select("role").eq("id",currentUser.id).single();
 if(error||!data||data.role!=="admin"){await db.auth.signOut();currentUser=null;$("loginMessage").textContent="This account is not an authorized admin.";return}
 $("loginPanel").classList.add("hidden");$("dashboardPanel").classList.remove("hidden");await loadAdminData();
}
$("logoutBtn").addEventListener("click",async()=>{if(db)await db.auth.signOut();currentUser=null;$("dashboardPanel").classList.add("hidden");$("loginPanel").classList.remove("hidden");});
$("tournamentForm").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.target);const payload={title:f.get("title"),mode:f.get("mode"),entry_type:f.get("entry_type"),entry_fee:Number(f.get("entry_fee")||0),max_slots:Number(f.get("max_slots")||48),match_at:new Date(f.get("match_at")).toISOString(),description:f.get("description")};
 const {error}=await db.from("tournaments").insert(payload);$("adminMessage").textContent=error?"Could not publish tournament.":"Tournament published.";if(!error){e.target.reset();await loadTournaments();await loadAdminData();}
});
$("resultForm").addEventListener("submit",async e=>{
 e.preventDefault();const f=new FormData(e.target);const {error}=await db.from("results").insert({player_team:f.get("player_team"),tournament_name:f.get("tournament_name"),points:Number(f.get("points"))});
 $("adminMessage").textContent=error?"Could not publish result.":"Result published.";if(!error){e.target.reset();await loadResults();}
});
async function loadAdminData(){
 const {data:ts}=await db.from("tournaments").select("*").order("match_at",{ascending:false});
 $("adminTournamentList").innerHTML=(ts||[]).map(t=>`<div class="admin-row"><span><b>${esc(t.title)}</b><br>${esc(t.mode)} · ${esc(t.entry_type)}</span><button class="danger-btn" onclick="deleteTournament('${t.id}')">Delete</button></div>`).join("")||"<p class='muted'>No tournaments yet.</p>";
 const {data:regs}=await db.from("registrations").select("*, tournaments(title)").order("created_at",{ascending:false}).limit(30);
 $("adminRegistrations").innerHTML=(regs||[]).map(r=>`<div class="admin-row"><span><b>${esc(r.team_name)}</b><br>${esc(r.captain_name)} · ${esc(r.tournaments?.title||"Event")}<br>UID: ${esc(r.captain_uid)} · ${esc(r.contact)}</span></div>`).join("")||"<p class='muted'>No registrations yet.</p>";
}
window.deleteTournament=async(id)=>{if(!confirm("Delete this tournament and its registrations?"))return;const {error}=await db.from("tournaments").delete().eq("id",id);if(error)toast("Could not delete tournament.");else{toast("Tournament deleted.");await loadTournaments();await loadAdminData();}};
async function init(){if(!db){setupNotice();return}await loadTournaments();await loadResults();const {data}=await db.auth.getSession();if(data.session){currentUser=data.session.user;await checkAdmin();}}
init();
