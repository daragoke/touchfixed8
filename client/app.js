/* ============================================================
   TOUCH'D — Full KPI Dashboard v3
   All admin features: Founder | Team | Daily | Monthly |
   Promotions | Payroll | Management | Reports | Settings
============================================================ */
const API = "";

/* ── STATE ──────────────────────────────────────────────── */
const S = {
  token:null, session:null, roles:null, directory:[], error:"",
  // login
  loginTab:"staff", adminUsername:"founder",
  // admin nav
  adminTab:"founder", mgmtTab:"pips",
  // data
  staffList:[], promotions:[], month:monthKey(),
  founderData:null, founderWeek:currentISOWeek(), founderLoading:false,
  // daily
  dailyStaffId:"", dailyDate:todayStr(), dailyScore:75, dailyOT:0, dailyPillarScores:{},
  dailyRevenue:0, dailyClients:0, dailyNewClients:0, dailyReturning:0,
  dailyRebooked:0, dailyNoShows:0, dailyRetail:0, dailyRedos:0,
  dailyPhotos:0, dailyWigs:0, dailyInquiries:0, dailyConverted:0,
  dailyReviews:0, dailyReviewAvg:0, dailyComplaints:0, dailyNote:"",
  // monthly editor
  editingMonthlyId:null, draftScores:{}, draftDisq:false, draftNote:"",
  // staff management
  newName:"", newRole:"stylist_babe", newPin:"", newStartDate:"",
  roleUpdateId:null, roleUpdateValue:"",
  editingStaffId:null, editName:"", editRole:"", editPin:"", editStartDate:"",
  editTargetId:null, editRevTarget:0, editCapacity:8, editRebookTarget:70,
  // staff profile modal
  profileStaffId:null, profileData:null, profileLoading:false,
  profileCoachingNote:"", profileCoachingType:"general",
  profilePipReason:"", profilePipDate:"",
  profilePipCheckinNote:"", profilePipCheckinScore:"",
  showPipCheckin:false,
  // payroll
  payrollMonth:monthKey(), payrollData:null,
  editingPayrollId:null, payrollEditBonus:"", payrollEditSalary:"",
  newDeductionAmount:"", newDeductionReason:"",
  // management - PIPs
  pips:[], pipFilter:"active",
  newPipStaffId:"", newPipReason:"", newPipDate:"",
  // management - complaints
  complaints:[], complaintFilter:"open",
  newComplaintDate:"", newComplaintClient:"", newComplaintStaff:"",
  newComplaintDesc:"", newComplaintSeverity:"medium",
  editingComplaintId:null, complaintResolution:"", complaintStatus:"",
  // management - coaching
  coachingStaffId:"", coachingNotes:[], coachingNote:"", coachingType:"general",
  // management - attendance
  attMonth:monthKey(), attData:[], attStaffId:"",
  attDate:"", attStatus:"present", attMinutes:0, attNote:"",
  showAttForm:false,
  // inventory requests (admin review queue)
  inventoryRequests:[], inventoryRequestFilter:"pending",
  // admin composing a fresh message to a staff member
  showComposeMsg:false, composeToStaffId:"", composeSubject:"", composeBody:"", composeType:"message",
  // inventory requests (CX staff self-service)
  cxInventoryItems:[], myInventoryRequests:[], cxInvTab:"items",
  cxNewItemName:"", cxNewItemCategory:"Hair Products", cxNewItemUnit:"",
  cxNewItemStock:0, cxNewItemMin:0, cxNewItemCost:0,
  cxEditingItemId:null, cxEditStock:"", cxEditMin:"", cxEditCost:"",
  // settings
  newAdminUsername:"", newAdminPassword:"", newAdminRole:"ops_manager",
  adminUsers:[], currentPw:"", newPw:"", newPwConfirm:"",
  // staff self-view
  myData:null, myDailyEntries:[], staffPeriod:"month", myMsgUnread:0,
  // messaging
  myMessages:[], msgSubject:"", msgBody:"", msgType:"message",
  // career paths
  careerPaths:null, careerTrack:"stylist",
  // notifications
  notifications:[], notifCount:0, showNotifDropdown:false,
  // inventory
  inventoryItems:[], inventoryTab:"items", editingInventoryId:null,
  newItemName:"", newItemCategory:"Hair Products", newItemUnit:"units",
  newItemStock:0, newItemMin:5, newItemCost:0,
  restockId:null, restockQty:0,
  // reviews
  reviews:[], reviewSummary:null,
  // AI coaching
  aiSuggestions:null, aiLoading:false, aiStaffId:null,
  careerEditId:null, careerDraftTitle:"", careerDraftMin:"", careerDraftMax:"", careerDraftBenefits:"", careerDraftBadge:"",
  careerAddingTrack:null, careerNewTitle:"", careerNewMin:"", careerNewMax:"", careerNewBenefits:"", careerNewBadge:"", careerEditMode:false,
  editingLevelId:null, editLevelData:{},
  editingTrackKey:null, editTrackData:{},
  addingLevel:false, newLevelData:{},
  addingTrack:false, newTrackData:{},
  adminMessages:[], adminMsgFilter:"unread", adminMsgUnread:0,
  replyingToId:null, replyText:"", expandedMsgId:null,
};
// rehydrate session
S.token=localStorage.getItem("td_tok")||null;
S.session=JSON.parse(localStorage.getItem("td_ses")||"null");

/* ── UTILS ──────────────────────────────────────────────── */
function todayStr(){ return new Date().toISOString().split("T")[0]; }
function monthKey(d=new Date()){ return `${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}`; }
function currentISOWeek(){ return isoW(todayStr()); }
function isoW(ds){ const d=new Date(ds+"T12:00:00Z"),dy=d.getUTCDay()||7; d.setUTCDate(d.getUTCDate()+4-dy); const y=new Date(Date.UTC(d.getUTCFullYear(),0,1)); return `${d.getUTCFullYear()}-W${String(Math.ceil(((d-y)/86400000+1)/7)).padStart(2,"0")}`; }
function fmtOT(m){ if(!m)return"0h"; return m<60?`${m}m`:`${Math.floor(m/60)}h${m%60?" "+m%60+"m":""}`; }
function fmtN(n){ return (n||0).toLocaleString(); }
function fmtPct(n,suf="%"){ return n==null?"—":`${n}${suf}`; }
function fmtDate(d){ try{return new Date(d+"T12:00:00").toLocaleDateString("en-GB",{weekday:"short",day:"numeric",month:"short"});}catch{return d;} }
function fmtMonth(m){ const [y,mo]=m.split("-"); return new Date(+y,+mo-1,1).toLocaleDateString("en-GB",{month:"short",year:"numeric"}); }
function scoreCol(p){ if(p>=90)return"#7a1f4b"; if(p>=80)return"#a8447a"; if(p>=70)return"#2e7d6e"; if(p>=60)return"#d99a3f"; return"#b23b3b"; }
function ratingLbl(p){ if(p>=90)return"Outstanding"; if(p>=80)return"Exceeds Expectations"; if(p>=70)return"Meets Expectations"; if(p>=60)return"Needs Improvement"; return"Unsatisfactory"; }

/* ── DOM ─────────────────────────────────────────────────── */
function R(){ const root=document.getElementById("root"); root.innerHTML=""; root.appendChild(buildApp()); }
function el(tag,attrs={},children=[]){
  const e=document.createElement(tag);
  Object.entries(attrs).forEach(([k,v])=>{
    if(k==="class")e.className=v;
    else if(k.startsWith("on")&&typeof v==="function")e.addEventListener(k.slice(2),v);
    else if(k==="html")e.innerHTML=v;
    else if((k==="value")&&["input","select","textarea"].includes(tag))e.value=String(v||"");
    else if(k==="checked")e.checked=!!v;
    else e.setAttribute(k,v);
  });
  [].concat(children).forEach(c=>{if(c==null||c===false)return;e.appendChild(typeof c==="string"?document.createTextNode(c):c);});
  return e;
}
function svgEl(tag,attrs={}){
  const e=document.createElementNS("http://www.w3.org/2000/svg",tag);
  Object.entries(attrs).forEach(([k,v])=>e.setAttribute(k,v)); return e;
}

/* ── API ─────────────────────────────────────────────────── */
async function api(path,opts={}){
  const h={"Content-Type":"application/json",...(opts.headers||{})};
  if(S.token) h.Authorization=`Bearer ${S.token}`;
  const res=await fetch(API+path,{...opts,headers:h});
  const d=await res.json().catch(()=>({}));
  if(!res.ok) throw new Error(d.error||"Request failed");
  return d;
}
function setSession(t,s){ S.token=t; S.session=s; localStorage.setItem("td_tok",t); localStorage.setItem("td_ses",JSON.stringify(s)); }
function clearSession(){ S.token=null; S.session=null; localStorage.removeItem("td_tok"); localStorage.removeItem("td_ses"); }

/* ── LOADERS ─────────────────────────────────────────────── */
async function loadDir(){ try{S.directory=await api("/api/auth/staff-directory");}catch{} }
async function loadStaff(){ const d=await api(`/api/staff?month=${S.month}`); S.staffList=d.staff; }
async function loadPromos(){
  S.promotions=await api("/api/admin/promotions");
  try { S.promotionHistory=await api("/api/admin/promotion-history"); } catch{}
}
async function loadFounder(){ S.founderLoading=true; R(); try{S.founderData=await api(`/api/admin/founder-dashboard?week=${S.founderWeek}`);}catch(e){S.error=e.message;} S.founderLoading=false; R(); }
async function loadAdmin(){ await Promise.all([loadStaff(),loadPromos(),loadAdminMessages(),loadCareerPaths(),loadNotifications()]); }
async function loadPayroll(){ S.payrollData=await api(`/api/admin/payroll/${S.payrollMonth}`); }
async function loadPips(){ S.pips=await api(`/api/pips?status=${S.pipFilter}`); }
async function loadComplaints(){ S.complaints=await api(`/api/complaints?status=${S.complaintFilter}`); }
async function loadCoaching(){ if(!S.coachingStaffId) return; S.coachingNotes=await api(`/api/staff/${S.coachingStaffId}/coaching`); }
async function loadAttendance(){ S.attData=await api(`/api/attendance?month=${S.attMonth}`); }
async function loadAdminUsers(){ try{S.adminUsers=await api("/api/admin/users");}catch{S.adminUsers=[];} }
async function loadMyData(){ S.myData=await api(`/api/me?month=${S.month}`); S.myDailyEntries=await api(`/api/staff/${S.session.staffId}/daily?month=${S.month}`); loadMyMessages(); }
async function loadMyMessages(){ try{ S.myMessages=await api("/api/me/messages"); S.myMsgUnread=S.myMessages.filter(m=>m.sender==="admin"&&m.status==="unread").length; R(); }catch{} }
async function loadAdminMessages(){ try{ S.adminMessages=await api(`/api/messages?status=${S.adminMsgFilter}`); const u=await api("/api/messages/unread-count"); S.adminMsgUnread=u.count; }catch{} }
async function loadCareerPaths(){ try{ S.careerPaths=await api("/api/career-paths"); }catch{} }
async function loadNotifications(){ try{ const d=await api("/api/notifications"); S.notifications=d; const c=await api("/api/notifications/count"); S.notifCount=c.count; }catch{} }
async function loadInventory(){ try{ S.inventoryItems=await api("/api/inventory"); }catch{} }
async function loadInventoryRequests(){ try{ S.inventoryRequests=await api(`/api/inventory/requests?status=${S.inventoryRequestFilter}`); }catch{} }
async function loadCXInventory(){ try{ S.cxInventoryItems=await api("/api/cx/inventory"); }catch{} }
async function loadMyInventoryRequests(){ try{ S.myInventoryRequests=await api("/api/me/inventory-requests"); }catch{} }
async function loadReviews(){ try{ S.reviews=(await api("/api/reviews")).reviews; S.reviewSummary=(await api("/api/reviews")).summary; }catch{} }
async function loadProfile(id){ S.profileLoading=true; S.profileData=null; R(); try{S.profileData=await api(`/api/staff/${id}/profile`);}catch(e){S.error=e.message;} S.profileLoading=false; R(); }

/* ── BOOT ─────────────────────────────────────────────────── */

/* ── ROLE → CAREER TRACK MAP ───────────────────────────── */
const ROLE_TRACK_MAP = {
  // Stylist
  stylist_l0:"stylist", stylist_l1:"stylist", stylist_babe:"stylist",
  stylist_core:"stylist", stylist_corex:"stylist", stylist_prime:"stylist",
  stylist_icon:"stylist", stylist_master:"stylist",
  // Client Experience
  cx_l1:"cx", cx_l2:"cx", cx_l3:"cx", cx_trainee:"cx",
  cx_officer:"cx", cx_officer1:"cx", cx_officer2:"cx", cx_officer3:"cx",
  cx_senior:"cx", cx_asst_mgr:"cx", cx_manager:"cx",
  cx_district_mgr:"cx", cx_asst_reg:"cx", cx_regional:"cx",
  // Facility & Domestic
  facility:"facility", domestic:"facility", security:"facility",
  fac_cleaner:"facility", fac_housekeeper:"facility",
  fac_asst_mgr:"facility", fac_manager:"facility",
  fac_district:"facility", fac_district_sr:"facility",
  // Admin
  admin_pc:"admin", ops_manager:"admin",
  admin_asst_hr:"admin", admin_hr_officer:"admin",
  admin_sr_officer:"admin", admin_manager:"admin",
  admin_head:"admin", admin_gm:"admin", admin_regional_mgr:"admin",
  // HR
  hr_asst:"hr", hr_officer:"hr", hr_supervisor:"hr",
  hr_manager:"hr", hr_head:"hr", hr_director:"hr", hr_chief:"hr",
  // PA & Assistants
  aa_admin_asst:"pa", aa_pa:"pa", aa_senior_pa:"pa",
  aa_epa:"pa", aa_senior_epa:"pa", aa_chief_staff:"pa",
};

function getRoleTrack(role) {
  if (!role) return null;
  // Direct map
  if (ROLE_TRACK_MAP[role]) return ROLE_TRACK_MAP[role];
  // Pattern match
  if (role.startsWith("stylist")) return "stylist";
  if (role.startsWith("cx")) return "cx";
  if (role.startsWith("fac") || role === "facility" || role === "domestic") return "facility";
  if (role.startsWith("hr")) return "hr";
  if (role.startsWith("aa") || role.startsWith("pa")) return "pa";
  if (role.startsWith("admin") || role.includes("ops") || role.includes("manager")) return "admin";
  return null;
}


/* ══════════════════════════════════════════════════════════
   NOTIFICATIONS DROPDOWN
══════════════════════════════════════════════════════════ */
function buildNotifDropdown(){
  const typeIcon={score_drop:"📉",low_stock:"📦",unread_msg:"✉",info:"ℹ",promotion:"🏆",pip:"⚠"};
  const wrap=el("div",{style:"position:absolute;top:44px;right:0;width:320px;background:#fff;border-radius:14px;box-shadow:0 8px 30px rgba(0,0,0,.2);z-index:999;overflow:hidden;max-height:400px;overflow-y:auto;"});
  wrap.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;padding:12px 16px;border-bottom:1px solid #f1e1ea;"},[
    el("div",{style:"font-weight:800;color:#5c1233;font-size:14px;"},"Notifications"),
    el("button",{style:"background:none;border:none;color:#8a6b78;font-size:11px;cursor:pointer;",onclick:async e=>{e.stopPropagation();try{await api("/api/notifications/read-all",{method:"PUT"});await loadNotifications();R();}catch{}}},"Mark all read"),
  ]));
  if(!S.notifications.length){
    wrap.appendChild(el("div",{style:"padding:20px;text-align:center;color:#b99aaa;font-size:13px;"},"No notifications"));
  } else {
    S.notifications.slice(0,10).forEach(n=>{
      const item=el("div",{style:`padding:10px 16px;border-bottom:1px solid #f8f0f4;background:${n.is_read?"#fff":"#fdf4f7"};cursor:pointer;`,onclick:async e=>{e.stopPropagation();try{await api(`/api/notifications/${n.id}/read`,{method:"PUT"});await loadNotifications();R();}catch{}}});
      item.appendChild(el("div",{style:"display:flex;gap:8px;align-items:flex-start;"},[
        el("span",{style:"font-size:16px;flex-shrink:0;"},typeIcon[n.type]||"🔔"),
        el("div",{style:"flex:1;"},[
          el("div",{style:`font-size:13px;font-weight:${n.is_read?"400":"700"};color:#2b1620;`},n.title),
          el("div",{style:"font-size:11px;color:#8a6b78;margin-top:2px;"},n.body.slice(0,80)+(n.body.length>80?"...":"")),
          el("div",{style:"font-size:10px;color:#b99aaa;margin-top:3px;"},new Date(n.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",hour:"2-digit",minute:"2-digit"})),
        ]),
        ...(n.is_read?[]:[el("div",{style:"width:8px;height:8px;border-radius:50%;background:#5c1233;flex-shrink:0;margin-top:4px;"})]),
      ]));
      wrap.appendChild(item);
    });
  }
  // Close on outside click
  setTimeout(()=>document.addEventListener('click',()=>{S.showNotifDropdown=false;R();},{once:true}),10);
  return wrap;
}

/* ══════════════════════════════════════════════════════════
   INVENTORY MODULE
══════════════════════════════════════════════════════════ */
function buildInventory(){
  const items=S.inventoryItems;
  const lowStock=items.filter(i=>i.status!=="ok");
  const body=el("div",{class:"body"});

  body.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;"},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Inventory"),
    el("div",{style:"display:flex;gap:8px;"},[
      el("button",{class:"sm-btn",onclick:()=>{loadInventory().then(R);}},"↻ Refresh"),
      el("a",{href:"/leaderboard",target:"_blank",style:"background:#5c1233;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;"},"🏆 Leaderboard"),
    ]),
  ]));

  // ── CX inventory request queue ──────────────────────────
  const pendingCount=S.inventoryRequests.filter(r=>r.status==="pending").length;
  body.appendChild(el("div",{class:"card",style:"margin-bottom:14px;"},[
    el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:8px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Client Experience Requests"+(pendingCount?` (${pendingCount} pending)`:"")),
      el("div",{style:"display:flex;gap:6px;"},[
        ...["pending","approved","rejected","all"].map(st=>el("button",{class:"sm-btn",style:S.inventoryRequestFilter===st?"background:#5c1233;color:#fff;":undefined,onclick:()=>{S.inventoryRequestFilter=st;loadInventoryRequests().then(R);}},st[0].toUpperCase()+st.slice(1))),
      ]),
    ]),
    ...(S.inventoryRequests.length?S.inventoryRequests.map(r=>{
      const actionLabel={add:"➕ Add",edit:"✏ Edit",delete:"🗑 Delete"}[r.action]||r.action;
      const statusColor={pending:"#d99a3f",approved:"#2e9e6a",rejected:"#b23b3b"}[r.status];
      const details = r.action==="add"
        ? `${r.name} — ${r.current_stock??"?"} ${r.unit||"units"}, min ${r.min_stock??"?"}, ₦${r.cost_per_unit??0}/unit (${r.category||"General"})`
        : r.action==="delete"
        ? `Remove item #${r.item_id}`
        : `Item #${r.item_id}${r.name?` → rename to "${r.name}"`:""}${r.current_stock!=null?`, stock → ${r.current_stock}`:""}${r.min_stock!=null?`, min → ${r.min_stock}`:""}${r.cost_per_unit!=null?`, cost → ₦${r.cost_per_unit}`:""}`;
      return el("div",{class:"card-sm",style:`margin-bottom:8px;border-left:3px solid ${statusColor};border-radius:0 10px 10px 0;`},[
        el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
          el("div",{},[
            el("div",{style:"font-weight:700;"},`${actionLabel} — ${r.staff_name}`),
            el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},details),
            ...(r.status!=="pending"?[el("div",{style:`font-size:11px;font-weight:700;color:${statusColor};margin-top:2px;`},`${r.status[0].toUpperCase()+r.status.slice(1)} by ${r.reviewed_by||"admin"}${r.reason?` — "${r.reason}"`:""}`)]:[]),
          ]),
          ...(r.status==="pending"?[el("div",{style:"display:flex;gap:6px;flex-wrap:wrap;"},[
            el("button",{class:"sm-btn",style:"background:#eaf6f0;color:#1b5e3a;",onclick:async()=>{try{await api(`/api/inventory/requests/${r.id}/approve`,{method:"POST"});await Promise.all([loadInventoryRequests(),loadInventory()]);R();}catch(e){S.error=e.message;R();}}},"✓ Approve"),
            el("button",{class:"sm-btn",style:"background:#fdecea;color:#b23b3b;",onclick:async()=>{const reason=prompt("Reason for rejecting (optional):")||"";try{await api(`/api/inventory/requests/${r.id}/reject`,{method:"POST",body:JSON.stringify({reason})});await loadInventoryRequests();R();}catch(e){S.error=e.message;R();}}},"✕ Reject"),
          ])]:[]),
        ]),
      ]);
    }):[el("div",{class:"center-note"},`No ${S.inventoryRequestFilter==="all"?"":S.inventoryRequestFilter+" "}requests.`)]),
  ]));

  if(lowStock.length){
    body.appendChild(el("div",{class:"pip-box",style:"margin-bottom:14px;"},[
      el("strong",{},`⚠ ${lowStock.length} item${lowStock.length!==1?"s":""} low or out of stock: `),
      el("span",{},lowStock.map(i=>i.name).join(", ")),
    ]));
  }

  // Add item form
  body.appendChild(el("div",{class:"card",style:"margin-bottom:14px;"},[
    el("div",{class:"section-title",style:"margin-top:0;"},"Add New Item"),
    el("div",{style:"display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:10px;"},[
      el("div",{},[el("label",{},"Item Name"),el("input",{placeholder:"e.g. Hair Serum",value:S.newItemName,oninput:e=>S.newItemName=e.target.value})]),
      el("div",{},[el("label",{},"Category"),el("select",{value:S.newItemCategory,onchange:e=>S.newItemCategory=e.target.value},[
        ["Hair Products","Salon Supplies","Cleaning","Retail Products","Equipment"].map(c=>el("option",{value:c},c))
      ].flat())]),
      el("div",{},[el("label",{},"Unit"),el("input",{placeholder:"e.g. bottles",value:S.newItemUnit,oninput:e=>S.newItemUnit=e.target.value})]),
      el("div",{},[el("label",{},"Current Stock"),el("input",{type:"number",min:"0",value:S.newItemStock,onchange:e=>S.newItemStock=Number(e.target.value)})]),
      el("div",{},[el("label",{},"Minimum Stock"),el("input",{type:"number",min:"0",value:S.newItemMin,onchange:e=>S.newItemMin=Number(e.target.value)})]),
      el("div",{},[el("label",{},"Cost per Unit (₦)"),el("input",{type:"number",min:"0",value:S.newItemCost,onchange:e=>S.newItemCost=Number(e.target.value)})]),
    ]),
    el("button",{class:"primary-btn",style:"margin-top:8px;",onclick:async()=>{
      if(!S.newItemName.trim()){S.error="Enter item name.";R();return;}
      try{await api("/api/inventory",{method:"POST",body:JSON.stringify({name:S.newItemName,category:S.newItemCategory,unit:S.newItemUnit,current_stock:S.newItemStock,min_stock:S.newItemMin,cost_per_unit:S.newItemCost})});S.newItemName="";S.newItemStock=0;await loadInventory();R();}catch(e){S.error=e.message;R();}
    }},"+ Add Item"),
  ]));

  // Items table
  const grouped={};
  items.forEach(i=>{grouped[i.category]=grouped[i.category]||[];grouped[i.category].push(i);});
  Object.entries(grouped).forEach(([cat,catItems])=>{
    body.appendChild(el("div",{class:"section-title"},cat));
    catItems.forEach(item=>{
      const isEdit=S.editingInventoryId===item.id;
      const statusColor={ok:"#2e9e6a",low:"#d99a3f",out:"#b23b3b"}[item.status];
      const card=el("div",{class:"card-sm",style:`margin-bottom:8px;border-left:3px solid ${statusColor};border-radius:0 10px 10px 0;`});
      card.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
        el("div",{},[
          el("div",{style:"font-weight:700;"},item.name),
          el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},`${item.current_stock} ${item.unit} · Min: ${item.min_stock} · ₦${item.cost_per_unit}/unit`),
          el("div",{style:`font-size:11px;font-weight:700;color:${statusColor};margin-top:2px;`},{ok:"● In Stock",low:"⚠ Low Stock",out:"✗ Out of Stock"}[item.status]),
        ]),
        el("div",{style:"display:flex;gap:6px;flex-wrap:wrap;"},[
          el("button",{class:"sm-btn",style:"background:#eaf6f0;color:#1b5e3a;",onclick:async()=>{
            const q=prompt(`Restock ${item.name} — how many ${item.unit} received?`);
            if(!q||isNaN(+q)||+q<=0) return;
            try{await api(`/api/inventory/${item.id}/restock`,{method:"POST",body:JSON.stringify({quantity:+q})});await loadInventory();R();}catch(e){S.error=e.message;R();}
          }},"+ Restock"),
          el("button",{class:"sm-btn",onclick:async()=>{
            const q=prompt(`Log usage of ${item.name} — how many ${item.unit} used?`);
            if(!q||isNaN(+q)||+q<=0) return;
            try{await api(`/api/inventory/${item.id}/usage`,{method:"POST",body:JSON.stringify({quantity:+q,date:todayStr()})});await loadInventory();R();}catch(e){S.error=e.message;R();}
          }},"− Use"),
          el("button",{class:"del-btn",onclick:async()=>{if(!confirm(`Delete ${item.name}?`))return;try{await api(`/api/inventory/${item.id}`,{method:"DELETE"});await loadInventory();R();}catch(e){S.error=e.message;R();}}},"✕"),
        ]),
      ]));
      body.appendChild(card);
    });
  });
  if(!items.length) body.appendChild(el("div",{class:"center-note"},"No inventory items yet. Add your first item above."));
  return body;
}

/* ══════════════════════════════════════════════════════════
   REVIEWS MODULE
══════════════════════════════════════════════════════════ */
function buildReviews(){
  const body=el("div",{class:"body"});
  const sum=S.reviewSummary;

  body.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;"},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Client Reviews"),
    el("div",{style:"display:flex;gap:8px;align-items:center;"},[
      el("button",{class:"sm-btn",onclick:()=>{loadReviews().then(R);}},"↻ Refresh"),
      el("a",{href:"/review",target:"_blank",style:"background:#5c1233;color:#fff;border:none;padding:8px 14px;border-radius:8px;font-size:12px;font-weight:700;text-decoration:none;"},"📋 Review Form Link"),
    ]),
  ]));

  if(sum){
    body.appendChild(el("div",{class:"stat-grid",style:"margin-bottom:16px;"},[
      sbox("Avg Rating",sum.avg_rating?`${Number(sum.avg_rating).toFixed(1)} ⭐`:"—","purple"),
      sbox("Total Reviews",sum.total||0,"purple"),
      sbox("Positive (4-5★)",sum.positive||0,"green"),
      sbox("Review Form",el("a",{href:"/review",target:"_blank",style:"color:#5c1233;font-size:11px;font-weight:700;text-decoration:none;"},"📋 Share Link"),"purple"),
    ]));
  }

  body.appendChild(el("div",{class:"info-box",style:"margin-bottom:14px;"},"Share the Review Form link with clients after each service via WhatsApp. Reviews auto-update staff scores."));

  // Star rating display
  const starStr=n=>"★".repeat(Math.round(n||0))+"☆".repeat(5-Math.round(n||0));

  S.reviews.forEach(r=>{
    const col=r.rating>=4?"#2e9e6a":r.rating>=3?"#d99a3f":"#b23b3b";
    body.appendChild(el("div",{class:"card-sm",style:`border-left:3px solid ${col};border-radius:0 10px 10px 0;margin-bottom:8px;`},[
      el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:6px;"},[
        el("div",{},[
          el("div",{style:`font-size:16px;color:${col};font-weight:700;`},starStr(r.rating)+" "+r.rating+"/5"),
          el("div",{style:"font-weight:700;font-size:14px;margin-top:2px;"},r.client_name),
          ...(r.staff_name?[el("div",{style:"font-size:12px;color:#8a6b78;"},"for "+r.staff_name)]:[]),
          ...(r.comment?[el("p",{style:"font-size:13px;color:#3a2530;margin-top:6px;line-height:1.5;"},r.comment)]:[]),
        ]),
        el("div",{style:"text-align:right;font-size:11px;color:#b99aaa;"},[
          el("div",{},new Date(r.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short"})),
          el("div",{},r.source),
        ]),
      ]),
    ]));
  });
  if(!S.reviews.length) body.appendChild(el("div",{class:"center-note"},"No reviews yet. Share the review form link with clients after services."));
  return body;
}

/* ══════════════════════════════════════════════════════════
   AI COACHING SUGGESTIONS (in Staff Profile)
══════════════════════════════════════════════════════════ */
async function generateAICoaching(staffId){
  S.aiLoading=true; S.aiSuggestions=null; S.aiStaffId=staffId; R();
  try{
    const d=await api(`/api/staff/${staffId}/ai-coaching`,{method:"POST"});
    S.aiSuggestions=d; S.aiLoading=false; R();
  }catch(e){
    S.aiLoading=false; S.error=e.message; R();
  }
}

function buildAISuggestionsPanel(staffId){
  const isThis=S.aiStaffId===staffId;
  const wrap=el("div",{style:"margin-top:12px;"});
  if(S.aiLoading&&isThis){
    wrap.appendChild(el("div",{style:"background:#f8f0f4;border-radius:10px;padding:16px;text-align:center;color:#5c1233;font-weight:700;"},"🤖 Analysing performance data..."));
    return wrap;
  }
  if(S.aiSuggestions&&isThis){
    const d=S.aiSuggestions;
    wrap.appendChild(el("div",{style:"background:#f0f4ff;border-radius:12px;padding:16px;border:1px solid #c8d8f8;"},[
      el("div",{style:"font-size:11px;font-weight:700;color:#1a3a7a;text-transform:uppercase;letter-spacing:.5px;margin-bottom:10px;"},"🤖 AI Coaching Suggestions for "+d.staffName),
      el("div",{style:"font-size:13px;color:#2b1620;line-height:1.7;white-space:pre-wrap;"},d.suggestions),
      el("div",{style:"font-size:10px;color:#b99aaa;margin-top:10px;"},`Generated ${new Date(d.generatedAt).toLocaleString("en-GB")} · Score: ${d.avgScore||"—"}%`),
      el("div",{style:"display:flex;gap:8px;margin-top:10px;"},[
        el("button",{class:"sm-btn",onclick:async()=>{
          try{await api(`/api/staff/${staffId}/coaching`,{method:"POST",body:JSON.stringify({note:"[AI Coaching] "+d.suggestions.slice(0,500),type:"general"})});S.aiSuggestions=null;S.error="✅ Saved as coaching note.";R();}catch(e){S.error=e.message;R();}
        }},"Save as Coaching Note"),
        el("button",{class:"ghost-btn",onclick:()=>{S.aiSuggestions=null;R();}},"Dismiss"),
      ]),
    ]));
  } else {
    wrap.appendChild(el("button",{style:"background:linear-gradient(135deg,#1a3a7a,#4a7ad8);color:#fff;border:none;padding:10px 18px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;width:100%;",onclick:()=>generateAICoaching(staffId)},"🤖 Generate AI Coaching Suggestions"));
    wrap.appendChild(el("div",{style:"font-size:11px;color:#b99aaa;margin-top:5px;text-align:center;"},"Requires ANTHROPIC_API_KEY in .env"));
  }
  return wrap;
}


async function boot(){
  await loadDir();
  if(S.token&&S.session){
    try{
      S.roles=await api("/api/roles");
      if(S.session.role==="admin"){ await loadAdmin(); loadFounder(); }
      else await loadMyData();
    }catch{ clearSession(); }
  }
  R();
}

/* ══════════════════════════════════════════════════════════
   APP ROOT
══════════════════════════════════════════════════════════ */
function buildApp(){
  // Role update modal
  if(S.roleUpdateId){
    const wrap=el("div");
    wrap.appendChild(buildHeader());
    if(S.error) wrap.appendChild(el("div",{class:S.error.startsWith("✅")?"success-banner":"error-banner"},S.error));
    wrap.appendChild(buildRoleUpdateModal());
    return wrap;
  }
  // Profile modal takes priority
  if(S.profileStaffId){
    const wrap=el("div");
    if(S.token){ wrap.appendChild(buildHeader()); }
    wrap.appendChild(buildProfileModal());
    return wrap;
  }
  if(!S.token) return buildLogin();
  const wrap=el("div");
  wrap.appendChild(buildHeader());
  if(S.error) wrap.appendChild(el("div",{class:S.error.startsWith("✅")?"success-banner":"error-banner"},S.error));
  wrap.appendChild(S.session.role==="admin"?buildAdmin():buildStaff());
  return wrap;
}

/* ── HEADER ─────────────────────────────────────────────── */
function buildHeader(){
  return el("div",{class:"header"},[
    el("div",{},[el("div",{class:"brand"},"TOUCH'D"),el("div",{class:"tagline"},"The Train of Excellence — Live KPI Dashboard")]),
    el("div",{class:"hdr-right"},[
      el("span",{class:"who-badge"},S.session?.role==="admin"?`${S.session.adminRole==="founder"?"👑 ":""}${S.session.username||"Admin"}`:S.session?.name||""),
      el("div",{style:"position:relative;"},[
        el("button",{style:"background:rgba(255,255,255,.18);color:#fff;border:none;padding:6px 12px;border-radius:20px;cursor:pointer;font-size:13px;position:relative;",onclick:async()=>{S.showNotifDropdown=!S.showNotifDropdown;if(S.showNotifDropdown)await loadNotifications();R();}},
          "🔔"+(S.notifCount>0?` ${S.notifCount}`:"")
        ),
        ...(S.showNotifDropdown?[buildNotifDropdown()]:[]),
      ]),
      el("button",{class:"logout-btn",onclick:()=>{clearSession();S.error="";S.profileStaffId=null;R();}},"Log out"),
    ]),
  ]);
}

/* ══════════════════════════════════════════════════════════
   LOGIN
══════════════════════════════════════════════════════════ */
function buildLogin(){
  const card=el("div",{class:"login-card"});
  card.appendChild(el("div",{class:"login-logo"},"TOUCH'D"));
  card.appendChild(el("div",{class:"login-sub"},"The Wig Authority · KPI Dashboard"));
  card.appendChild(el("div",{class:"login-tabs"},[
    el("button",{class:"login-tab"+(S.loginTab==="staff"?" active":""),onclick:()=>{S.loginTab="staff";S.error="";R();}},"Staff"),
    el("button",{class:"login-tab"+(S.loginTab==="admin"?" active":""),onclick:()=>{S.loginTab="admin";S.error="";R();}},"Admin"),
  ]));
  if(S.error) card.appendChild(el("div",{class:"error-banner",style:"border-radius:8px;margin-bottom:12px;"},S.error));

  if(S.loginTab==="staff"){
    const sel=el("select",{},[el("option",{value:""},"— select your name —"),...S.directory.map(s=>el("option",{value:s.id},s.name))]);
    const pin=el("input",{type:"password",placeholder:"Your PIN",inputmode:"numeric"});
    card.appendChild(el("label",{},"Your name")); card.appendChild(sel);
    card.appendChild(el("label",{},"PIN")); card.appendChild(pin);
    card.appendChild(el("button",{class:"primary-btn block",onclick:async()=>{
      S.error="";
      if(!sel.value||!pin.value){S.error="Select your name and enter your PIN.";R();return;}
      try{
        const d=await api("/api/auth/staff-login",{method:"POST",body:JSON.stringify({staffId:sel.value,pin:pin.value})});
        setSession(d.token,{role:"staff",name:d.staff.name,staffId:d.staff.id});
        S.roles=await api("/api/roles"); await loadMyData(); R();
      }catch(e){S.error=e.message;R();}
    }},"Log in"));
  } else {
    const unInput=el("input",{placeholder:"Username (default: founder)",value:S.adminUsername,oninput:e=>S.adminUsername=e.target.value});
    const pw=el("input",{type:"password",placeholder:"Password"});
    card.appendChild(el("label",{},"Username")); card.appendChild(unInput);
    card.appendChild(el("label",{},"Password")); card.appendChild(pw);
    card.appendChild(el("button",{class:"primary-btn block",onclick:async()=>{
      S.error="";
      if(!pw.value){S.error="Enter your password.";R();return;}
      try{
        const d=await api("/api/auth/admin-login",{method:"POST",body:JSON.stringify({username:S.adminUsername||"founder",password:pw.value})});
        setSession(d.token,{role:"admin",adminRole:d.adminRole,username:d.username});
        S.roles=await api("/api/roles"); await loadAdmin(); loadFounder(); R();
      }catch(e){S.error=e.message;R();}
    }},"Log in"));
  }
  return el("div",{class:"login-wrap"},[card]);
}

/* ══════════════════════════════════════════════════════════
   STAFF SELF-VIEW
══════════════════════════════════════════════════════════ */
function buildStaff(){
  const d=S.myData; if(!d) return el("div",{class:"center-note"},"Loading...");
  const isCX = d.staff.group==="Client Experience";
  const tabs=el("div",{class:"period-tabs"},[
    ...["day","week","month","career",...(isCX?["inventory"]:[]),"messages"].map(p=>el("button",{class:"period-tab"+(S.staffPeriod===p?" active":""),onclick:()=>{ S.staffPeriod=p; if(p==="messages")loadMyMessages().then(R); else if(p==="career"){if(!S.careerPaths)loadCareerPaths().then(R);else R();} else if(p==="inventory"){Promise.all([loadCXInventory(),loadMyInventoryRequests()]).then(R);} else R(); },style:p==="career"?"background:"+(S.staffPeriod==="career"?"#5c1233":"#f1e1ea")+";color:"+(S.staffPeriod==="career"?"#fff":"#5c1233")+";":p==="messages"?"background:"+(S.staffPeriod==="messages"?"#5c1233":"#f1e1ea")+";":p==="inventory"?"background:"+(S.staffPeriod==="inventory"?"#5c1233":"#f1e1ea")+";color:"+(S.staffPeriod==="inventory"?"#fff":"#5c1233")+";":undefined},p==="day"?"Today":p==="week"?"This Week":p==="month"?"This Month":p==="career"?"🪜 Career":p==="inventory"?"📦 Inventory":"✉ Messages"+(S.myMsgUnread>0?` (${S.myMsgUnread})`:""))),
  ]);
  return el("div",{},[el("div",{class:"body"},[tabs,S.staffPeriod==="day"?buildStaffDay(d):S.staffPeriod==="week"?buildStaffWeek(d):S.staffPeriod==="career"?buildStaffCareerPath(d):S.staffPeriod==="inventory"?buildStaffInventory(d):S.staffPeriod==="messages"?buildStaffMessages():buildStaffMonth(d)])]);
}

function buildStaffDay(d){
  const e=d.today;
  if(!e) return el("div",{class:"card center-note"},"No score entered today yet. Check back after your manager updates your record.");
  const col=scoreCol(e.score), isS=d.staff.group==="Stylist", isCX=d.staff.group==="Client Experience";
  return el("div",{class:"card"},[
    el("div",{class:"kpi-hero"},[el("div",{},[el("div",{class:"staff-name-lg"},d.staff.name),el("div",{class:"staff-role-sm"},`${d.staff.roleLabel} · ${e.date}`)]),el("div",{class:"score-circle",style:`border-color:${col};color:${col};`},`${e.score}%`)]),
    el("span",{class:"rating-pill",style:`background:${col};`},ratingLbl(e.score)),
    el("div",{class:"stat-grid"},[
      ...(isS?[sbox("Revenue","₦"+fmtN(e.revenue),"purple"),sbox("Clients",e.clients_served,"purple"),sbox("Rebooked",e.clients_rebooked,"green"),sbox("No-shows",e.no_shows,e.no_shows?"red":"green"),sbox("Retail","₦"+fmtN(e.retail_sales),"purple"),sbox("Wigs",e.wigs_added,"purple"),sbox("Redos",e.redos,e.redos?"amber":"green"),sbox("Photos",e.photos_taken,"purple")]:[]),
      ...(isCX?[sbox("Inquiries",e.inquiries,"purple"),sbox("Converted",e.inquiries_converted,"green"),sbox("Reviews",e.reviews_received,"purple"),sbox("Avg Rating",e.review_score_avg?`${e.review_score_avg}/5`:"—","green")]:[]),
      sbox("Overtime",fmtOT(e.overtime_minutes),"amber"),
      sbox("Complaints",e.complaints,e.complaints?"red":"green"),
    ]),
    ...(e.note?[el("div",{class:"section-title"},"Note"),el("p",{style:"font-size:13px;line-height:1.5;color:#3a2530;"},e.note)]:[]),
  ]);
}

function buildStaffWeek(d){
  const wk=d.thisWeek, s=wk.summary; if(!s) return el("div",{class:"card center-note"},"No entries this week yet.");
  const col=scoreCol(s.avgScore), isS=d.staff.group==="Stylist", isCX=d.staff.group==="Client Experience";
  return el("div",{class:"card"},[
    el("div",{class:"kpi-hero"},[el("div",{},[el("div",{class:"staff-name-lg"},d.staff.name),el("div",{class:"staff-role-sm"},"This Week")]),el("div",{class:"score-circle",style:`border-color:${col};color:${col};`},`${s.avgScore}%`)]),
    el("span",{class:"rating-pill",style:`background:${col};`},ratingLbl(s.avgScore)),
    el("div",{class:"stat-grid"},[
      ...(isS?[sbox("Revenue","₦"+fmtN(s.totalRevenue),"purple"),sbox("Clients",s.totalClients,"purple"),sbox("Rebooking",fmtPct(s.rebookingRate),"green"),sbox("No-show Rate",fmtPct(s.noShowRate),s.noShowRate>10?"red":"green"),sbox("Wigs",s.totalWigs,"purple"),sbox("Retail","₦"+fmtN(s.totalRetail),"purple")]:[]),
      ...(isCX?[sbox("Inquiries",s.totalInquiries,"purple"),sbox("Converted",s.totalConverted,"green"),sbox("Reviews",s.totalReviews,"purple"),sbox("Avg Rating",s.reviewAvg?`${s.reviewAvg}/5`:"—","green")]:[]),
      sbox("Overtime",fmtOT(s.totalOT),"amber"),
    ]),
    el("div",{class:"section-title"},"Day by Day"),
    ...wk.entries.map(dayRow),
  ]);
}

function buildStaffMonth(d){
  const f=d.thisMonth.formal, s=d.thisMonth.summary, isS=d.staff.group==="Stylist", isCX=d.staff.group==="Client Experience";
  const wrap=el("div");
  if(d.staff.startDate){
    wrap.appendChild(el("div",{style:"background:#fbf6f8;border-radius:12px;padding:12px 16px;margin-bottom:14px;display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:8px;"},[
      el("div",{},[el("div",{style:"font-size:12px;color:#8a6b78;"},"Start Date"),el("div",{style:"font-weight:700;font-size:14px;color:#5c1233;"},new Date(d.staff.startDate).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}))]),
      el("div",{style:"text-align:right;"},[el("div",{style:"font-size:12px;color:#8a6b78;"},"Time at TOUCH'D"),el("div",{style:"font-weight:800;font-size:16px;color:#5c1233;"},d.staff.tenure?.display||"—")]),
    ]));
  }
  if(d.promotionReady) wrap.appendChild(el("div",{class:"promo-box"},`🏆 Promotion Ready — qualified for ${d.promotionReady.nextLabel} for ${d.promotionReady.weeksQualified} consecutive weeks!`));
  if(f){
    const col=scoreCol(f.pct);
    wrap.appendChild(el("div",{class:"card"},[
      el("div",{class:"kpi-hero"},[el("div",{},[el("div",{class:"staff-name-lg"},d.staff.name),el("div",{class:"staff-role-sm"},`Monthly Assessment · ${S.month}`)]),el("div",{class:"score-circle",style:`border-color:${col};color:${col};`},`${f.pct}%`)]),
      el("span",{class:"rating-pill",style:`background:${col};`},ratingLbl(f.pct)),
      ...(f.disqualified?[el("div",{class:"warn-box"},"⚠ Bonus disqualified this month — see your manager.")]:[]),
      ...(f.pct<d.staff.minPass?[el("div",{class:"pip-box"},`⚠ Below minimum score (${d.staff.minPass}%). PIP may apply.`)]:[]),
      el("div",{class:"section-title"},"Pillar Breakdown"),
      ...f.pillars.map(p=>{ const v=f.scores[p.key]??0, pct=Math.round((v/5)*100); return el("div",{class:"pillar-row"},[el("div",{class:"pillar-lbl"},[el("span",{},p.name),el("span",{class:"pillar-wt"},`${p.weight}%`)]),el("div",{class:"bar-track"},el("div",{class:"bar-fill",style:`width:${pct}%`})),el("div",{class:"pillar-score-lbl"},`${v}/5`)]); }),
      el("div",{class:"stat-grid"},[sbox("Target",`${d.staff.target}%`,f.pct>=d.staff.target?"green":"red"),sbox("Min to Retain",`${d.staff.minPass}%`,f.pct>=d.staff.minPass?"green":"red"),...(isS?[sbox("Bonus",f.disqualified?"₦0 (disq.)":"₦"+fmtN(f.bonus),(!f.disqualified&&f.bonus>0)?"green":"red")]:[])]),
      ...(f.note?[el("div",{class:"section-title"},"Manager Comment"),el("p",{style:"font-size:13px;line-height:1.5;color:#3a2530;white-space:pre-wrap;"},f.note)]:[]),
    ]));
  }
  if(s) wrap.appendChild(el("div",{class:"card"},[
    el("div",{class:"section-title",style:"margin-top:0;"},"Monthly Operational Summary"),
    el("div",{class:"stat-grid"},[sbox("Avg Daily Score",`${s.avgScore}%`,"purple"),sbox("Days Recorded",s.days,"purple"),sbox("Overtime",fmtOT(s.totalOT),"amber"),...(isS?[sbox("Revenue","₦"+fmtN(s.totalRevenue),"purple"),sbox("Clients",s.totalClients,"purple"),sbox("Rebooking",fmtPct(s.rebookingRate),s.rebookingRate>=70?"green":"red"),sbox("No-show Rate",fmtPct(s.noShowRate),s.noShowRate>10?"red":"green"),sbox("Avg Spend","₦"+fmtN(s.avgSpend),"purple"),sbox("Wigs",s.totalWigs,"purple")]:[]),...(isCX?[sbox("Inquiries",s.totalInquiries,"purple"),sbox("Converted",s.totalConverted,"green"),sbox("Reviews",s.totalReviews,"purple"),sbox("Avg Rating",s.reviewAvg?`${s.reviewAvg}/5`:"—","green")]:[]),sbox("Complaints",s.totalComplaints,s.totalComplaints?"red":"green")]),
    el("div",{class:"section-title"},"Daily Log"),
    ...S.myDailyEntries.map(dayRow),
  ]));
  if(!f&&!s) return el("div",{class:"card center-note"},"No scores entered for this month yet.");
  return wrap;
}


/* ══════════════════════════════════════════════════════════
   STAFF CAREER PATHWAY VIEW
══════════════════════════════════════════════════════════ */
function buildStaffCareerPath(d){
  const staff   = d.staff;
  const track   = getRoleTrack(staff.role);
  const promoD  = d.promotionDetail;
  const isStylist = staff.group === "Stylist";

  // ── PROMOTION & BONUS BANNER ────────────────────────────
  const wrap = el("div");

  // Bonus status card
  const monthSummary = d.thisMonth?.summary;
  const formalScore  = d.thisMonth?.formal;
  const currentScore = formalScore?.pct ?? monthSummary?.avgScore ?? null;
  const BONUS_TIERS  = [
    { min:90, label:"Outstanding",          amount:50000, color:"#7a1f4b" },
    { min:80, label:"Exceeds Expectations", amount:35000, color:"#a8447a" },
    { min:70, label:"Meets Expectations",   amount:20000, color:"#2e7d6e" },
    { min:60, label:"Needs Improvement",    amount:10000, color:"#d99a3f" },
    { min:0,  label:"Unsatisfactory",       amount:0,     color:"#b23b3b" },
  ];
  const currentTier = currentScore!=null ? BONUS_TIERS.find(t=>currentScore>=t.min) : null;
  const nextTier    = currentTier ? BONUS_TIERS[BONUS_TIERS.indexOf(currentTier)-1] : null;

  if(isStylist && currentScore!=null){
    const disq = formalScore?.disqualified;
    wrap.appendChild(el("div",{class:"card",style:`margin-bottom:14px;border-left:4px solid ${disq?"#b23b3b":currentTier?.color||"#5c1233"};border-radius:0 16px 16px 0;`},[
      el("div",{class:"section-title",style:"margin-top:0;"},disq?"⚠ Bonus Disqualified This Month":"💰 Your Bonus Status This Month"),
      ...(disq?[el("div",{style:"font-size:13px;color:#8a2020;line-height:1.5;"},"Your bonus has been disqualified this month. Speak to your manager for details and the corrective action plan.")]:[
        el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:12px;margin-bottom:12px;"},[
          el("div",{},[
            el("div",{style:`font-size:32px;font-weight:800;color:${currentTier?.color};`},"₦"+fmtN(currentTier?.amount||0)),
            el("div",{style:`font-size:13px;font-weight:700;color:${currentTier?.color};margin-top:2px;`},currentTier?.label||""),
          ]),
          el("div",{style:`text-align:right;`},[
            el("div",{style:"font-size:11px;color:#8a6b78;"},"Current Score"),
            el("div",{style:`font-size:28px;font-weight:800;color:${scoreCol(currentScore)};`},`${currentScore}%`),
          ]),
        ]),
        // Bonus tier progress bar
        el("div",{style:"margin-bottom:10px;"},[
          el("div",{style:"display:flex;justify-content:space-between;font-size:10px;color:#8a6b78;margin-bottom:4px;"},[
            el("span",{},"₦0"),el("span",{},"₦10k"),el("span",{},"₦20k"),el("span",{},"₦35k"),el("span",{},"₦50k"),
          ]),
          el("div",{style:"height:10px;background:#f1e1ea;border-radius:10px;overflow:hidden;position:relative;"},[
            el("div",{style:`height:100%;width:${Math.min(100,currentScore)}%;background:linear-gradient(90deg,#c97aa3,${currentTier?.color});border-radius:10px;transition:width .5s;`}),
          ]),
          el("div",{style:"display:flex;justify-content:space-between;font-size:9px;color:#b99aaa;margin-top:3px;"},[
            el("span",{},"0%"),el("span",{},"60%"),el("span",{},"70%"),el("span",{},"80%"),el("span",{},"90%"),
          ]),
        ]),
        ...(nextTier?[el("div",{style:"background:#f8f0f4;border-radius:8px;padding:10px 14px;font-size:12px;color:#5c1233;"},[
          el("span",{style:"font-weight:700;"},`Score ${nextTier.min}% or above `),
          el("span",{},`to unlock ₦${fmtN(nextTier.amount)} (${nextTier.label})`),
          el("div",{style:"font-size:11px;color:#8a6b78;margin-top:3px;"},`You need ${Math.max(0,nextTier.min-currentScore).toFixed(1)} more points`),
        ])]:[el("div",{style:"background:#eaf6f0;border-radius:8px;padding:10px 14px;font-size:12px;color:#1b5e3a;font-weight:700;"},"🏆 You are at the highest bonus tier!")]),
        // Tiers reference
        el("div",{class:"section-title"},"Bonus Tiers"),
        el("div",{style:"display:grid;grid-template-columns:repeat(auto-fill,minmax(90px,1fr));gap:6px;"},
          BONUS_TIERS.map(t=>el("div",{style:`background:${hexToRgba(t.color,t.min<=currentScore?0.15:0.05)};border:1.5px solid ${t.min<=currentScore?t.color:"#f1e1ea"};border-radius:8px;padding:8px 10px;text-align:center;`},[
            el("div",{style:`font-size:14px;font-weight:800;color:${t.color};`},t.amount?`₦${fmtN(t.amount)}`:"—"),
            el("div",{style:"font-size:9px;color:#8a6b78;margin-top:2px;"},`${t.min}%+`),
            ...(t.min<=currentScore&&(!BONUS_TIERS[BONUS_TIERS.indexOf(t)-1]||BONUS_TIERS[BONUS_TIERS.indexOf(t)-1].min>currentScore)?[el("div",{style:`font-size:9px;font-weight:800;color:${t.color};`},"← You")]:[]),
          ]))
        ),
      ]),
    ]));
  }

  // ── PROMOTION STATUS ───────────────────────────────────
  if(promoD){
    const barW = promoD.threshold>0 ? Math.min(100,Math.round(((promoD.bestScore||0)/promoD.threshold)*100)) : 0;
    const barColor = promoD.eligible ? "#2e9e6a" : barW>70 ? "#d99a3f" : "#c97aa3";

    wrap.appendChild(el("div",{class:"card",style:`margin-bottom:14px;border-left:4px solid ${promoD.ready?"#2e9e6a":"#5c1233"};border-radius:0 16px 16px 0;`},[
      el("div",{class:"section-title",style:"margin-top:0;"},promoD.ready?"🏆 Promotion Ready!":"📈 Promotion Progress"),

      ...(promoD.eligible?[
        el("div",{style:"background:#eaf6f0;border-radius:10px;padding:14px;margin-bottom:12px;"},[
          el("div",{style:"font-size:17px;font-weight:800;color:#1b5e3a;margin-bottom:6px;"},`You qualify for ${promoD.nextLabel}!`),
          el("div",{style:"font-size:13px;color:#2e7d6e;line-height:1.5;"},`Your score of ${promoD.bestScore}% meets the ${promoD.threshold}% threshold for ${promoD.nextLabel}. Your promotion is ready for manager review and sign-off.`),
          el("div",{style:"margin-top:10px;font-size:12px;color:#8a6b78;"},promoD.founderRequired?"Requires Founder sign-off. Speak to your manager.":"Speak to your manager to begin the promotion review."),
        ]),
      ]:[
        el("div",{style:"margin-bottom:12px;"},[
          el("div",{style:"display:flex;justify-content:space-between;font-size:12px;margin-bottom:5px;"},[
            el("span",{style:"color:#8a6b78;"},`${promoD.weeksQualified} of ${promoD.weeksNeeded} qualifying weeks`),
            el("span",{style:"font-weight:700;color:#5c1233;"},`${promoD.weeksRemaining} week${promoD.weeksRemaining!==1?"s":""} to go`),
          ]),
          el("div",{style:"height:12px;background:#f1e1ea;border-radius:10px;overflow:hidden;"},[
            el("div",{style:`height:100%;width:${barW}%;background:${barColor};border-radius:10px;transition:width .5s;`}),
          ]),
        ]),
        el("div",{style:"background:#fbf6f8;border-radius:10px;padding:12px 14px;"},[
          el("div",{style:"font-size:13px;color:#3a2530;line-height:1.6;"},[
            el("strong",{},`Next level: ${promoD.nextLabel}`),
            el("br"),
            `Score ${promoD.threshold}% or above consistently. Your manager will sign off on promotion when you're ready.`,
            el("br"),
            el("span",{style:"color:#8a6b78;font-size:12px;"},`Keep your score above ${promoD.threshold}% and your manager will review you for promotion.`),
          ]),
        ]),
      ]),

      // Recent weeks sparkline
      ...(promoD.weekBreakdown?.length?[
        el("div",{class:"section-title"},"Recent Weekly Averages"),
        el("div",{style:"display:flex;gap:5px;flex-wrap:wrap;"},
          promoD.weekBreakdown.map(w=>el("div",{style:`flex:1;min-width:50px;background:${w.pass?hexToRgba("#2e9e6a",0.15):hexToRgba("#b23b3b",0.1)};border:1.5px solid ${w.pass?"#2e9e6a":"#f5b8b8"};border-radius:8px;padding:8px 6px;text-align:center;`},[
            el("div",{style:`font-size:14px;font-weight:800;color:${w.pass?"#2e9e6a":"#b23b3b"};`},`${w.avg}%`),
            el("div",{style:"font-size:9px;color:#b99aaa;margin-top:2px;"},w.pass?"✓ Pass":"✗ Miss"),
            el("div",{style:"font-size:9px;color:#b99aaa;"},w.week.split("-W")[1]?"Wk"+w.week.split("-W")[1]:""),
          ]))
        ),
        el("div",{style:"font-size:11px;color:#8a6b78;margin-top:8px;text-align:center;"},`Threshold: ${promoD.threshold}% each week`),
      ]:[]),
    ]));
  }

  // ── CAREER LADDER ───────────────────────────────────────
  if(!track||!S.careerPaths||!S.careerPaths[track]){
    wrap.appendChild(el("div",{class:"card center-note"},track?"Loading career pathway...":"No career pathway linked to your current role. Ask your manager."));
    return wrap;
  }

  const pathData = S.careerPaths[track];
  const levels   = pathData.levels || [];
  const color    = pathData.color || "#5c1233";
  const staffRole = staff.role;

  let currentIdx = levels.findIndex(l => l.id === staffRole);
  if(currentIdx === -1) currentIdx = levels.findIndex(l => l.id && (l.id.includes(staffRole)||staffRole.includes((l.id.split("_").pop()||""))));
  if(currentIdx === -1 && staff.roleLabel) currentIdx = levels.findIndex(l => l.title && staff.roleLabel.toLowerCase().includes(l.title.toLowerCase().split(" ")[0]));

  // Track header
  wrap.appendChild(el("div",{class:"card",style:"margin-bottom:10px;"},[
    el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;"},[
      el("div",{},[
        el("div",{style:"font-size:11px;font-weight:700;color:#8a6b78;text-transform:uppercase;letter-spacing:.4px;margin-bottom:3px;"},"Your Career Track"),
        el("div",{style:`font-size:18px;font-weight:800;color:${color};`},pathData.name||track),
      ]),
      ...(currentIdx!==-1?[el("div",{style:"text-align:right;"},[
        el("div",{style:"font-size:11px;color:#8a6b78;"},"Current Level"),
        el("div",{style:`font-size:13px;font-weight:800;color:${color};`},levels[currentIdx].title),
      ])]:[]),
    ]),
    el("div",{style:"margin-top:10px;background:#f8f0f4;border-radius:8px;padding:8px 12px;font-size:11px;font-weight:700;color:#5c1233;"},"📚 LOGIC Training Required at Every Level"),
  ]));

  // Ladder reversed (highest at top)
  const reversed = [...levels].reverse();
  reversed.forEach((lvl, idx)=>{
    const origIdx  = levels.length - 1 - idx;
    const isCurr   = origIdx === currentIdx;
    const isDone   = origIdx < currentIdx;
    const isNext   = origIdx === currentIdx + 1;
    const isBottom = idx === reversed.length - 1;
    const salary   = lvl.max ? `₦${fmtN(lvl.min)} – ₦${fmtN(lvl.max)}` : `₦${fmtN(lvl.min)}`;

    let bg, border, badge;
    if(isCurr)     { bg=hexToRgba(color,.15); border=`3px solid ${color}`; badge={bg:color,c:"#fff",t:"📍"}; }
    else if(isDone){ bg="#f0faf5"; border="2px solid #b8e8d0"; badge={bg:"#2e9e6a",c:"#fff",t:"✓"}; }
    else if(isNext){ bg="#fff8e6"; border="2px dashed #f5d97a"; badge={bg:"#d99a3f",c:"#fff",t:"⭐"}; }
    else           { bg="#fbf6f8"; border="2px solid #f1e1ea"; badge={bg:"#c97aa3",c:"#fff",t:"🔒"}; }

    const card = el("div",{style:`background:${bg};border:${border};border-radius:12px;padding:12px 16px;`});
    if(isCurr) card.appendChild(el("div",{style:`display:inline-block;background:${color};color:#fff;font-size:10px;font-weight:800;padding:2px 10px;border-radius:10px;margin-bottom:7px;`},"● YOU ARE HERE"));
    else if(isNext) card.appendChild(el("div",{style:"display:inline-block;background:#d99a3f;color:#fff;font-size:10px;font-weight:800;padding:2px 10px;border-radius:10px;margin-bottom:7px;"},"★ NEXT LEVEL"));
    else if(isDone) card.appendChild(el("div",{style:"display:inline-block;background:#2e9e6a;color:#fff;font-size:10px;font-weight:800;padding:2px 10px;border-radius:10px;margin-bottom:7px;"},"✓ COMPLETED"));

    card.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
      el("div",{style:"flex:1;"},[
        el("div",{style:"display:flex;align-items:center;gap:7px;flex-wrap:wrap;margin-bottom:4px;"},[
          ...(lvl.badge?[el("span",{style:"font-size:18px;"},lvl.badge)]:[]),
          el("div",{style:`font-size:${isCurr?"16":"14"}px;font-weight:800;color:${isCurr?color:isDone?"#1b5e3a":"#3a2530"};`},lvl.title),
        ]),
        el("div",{style:"display:flex;align-items:center;gap:8px;flex-wrap:wrap;"},[
          el("span",{style:`font-size:${isCurr?"17":"15"}px;font-weight:800;color:${isCurr?color:isDone?"#2e7d6e":"#8a6b78"};`},salary),
          el("span",{style:`font-size:11px;padding:2px 9px;border-radius:10px;font-weight:700;background:${hexToRgba(isCurr?color:"#c97aa3",.12)};color:${isCurr?color:"#5c1233"};`},lvl.benefits),
        ]),
      ]),
      el("div",{style:`width:34px;height:34px;border-radius:50%;display:flex;align-items:center;justify-content:center;font-size:13px;font-weight:800;background:${badge.bg};color:${badge.c};flex-shrink:0;`},badge.t),
    ]));
    wrap.appendChild(card);

    if(!isBottom) wrap.appendChild(el("div",{style:"display:flex;justify-content:center;height:20px;align-items:center;"},[el("div",{style:`width:2px;height:100%;background:${isCurr||isDone?color:"#e3c3d3"};`})]));
  });

  // Summary
  const completedCount = Math.max(0, currentIdx);
  const remainingCount = Math.max(0, levels.length - 1 - currentIdx);
  wrap.appendChild(el("div",{class:"card",style:"margin-top:12px;"},[
    el("div",{class:"stat-grid"},[
      el("div",{class:"stat-box"},[el("div",{class:"stat-lbl"},"Levels Completed"),el("div",{class:"stat-val green"},String(completedCount||"—"))]),
      el("div",{class:"stat-box"},[el("div",{class:"stat-lbl"},"Current"),el("div",{class:"stat-val purple"},currentIdx!==-1?levels[currentIdx].title.split(" ")[0]:staff.roleLabel.split(" ")[0])]),
      el("div",{class:"stat-box"},[el("div",{class:"stat-lbl"},"Levels Ahead"),el("div",{class:"stat-val purple"},String(remainingCount))]),
      el("div",{class:"stat-box"},[el("div",{class:"stat-lbl"},"Top Salary"),el("div",{class:"stat-val purple"},"₦"+fmtN(levels[levels.length-1]?.max||levels[levels.length-1]?.min||0))]),
    ]),
  ]));

  return wrap;
}

/* ══════════════════════════════════════════════════════════
   STAFF INVENTORY VIEW (Client Experience roles only)
   CX staff can propose add/edit/delete — admin approval required
   before it actually changes inventory_items.
══════════════════════════════════════════════════════════ */
function buildStaffInventory(d){
  const wrap=el("div");
  const subTabs=el("div",{style:"display:flex;gap:8px;margin-bottom:14px;"},
    [["items","📦 Items"],["requests","📋 My Requests"]].map(([key,lbl])=>
      el("button",{class:"sm-btn",style:S.cxInvTab===key?"background:#5c1233;color:#fff;":undefined,onclick:()=>{S.cxInvTab=key;R();}},lbl)
    )
  );
  wrap.appendChild(subTabs);

  wrap.appendChild(el("div",{style:"background:#fbf6f8;border-radius:8px;padding:10px 14px;font-size:12px;color:#5c1233;margin-bottom:14px;"},
    "📌 Any add, edit, or delete you submit here goes to your admin for approval before it changes actual stock records."));

  if(S.cxInvTab==="requests"){
    const reqs=S.myInventoryRequests;
    if(!reqs.length){ wrap.appendChild(el("div",{class:"card center-note"},"You haven't submitted any inventory requests yet.")); return wrap; }
    const statusColor={pending:"#d99a3f",approved:"#2e9e6a",rejected:"#b23b3b"};
    reqs.forEach(r=>{
      const actionLabel={add:"➕ Add",edit:"✏ Edit",delete:"🗑 Delete"}[r.action]||r.action;
      const details = r.action==="add"
        ? `${r.name} — ${r.current_stock??"?"} ${r.unit||"units"}, min ${r.min_stock??"?"}`
        : r.action==="delete" ? `Remove item #${r.item_id}`
        : `Item #${r.item_id}${r.current_stock!=null?`, stock → ${r.current_stock}`:""}${r.min_stock!=null?`, min → ${r.min_stock}`:""}`;
      wrap.appendChild(el("div",{class:"card-sm",style:`margin-bottom:8px;border-left:3px solid ${statusColor[r.status]};border-radius:0 10px 10px 0;`},[
        el("div",{style:"font-weight:700;"},actionLabel),
        el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},details),
        el("div",{style:`font-size:11px;font-weight:700;color:${statusColor[r.status]};margin-top:4px;`},
          r.status==="pending"?"⏳ Awaiting admin approval":`${r.status[0].toUpperCase()+r.status.slice(1)} by ${r.reviewed_by||"admin"}${r.reason?` — "${r.reason}"`:""}`),
      ]));
    });
    return wrap;
  }

  // ── Items tab: list + propose edit/delete, and an add-item form ──
  wrap.appendChild(el("div",{class:"card",style:"margin-bottom:14px;"},[
    el("div",{class:"section-title",style:"margin-top:0;"},"Propose New Item"),
    el("div",{style:"display:grid;grid-template-columns:repeat(auto-fill,minmax(140px,1fr));gap:10px;"},[
      el("div",{},[el("label",{},"Item Name"),el("input",{placeholder:"e.g. Hair Serum",value:S.cxNewItemName,oninput:e=>S.cxNewItemName=e.target.value})]),
      el("div",{},[el("label",{},"Category"),el("select",{value:S.cxNewItemCategory,onchange:e=>S.cxNewItemCategory=e.target.value},
        ["Hair Products","Salon Supplies","Cleaning","Retail Products","Equipment"].map(c=>el("option",{value:c},c)))]),
      el("div",{},[el("label",{},"Unit"),el("input",{placeholder:"e.g. bottles",value:S.cxNewItemUnit,oninput:e=>S.cxNewItemUnit=e.target.value})]),
      el("div",{},[el("label",{},"Current Stock"),el("input",{type:"number",min:"0",value:S.cxNewItemStock,onchange:e=>S.cxNewItemStock=Number(e.target.value)})]),
      el("div",{},[el("label",{},"Minimum Stock"),el("input",{type:"number",min:"0",value:S.cxNewItemMin,onchange:e=>S.cxNewItemMin=Number(e.target.value)})]),
      el("div",{},[el("label",{},"Cost per Unit (₦)"),el("input",{type:"number",min:"0",value:S.cxNewItemCost,onchange:e=>S.cxNewItemCost=Number(e.target.value)})]),
    ]),
    el("button",{class:"primary-btn",style:"margin-top:8px;",onclick:async()=>{
      if(!S.cxNewItemName.trim()){S.error="Enter item name.";R();return;}
      try{
        await api("/api/inventory/requests",{method:"POST",body:JSON.stringify({action:"add",name:S.cxNewItemName,category:S.cxNewItemCategory,unit:S.cxNewItemUnit,current_stock:S.cxNewItemStock,min_stock:S.cxNewItemMin,cost_per_unit:S.cxNewItemCost})});
        S.cxNewItemName="";S.cxNewItemStock=0;S.cxNewItemMin=0;S.cxNewItemCost=0;
        S.error="✅ Add request submitted for admin approval.";
        await loadMyInventoryRequests(); R();
      }catch(e){S.error=e.message;R();}
    }},"Submit Add Request"),
  ]));

  const items=S.cxInventoryItems;
  if(!items.length){ wrap.appendChild(el("div",{class:"card center-note"},"No inventory items yet.")); return wrap; }

  const grouped={};
  items.forEach(i=>{grouped[i.category]=grouped[i.category]||[];grouped[i.category].push(i);});
  Object.entries(grouped).forEach(([cat,catItems])=>{
    wrap.appendChild(el("div",{class:"section-title"},cat));
    catItems.forEach(item=>{
      const isEditing=S.cxEditingItemId===item.id;
      const statusColor={ok:"#2e9e6a",low:"#d99a3f",out:"#b23b3b"}[item.status];
      const card=el("div",{class:"card-sm",style:`margin-bottom:8px;border-left:3px solid ${statusColor};border-radius:0 10px 10px 0;`});
      if(isEditing){
        card.appendChild(el("div",{style:"font-weight:700;margin-bottom:6px;"},"Propose edit: "+item.name));
        card.appendChild(el("div",{style:"display:grid;grid-template-columns:repeat(auto-fill,minmax(110px,1fr));gap:8px;"},[
          el("div",{},[el("label",{},"Current Stock"),el("input",{type:"number",min:"0",value:S.cxEditStock,onchange:e=>S.cxEditStock=e.target.value})]),
          el("div",{},[el("label",{},"Minimum Stock"),el("input",{type:"number",min:"0",value:S.cxEditMin,onchange:e=>S.cxEditMin=e.target.value})]),
          el("div",{},[el("label",{},"Cost per Unit (₦)"),el("input",{type:"number",min:"0",value:S.cxEditCost,onchange:e=>S.cxEditCost=e.target.value})]),
        ]));
        card.appendChild(el("div",{style:"display:flex;gap:6px;margin-top:8px;"},[
          el("button",{class:"sm-btn",style:"background:#5c1233;color:#fff;",onclick:async()=>{
            try{
              await api("/api/inventory/requests",{method:"POST",body:JSON.stringify({action:"edit",item_id:item.id,
                current_stock:S.cxEditStock!==""?Number(S.cxEditStock):null,
                min_stock:S.cxEditMin!==""?Number(S.cxEditMin):null,
                cost_per_unit:S.cxEditCost!==""?Number(S.cxEditCost):null})});
              S.cxEditingItemId=null;S.error="✅ Edit request submitted for admin approval.";
              await loadMyInventoryRequests(); R();
            }catch(e){S.error=e.message;R();}
          }},"Submit Request"),
          el("button",{class:"sm-btn",onclick:()=>{S.cxEditingItemId=null;R();}},"Cancel"),
        ]));
      } else {
        card.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
          el("div",{},[
            el("div",{style:"font-weight:700;"},item.name),
            el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},`${item.current_stock} ${item.unit} · Min: ${item.min_stock} · ₦${item.cost_per_unit}/unit`),
            el("div",{style:`font-size:11px;font-weight:700;color:${statusColor};margin-top:2px;`},{ok:"● In Stock",low:"⚠ Low Stock",out:"✗ Out of Stock"}[item.status]),
          ]),
          el("div",{style:"display:flex;gap:6px;flex-wrap:wrap;"},[
            el("button",{class:"sm-btn",onclick:()=>{S.cxEditingItemId=item.id;S.cxEditStock=String(item.current_stock);S.cxEditMin=String(item.min_stock);S.cxEditCost=String(item.cost_per_unit);R();}},"✏ Propose Edit"),
            el("button",{class:"del-btn",onclick:async()=>{
              if(!confirm(`Submit a delete request for ${item.name}? Your admin will need to approve it.`))return;
              try{await api("/api/inventory/requests",{method:"POST",body:JSON.stringify({action:"delete",item_id:item.id})});S.error="✅ Delete request submitted for admin approval.";await loadMyInventoryRequests();R();}catch(e){S.error=e.message;R();}
            }},"🗑 Propose Delete"),
          ]),
        ]));
      }
      wrap.appendChild(card);
    });
  });

  return wrap;
}


function buildStaffMessages(){
  const typeLabels={ message:"💬 Message", report:"📄 Report", eod_report:"🌙 End of Day", incident:"⚠ Incident", suggestion:"💡 Suggestion", concern:"🙏 Concern" };
  const statusStyle={ unread:"background:#f1e1ea;color:#5c1233;", read:"background:#f8f0f4;color:#8a6b78;", replied:"background:#eaf6f0;color:#1b5e3a;" };

  return el("div",{},[
    // Compose
    el("div",{class:"card",style:"margin-bottom:16px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"New Message to Admin"),
      el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-bottom:4px;"},[
        el("div",{},[
          el("label",{},"Type"),
          el("select",{value:S.msgType,onchange:e=>S.msgType=e.target.value},[
            el("option",{value:"message"},"💬 General Message"),
            el("option",{value:"report"},"📄 Report"),
            el("option",{value:"eod_report"},"🌙 End of Day Report"),
            el("option",{value:"incident"},"⚠ Incident Report"),
            el("option",{value:"suggestion"},"💡 Suggestion"),
            el("option",{value:"concern"},"🙏 Concern"),
          ]),
        ]),
        el("div",{},[
          el("label",{},"Subject"),
          el("input",{placeholder:"Brief subject line...",value:S.msgSubject,oninput:e=>S.msgSubject=e.target.value}),
        ]),
      ]),
      el("label",{},"Message / Report Body"),
      el("textarea",{placeholder:"Write your message, report, or note here. Be as detailed as you like.",value:S.msgBody,style:"min-height:120px;",oninput:e=>S.msgBody=e.target.value}),
      el("button",{class:"primary-btn",onclick:async()=>{
        if(!S.msgSubject.trim()||!S.msgBody.trim()){S.error="Fill in subject and message.";R();return;}
        try{
          await api("/api/me/messages",{method:"POST",body:JSON.stringify({subject:S.msgSubject.trim(),body:S.msgBody.trim(),type:S.msgType})});
          S.msgSubject="";S.msgBody="";S.msgType="message";
          await loadMyMessages();
          S.error="✅ Message sent to admin.";R();
        }catch(e){S.error=e.message;R();}
      }},"Send"),
    ]),

    // Inbox (sent messages + replies)
    el("div",{class:"section-title"},"Your Messages"),
    ...(!S.myMessages.length?[el("div",{style:"font-size:13px;color:#b99aaa;padding:8px 0;"},"No messages yet. Use the form above to contact your manager.")]:
    S.myMessages.map(m=>{
      const isExpanded=S.expandedMsgId===m.id;
      const typeLabel=typeLabels[m.type]||m.type;
      const isFromAdmin=m.sender==="admin";
      const isUnread=m.status==="unread";
      const row=el("div",{class:"card-sm",style:`margin-bottom:10px;cursor:pointer;${isFromAdmin&&isUnread?"box-shadow:0 2px 12px rgba(26,58,122,.15);border-left:4px solid #1a3a7a;":""}`,onclick:async()=>{
        S.expandedMsgId=isExpanded?null:m.id;
        if(!isExpanded&&isFromAdmin&&isUnread){ try{await api(`/api/me/messages/${m.id}/read`,{method:"PUT"});await loadMyMessages();}catch{} }
        R();
      }});

      // Header
      row.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;"},[
        el("div",{style:"flex:1;"},[
          el("div",{style:"display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:4px;"},[
            ...(isFromAdmin?[el("span",{style:"font-size:11px;background:#1a3a7a22;color:#1a3a7a;padding:2px 9px;border-radius:10px;font-weight:700;"},"📩 From Admin")]:[el("span",{style:"font-size:11px;background:#f1e1ea;color:#5c1233;padding:2px 9px;border-radius:10px;font-weight:700;"},typeLabel)]),
            el("span",{style:`font-size:11px;padding:2px 9px;border-radius:10px;font-weight:700;${statusStyle[m.status]||""}`,},
              isFromAdmin?(isUnread?"New":"Read"):(m.status==="replied"?"✓ Replied":m.status==="read"?"Seen":"Sent")),
          ]),
          el("div",{style:"font-weight:700;font-size:14px;"},m.subject),
          el("div",{style:"font-size:11px;color:#b99aaa;margin-top:2px;"},new Date(m.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"})),
        ]),
        el("span",{style:"font-size:18px;color:#c97aa3;"},isExpanded?"▲":"▼"),
      ]));

      if(isExpanded){
        row.appendChild(el("div",{style:"padding-top:12px;border-top:1px solid #f1e1ea;margin-top:10px;"},[
          el("div",{style:"font-size:14px;line-height:1.6;color:#3a2530;white-space:pre-wrap;"},m.body),
        ]));
        if(m.admin_reply){
          row.appendChild(el("div",{style:"margin-top:14px;background:#eaf6f0;border-radius:10px;padding:12px 14px;"},[
            el("div",{style:"font-size:11px;font-weight:700;color:#1b5e3a;margin-bottom:6px;"},`Admin Reply · ${m.replied_at?new Date(m.replied_at).toLocaleDateString("en-GB",{day:"numeric",month:"short"}):""}`),
            el("div",{style:"font-size:14px;line-height:1.6;color:#1b5e3a;white-space:pre-wrap;"},m.admin_reply),
          ]));
        }
        if(!isFromAdmin&&m.status==="unread"){
          row.appendChild(el("div",{style:"margin-top:10px;"},[
            el("button",{class:"danger-btn",style:"font-size:12px;",onclick:async e=>{
              e.stopPropagation();
              if(!confirm("Delete this message?")) return;
              try{await api(`/api/me/messages/${m.id}`,{method:"DELETE"});await loadMyMessages();R();}catch(e2){S.error=e2.message;R();}
            }},"Delete"),
          ]));
        }
      }
      return row;
    })),
  ]);
}

function dayRow(e){
  const col=scoreCol(e.score), chips=[];
  if(e.revenue)chips.push(mc("₦"+fmtN(e.revenue)));
  if(e.clients_served)chips.push(mc(`${e.clients_served} clients`));
  if(e.clients_rebooked)chips.push(mc(`↩ ${e.clients_rebooked}`));
  if(e.no_shows)chips.push(mc(`✕ ${e.no_shows} no-show`));
  if(e.overtime_minutes)chips.push(mc(`⏱ ${fmtOT(e.overtime_minutes)}`));
  if(e.wigs_added)chips.push(mc(`💇 ${e.wigs_added}`));
  if(e.reviews_received)chips.push(mc(`⭐ ${e.reviews_received}`));
  if(e.retail_sales)chips.push(mc(`🛍 ₦${fmtN(e.retail_sales)}`));
  return el("div",{class:"day-row"},[el("div",{class:"day-date"},fmtDate(e.date)),el("div",{class:"day-score-pill",style:`background:${col};`},`${e.score}%`),el("div",{class:"day-metrics"},chips)]);
}
function mc(t){return el("span",{class:"metric-chip"},t);}
function sbox(lbl,val,cls="purple"){return el("div",{class:"stat-box"},[el("div",{class:"stat-lbl"},lbl),el("div",{class:`stat-val ${cls}`},String(val??'—'))]);}
function scoreChip(p){return el("span",{class:"score-chip",style:`background:${scoreCol(p)};`},`${p}%`);}


/* ══════════════════════════════════════════════════════════
   ROLE UPDATE MODAL
══════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════
   STAFF PROFILE MODAL
══════════════════════════════════════════════════════════ */

/* ── TREND CHART ─────────────────────────────────────────── */

/* ══════════════════════════════════════════════════════════
   ADMIN CONTAINER
══════════════════════════════════════════════════════════ */

/* ── FOUNDER DASHBOARD ──────────────────────────────────── */

/* ── TEAM OVERVIEW ──────────────────────────────────────── */

/* ── DAILY ENTRY ────────────────────────────────────────── */


/* ── MONTHLY SCORES ─────────────────────────────────────── */


/* ── PROMOTIONS ─────────────────────────────────────────── */

/* ── PAYROLL ─────────────────────────────────────────────── */

/* ── MANAGEMENT ─────────────────────────────────────────── */

/* ── ADMIN INBOX ─────────────────────────────────────────── */

/* ── REPORTS ─────────────────────────────────────────────── */



/* ── SETTINGS ────────────────────────────────────────────── */





/* ══════════════════════════════════════════════════════════
   ROLE UPDATE MODAL
══════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════
   STAFF PROFILE MODAL
══════════════════════════════════════════════════════════ */

/* ── TREND CHART ─────────────────────────────────────────── */

/* ══════════════════════════════════════════════════════════
   ADMIN CONTAINER
══════════════════════════════════════════════════════════ */

/* ── FOUNDER DASHBOARD ──────────────────────────────────── */



/* ── TEAM OVERVIEW ──────────────────────────────────────── */

/* ── DAILY ENTRY ────────────────────────────────────────── */


/* ── MONTHLY SCORES ─────────────────────────────────────── */


/* ── PROMOTIONS ─────────────────────────────────────────── */

/* ── PAYROLL ─────────────────────────────────────────────── */


/* ── MANAGEMENT ─────────────────────────────────────────── */





/* ── ADMIN INBOX ─────────────────────────────────────────── */




/* ── SETTINGS ────────────────────────────────────────────── */



/* ══════════════════════════════════════════════════════════
   ROLE UPDATE MODAL
══════════════════════════════════════════════════════════ */

/* ══════════════════════════════════════════════════════════
   STAFF PROFILE MODAL
══════════════════════════════════════════════════════════ */

/* ── TREND CHART ─────────────────────────────────────────── */

/* ══════════════════════════════════════════════════════════
   ADMIN CONTAINER
══════════════════════════════════════════════════════════ */

/* ── FOUNDER DASHBOARD ──────────────────────────────────── */
function buildFounderDash(){
  const body=el("div",{class:"body"});
  const hdr=el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:20px;"});
  hdr.appendChild(el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Founder Dashboard"));
  const wp=el("input",{type:"week",value:S.founderWeek,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;"});
  wp.addEventListener("change",async e=>{S.founderWeek=e.target.value;S.founderData=null;await loadFounder();});
  hdr.appendChild(wp); body.appendChild(hdr);
  if(S.founderLoading){body.appendChild(el("div",{class:"center-note"},"Loading..."));return body;}
  if(!S.founderData){body.appendChild(el("div",{class:"center-note"},"No data yet. Enter daily scores first."));return body;}
  const fd=S.founderData, agg=fd.agg, prev=fd.prevAgg;
  if(!agg){body.appendChild(el("div",{class:"center-note"},"No entries for this week."));return body;}
  const revPct=fd.weeklyRevTarget>0?Math.round(agg.totalRevenue/fd.weeklyRevTarget*100):null;
  body.appendChild(el("div",{class:"tl-grid"},[
    tlCard("💰 Revenue","₦"+fmtN(agg.totalRevenue),revPct!=null?`${revPct}% of weekly target`:"Set targets in Staff tab",revPct==null?"a":revPct>=100?"g":revPct>=90?"a":"r",prev?"Prev: ₦"+fmtN(prev.totalRevenue):""),
    tlCard("🔄 Rebooking",fmtPct(agg.rebookingRate),"Target: 70%+",agg.rebookingRate==null?"a":agg.rebookingRate>=70?"g":agg.rebookingRate>=60?"a":"r",prev?"Prev: "+fmtPct(prev.rebookingRate):""),
    tlCard("🧡 Retention",fmtPct(agg.retentionRate),"Returning clients",agg.retentionRate==null?"a":agg.retentionRate>=80?"g":agg.retentionRate>=70?"a":"r",prev?"Prev: "+fmtPct(prev.retentionRate):""),
    tlCard("💳 Avg Spend","₦"+fmtN(agg.avgSpend),"Per client this week",(()=>{if(!prev||!prev.avgSpend||!agg.avgSpend)return"a";const d=(agg.avgSpend-prev.avgSpend)/prev.avgSpend*100;return d>=0?"g":d>=-5?"a":"r";})(),prev?"Prev: ₦"+fmtN(prev.avgSpend):""),
    tlCard("⚠ Complaints",""+agg.totalComplaints,"Total this week",agg.totalComplaints<=2?"g":agg.totalComplaints<=5?"a":"r",prev?"Prev: "+prev.totalComplaints:""),
    tlCard("📉 No-show Rate",fmtPct(agg.noShowRate),"₦"+fmtN(fd.noShowCost)+" lost",agg.noShowRate==null?"a":agg.noShowRate<5?"g":agg.noShowRate<10?"a":"r",""),
    tlCard("🎯 Team KPI",agg.avgScore?`${agg.avgScore}%`:"—","Avg daily score",agg.avgScore==null?"a":agg.avgScore>=80?"g":agg.avgScore>=70?"a":"r",""),
    tlCard("🛍 Retail","₦"+fmtN(agg.totalRetail),"Product sales this week",agg.totalRetail>0?"g":"a",prev?"Prev: ₦"+fmtN(prev.totalRetail):""),
  ]));
  body.appendChild(el("div",{class:"section-title"},"This Week vs Last Week"));
  body.appendChild(el("div",{class:"compare-grid"},[
    cmpBox("Revenue","₦"+fmtN(agg.totalRevenue),"₦"+fmtN(prev?.totalRevenue),agg.totalRevenue,prev?.totalRevenue),
    cmpBox("Clients Served",""+agg.totalClients,""+prev?.totalClients,agg.totalClients,prev?.totalClients),
    cmpBox("Rebooking",fmtPct(agg.rebookingRate),fmtPct(prev?.rebookingRate),agg.rebookingRate,prev?.rebookingRate),
    cmpBox("Retention",fmtPct(agg.retentionRate),fmtPct(prev?.retentionRate),agg.retentionRate,prev?.retentionRate),
    cmpBox("Avg Spend","₦"+fmtN(agg.avgSpend),"₦"+fmtN(prev?.avgSpend),agg.avgSpend,prev?.avgSpend),
    cmpBox("No-shows",""+agg.totalNoShows,""+prev?.totalNoShows,agg.totalNoShows,prev?.totalNoShows,false),
    cmpBox("Retail","₦"+fmtN(agg.totalRetail),"₦"+fmtN(prev?.totalRetail),agg.totalRetail,prev?.totalRetail),
    cmpBox("Complaints",""+agg.totalComplaints,""+prev?.totalComplaints,agg.totalComplaints,prev?.totalComplaints,false),
  ]));
  if(fd.topPerformers?.length){
    body.appendChild(el("div",{class:"section-title"},"🏆 Top Performers This Week"));
    body.appendChild(el("div",{class:"card"},[...fd.topPerformers.map((p,i)=>el("div",{class:"top-row"},[el("div",{class:`rank-badge ${["gold","silver","bronze"][i]||""}`},String(i+1)),el("div",{style:"flex:1;"},[el("div",{style:"font-weight:700;"},p.name),el("div",{style:"font-size:12px;color:#8a6b78;"},p.roleLabel)]),scoreChip(p.avgScore),p.revenue?el("span",{style:"font-size:12px;color:#5c1233;font-weight:700;margin-left:8px;"},"₦"+fmtN(p.revenue)):null]))]));
  }
  const atRisk=fd.atRisk||[], needsConvo=fd.needsConvo||[];
  if(atRisk.length||needsConvo.length){
    body.appendChild(el("div",{class:"section-title"},"🚨 Needs Attention"));
    atRisk.forEach(s=>body.appendChild(el("div",{class:"at-risk-row"},[el("span",{style:"font-weight:700;"},s.name),el("span",{style:"font-size:12px;color:#8a6b78;"},s.roleLabel),el("span",{style:"font-size:13px;color:#b23b3b;font-weight:700;"},`${s.avgScore}% — below min ${s.minPass}%`)])));
    needsConvo.forEach(s=>body.appendChild(el("div",{class:"convo-row"},[el("span",{style:"font-weight:700;"},s.name),el("span",{style:"font-size:12px;color:#8a6b78;"},s.roleLabel),el("span",{style:"font-size:13px;color:#b87a00;font-weight:700;"},`Score dropped ${s.drop}pts (${s.prevAvg}%→${s.thisAvg}%)`)])));
  }
  return body;
}


/* ── TEAM OVERVIEW ──────────────────────────────────────── */

/* ── DAILY ENTRY ────────────────────────────────────────── */


/* ── MONTHLY SCORES ─────────────────────────────────────── */


/* ── PROMOTIONS ─────────────────────────────────────────── */
function buildPromotions(){
  const body = el("div",{class:"body"});
  body.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;margin-bottom:16px;"},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Promotions"),
    el("button",{class:"sm-btn",onclick:async()=>{await loadPromos();R();}},"↻ Refresh"),
  ]));
  body.appendChild(el("div",{class:"info-box",style:"margin-bottom:16px;"},"Promotions at TOUCH'D require admin sign-off. Staff become eligible when their score meets the threshold for their level. You review and approve — not an automatic system."));

  // Eligible staff
  const eligible = S.promotions.filter(s=>s.eligibility?.eligible);
  const notYet   = S.promotions.filter(s=>!s.eligibility?.eligible);

  if(eligible.length){
    body.appendChild(el("div",{class:"section-title",style:"margin-top:0;"},`✅ Eligible for Promotion (${eligible.length})`));
    eligible.forEach(s=>{
      const e = s.eligibility;
      const card = el("div",{class:"promo-card",style:"margin-bottom:12px;"});
      card.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;"},[
        el("div",{},[
          el("div",{style:"font-size:17px;font-weight:800;color:#1b5e3a;"},s.name),
          el("div",{style:"font-size:12px;color:#4a8a6a;margin-top:2px;"},s.roleLabel),
          el("div",{style:"font-size:13px;color:#2e9e6a;margin-top:6px;font-weight:600;"},`→ Ready for: ${e.nextLabel}`),
          el("div",{style:"font-size:12px;color:#2e9e6a;margin-top:3px;"},`Score: ${e.bestScore}% (threshold: ${e.threshold}%+)`),
        ]),
        el("div",{style:"display:flex;flex-direction:column;gap:6px;align-items:flex-end;"},[
          ...(e.founderRequired?[el("span",{class:"founder-chip"},"Founder Sign-Off")]:[]),
          el("button",{class:"sm-btn",onclick:async()=>{S.profileStaffId=s.id;await loadProfile(s.id);}},"View Profile"),
        ]),
      ]));
      // Approve form
      const notesInput = el("input",{placeholder:"Promotion notes (optional)...",style:"margin:10px 0 8px;width:100%;"});
      card.appendChild(notesInput);
      card.appendChild(el("button",{
        style:"background:#2e9e6a;color:#fff;border:none;padding:10px 20px;border-radius:8px;font-weight:700;font-size:13px;cursor:pointer;width:100%;",
        onclick:async()=>{
          if(!confirm(`Approve promotion for ${s.name}?\n\n${s.roleLabel} → ${e.nextLabel}`)) return;
          try{
            await api(`/api/staff/${s.id}/promote`,{method:"POST",body:JSON.stringify({notes:notesInput.value.trim()})});
            await Promise.all([loadAdmin(),loadPromos()]);
            S.error=`✅ ${s.name} promoted to ${e.nextLabel}.`;
            R();
          }catch(err){S.error=err.message;R();}
        }
      },"✓ Approve Promotion & Sign Off"));
      body.appendChild(card);
    });
  } else {
    body.appendChild(el("div",{class:"card center-note",style:"margin-bottom:16px;"},[
      el("div",{style:"font-size:24px;margin-bottom:8px;"},"🏁"),
      el("div",{style:"font-weight:700;"},"No staff currently eligible for promotion."),
      el("div",{style:"font-size:12px;color:#b99aaa;margin-top:6px;"},"Staff become eligible when their average score meets the threshold for their current level."),
    ]));
  }

  // Staff working toward eligibility
  if(notYet.length){
    body.appendChild(el("div",{class:"section-title"},`📈 Working Toward Eligibility (${notYet.length})`));
    notYet.forEach(s=>{
      const e = s.eligibility;
      if(!e) return;
      const pct = e.bestScore&&e.threshold ? Math.min(100,Math.round(e.bestScore/e.threshold*100)) : 0;
      body.appendChild(el("div",{class:"card-sm",style:"margin-bottom:8px;"},[
        el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
          el("div",{},[
            el("div",{style:"font-weight:700;"},s.name),
            el("div",{style:"font-size:12px;color:#8a6b78;"},s.roleLabel),
          ]),
          el("div",{style:"text-align:right;font-size:12px;color:#8a6b78;"},[
            el("div",{},`Score: ${e.bestScore||"—"}% / ${e.threshold}% needed`),
            el("div",{style:"font-size:11px;"},`→ ${e.nextLabel}`),
          ]),
        ]),
        el("div",{style:"height:6px;background:#f1e1ea;border-radius:6px;overflow:hidden;margin-top:8px;"},[
          el("div",{style:`height:100%;width:${pct}%;background:linear-gradient(90deg,#c97aa3,#5c1233);border-radius:6px;`}),
        ]),
        el("div",{style:"font-size:10px;color:#b99aaa;margin-top:3px;"},`${pct}% of way to threshold${e.entriesCount<5?" · Need more daily entries":""}`),
      ]));
    });
  }

  // Promotion history
  body.appendChild(el("div",{class:"section-title"},"Promotion History"));
  const history = S.promotionHistory||[];
  if(!history.length){
    body.appendChild(el("div",{style:"font-size:13px;color:#b99aaa;padding:8px 0;"},"No promotions recorded yet."));
  } else {
    history.slice(0,10).forEach(p=>body.appendChild(el("div",{class:"card-sm",style:"margin-bottom:6px;"},[
      el("div",{style:"display:flex;justify-content:space-between;flex-wrap:wrap;gap:6px;"},[
        el("div",{},[
          el("div",{style:"font-weight:700;font-size:14px;"},p.name),
          el("div",{style:"font-size:12px;color:#2e9e6a;margin-top:2px;"},`${p.from_label} → ${p.to_label}`),
        ]),
        el("div",{style:"text-align:right;font-size:11px;color:#8a6b78;"},[
          el("div",{},new Date(p.promoted_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric"})),
          el("div",{},`by ${p.approved_by}`),
        ]),
      ]),
      ...(p.notes?[el("div",{style:"font-size:12px;color:#8a6b78;margin-top:4px;"},p.notes)]:[]),
    ])));
  }
  return body;
}
/* ── PAYROLL ─────────────────────────────────────────────── */
function buildPayroll(){
  const body=el("div",{class:"body"});

  body.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px;"},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},`Payroll — ${S.payrollMonth}`),
    el("div",{style:"display:flex;gap:8px;align-items:center;flex-wrap:wrap;"},[
      el("input",{type:"month",value:S.payrollMonth,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;",onchange:async e=>{S.payrollMonth=e.target.value;await loadPayroll();R();}}),
      el("button",{class:"secondary-btn",onclick:()=>exportPayrollCSV()},"⬇ Export CSV"),
    ]),
  ]));

  if(!S.payrollData){body.appendChild(el("div",{class:"center-note"},"Loading..."));return body;}
  const pd=S.payrollData;

  // Summary banner
  body.appendChild(el("div",{class:"payroll-total"},[
    el("div",{},[el("div",{class:"payroll-total-lbl"},"Total Gross Salary"),el("div",{class:"payroll-total-val"},"₦"+fmtN(pd.totalSalary))]),
    el("div",{},[el("div",{class:"payroll-total-lbl"},"Total Deductions"),el("div",{class:"payroll-total-val",style:"color:#ffb3b3;"},"-₦"+fmtN(pd.totalDeductions))]),
    el("div",{},[el("div",{class:"payroll-total-lbl"},"Total Bonuses"),el("div",{class:"payroll-total-val"},"₦"+fmtN(pd.totalBonus))]),
    el("div",{},[el("div",{class:"payroll-total-lbl"},"Total Net Pay"),el("div",{class:"payroll-total-val"},"₦"+fmtN(pd.totalNetPay))]),
  ]));

  body.appendChild(el("div",{class:"info-box",style:"margin-bottom:14px;"},"Click Edit on any staff member to set their salary, add deductions, and override their bonus for this month."));

  pd.rows.forEach(r=>{
    const isEditing=S.editingPayrollId===r.id;
    const row=el("div",{class:"card-sm",style:"margin-bottom:12px;"});

    // Header
    row.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
      el("div",{},[
        el("div",{style:"font-weight:700;font-size:15px;"},r.name),
        el("div",{style:"font-size:12px;color:#8a6b78;"},r.roleLabel),
      ]),
      el("div",{style:"display:flex;align-items:center;gap:8px;flex-wrap:wrap;"},[
        ...(r.monthlyScore!=null?[scoreChip(r.monthlyScore)]:[]),
        el("button",{class:isEditing?"ghost-btn":"sm-btn",onclick:()=>{
          S.editingPayrollId=isEditing?null:r.id;
          if(!isEditing){S.payrollEditBonus=r.bonusOverride!=null?String(r.bonusOverride):"";S.payrollEditSalary=String(r.salary||"");S.newDeductionAmount="";S.newDeductionReason="";}
          R();
        }},isEditing?"Close":"Edit"),
      ]),
    ]));

    // Summary stat row
    row.appendChild(el("div",{class:"stat-grid",style:"margin-top:10px;"},[
      sbox("Gross Salary","₦"+fmtN(r.salary),"purple"),
      sbox("Deductions",r.totalDeductions>0?"-₦"+fmtN(r.totalDeductions):"None",r.totalDeductions>0?"red":"green"),
      sbox("Bonus",r.bonusOverride!=null?"₦"+fmtN(r.bonusOverride)+" ✎":"₦"+fmtN(r.bonus),r.bonus>0?"green":"grey"),
      sbox("Net Pay","₦"+fmtN(r.netPay),"purple"),
      ...(r.group==="Stylist"?[sbox("Revenue","₦"+fmtN(r.revenue),"purple"),sbox("Wigs",""+r.wigs,"purple")]:[]),
    ]));

    // Deduction pills
    if(r.deductions?.length&&!isEditing){
      row.appendChild(el("div",{style:"margin-top:10px;"},[
        el("div",{style:"font-size:11px;font-weight:700;color:#b23b3b;text-transform:uppercase;letter-spacing:.4px;margin-bottom:6px;"},"Deductions"),
        el("div",{style:"display:flex;flex-wrap:wrap;gap:6px;"},
          r.deductions.map(d=>el("div",{style:"background:#fdecea;border-radius:8px;padding:5px 10px;font-size:12px;"},[
            el("span",{style:"font-weight:700;color:#b23b3b;"},"-₦"+fmtN(d.amount)),
            el("span",{style:"color:#8a6b78;margin-left:6px;"},d.reason),
          ]))
        ),
      ]));
    }

    if(r.disqualified) row.appendChild(el("div",{class:"warn-box",style:"margin-top:8px;"},"⚠ Bonus disqualified"));
    if(r.bonusOverride!=null) row.appendChild(el("div",{class:"info-box",style:"margin-top:8px;font-size:12px;"},`Bonus manually set to ₦${fmtN(r.bonusOverride)} (auto: ₦${fmtN(r.calcBonus||0)})`));

    // Edit panel
    if(isEditing){
      const ep=el("div",{class:"editor-panel",style:"margin-top:12px;"});
      ep.appendChild(el("div",{class:"form-section-title"},"Compensation for "+S.payrollMonth));

      // Salary + Bonus
      ep.appendChild(el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:12px;"},[
        el("div",{},[
          el("label",{},"Monthly Gross Salary"),
          el("div",{style:"position:relative;"},[
            el("span",{style:"position:absolute;left:12px;top:50%;transform:translateY(-50%);font-weight:800;color:#5c1233;font-size:15px;pointer-events:none;"},"₦"),
            el("input",{type:"number",min:"0",placeholder:"e.g. 150000",value:S.payrollEditSalary,style:"padding-left:28px;margin-bottom:4px;",onchange:e=>{ S.payrollEditSalary=e.target.value; R(); }}),
          ]),
          el("div",{style:"font-size:11px;color:#8a6b78;"},S.payrollEditSalary?`= ₦${Number(S.payrollEditSalary).toLocaleString()}`:"Enter gross salary"),
        ]),
        el("div",{},[
          el("label",{},"Bonus Override (leave blank = auto)"),
          el("div",{style:"position:relative;"},[
            el("span",{style:"position:absolute;left:12px;top:50%;transform:translateY(-50%);font-weight:800;color:#2e7d6e;font-size:15px;pointer-events:none;"},"₦"),
            el("input",{type:"number",min:"0",placeholder:`Auto: ${(r.calcBonus||0).toLocaleString()}`,value:S.payrollEditBonus,style:"padding-left:28px;margin-bottom:4px;",onchange:e=>{ S.payrollEditBonus=e.target.value; R(); }}),
          ]),
          el("div",{style:"font-size:11px;color:#8a6b78;"},S.payrollEditBonus?`= ₦${Number(S.payrollEditBonus).toLocaleString()}`:`Auto: ₦${(r.calcBonus||0).toLocaleString()}`),
        ]),
      ]));

      // ── DEDUCTIONS SECTION ──
      ep.appendChild(el("div",{class:"form-section-title",style:"margin-top:14px;color:#b23b3b;"},"Salary Deductions"));

      // Existing deductions list
      if(r.deductions?.length){
        r.deductions.forEach(d=>{
          ep.appendChild(el("div",{style:"display:flex;align-items:center;gap:10px;padding:8px 12px;background:#fdecea;border-radius:8px;margin-bottom:6px;flex-wrap:wrap;"},[
            el("div",{style:"flex:1;"},[
              el("span",{style:"font-weight:800;color:#b23b3b;font-size:14px;"},"-₦"+fmtN(d.amount)),
              el("span",{style:"color:#8a6b78;font-size:13px;margin-left:10px;"},d.reason),
            ]),
            el("button",{class:"del-btn",onclick:async()=>{
              if(!confirm(`Remove deduction: ${d.reason} (-₦${fmtN(d.amount)})?`)) return;
              try{ await api(`/api/deductions/${d.id}`,{method:"DELETE"}); await loadPayroll(); R(); }
              catch(e){ S.error=e.message; R(); }
            }},"✕"),
          ]));
        });
        ep.appendChild(el("div",{style:"font-size:12px;font-weight:700;color:#b23b3b;margin-bottom:10px;padding:6px 12px;background:#fdecea;border-radius:8px;"},
          `Total Deductions: -₦${fmtN(r.totalDeductions)}`));
      } else {
        ep.appendChild(el("div",{style:"font-size:13px;color:#b99aaa;margin-bottom:10px;"},"No deductions for this month."));
      }

      // Add new deduction
      ep.appendChild(el("div",{style:"background:#fff4f4;border-radius:10px;padding:12px;border:1px dashed #f5b8b8;"},[
        el("div",{style:"font-size:11px;font-weight:700;color:#b23b3b;margin-bottom:8px;text-transform:uppercase;letter-spacing:.4px;"},"Add Deduction"),
        el("div",{style:"display:grid;grid-template-columns:1fr 2fr;gap:10px;align-items:end;"},[
          el("div",{},[
            el("label",{},"Amount (₦)"),
            el("div",{style:"position:relative;"},[
              el("span",{style:"position:absolute;left:10px;top:50%;transform:translateY(-50%);font-weight:800;color:#b23b3b;font-size:14px;pointer-events:none;"},"₦"),
              el("input",{type:"number",min:"1",placeholder:"e.g. 5000",value:S.newDeductionAmount,style:"padding-left:26px;margin-bottom:0;",oninput:e=>S.newDeductionAmount=e.target.value}),
            ]),
          ]),
          el("div",{},[
            el("label",{},"Reason"),
            el("input",{placeholder:"e.g. Late deduction, Loan repayment, Damage...",value:S.newDeductionReason,style:"margin-bottom:0;",oninput:e=>S.newDeductionReason=e.target.value}),
          ]),
        ]),
        el("button",{class:"danger-btn",style:"margin-top:10px;padding:9px 18px;font-size:13px;",onclick:async()=>{
          if(!S.newDeductionAmount||!S.newDeductionReason.trim()){S.error="Enter amount and reason for deduction.";R();return;}
          if(Number(S.newDeductionAmount)<=0){S.error="Deduction amount must be greater than ₦0.";R();return;}
          try{
            await api(`/api/staff/${r.id}/deductions`,{method:"POST",body:JSON.stringify({month:S.payrollMonth,amount:Number(S.newDeductionAmount),reason:S.newDeductionReason.trim()})});
            S.newDeductionAmount="";S.newDeductionReason="";
            await loadPayroll(); R();
          }catch(e){S.error=e.message;R();}
        }},"− Add Deduction"),
      ]));

      // Live net pay preview
      const grossVal=S.payrollEditSalary?Number(S.payrollEditSalary):r.salary||0;
      const bonusVal=S.payrollEditBonus?Number(S.payrollEditBonus):r.calcBonus||0;
      const deductTotal=r.totalDeductions||0;
      const netPreview=Math.max(0,grossVal-deductTotal+bonusVal);
      ep.appendChild(el("div",{style:"background:#f8f0f4;border-radius:10px;padding:14px 16px;margin-top:12px;"},[
        el("div",{style:"font-size:12px;color:#8a6b78;margin-bottom:8px;font-weight:700;"},"Net Pay Preview"),
        el("div",{style:"display:flex;flex-direction:column;gap:4px;font-size:13px;color:#3a2530;"},[
          el("div",{style:"display:flex;justify-content:space-between;"},[el("span",{},"Gross Salary"),el("span",{style:"font-weight:700;"},`₦${grossVal.toLocaleString()}`)]),
          ...(deductTotal>0?[el("div",{style:"display:flex;justify-content:space-between;color:#b23b3b;"},[el("span",{},`Total Deductions (${r.deductions?.length})`),el("span",{style:"font-weight:700;"},`-₦${deductTotal.toLocaleString()}`)])]:[]),
          el("div",{style:"display:flex;justify-content:space-between;color:#2e7d6e;"},[el("span",{},"Bonus"),el("span",{style:"font-weight:700;"},`+₦${bonusVal.toLocaleString()}`)]),
          el("div",{style:"display:flex;justify-content:space-between;border-top:1px solid #e3c3d3;padding-top:6px;margin-top:4px;"},[el("span",{style:"font-weight:800;"},"Net Take-Home"),el("span",{style:"font-weight:800;font-size:18px;color:#5c1233;"},`₦${netPreview.toLocaleString()}`)]),
        ]),
      ]));

      ep.appendChild(el("div",{style:"display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;"},[
        el("button",{class:"primary-btn",onclick:async()=>{
          S.error="";
          try{
            if(S.payrollEditSalary!==""){
              const tgt=S.staffList.find(s=>s.id===r.id)?.targets||{};
              await api(`/api/staff/${r.id}/targets`,{method:"PUT",body:JSON.stringify({...tgt,monthly_salary:Number(S.payrollEditSalary)||0})});
            }
            await api(`/api/staff/${r.id}/monthly`,{method:"PUT",body:JSON.stringify({month:S.payrollMonth,scores:{},disqualified:r.disqualified,note:"",bonus_override:S.payrollEditBonus!==""?Number(S.payrollEditBonus):null})});
            S.editingPayrollId=null; await loadPayroll(); await loadAdmin(); R();
          }catch(e){S.error=e.message;R();}
        }},"Save Salary & Bonus"),
        ...(r.bonusOverride!=null?[el("button",{class:"danger-btn",onclick:async()=>{
          try{await api(`/api/staff/${r.id}/monthly`,{method:"PUT",body:JSON.stringify({month:S.payrollMonth,scores:{},disqualified:r.disqualified,note:"",bonus_override:null})});S.editingPayrollId=null;await loadPayroll();R();}catch(e){S.error=e.message;R();}
        }},"Clear Bonus Override")]:[]),
      ]));
      row.appendChild(ep);
    }
    body.appendChild(row);
  });

  body.appendChild(el("div",{style:"font-size:12px;color:#b99aaa;text-align:center;margin-top:8px;"},"CSV export includes salary, deductions, bonus, and net pay for all staff."));
  return body;
}


/* ── MANAGEMENT ─────────────────────────────────────────── */
function buildManagement(){
  const subTabs=["pips","complaints","coaching","attendance"].map(t=>el("button",{class:"sub-tab"+(S.mgmtTab===t?" active":""),onclick:()=>{ S.mgmtTab=t; S.error=""; if(t==="pips")loadPips().then(R); else if(t==="complaints")loadComplaints().then(R); else if(t==="attendance")loadAttendance().then(R); else R(); }},{pips:"📋 PIPs",complaints:"⚠ Complaints",coaching:"💬 Coaching",attendance:"📅 Attendance"}[t]));
  const contentFn={pips:buildPips,complaints:buildComplaintsTab,coaching:buildCoaching,attendance:buildAttendance};
  return el("div",{},[el("div",{class:"sub-nav"},subTabs),el("div",{class:"body"},(contentFn[S.mgmtTab]||buildPips)())]);
}





/* ── ADMIN INBOX ─────────────────────────────────────────── */
function buildAdminInbox(){
  const typeLabels={ message:"💬 Message", report:"📄 Report", eod_report:"🌙 End of Day", incident:"⚠ Incident", suggestion:"💡 Suggestion", concern:"🙏 Concern" };
  const typeColors={ message:"#5c1233", report:"#1a3a7a", eod_report:"#3a1a5c", incident:"#8a2020", suggestion:"#1b5e3a", concern:"#7a4d00" };
  const filters=["unread","read","replied","all"];

  return el("div",{class:"body"},[
    el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:10px;margin-bottom:16px;"},[
      el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},`Staff Inbox${S.adminMsgUnread>0?" ("+S.adminMsgUnread+" unread)":""}`),
      el("div",{style:"display:flex;gap:6px;flex-wrap:wrap;align-items:center;"},[
        el("button",{class:"primary-btn",style:"padding:6px 14px;font-size:12px;",onclick:()=>{S.showComposeMsg=!S.showComposeMsg;R();}},S.showComposeMsg?"Cancel":"✉ New Message"),
        ...filters.map(f=>el("button",{
          class:S.adminMsgFilter===f?"primary-btn":"ghost-btn",
          style:"padding:6px 12px;font-size:12px;",
          onclick:()=>{S.adminMsgFilter=f;loadAdminMessages().then(R);}
        },f.charAt(0).toUpperCase()+f.slice(1))),
      ]),
    ]),
    ...(S.showComposeMsg?[el("div",{class:"compose-card"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Send a Message to Staff"),
      el("label",{},"To"),
      el("select",{value:S.composeToStaffId,onchange:e=>S.composeToStaffId=e.target.value},[
        el("option",{value:""},"Select a staff member..."),
        ...S.staffList.map(s=>el("option",{value:String(s.id)},`${s.name} — ${s.roleLabel}`)),
      ]),
      el("label",{},"Subject"),
      el("input",{value:S.composeSubject,oninput:e=>S.composeSubject=e.target.value,placeholder:"e.g. Great work this week!"}),
      el("label",{},"Message"),
      el("textarea",{value:S.composeBody,style:"min-height:100px;",oninput:e=>S.composeBody=e.target.value,placeholder:"Write your message..."}),
      el("button",{class:"primary-btn",onclick:async()=>{
        if(!S.composeToStaffId){S.error="Choose a staff member first.";R();return;}
        if(!S.composeSubject.trim()||!S.composeBody.trim()){S.error="Subject and message are both required.";R();return;}
        try{
          await api(`/api/staff/${S.composeToStaffId}/messages`,{method:"POST",body:JSON.stringify({subject:S.composeSubject.trim(),body:S.composeBody.trim(),type:S.composeType})});
          S.showComposeMsg=false;S.composeToStaffId="";S.composeSubject="";S.composeBody="";
          S.error="✅ Message sent.";
          await loadAdminMessages();R();
        }catch(err){S.error=err.message;R();}
      }},"Send Message"),
    ])]:[]),
    ...(!S.adminMessages.length?[el("div",{class:"card center-note"},[
      el("div",{style:"font-size:24px;margin-bottom:10px;"},"📭"),
      el("div",{},`No ${S.adminMsgFilter==="all"?"":S.adminMsgFilter+" "}messages.`),
      el("div",{style:"font-size:12px;color:#b99aaa;margin-top:8px;"},"Staff can send messages and reports through their dashboard."),
    ])]:[]),
    ...S.adminMessages.map(m=>{
      const isExpanded=S.expandedMsgId===m.id;
      const isReplying=S.replyingToId===m.id;
      const typeLabel=typeLabels[m.type]||m.type;
      const typeColor=typeColors[m.type]||"#5c1233";
      const isFromAdmin=m.sender==="admin";
      const isUnread=m.status==="unread";

      const card=el("div",{class:"card-sm",style:`margin-bottom:12px;border-left:4px solid ${isFromAdmin?"#1a3a7a":typeColor};border-radius:0 12px 12px 0;${isUnread&&!isFromAdmin?"box-shadow:0 2px 12px rgba(92,18,51,.15);":""}`});

      // Header row
      card.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;cursor:pointer;",onclick:async()=>{
        S.expandedMsgId=isExpanded?null:m.id;
        if(!isExpanded&&!isFromAdmin&&m.status==="unread"){ try{await api(`/api/messages/${m.id}/read`,{method:"PUT"});await loadAdminMessages();}catch{} }
        R();
      }},[
        el("div",{style:"flex:1;"},[
          el("div",{style:"display:flex;align-items:center;gap:8px;flex-wrap:wrap;margin-bottom:5px;"},[
            ...(isFromAdmin?[el("span",{style:"font-size:11px;background:#1a3a7a22;color:#1a3a7a;padding:2px 9px;border-radius:10px;font-weight:700;"},"You → Staff")]:[el("span",{style:`font-size:11px;background:${typeColor}22;color:${typeColor};padding:2px 9px;border-radius:10px;font-weight:700;`},typeLabel)]),
            ...(isUnread&&!isFromAdmin?[el("span",{style:"font-size:10px;background:#5c1233;color:#fff;padding:2px 8px;border-radius:10px;font-weight:700;"},"NEW")]:[]),
            ...(isFromAdmin?[el("span",{style:`font-size:10px;background:${isUnread?"#fff4e0":"#eaf6f0"};color:${isUnread?"#7a4d00":"#1b5e3a"};padding:2px 8px;border-radius:10px;font-weight:700;`},isUnread?"Unread by staff":"Read by staff")]:[]),
            ...(m.status==="replied"?[el("span",{style:"font-size:10px;background:#eaf6f0;color:#1b5e3a;padding:2px 8px;border-radius:10px;font-weight:700;"},"Replied")]:[]),
          ]),
          el("div",{style:"font-weight:700;font-size:15px;"},m.subject),
          el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},[
            el("strong",{},m.staff_name),
            " · ",
            (S.roles?.[m.staff_role]?.label)||m.staff_role,
            " · ",
            new Date(m.created_at).toLocaleDateString("en-GB",{day:"numeric",month:"short",year:"numeric",hour:"2-digit",minute:"2-digit"}),
          ]),
        ]),
        el("div",{style:"display:flex;gap:6px;align-items:center;"},[
          el("span",{style:"font-size:18px;color:#c97aa3;"},isExpanded?"▲":"▼"),
        ]),
      ]));

      if(isExpanded){
        card.appendChild(el("div",{style:"padding-top:14px;border-top:1px solid #f1e1ea;margin-top:10px;"},[
          el("div",{style:"font-size:14px;line-height:1.7;color:#3a2530;white-space:pre-wrap;background:#fbf6f8;border-radius:10px;padding:14px;"},m.body),
        ]));

        // Existing reply
        if(m.admin_reply){
          card.appendChild(el("div",{style:"margin-top:12px;background:#eaf6f0;border-radius:10px;padding:12px 14px;"},[
            el("div",{style:"font-size:11px;font-weight:700;color:#1b5e3a;margin-bottom:6px;"},`Your Reply · ${m.replied_at?new Date(m.replied_at).toLocaleDateString("en-GB",{day:"numeric",month:"short"}):"" }`),
            el("div",{style:"font-size:14px;line-height:1.6;color:#1b5e3a;white-space:pre-wrap;"},m.admin_reply),
          ]));
        }

        // Actions
        const actions=el("div",{style:"display:flex;gap:8px;margin-top:12px;flex-wrap:wrap;"});
        if(!isFromAdmin){
          actions.appendChild(el("button",{class:"sm-btn",onclick:e=>{e.stopPropagation();S.replyingToId=isReplying?null:m.id;S.replyText=m.admin_reply||"";R();}},isReplying?"Cancel Reply":m.admin_reply?"Edit Reply":"Reply"));
        }
        actions.appendChild(el("button",{class:"sm-btn",style:"background:#f0f4ff;color:#1a3a7a;",onclick:async e=>{e.stopPropagation();S.profileStaffId=m.staff_id;await loadProfile(m.staff_id);}},"View Profile"));
        actions.appendChild(el("button",{class:"del-btn",onclick:async e=>{
          e.stopPropagation();
          if(!confirm("Delete this message permanently?")) return;
          try{await api(`/api/messages/${m.id}`,{method:"DELETE"});await loadAdminMessages();R();}catch(err){S.error=err.message;R();}
        }},"🗑"));
        card.appendChild(actions);

        // Reply form
        if(isReplying&&!isFromAdmin){
          const ta=el("textarea",{placeholder:`Reply to ${m.staff_name}...`,value:S.replyText,style:"min-height:100px;margin-top:10px;"});
          ta.addEventListener("input",e=>S.replyText=e.target.value);
          card.appendChild(ta);
          card.appendChild(el("button",{class:"primary-btn",onclick:async e=>{
            e.stopPropagation();
            if(!S.replyText.trim()){S.error="Write a reply first.";R();return;}
            try{
              await api(`/api/messages/${m.id}/reply`,{method:"PUT",body:JSON.stringify({reply:S.replyText.trim()})});
              S.replyingToId=null;S.replyText="";
              await loadAdminMessages();
              S.error="✅ Reply sent.";R();
            }catch(err){S.error=err.message;R();}
          }},"Send Reply"));
        }
      }
      return card;
    }),
  ]);
}

/* ── REPORTS ─────────────────────────────────────────────── */



/* ── SETTINGS ────────────────────────────────────────────── */

const OFFICIAL_TRACKS = {
  stylist:  { name:"Stylist Track",            icon:"✂️",  color:"#5c1233", levels:[
    {title:"Master",                 salary:"₦700,000 – ₦1,200,000", badge:"🏆", benefits:"Full Benefits + Perf. Bonus"},
    {title:"Icon",                   salary:"₦650,000",               badge:"💎", benefits:"Full Benefits"},
    {title:"Prime",                  salary:"₦350,000",               badge:"👑", benefits:"Full Perks"},
    {title:"Core",                   salary:"₦230,000",               badge:"⭐", benefits:"Bonus + Perks"},
    {title:"Babe",                   salary:"₦130,000",               badge:"✨", benefits:"Bonus Eligible"},
    {title:"Level 1",                salary:"₦60,000",                badge:"🌱", benefits:"Basic"},
    {title:"Level 0 — Apprentice",   salary:"₦60,000",                badge:"📚", benefits:"Basic"},
  ]},
  cx:       { name:"Client Experience Track",  icon:"💬",  color:"#1a3a7a", levels:[
    {title:"Regional Manager",    salary:"₦1,200,000", badge:"🌍", benefits:"Full Benefits"},
    {title:"Assistant Regional",  salary:"₦850,000",   badge:"🏆", benefits:"Full Benefits"},
    {title:"District Manager",    salary:"₦700,000",   badge:"💎", benefits:"Full Benefits"},
    {title:"Manager",             salary:"₦400,000",   badge:"👑", benefits:"+ Commission"},
    {title:"Assistant Manager",   salary:"₦350,000",   badge:"⭐", benefits:"+ Commission"},
    {title:"CX Officer 3",        salary:"₦250,000",   badge:"🎖", benefits:"+ Commission"},
    {title:"CX Officer 2",        salary:"₦240,000",   badge:"🎖", benefits:"+ Commission"},
    {title:"CX Officer 1",        salary:"₦230,000",   badge:"🎖", benefits:"+ Commission"},
    {title:"CX Level 3",          salary:"₦200,000",   badge:"✨", benefits:"Basic"},
    {title:"CX Level 2",          salary:"₦175,000",   badge:"🌱", benefits:"Basic"},
    {title:"CX Level 1",          salary:"₦150,000",   badge:"📚", benefits:"Basic"},
  ]},
  facility: { name:"Domestic & Facility Track", icon:"🏠", color:"#2e7d6e", levels:[
    {title:"Senior District Manager",    salary:"₦500,000", badge:"🏆", benefits:"Full Benefits"},
    {title:"District Manager",           salary:"₦300,000", badge:"💎", benefits:"Perks"},
    {title:"Facility Manager",           salary:"₦150,000", badge:"👑", benefits:"Perks"},
    {title:"Assistant Facility Manager", salary:"₦100,000", badge:"⭐", benefits:"Basic"},
    {title:"Housekeeper",                salary:"₦75,000",  badge:"🌱", benefits:"Basic"},
    {title:"Cleaner",                    salary:"₦60,000",  badge:"📚", benefits:"Basic"},
  ]},
  admin:    { name:"Admin Track",              icon:"📋",  color:"#7a4d00", levels:[
    {title:"Regional Manager",          salary:"₦1,200,000", badge:"🌍", benefits:"Super Full Benefits"},
    {title:"General Manager",           salary:"₦500,000",   badge:"🏆", benefits:"Full Benefits"},
    {title:"Operations Manager",        salary:"₦400,000",   badge:"💎", benefits:"Full Benefits"},
    {title:"Head of Admin",             salary:"₦350,000",   badge:"👑", benefits:"Perks"},
    {title:"Admin Manager",             salary:"₦300,000",   badge:"⭐", benefits:"Perks"},
    {title:"Senior Admin Officer",      salary:"₦250,000",   badge:"✨", benefits:"Basic"},
    {title:"Admin HR Officer",          salary:"₦150,000",   badge:"🌱", benefits:"Basic"},
    {title:"Assistant Human Resources", salary:"₦130,000",   badge:"📚", benefits:"Basic"},
  ]},
  hr:       { name:"Human Resources Track",    icon:"👥",  color:"#3a1a5c", levels:[
    {title:"Chief HR Officer", salary:"₦1,000,000", badge:"🌍", benefits:"Full Benefits"},
    {title:"Director of HR",   salary:"₦600,000",   badge:"🏆", benefits:"Full Benefits"},
    {title:"Head of HR",       salary:"₦400,000",   badge:"💎", benefits:"Full Benefits"},
    {title:"HR Manager",       salary:"₦350,000",   badge:"👑", benefits:"Full Benefits"},
    {title:"HR Supervisor",    salary:"₦250,000",   badge:"⭐", benefits:"Perks"},
    {title:"HR Officer",       salary:"₦200,000",   badge:"🌱", benefits:"Basic"},
    {title:"Assistant HR",     salary:"₦175,000",   badge:"📚", benefits:"Basic"},
  ]},
  pa:       { name:"PA & Assistants Track",    icon:"🗂",  color:"#8a2456", levels:[
    {title:"Chief of Staff",               salary:"₦700,000", badge:"🏆", benefits:"Full Benefits"},
    {title:"Senior Executive PA",          salary:"₦400,000", badge:"💎", benefits:"Perks"},
    {title:"Executive Personal Assistant", salary:"₦350,000", badge:"👑", benefits:"Perks"},
    {title:"Senior Personal Assistant",    salary:"₦200,000", badge:"⭐", benefits:"Basic"},
    {title:"Personal Assistant",           salary:"₦170,000", badge:"🌱", benefits:"Basic"},
    {title:"Admin Assistant",              salary:"₦150,000", badge:"📚", benefits:"Basic"},
  ]},
};

function buildCareerPaths(){
  const dbPaths = S.careerPaths;
  const trackKeys = Object.keys(OFFICIAL_TRACKS);
  const body = el("div");

  // Hero header
  body.appendChild(el("div",{style:"background:linear-gradient(135deg,#441930,#6a1040);color:#fff;border-radius:16px;padding:22px 20px;margin-bottom:18px;text-align:center;"},[
    el("div",{style:"font-size:10px;letter-spacing:4px;opacity:.65;margin-bottom:4px;text-transform:uppercase;"},"Official Career Pathway"),
    el("div",{style:"font-size:26px;font-weight:800;letter-spacing:2px;"},"TOUCH'D"),
    el("div",{style:"font-size:12px;opacity:.8;margin-top:3px;font-style:italic;color:#F3D6DC;"},"The Train of Excellence — Every Role. Every Level. One Standard."),
    el("div",{style:"display:inline-flex;align-items:center;gap:6px;background:rgba(255,255,255,.15);border-radius:20px;padding:7px 16px;margin-top:12px;font-size:11px;font-weight:700;"},[el("span",{},"📚"),el("span",{},"LOGIC Training Required at Every Level · Every Track · No Exceptions")]),
  ]));

  // Track tabs
  body.appendChild(el("div",{style:"display:flex;gap:6px;flex-wrap:wrap;margin-bottom:18px;"},
    trackKeys.map(k=>{
      const t=OFFICIAL_TRACKS[k], isActive=S.careerTrack===k;
      return el("button",{style:`border:2px solid ${isActive?t.color:"#e3c3d3"};background:${isActive?t.color:"#fff"};color:${isActive?"#fff":t.color};padding:8px 14px;border-radius:20px;font-size:12px;font-weight:700;cursor:pointer;`,onclick:()=>{S.careerTrack=k;S.careerEditId=null;S.careerAddingTrack=null;R();}},[el("span",{},t.icon)," ",el("span",{},t.name.split(" Track")[0].split(" & ")[0])]);
    })
  ));

  const officialTrack = OFFICIAL_TRACKS[S.careerTrack];
  const dbTrack = dbPaths && dbPaths[S.careerTrack];
  const color = officialTrack?.color||"#5c1233";
  if(!officialTrack){ body.appendChild(el("div",{class:"center-note"},"Track not found.")); return el("div",{class:"body"},body); }

  // Track header
  body.appendChild(el("div",{style:"display:flex;align-items:center;justify-content:space-between;flex-wrap:wrap;gap:10px;margin-bottom:16px;"},[
    el("div",{style:"display:flex;align-items:center;gap:12px;"},[
      el("div",{style:`width:44px;height:44px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;font-size:22px;flex-shrink:0;`},officialTrack.icon),
      el("div",{},[el("div",{style:`font-size:20px;font-weight:800;color:${color};`},officialTrack.name),el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},`${officialTrack.levels.length} levels · Up to ${officialTrack.levels[0].salary}`)]),
    ]),
    el("button",{style:`background:${color};color:#fff;border:none;padding:8px 14px;border-radius:8px;font-size:12px;font-weight:700;cursor:pointer;`,onclick:()=>{S.careerAddingTrack=S.careerAddingTrack===S.careerTrack?null:S.careerTrack;R();}},"+ Add Level"),
  ]));

  if(S.careerAddingTrack===S.careerTrack) body.appendChild(buildLevelForm({title:"",min:"",max:"",benefits:"",badge:""},"Add Level",color,async vals=>{try{await api(`/api/career-paths/${S.careerTrack}`,{method:"POST",body:JSON.stringify({title:vals.title,min_salary:vals.min,max_salary:vals.max||null,benefits:vals.benefits,badge:vals.badge})});S.careerAddingTrack=null;S.careerPaths=await api("/api/career-paths");R();}catch(e){S.error=e.message;R();}}));

  const levels = officialTrack.levels;
  const dbLevels = dbTrack?.levels||[];

  levels.forEach((lvl,idx)=>{
    const isTop=idx===0, isBot=idx===levels.length-1;
    const ratio=1-idx/(levels.length-1||1);
    const bg=hexToRgba(color,0.06+ratio*0.13);
    const border=hexToRgba(color,0.18+ratio*0.55);
    const levelNum=levels.length-idx;
    const dbLvl=dbLevels[idx]||null;
    const isEditing=dbLvl&&S.careerEditId===dbLvl.dbId;

    const card=el("div",{style:`background:${bg};border:2px solid ${border};border-radius:13px;padding:13px 16px;position:relative;`});
    if(isTop||isBot) card.appendChild(el("div",{style:`position:absolute;top:-10px;right:12px;background:${isTop?color:"#8a6b78"};color:#fff;font-size:9px;font-weight:800;padding:2px 9px;border-radius:10px;`},isTop?"TOP LEVEL":"ENTRY"));

    if(isEditing&&dbLvl){
      card.appendChild(el("div",{style:`font-size:11px;font-weight:700;color:${color};margin-bottom:8px;`},"Editing: "+lvl.title));
      card.appendChild(buildLevelForm({title:S.careerDraftTitle||lvl.title,min:S.careerDraftMin||"",max:S.careerDraftMax||"",benefits:S.careerDraftBenefits||lvl.benefits,badge:S.careerDraftBadge||lvl.badge},"Save",color,
        async vals=>{try{await api(`/api/career-paths/level/${dbLvl.dbId}`,{method:"PUT",body:JSON.stringify({title:vals.title,min_salary:vals.min,max_salary:vals.max||null,benefits:vals.benefits,badge:vals.badge})});S.careerEditId=null;S.careerPaths=await api("/api/career-paths");R();}catch(e){S.error=e.message;R();}},
        ()=>{S.careerEditId=null;R();}
      ));
    } else {
      card.appendChild(el("div",{style:"display:flex;align-items:center;gap:12px;"},[
        el("div",{style:`width:32px;height:32px;border-radius:50%;background:${color};display:flex;align-items:center;justify-content:center;flex-shrink:0;position:relative;`},[el("span",{style:"color:#fff;font-weight:800;font-size:12px;position:absolute;"},""+levelNum)]),
        el("span",{style:"font-size:22px;flex-shrink:0;"},lvl.badge),
        el("div",{style:"flex:1;min-width:0;"},[
          el("div",{style:`font-weight:800;font-size:14px;color:${color};`},lvl.title),
          el("div",{style:`font-weight:800;font-size:17px;color:${color};margin-top:2px;`},lvl.salary),
          el("div",{style:"display:flex;gap:6px;margin-top:5px;flex-wrap:wrap;"},[
            el("span",{style:`font-size:10px;background:${hexToRgba(color,.12)};color:${color};padding:2px 9px;border-radius:10px;font-weight:700;`},lvl.benefits),
            el("span",{style:"font-size:10px;background:#fff;border:1px solid #e3c3d3;color:#441930;padding:2px 9px;border-radius:10px;font-weight:700;"},"📚 LOGIC Training"),
          ]),
        ]),
        el("div",{style:"display:flex;flex-direction:column;gap:4px;flex-shrink:0;"},[
          ...(dbLvl?[
            el("button",{style:`background:${color};color:#fff;border:none;padding:5px 10px;border-radius:6px;font-size:11px;font-weight:700;cursor:pointer;`,onclick:()=>{S.careerEditId=dbLvl.dbId;S.careerDraftTitle=lvl.title;S.careerDraftMin=String(dbLvl.min||"");S.careerDraftMax=String(dbLvl.max||"");S.careerDraftBenefits=lvl.benefits;S.careerDraftBadge=lvl.badge||"";R();}},"✏ Edit"),
            ...(!isTop?[el("button",{style:"background:#f1e1ea;color:#5c1233;border:none;padding:5px 8px;border-radius:6px;font-size:11px;cursor:pointer;",onclick:async()=>{try{await api(`/api/career-paths/level/${dbLvl.dbId}/move`,{method:"PUT",body:JSON.stringify({direction:"up"})});S.careerPaths=await api("/api/career-paths");R();}catch(e){S.error=e.message;R();}}},"↑")]:[]),
            ...(!isBot?[el("button",{style:"background:#f1e1ea;color:#5c1233;border:none;padding:5px 8px;border-radius:6px;font-size:11px;cursor:pointer;",onclick:async()=>{try{await api(`/api/career-paths/level/${dbLvl.dbId}/move`,{method:"PUT",body:JSON.stringify({direction:"down"})});S.careerPaths=await api("/api/career-paths");R();}catch(e){S.error=e.message;R();}}},"↓")]:[]),
            el("button",{style:"background:#fdecea;color:#b23b3b;border:none;padding:5px 8px;border-radius:6px;font-size:11px;cursor:pointer;",onclick:async()=>{if(!confirm("Delete this level?"))return;try{await api(`/api/career-paths/level/${dbLvl.dbId}`,{method:"DELETE"});S.careerPaths=await api("/api/career-paths");R();}catch(e){S.error=e.message;R();}}},"🗑"),
          ]:[]),
        ]),
      ]));
    }

    body.appendChild(card);
    if(!isBot) body.appendChild(el("div",{style:"display:flex;justify-content:center;height:20px;align-items:center;"},[el("div",{style:`width:2px;height:100%;background:${border};position:relative;`},[el("div",{style:`position:absolute;bottom:-2px;left:50%;transform:translateX(-50%);width:0;height:0;border-left:5px solid transparent;border-right:5px solid transparent;border-top:7px solid ${border};`})])]));
  });

  body.appendChild(el("div",{style:`margin-top:18px;background:#fff;border-radius:12px;padding:13px 15px;border-left:4px solid ${color};font-size:12px;color:#8a6b78;line-height:1.6;`},[el("strong",{style:`color:${color};`},"The TOUCH'D Promotion Principle: "),el("span",{},"You are promoted because you are already performing at the next level — not because time has passed. All promotions require admin sign-off and LOGIC Training completion.")]));

  return el("div",{class:"body"},body);
}

function renderCareerTrack(container, track, meta, trackKey){
  if(!track||!meta||!container){ if(container) container.appendChild(el("div",{class:"center-note"},"No career data.")); return; }
  if(!track.levels||!track.levels.length){ container.appendChild(el("div",{class:"center-note"},"No levels defined yet.")); return; }
}


function buildLevelForm(vals, saveLabel, color, onSave, onCancel){
  const wrap = el("div",{style:"background:#fff;border-radius:10px;padding:14px;margin-bottom:12px;border:1px dashed "+color+";"});
  const titleIn=el("input",{placeholder:"Level title (e.g. Senior Stylist)",value:vals.title||"",style:"margin-bottom:8px;"});
  const minIn=el("input",{type:"number",min:"0",placeholder:"Min salary (₦)",value:vals.min||"",style:"margin-bottom:8px;"});
  const maxIn=el("input",{type:"number",min:"0",placeholder:"Max salary (₦) — leave blank if fixed",value:vals.max||"",style:"margin-bottom:8px;"});
  const benIn=el("input",{placeholder:"Benefits (e.g. Full Benefits, + Commission)",value:vals.benefits||"",style:"margin-bottom:8px;"});
  const badgeIn=el("input",{placeholder:"Badge emoji (e.g. ⭐ 👑 💎 🏆)",value:vals.badge||"",style:"margin-bottom:10px;"});

  wrap.appendChild(el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:8px;"},[
    el("div",{},[el("label",{},"Title"),titleIn]),
    el("div",{},[el("label",{},"Badge Emoji"),badgeIn]),
    el("div",{},[el("label",{},"Min Salary (₦)"),minIn]),
    el("div",{},[el("label",{},"Max Salary (₦) — optional"),maxIn]),
    el("div",{style:"grid-column:span 2;"},[el("label",{},"Benefits / Package"),benIn]),
  ]));

  // Live salary preview
  const preview=el("div",{style:"font-size:12px;color:"+color+";margin-bottom:10px;font-weight:700;"});
  const updatePreview=()=>{
    const mn=Number(minIn.value)||0, mx=Number(maxIn.value)||0;
    preview.textContent=mn>0?(mx>0?`₦${mn.toLocaleString()} – ₦${mx.toLocaleString()}`:`₦${mn.toLocaleString()}`):"";
  };
  minIn.addEventListener("input",updatePreview); maxIn.addEventListener("input",updatePreview);
  wrap.appendChild(preview);

  const btns=el("div",{style:"display:flex;gap:8px;flex-wrap:wrap;"});
  btns.appendChild(el("button",{style:`background:${color};color:#fff;border:none;padding:9px 18px;border-radius:8px;font-size:13px;font-weight:700;cursor:pointer;`,onclick:async()=>{
    if(!titleIn.value.trim()){S.error="Enter a title.";R();return;}
    await onSave({title:titleIn.value.trim(),min:Number(minIn.value)||0,max:Number(maxIn.value)||null,benefits:benIn.value.trim(),badge:badgeIn.value.trim()});
  }},saveLabel));
  if(onCancel) btns.appendChild(el("button",{style:"background:transparent;color:#8a6b78;border:1px solid #e3c3d3;padding:9px 16px;border-radius:8px;font-size:13px;cursor:pointer;",onclick:onCancel},"Cancel"));
  wrap.appendChild(btns);
  return wrap;
}

function hexToRgba(hex, alpha){
  const r=parseInt(hex.slice(1,3),16), g=parseInt(hex.slice(3,5),16), b=parseInt(hex.slice(5,7),16);
  return `rgba(${r},${g},${b},${alpha})`;
}

/* ══════════════════════════════════════════════════════════
   ROLE UPDATE MODAL
══════════════════════════════════════════════════════════ */
function buildRoleUpdateModal(){
  const staff = S.staffList.find(s=>s.id===S.roleUpdateId);
  if(!staff) return el("div");
  const overlay=el("div",{class:"modal-overlay",onclick:e=>{if(e.target===overlay){S.roleUpdateId=null;R();}}});
  const modal=el("div",{class:"modal",style:"max-width:440px;"});

  modal.appendChild(el("button",{class:"modal-close",onclick:()=>{S.roleUpdateId=null;R();}},"✕"));
  modal.appendChild(el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;margin-bottom:4px;"},"Update Role"));
  modal.appendChild(el("div",{style:"font-size:13px;color:#8a6b78;margin-bottom:20px;"},staff.name+" — current: "+staff.roleLabel));

  // Group roles by category for clarity
  const grouped={};
  if(S.roles){
    Object.entries(S.roles).forEach(([key,r])=>{
      grouped[r.group]=grouped[r.group]||[];
      grouped[r.group].push({key,label:r.label});
    });
  }

  Object.entries(grouped).forEach(([grp,roles])=>{
    modal.appendChild(el("div",{class:"section-title",style:"margin-top:12px;"},grp));
    roles.forEach(({key,label})=>{
      const isCurrent=staff.role===key;
      const isSelected=S.roleUpdateValue===key||(S.roleUpdateValue===""&&isCurrent);
      const btn=el("div",{
        style:`display:flex;align-items:center;gap:10px;padding:10px 14px;border-radius:10px;cursor:pointer;margin-bottom:6px;border:2px solid ${isSelected?"#5c1233":"#f1e1ea"};background:${isSelected?"#fbf0f5":"#fff"};`,
        onclick:()=>{S.roleUpdateValue=key;R();}
      },[
        el("div",{style:`width:16px;height:16px;border-radius:50%;border:2px solid ${isSelected?"#5c1233":"#e3c3d3"};background:${isSelected?"#5c1233":"transparent"};flex-shrink:0;`}),
        el("div",{},[
          el("div",{style:`font-weight:${isSelected?"800":"600"};font-size:13px;color:${isSelected?"#5c1233":"#2b1620"};`},label),
          ...(isCurrent?[el("span",{style:"font-size:10px;background:#f1e1ea;color:#5c1233;padding:1px 7px;border-radius:8px;font-weight:700;margin-left:4px;"},"CURRENT")]:[]),
        ]),
      ]);
      modal.appendChild(btn);
    });
  });

  const selectedRole=S.roleUpdateValue||staff.role;
  const selectedLabel=S.roles?.[selectedRole]?.label||"";
  const isChanged=selectedRole!==staff.role;

  modal.appendChild(el("div",{style:"margin-top:20px;padding-top:16px;border-top:1px solid #f1e1ea;display:flex;gap:10px;flex-wrap:wrap;align-items:center;"},[
    el("button",{
      class:"primary-btn",
      style:`opacity:${isChanged?"1":"0.5"};`,
      onclick:async()=>{
        if(!isChanged) return;
        if(!confirm(`Change ${staff.name}'s role to "${selectedLabel}"?\n\nNote: This does not affect their past scores but will update their KPI pillars going forward.`)) return;
        try{
          await api(`/api/staff/${staff.id}`,{method:"PUT",body:JSON.stringify({role:selectedRole})});
          S.roleUpdateId=null; S.roleUpdateValue="";
          await loadAdmin();
          S.error=`✅ ${staff.name}'s role updated to ${selectedLabel}.`;
          R();
        }catch(e){S.error=e.message;R();}
      }
    },isChanged?`Save — ${selectedLabel}`:"Select a new role"),
    el("button",{class:"ghost-btn",onclick:()=>{S.roleUpdateId=null;R();}},"Cancel"),
  ]));

  overlay.appendChild(modal);
  return overlay;
}

/* ══════════════════════════════════════════════════════════
   STAFF PROFILE MODAL
══════════════════════════════════════════════════════════ */
function buildProfileModal(){
  const overlay=el("div",{class:"modal-overlay",onclick:e=>{if(e.target===overlay){S.profileStaffId=null;S.profileData=null;R();}}});
  const modal=el("div",{class:"modal"});
  const closeBtn=el("button",{class:"modal-close",onclick:()=>{S.profileStaffId=null;S.profileData=null;R();}},"✕");
  modal.appendChild(closeBtn);
  if(S.profileLoading){modal.appendChild(el("div",{class:"center-note"},"Loading profile..."));overlay.appendChild(modal);return overlay;}
  const d=S.profileData;
  if(!d){modal.appendChild(el("div",{class:"center-note"},"No profile data."));overlay.appendChild(modal);return overlay;}
  const {staff,monthlyHistory,activePip,pipCheckins,coaching,attSummary,targets,promotion,curAgg}=d;
  const isS=staff.group==="Stylist";

  // Header
  modal.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:12px;margin-bottom:16px;"},[
    el("div",{},[el("div",{style:"font-size:22px;font-weight:800;color:#5c1233;"},staff.name),el("div",{style:"font-size:13px;color:#8a6b78;margin-top:3px;"},staff.roleLabel),...(activePip?[el("span",{class:"status-chip active",style:"margin-top:6px;display:inline-block;"},"⚠ Active PIP")]:[]),...(promotion?[el("div",{class:"promo-box",style:"margin-top:8px;margin-bottom:0;"},`🏆 Ready for ${promotion.nextLabel}`)]:[])]),
    ...(curAgg?[el("div",{style:"text-align:center;"},[el("div",{style:`font-size:28px;font-weight:800;color:${scoreCol(curAgg.avgScore||0)};`},`${curAgg.avgScore||0}%`),el("div",{style:"font-size:11px;color:#8a6b78;"},`Avg this month`)])]:[]  ),
  ]));

  // Trend chart
  modal.appendChild(el("div",{class:"section-title"},"Score Trend — Last 6 Months"));
  modal.appendChild(buildTrendChart(monthlyHistory));

  // Current month stats
  if(curAgg){
    modal.appendChild(el("div",{class:"section-title"},"This Month at a Glance"));
    modal.appendChild(el("div",{class:"stat-grid"},[
      sbox("Avg Score",`${curAgg.avgScore||0}%`,"purple"),
      sbox("Days In",""+curAgg.days,"purple"),
      sbox("Overtime",fmtOT(curAgg.totalOT),"amber"),
      ...(isS?[sbox("Revenue","₦"+fmtN(curAgg.totalRevenue),"purple"),sbox("Clients",""+curAgg.totalClients,"purple"),sbox("Wigs",""+curAgg.totalWigs,"purple"),sbox("Rebooking",fmtPct(curAgg.rebookingRate),"green"),sbox("No-show Rate",fmtPct(curAgg.noShowRate),curAgg.noShowRate>10?"red":"green")]:[]),
      sbox("Complaints",""+curAgg.totalComplaints,curAgg.totalComplaints?"red":"green"),
    ]));
  }

  // Attendance summary
  modal.appendChild(el("div",{class:"section-title"},"Attendance This Month"));
  modal.appendChild(el("div",{class:"stat-grid"},[
    sbox("Days Logged",""+attSummary.total,"purple"),
    sbox("Late",""+attSummary.late,attSummary.late?"amber":"green"),
    sbox("Absent",""+attSummary.absent,attSummary.absent?"red":"green"),
    sbox("Excused",""+attSummary.excused,"grey"),
  ]));

  // Active PIP
  if(activePip){
    modal.appendChild(el("div",{class:"section-title"},"Active Performance Improvement Plan"));
    modal.appendChild(el("div",{class:"card-sm",style:"background:#fff4e0;border:1.5px solid #f5d97a;"},[
      el("div",{style:"font-weight:700;color:#7a4d00;margin-bottom:6px;"},`Started: ${activePip.start_date}`),
      el("p",{style:"font-size:13px;color:#7a4d00;"},activePip.reason),
      el("div",{class:"section-title",style:"color:#7a4d00;"},"Recent Check-ins"),
      ...(pipCheckins.length?pipCheckins.map(c=>el("div",{style:"padding:6px 0;border-bottom:1px solid #f5d97a;font-size:13px;"},[el("span",{style:"color:#8a6b78;"},c.date+" — "),el("span",{},c.note),...(c.score!=null?[el("span",{style:"font-weight:700;color:#5c1233;margin-left:8px;"},c.score+"%")]:[])])):[el("div",{style:"font-size:13px;color:#a9899a;"},"No check-ins yet.")]),
      // Add check-in
      el("div",{style:"margin-top:10px;"},[
        ...(!S.showPipCheckin?[el("button",{class:"sm-btn",onclick:()=>{S.showPipCheckin=true;R();}},"+ Add Check-in")]:[
          el("textarea",{placeholder:"Check-in note...",value:S.profilePipCheckinNote,onchange:e=>S.profilePipCheckinNote=e.target.value}),
          el("div",{style:"display:flex;gap:8px;align-items:center;"},[
            el("input",{type:"number",placeholder:"Score (optional)",value:S.profilePipCheckinScore,style:"width:120px;margin-bottom:0;",onchange:e=>S.profilePipCheckinScore=e.target.value}),
            el("button",{class:"primary-btn",onclick:async()=>{
              if(!S.profilePipCheckinNote.trim()) return;
              try{await api(`/api/pip/${activePip.id}/checkin`,{method:"POST",body:JSON.stringify({note:S.profilePipCheckinNote,score:S.profilePipCheckinScore||null})});S.profilePipCheckinNote="";S.profilePipCheckinScore="";S.showPipCheckin=false;await loadProfile(staff.id);}catch(e){S.error=e.message;R();}
            }},"Save"),
            el("button",{class:"ghost-btn",onclick:()=>{S.showPipCheckin=false;R();}},"Cancel"),
          ]),
        ]),
      ]),
      // PIP status change
      el("div",{style:"display:flex;gap:8px;margin-top:10px;flex-wrap:wrap;"},[
        el("button",{class:"secondary-btn",style:"background:#eaf6f0;color:#1b5e3a;",onclick:async()=>{if(!confirm("Mark this PIP as Passed?"))return;try{await api(`/api/pip/${activePip.id}`,{method:"PUT",body:JSON.stringify({status:"passed",outcome_note:"Passed PIP"})});await loadProfile(staff.id);}catch(e){S.error=e.message;R();}}},  "✓ Mark Passed"),
        el("button",{class:"secondary-btn",style:"background:#f0f4ff;color:#1a3a7a;",onclick:async()=>{if(!confirm("Extend this PIP?"))return;try{await api(`/api/pip/${activePip.id}`,{method:"PUT",body:JSON.stringify({status:"extended"})});await loadProfile(staff.id);}catch(e){S.error=e.message;R();}}},"Extend PIP"),
        el("button",{class:"danger-btn",onclick:async()=>{if(!confirm("Mark as Failed? This will trigger formal review."))return;try{await api(`/api/pip/${activePip.id}`,{method:"PUT",body:JSON.stringify({status:"failed"})});await loadProfile(staff.id);}catch(e){S.error=e.message;R();}}},"✗ Mark Failed"),
      ]),
    ]));
  }

  // Coaching notes
  modal.appendChild(el("div",{class:"section-title"},"Coaching Notes"));
  const coachingWrap=el("div");
  if(coaching.length){
    coaching.slice(0,5).forEach(n=>{
      coachingWrap.appendChild(el("div",{class:"coaching-item"},[
        el("span",{class:`coaching-type ${n.type}`},n.type.charAt(0).toUpperCase()+n.type.slice(1)),
        el("div",{style:"font-size:13px;color:#3a2530;margin-top:4px;line-height:1.5;"},n.note),
        el("div",{style:"font-size:11px;color:#b99aaa;margin-top:4px;"},`${n.date} · ${n.created_by}`),
      ]));
    });
  } else { coachingWrap.appendChild(el("div",{style:"font-size:13px;color:#b99aaa;"},"No coaching notes yet.")); }
  modal.appendChild(coachingWrap);

  // Add coaching note
  const noteArea=el("textarea",{placeholder:"Add coaching note...",value:S.profileCoachingNote,onchange:e=>S.profileCoachingNote=e.target.value,style:"margin-top:10px;"});
  const typeSelect=el("select",{value:S.profileCoachingType,onchange:e=>S.profileCoachingType=e.target.value,style:"margin-bottom:0;"},["general","praise","concern","pip","promotion"].map(t=>el("option",{value:t},t.charAt(0).toUpperCase()+t.slice(1))));
  modal.appendChild(el("div",{style:"display:flex;gap:8px;align-items:flex-start;margin-top:6px;"},[
    el("div",{style:"flex:1;"},[noteArea]),
    el("div",{style:"display:flex;flex-direction:column;gap:6px;"},[typeSelect,el("button",{class:"primary-btn",onclick:async()=>{
      if(!S.profileCoachingNote.trim()) return;
      try{await api(`/api/staff/${staff.id}/coaching`,{method:"POST",body:JSON.stringify({note:S.profileCoachingNote,type:S.profileCoachingType})});S.profileCoachingNote="";await loadProfile(staff.id);}catch(e){S.error=e.message;R();}
    }},"Add Note")]),
  ]));

  // Start date & tenure
  if(staff.startDate||true){
    modal.appendChild(el("div",{class:"section-title"},"Employment"));
    modal.appendChild(el("div",{class:"stat-grid",style:"margin-bottom:4px;"},[
      sbox("Start Date",staff.startDate?new Date(staff.startDate).toLocaleDateString("en-GB",{day:"numeric",month:"long",year:"numeric"}):"Not set","purple"),
      sbox("Time at TOUCH'D",staff.tenure?.display||"—","purple"),
      sbox("Total Months",staff.tenure?.totalMonths!=null?`${staff.tenure.totalMonths} months`:"—","grey"),
    ]));
  }

  // Role update shortcut
  modal.appendChild(el("div",{class:"section-title"},"Current Role & Level"));
  modal.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;background:#fbf6f8;border-radius:10px;padding:12px 14px;margin-bottom:4px;"},[
    el("div",{},[
      el("div",{style:"font-weight:700;font-size:14px;color:#5c1233;"},staff.roleLabel),
      el("div",{style:"font-size:12px;color:#8a6b78;margin-top:2px;"},staff.group),
    ]),
    el("button",{class:"sm-btn",style:"background:#f0f4ff;color:#1a3a7a;flex-shrink:0;",onclick:()=>{S.roleUpdateId=staff.id;S.roleUpdateValue=staff.role;R();}},"Change Role"),
  ]));

  // AI Coaching
  modal.appendChild(el("div",{class:"section-title"},"AI Coaching Suggestions"));
  modal.appendChild(buildAISuggestionsPanel(staff.id));

  // Start PIP
  if(!activePip){
    modal.appendChild(el("div",{class:"section-title"},"Performance Improvement Plan"));
    const reasonArea=el("textarea",{placeholder:"Reason for PIP...",value:S.profilePipReason,onchange:e=>S.profilePipReason=e.target.value,style:"margin-bottom:8px;"});
    const pipDate=el("input",{type:"date",value:S.profilePipDate||todayStr(),onchange:e=>S.profilePipDate=e.target.value,style:"margin-bottom:8px;"});
    modal.appendChild(el("div",{},[reasonArea,pipDate,el("button",{class:"danger-btn",onclick:async()=>{
      if(!S.profilePipReason.trim()){S.error="Enter a reason for the PIP.";return;}
      if(!confirm(`Start a PIP for ${staff.name}?`)) return;
      try{await api(`/api/staff/${staff.id}/pip`,{method:"POST",body:JSON.stringify({reason:S.profilePipReason,start_date:S.profilePipDate||todayStr()})});S.profilePipReason="";await loadProfile(staff.id);}catch(e){S.error=e.message;R();}
    }},"Start PIP")]));
  }

  overlay.appendChild(modal);
  return overlay;
}

/* ── TREND CHART ─────────────────────────────────────────── */
function buildTrendChart(history){
  const hasData=history.some(h=>h.score!=null||h.dailyAvg!=null);
  if(!hasData) return el("div",{style:"font-size:13px;color:#b99aaa;padding:12px 0;"},"No score history yet. Scores will appear here once monthly or daily data is entered.");
  const W=560, H=110, PAD=30, bottom=30;
  const vals=history.map(h=>h.score??h.dailyAvg);
  const validVals=vals.filter(v=>v!=null);
  const minV=Math.max(0,Math.min(...validVals)-10), maxV=Math.min(100,Math.max(...validVals)+10);
  const xStep=(W-PAD*2)/(history.length-1||1);
  const yPos=v=>PAD+(H-PAD)*(1-(v-minV)/(maxV-minV||1));

  const svg=svgEl("svg",{viewBox:`0 0 ${W} ${H+bottom}`,style:"width:100%;max-width:560px;"});
  // Grid lines
  [60,70,80,90].forEach(g=>{
    if(g<minV||g>maxV) return;
    const y=yPos(g);
    const line=svgEl("line",{x1:PAD,y1:y,x2:W-PAD,y2:y,stroke:"#f1e1ea","stroke-dasharray":"4,4"});
    svg.appendChild(line);
    const lbl=svgEl("text",{x:2,y:y+4,"font-size":"9","fill":"#b99aaa","text-anchor":"start"}); lbl.textContent=g+"%"; svg.appendChild(lbl);
  });
  // Path
  const pts=history.map((h,i)=>{const v=h.score??h.dailyAvg; return v!=null?`${i===0||history.slice(0,i).every(x=>x.score==null&&x.dailyAvg==null)?"M":"L"}${PAD+i*xStep},${yPos(v)}`:null;}).filter(Boolean);
  if(pts.length){
    const path=svgEl("path",{d:pts.join(" "),fill:"none",stroke:"#5c1233","stroke-width":"2.5","stroke-linecap":"round","stroke-linejoin":"round"});
    svg.appendChild(path);
    // Fill area
    const firstPt=pts[0].replace("M","").replace("L","").trim().split(",");
    const lastPt=pts[pts.length-1].replace("M","").replace("L","").trim().split(",");
    const fill=svgEl("path",{d:`${pts.join(" ")} L${lastPt[0]},${H+PAD} L${firstPt[0]},${H+PAD} Z`,fill:"rgba(92,18,51,0.06)"});
    svg.appendChild(fill);
  }
  // Dots + month labels
  history.forEach((h,i)=>{
    const v=h.score??h.dailyAvg; const x=PAD+i*xStep;
    if(v!=null){
      const c=svgEl("circle",{cx:x,cy:yPos(v),r:"5",fill:scoreCol(v),stroke:"#fff","stroke-width":"2"});
      svg.appendChild(c);
      const vt=svgEl("text",{x,y:yPos(v)-8,"font-size":"9","fill":scoreCol(v),"text-anchor":"middle","font-weight":"700"}); vt.textContent=v+"%"; svg.appendChild(vt);
    }
    const mt=svgEl("text",{x,y:H+bottom-4,"font-size":"9","fill":"#8a6b78","text-anchor":"middle"}); mt.textContent=fmtMonth(h.month); svg.appendChild(mt);
  });
  return el("div",{class:"trend-wrap"},svg);
}

/* ══════════════════════════════════════════════════════════
   ADMIN CONTAINER
══════════════════════════════════════════════════════════ */
function buildAdmin(){
  const pb=S.promotions.length?` (${S.promotions.length})`:"";
  const isFounder=S.session?.adminRole==="founder";
  const msgBadge=S.adminMsgUnread>0?` (${S.adminMsgUnread})`:"";
  const tabDefs=[
    ["founder","🏠 Founder"],["team","👥 Team"],["daily","📅 Daily"],
    ["monthly","📊 Monthly"],["promotions","🏆 Promos"+pb],["career","🪜 Career"],["payroll","💰 Payroll"],
    ["management","📋 Mgmt"],["inbox","✉ Inbox"+msgBadge],["inventory","📦 Inventory"],["reviews","⭐ Reviews"],["reports","📄 Reports"],
    ...(isFounder?[["settings","⚙️ Settings"]]:[]),
  ];
  const navTabs=tabDefs.map(([key,lbl])=>el("button",{class:"nav-tab"+(S.adminTab===key?" active":""),onclick:()=>{ S.adminTab=key; S.error="";
    if(key==="founder"&&!S.founderData){loadFounder();}
    else if(key==="payroll"){loadPayroll().then(R);}
    else if(key==="management"){
      if(S.mgmtTab==="pips")loadPips().then(R);
      else if(S.mgmtTab==="complaints")loadComplaints().then(R);
      else if(S.mgmtTab==="attendance")loadAttendance().then(R);
      else R();
    } else if(key==="settings"){loadAdminUsers().then(R);}
    else if(key==="inventory"){Promise.all([loadInventory(),loadInventoryRequests()]).then(R);}
    else R();
  }},lbl));

  const tabFn={founder:buildFounderDash,team:buildTeam,daily:buildDailyEntry,monthly:buildMonthly,promotions:buildPromotions,career:buildCareerPaths,payroll:buildPayroll,management:buildManagement,inbox:buildAdminInbox,inventory:buildInventory,reviews:buildReviews,reports:buildReports,settings:buildSettings};
  const content=(tabFn[S.adminTab]||buildFounderDash)();
  return el("div",{},[el("div",{class:"nav"},navTabs),content]);
}

/* ── FOUNDER DASHBOARD ──────────────────────────────────── */

function tlCard(lbl,val,sub,status,trend){ const cls={g:"g",a:"a",r:"r"}[status]||"a"; return el("div",{class:`tl-card ${cls}`},[el("div",{class:"tl-dot"},status==="g"?"🟢":status==="r"?"🔴":"🟡"),el("div",{class:"tl-lbl"},lbl),el("div",{class:"tl-val"},val),el("div",{class:"tl-sub"},sub),...(trend?[el("div",{class:"tl-sub",style:"margin-top:4px;"},trend)]:[])],); }
function cmpBox(lbl,thisV,prevV,thisN,prevN,higherBetter=true){ const d=thisN!=null&&prevN!=null?(((thisN-prevN)/Math.max(prevN,1))*100).toFixed(1):null; const up=d!=null&&Number(d)>0; const cls=d==null?"":up?(higherBetter?"t-up":"t-dn"):(higherBetter?"t-dn":"t-up"); return el("div",{class:"compare-box"},[el("div",{class:"compare-lbl"},lbl),el("div",{class:"compare-main"},thisV),el("div",{class:"compare-prev"},"vs "+prevV),d!=null?el("div",{class:`compare-trend ${cls}`},`${up?"+":""}${d}% vs last week`):null]); }

/* ── TEAM OVERVIEW ──────────────────────────────────────── */
function buildTeam(){
  const body=el("div",{class:"body"});
  if(!S.staffList.length){body.appendChild(el("div",{class:"center-note"},"No staff yet. Go to Daily Entry to add team members."));return body;}
  const hdr=el("div",{style:"display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px;"});
  hdr.appendChild(el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},`Team Overview — ${S.month}`));
  const mp=el("input",{type:"month",value:S.month,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;"});
  mp.addEventListener("change",async e=>{S.month=e.target.value;await loadAdmin();R();});
  hdr.appendChild(mp); body.appendChild(hdr);
  const grouped={}; S.staffList.forEach(s=>{grouped[s.group]=grouped[s.group]||[];grouped[s.group].push(s);});
  Object.entries(grouped).forEach(([grp,list])=>{
    body.appendChild(el("div",{class:"card",style:"margin-bottom:16px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},grp),
      el("div",{class:"staff-table-wrap"},el("table",{},[
        el("thead",{},el("tr",{},[el("th",{},"Name"),el("th",{},"Role"),el("th",{},"Today"),el("th",{},"Week Avg"),el("th",{},"Month Avg"),el("th",{},"Revenue"),el("th",{},"Rebooking"),el("th",{},"Clients"),el("th",{},""),])),
        el("tbody",{},list.map(s=>el("tr",{},[
          el("td",{},el("button",{style:"background:none;border:none;font-weight:700;color:#5c1233;cursor:pointer;font-size:13px;text-align:left;padding:0;",onclick:async()=>{S.profileStaffId=s.id;S.profileData=null;await loadProfile(s.id);}},s.name+(s.promotionReady?" 🏆":"")+(s.activePip?" ⚠":""))),
          el("td",{style:"font-size:11px;color:#8a6b78;"},s.roleLabel),
          el("td",{},s.todayScore!=null?scoreChip(s.todayScore):"—"),
          el("td",{},s.weekAvg!=null?scoreChip(s.weekAvg):"—"),
          el("td",{},s.monthAvg!=null?scoreChip(s.monthAvg):"—"),
          el("td",{style:"font-size:12px;"},s.group==="Stylist"?"₦"+fmtN(s.monthRevenue):"—"),
          el("td",{style:"font-size:12px;"},s.monthRebooking!=null?fmtPct(s.monthRebooking):"—"),
          el("td",{style:"font-size:12px;"},String(s.monthClients||"—")),
          el("td",{style:"display:flex;gap:6px;"},[
            el("button",{class:"sm-btn",onclick:async()=>{S.profileStaffId=s.id;await loadProfile(s.id);}},"View"),
            el("button",{class:"sm-btn",style:"background:#f0f4ff;color:#1a3a7a;",onclick:()=>{S.roleUpdateId=s.id;S.roleUpdateValue=s.role;R();}},"Role"),
          ]),
        ]))),
      ])),
    ]));
  });
  return body;
}

/* ── DAILY ENTRY ────────────────────────────────────────── */
function buildDailyEntry(){
  const sel=S.staffList.find(s=>s.id==S.dailyStaffId);
  const cfg=sel&&S.roles?S.roles[sel.role]:null;
  const isS=sel?.group==="Stylist", isCX=sel?.group==="Client Experience";
  // Computed score from pillars
  let computedScore=S.dailyScore;
  if(cfg&&S.dailyPillarScores&&Object.keys(S.dailyPillarScores).length){
    let pct=0;
    cfg.pillars.forEach(p=>{ const v=S.dailyPillarScores[p.key]??0; pct+=(v/5)*p.weight; });
    computedScore=Math.round(pct*10)/10;
  }
  const scoreCol2=scoreCol(computedScore);

  return el("div",{},[el("div",{class:"body"},[
    el("div",{class:"section-title",style:"margin-top:0;font-size:14px;"},"Daily Score Entry"),
    el("div",{class:"card"},[
      el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:12px;margin-bottom:4px;"},[
        el("div",{},[el("label",{},"Team Member"),el("select",{value:S.dailyStaffId,onchange:e=>{S.dailyStaffId=e.target.value;S.dailyPillarScores={};R();}},[el("option",{value:""},"— select —"),...S.staffList.map(s=>el("option",{value:s.id},s.name))])]),
        el("div",{},[el("label",{},"Date"),el("input",{type:"date",value:S.dailyDate,onchange:e=>S.dailyDate=e.target.value})]),
      ]),

      // PILLAR GRADING (full KPI breakdown)
      ...(cfg?[
        el("div",{class:"form-section"},[
          el("div",{class:"form-section-title"},"KPI Pillar Grading"),
          el("div",{style:"background:#fbf6f8;border-radius:10px;padding:12px;margin-bottom:12px;display:flex;justify-content:space-between;align-items:center;"},[
            el("div",{style:"font-size:12px;color:#8a6b78;"},"Computed Score"),
            el("div",{style:`font-size:28px;font-weight:800;color:${scoreCol2};`},`${computedScore}%`),
            el("span",{class:"rating-pill",style:`background:${scoreCol2};font-size:11px;`},ratingLbl(computedScore)),
          ]),
          ...cfg.pillars.map(p=>{
            const v=S.dailyPillarScores?.[p.key]??3;
            const vs=el("span",{class:"range-val"},`${v}/5`);
            const rn=el("input",{type:"range",min:"0",max:"5",step:"0.5",value:v,oninput:e=>{
              S.dailyPillarScores=S.dailyPillarScores||{};
              S.dailyPillarScores[p.key]=parseFloat(e.target.value);
              vs.textContent=`${e.target.value}/5`;
              // Update computed score live
              let pct=0;
              cfg.pillars.forEach(pp=>{ const vv=S.dailyPillarScores?.[pp.key]??3; pct+=(vv/5)*pp.weight; });
              const computed=Math.round(pct*10)/10;
              const scoreDisplay=document.getElementById("daily-computed-score");
              if(scoreDisplay){ scoreDisplay.textContent=computed+"%"; scoreDisplay.style.color=scoreCol(computed); }
            }});
            return el("div",{class:"range-row"},[el("label",{},`${p.name} (${p.weight}%)`),rn,vs]);
          }),
        ]),
      ]:[
        el("div",{class:"form-section"},[
          el("div",{class:"form-section-title"},"Performance Score"),
          el("div",{class:"range-row"},[
            el("label",{},"Daily Score"),
            el("input",{type:"range",min:"0",max:"100",step:"1",value:S.dailyScore,oninput:e=>{S.dailyScore=Number(e.target.value);document.getElementById("daily-score-val").textContent=S.dailyScore+"%";}}),
            el("span",{id:"daily-score-val",class:"range-val"},S.dailyScore+"%"),
          ]),
        ]),
      ]),

      el("div",{class:"form-section"},[
        el("div",{class:"form-section-title"},"Overtime"),
        el("div",{class:"range-row"},[
          el("label",{},"Overtime"),
          el("input",{type:"range",min:"0",max:"600",step:"15",value:S.dailyOT,oninput:e=>{S.dailyOT=Number(e.target.value);document.getElementById("daily-ot-val").textContent=fmtOT(S.dailyOT);}}),
          el("span",{id:"daily-ot-val",class:"range-val"},fmtOT(S.dailyOT)),
        ]),
      ]),

      ...(isS?[el("div",{class:"form-section"},[el("div",{class:"form-section-title"},"Revenue & Clients"),el("div",{class:"num-grid"},[nf("Revenue (₦)","dailyRevenue"),nf("Clients Served","dailyClients"),nf("New Clients","dailyNewClients"),nf("Returning Clients","dailyReturning"),nf("Rebooked","dailyRebooked"),nf("No-Shows","dailyNoShows"),nf("Retail Sales (₦)","dailyRetail"),nf("Wigs Added","dailyWigs"),nf("Redos","dailyRedos"),nf("Photos Taken","dailyPhotos")])])]:[]),
      ...(isCX?[el("div",{class:"form-section"},[el("div",{class:"form-section-title"},"CX Metrics"),el("div",{class:"num-grid"},[nf("Inquiries Received","dailyInquiries"),nf("Bookings Converted","dailyConverted"),nf("Reviews Received","dailyReviews"),nf("Avg Review Score (1–5)","dailyReviewAvg",true)])])]:[]),
      el("div",{class:"form-section"},[el("div",{class:"form-section-title"},"General"),el("div",{class:"num-grid"},[nf("Complaints","dailyComplaints")]),el("label",{},"Daily Note"),el("textarea",{placeholder:"Any notes about today's performance...",value:S.dailyNote,onchange:e=>S.dailyNote=e.target.value})]),

      el("button",{class:"primary-btn",onclick:async()=>{
        S.error=""; if(!S.dailyStaffId){S.error="Select a team member.";R();return;}
        const useScore=cfg&&S.dailyPillarScores&&Object.keys(S.dailyPillarScores).length?computedScore:S.dailyScore;
        try{
          await api(`/api/staff/${S.dailyStaffId}/daily`,{method:"PUT",body:JSON.stringify({
            date:S.dailyDate,score:useScore,
            scores_json:cfg&&S.dailyPillarScores?S.dailyPillarScores:undefined,
            overtime_minutes:S.dailyOT,revenue:S.dailyRevenue,clients_served:S.dailyClients,
            new_clients:S.dailyNewClients,returning_clients:S.dailyReturning,
            clients_rebooked:S.dailyRebooked,no_shows:S.dailyNoShows,retail_sales:S.dailyRetail,
            wigs_added:S.dailyWigs,redos:S.dailyRedos,photos_taken:S.dailyPhotos,
            inquiries:S.dailyInquiries,inquiries_converted:S.dailyConverted,
            reviews_received:S.dailyReviews,review_score_avg:S.dailyReviewAvg,
            complaints:S.dailyComplaints,note:S.dailyNote,
          })});
          S.dailyRevenue=0;S.dailyClients=0;S.dailyNewClients=0;S.dailyReturning=0;S.dailyRebooked=0;
          S.dailyNoShows=0;S.dailyRetail=0;S.dailyWigs=0;S.dailyRedos=0;S.dailyPhotos=0;
          S.dailyInquiries=0;S.dailyConverted=0;S.dailyReviews=0;S.dailyReviewAvg=0;
          S.dailyComplaints=0;S.dailyNote="";S.dailyScore=75;S.dailyOT=0;S.dailyPillarScores={};
          await loadAdmin(); S.error="✅ Saved."; R();
        }catch(e){S.error=e.message;R();}
      }},"Save Daily Entry"),
    ]),

    // Staff management section
    el("div",{class:"section-title",style:"margin-top:24px;font-size:14px;"},"Manage Staff"),
    el("div",{class:"card"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Add New Team Member"),
      el("div",{class:"add-row"},[
        el("input",{placeholder:"Full name",value:S.newName,oninput:e=>S.newName=e.target.value}),
        el("select",{value:S.newRole,onchange:e=>S.newRole=e.target.value},[...(S.roles?Object.entries(S.roles).map(([k,v])=>el("option",{value:k},v.label)):[])] ),
        el("input",{type:"date",value:S.newStartDate||"",style:"flex:1 1 130px;margin-bottom:0;",title:"Start date",onchange:e=>S.newStartDate=e.target.value}),
        el("input",{type:"text",placeholder:"PIN (4+ digits)",value:S.newPin,inputmode:"numeric",oninput:e=>S.newPin=e.target.value}),
        el("button",{class:"primary-btn",onclick:async()=>{
          S.error=""; if(!S.newName.trim()){S.error="Enter a name.";R();return;} if(!S.newPin||S.newPin.length<4){S.error="PIN must be 4+ digits.";R();return;}
          try{await api("/api/staff",{method:"POST",body:JSON.stringify({name:S.newName.trim(),role:S.newRole,pin:S.newPin,start_date:S.newStartDate||null})});S.newName="";S.newPin="";S.newStartDate="";await Promise.all([loadDir(),loadAdmin()]);R();}catch(e){S.error=e.message;R();}
        }},"+ Add"),
      ]),
      el("div",{class:"section-title"},"Current Team"),
      ...S.staffList.map(s=>{
        const isE=S.editingStaffId===s.id;
        const row=el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;padding:12px 0;border-bottom:1px solid #f8f0f4;"});
        row.appendChild(el("div",{},[el("div",{style:"font-weight:700;font-size:14px;"},s.name),el("div",{style:"font-size:12px;color:#8a6b78;"},s.roleLabel)]));
        row.appendChild(el("div",{style:"display:flex;gap:8px;flex-wrap:wrap;align-items:center;"},[
          el("button",{class:"sm-btn",onclick:()=>{S.editingStaffId=isE?null:s.id;if(!isE){S.editName=s.name;S.editRole=s.role;S.editPin="";}R();}},isE?"Cancel":"Edit"),
          el("button",{class:"sm-btn",style:"background:#f0f4ff;color:#1a3a7a;",onclick:()=>{S.roleUpdateId=s.id;S.roleUpdateValue=s.role;R();}},"📋 Role"),
          el("button",{class:"danger-btn",style:"padding:8px 16px;font-size:13px;font-weight:700;",onclick:async()=>{
            if(!confirm(`Remove ${s.name} from the team? This deletes all their scores and data permanently.`)) return;
            try{await api(`/api/staff/${s.id}`,{method:"DELETE"});await Promise.all([loadDir(),loadAdmin()]);R();}catch(e){S.error=e.message;R();}
          }},"🗑 Remove"),
        ]));
        if(isE){
          const roleOpts2=S.roles?Object.entries(S.roles).map(([k,v])=>el("option",{value:k,selected:k===S.editRole?"selected":undefined},v.label)):[];
          const ep=el("div",{class:"editor-panel",style:"margin-top:8px;"});
          const ni=el("input",{value:S.editName,oninput:e=>S.editName=e.target.value}); ni.style.marginBottom="10px";
          const ri=el("select",{value:S.editRole,onchange:e=>S.editRole=e.target.value},[...roleOpts2]); ri.style.marginBottom="10px";
          const pi=el("input",{type:"text",placeholder:"New PIN (leave blank to keep)",value:S.editPin,oninput:e=>S.editPin=e.target.value}); pi.style.marginBottom="10px";
          ep.appendChild(el("label",{},"Name")); ep.appendChild(ni);
          ep.appendChild(el("label",{},"Role")); ep.appendChild(ri);
          ep.appendChild(el("label",{},"New PIN (optional)")); ep.appendChild(pi);
          ep.appendChild(el("button",{class:"primary-btn",onclick:async()=>{try{await api(`/api/staff/${s.id}`,{method:"PUT",body:JSON.stringify({name:S.editName,role:S.editRole,start_date:S.editStartDate||undefined,...(S.editPin?{pin:S.editPin}:{})})});S.editingStaffId=null;await Promise.all([loadDir(),loadAdmin()]);R();}catch(e){S.error=e.message;R();}}},"Save Changes"));
          row.appendChild(ep);
        }
        return row;
      }),
      ...(!S.staffList.length?[el("div",{style:"font-size:13px;color:#b99aaa;padding:12px 0;"},"No team members yet.")]:[]),
    ]),
  ])]);
}

function nf(lbl,key,isDecimal=false){ const inp=el("input",{type:"number",min:"0",step:isDecimal?"0.1":"1",value:S[key],onchange:e=>S[key]=isDecimal?parseFloat(e.target.value)||0:parseInt(e.target.value)||0}); inp.style.marginBottom="0"; return el("div",{},[el("label",{},lbl),inp]); }

/* ── MONTHLY SCORES ─────────────────────────────────────── */
function buildMonthly(){
  return el("div",{},[el("div",{class:"body"},[
    el("div",{style:"display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px;"},[el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},`Monthly Assessments — ${S.month}`),monthPicker()]),
    ...S.staffList.map(s=>{
      const isEditing=S.editingMonthlyId===s.id, cfg=S.roles?.[s.role];
      const row=el("div",{class:"card-sm"});
      row.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:center;flex-wrap:wrap;gap:8px;"},[
        el("div",{},[el("div",{style:"font-weight:700;font-size:15px;"},s.name),el("div",{style:"font-size:12px;color:#8a6b78;"},s.roleLabel)]),
        el("div",{style:"display:flex;align-items:center;gap:8px;flex-wrap:wrap;"},[
          ...(s.monthlyScore!=null?[scoreChip(s.monthlyScore)]:[]),
          el("button",{class:isEditing?"ghost-btn":"sm-btn",onclick:async()=>{
            if(isEditing){S.editingMonthlyId=null;R();return;}
            S.editingMonthlyId=s.id;S.draftDisq=s.disqualified||false;S.draftNote=s.note||"";
            try{const rec=await api(`/api/staff/${s.id}/monthly/${S.month}`);S.draftScores={};if(rec.hasData){rec.pillars.forEach(p=>S.draftScores[p.key]=rec.scores[p.key]??3);S.draftNote=rec.note||"";S.draftDisq=!!rec.disqualified;}else cfg?.pillars.forEach(p=>S.draftScores[p.key]=3);}catch{cfg?.pillars.forEach(p=>S.draftScores[p.key]=3);}
            R();
          }},isEditing?"Cancel":"Scores"),
        ]),
      ]));
      if(isEditing&&cfg){
        const pan=el("div",{class:"editor-panel"});
        cfg.pillars.forEach(p=>{ const vs=el("span",{class:"range-val"},`${S.draftScores[p.key]??3}/5`); const rn=el("input",{type:"range",min:"0",max:"5",step:"0.5",value:S.draftScores[p.key]??3,oninput:e=>{S.draftScores[p.key]=parseFloat(e.target.value);vs.textContent=`${e.target.value}/5`;}}); pan.appendChild(el("div",{class:"range-row"},[el("label",{},`${p.name} (${p.weight}%)`),rn,vs])); });
        const dqCb=el("input",{type:"checkbox",style:"width:auto;margin-bottom:0;"}); dqCb.checked=S.draftDisq; dqCb.addEventListener("change",e=>S.draftDisq=e.target.checked);
        pan.appendChild(el("div",{style:"display:flex;align-items:center;gap:8px;margin:8px 0;"},[dqCb,el("span",{style:"font-size:13px;color:#7a4d00;"},"Disqualify bonus this month")]));
        pan.appendChild(el("label",{},"Manager Comment")); const ta=el("textarea",{value:S.draftNote,placeholder:"Coaching notes..."}); ta.addEventListener("input",e=>S.draftNote=e.target.value); pan.appendChild(ta);
        pan.appendChild(el("button",{class:"primary-btn",onclick:async()=>{ try{await api(`/api/staff/${s.id}/monthly`,{method:"PUT",body:JSON.stringify({month:S.month,scores:S.draftScores,disqualified:S.draftDisq,note:S.draftNote})});S.editingMonthlyId=null;await loadAdmin();R();}catch(e){S.error=e.message;R();} }},"Save Assessment"));
        row.appendChild(pan);
      }
      return row;
    }),
    ...(!S.staffList.length?[el("div",{class:"center-note"},"No staff yet.")]:[]),
  ])]);
}
function monthPicker(){ const mp=el("input",{type:"month",value:S.month,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;"}); mp.addEventListener("change",async e=>{S.month=e.target.value;await loadAdmin();R();}); return mp; }

/* ── PROMOTIONS ─────────────────────────────────────────── */

/* ── PAYROLL ─────────────────────────────────────────────── */

function exportPayrollCSV(){
  if(!S.payrollData) return;
  const allRows=[];
  S.payrollData.rows.forEach(r=>{
    // Main row
    allRows.push([r.name,r.roleLabel,r.monthlyScore??"",r.rating,r.salary,r.totalDeductions,r.bonus,r.netPay,r.revenue,r.wigs,r.reviewAvg??"",r.bonusOverride!=null?"Yes":"No",r.disqualified?"Yes":"No",...(r.deductions?.map(d=>d.reason+": -₦"+d.amount)||[]).join(" | ")]);
  });
  const rows=[["Name","Role","Score","Rating","Gross Salary (₦)","Total Deductions (₦)","Bonus (₦)","Net Pay (₦)","Revenue (₦)","Wigs","Review Avg","Bonus Override","Disqualified","Deduction Details"],...allRows];
  const csv=rows.map(r=>r.map(c=>`"${String(c).replace(/"/g,'""')}"`).join(",")).join("\n");
  const a=document.createElement("a"); a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv); a.download=`TOUCHD_Payroll_${S.payrollMonth}.csv`; a.click();
}

/* ── MANAGEMENT ─────────────────────────────────────────── */

function buildPips(){
  return el("div",{},[
    el("div",{style:"display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;align-items:center;"},[
      el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Performance Improvement Plans"),
      ...["active","passed","failed","extended"].map(f=>el("button",{class:S.pipFilter===f?"primary-btn":"ghost-btn",style:"padding:6px 12px;font-size:12px;",onclick:()=>{S.pipFilter=f;loadPips().then(R);}},f.charAt(0).toUpperCase()+f.slice(1))),
    ]),
    // New PIP
    el("div",{class:"card",style:"margin-bottom:16px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Start New PIP"),
      el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:10px;"},[
        el("div",{},[el("label",{},"Staff Member"),el("select",{value:S.newPipStaffId,onchange:e=>S.newPipStaffId=e.target.value},[el("option",{value:""},"— select —"),...S.staffList.map(s=>el("option",{value:s.id},s.name))])]),
        el("div",{},[el("label",{},"Start Date"),el("input",{type:"date",value:S.newPipDate||todayStr(),onchange:e=>S.newPipDate=e.target.value})]),
      ]),
      el("label",{},"Reason / Performance Issue"),
      el("textarea",{placeholder:"Describe the performance issue requiring a PIP...",value:S.newPipReason,onchange:e=>S.newPipReason=e.target.value}),
      el("button",{class:"danger-btn",style:"padding:10px 18px;font-size:13px;",onclick:async()=>{
        if(!S.newPipStaffId||!S.newPipReason.trim()){S.error="Select a staff member and enter a reason.";R();return;}
        if(!confirm("Start a PIP for this team member?")) return;
        try{await api(`/api/staff/${S.newPipStaffId}/pip`,{method:"POST",body:JSON.stringify({reason:S.newPipReason,start_date:S.newPipDate||todayStr()})});S.newPipReason="";S.newPipStaffId="";await loadPips();R();}catch(e){S.error=e.message;R();}
      }},"Start PIP"),
    ]),
    ...(!S.pips.length?[el("div",{class:"center-note"},`No ${S.pipFilter} PIPs found.`)]:[]),
    ...S.pips.map(p=>el("div",{class:"card-sm",style:"border-left:4px solid "+({active:"#d99a3f",passed:"#2e9e6a",failed:"#b23b3b",extended:"#4a7ad8"}[p.status]||"#e3c3d3")+";border-radius:0 12px 12px 0;margin-bottom:10px;"},[
      el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;"},[
        el("div",{},[el("div",{style:"font-weight:700;"},p.name),el("div",{style:"font-size:12px;color:#8a6b78;"},p.roleLabel+" · Started "+p.start_date)]),
        el("span",{class:`status-chip ${p.status}`},p.status.charAt(0).toUpperCase()+p.status.slice(1)),
      ]),
      el("p",{style:"font-size:13px;color:#3a2530;margin-top:8px;"},p.reason),
      ...(p.outcome_note?[el("p",{style:"font-size:12px;color:#8a6b78;margin-top:4px;"},"Outcome: "+p.outcome_note)]:[]),
      el("button",{class:"sm-btn",style:"margin-top:8px;",onclick:async()=>{S.profileStaffId=p.staff_id;await loadProfile(p.staff_id);}},"Open Profile"),
    ])),
  ]);
}

function buildComplaintsTab(){
  const filterBtns=["open","in_progress","resolved"].map(f=>el("button",{class:S.complaintFilter===f?"primary-btn":"ghost-btn",style:"padding:6px 12px;font-size:12px;",onclick:()=>{S.complaintFilter=f;loadComplaints().then(R);}},{open:"Open",in_progress:"In Progress",resolved:"Resolved"}[f]));
  return el("div",{},[
    el("div",{style:"display:flex;gap:8px;margin-bottom:16px;flex-wrap:wrap;align-items:center;"},[el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Complaint Log"),...filterBtns]),
    el("div",{class:"card",style:"margin-bottom:16px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Log New Complaint"),
      el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:10px;"},[
        el("div",{},[el("label",{},"Date"),el("input",{type:"date",value:S.newComplaintDate||todayStr(),onchange:e=>S.newComplaintDate=e.target.value})]),
        el("div",{},[el("label",{},"Client Name (optional)"),el("input",{placeholder:"Anonymous",value:S.newComplaintClient,oninput:e=>S.newComplaintClient=e.target.value})]),
        el("div",{},[el("label",{},"Staff Involved"),el("select",{value:S.newComplaintStaff,onchange:e=>S.newComplaintStaff=e.target.value},[el("option",{value:""},"— General / Unknown —"),...S.staffList.map(s=>el("option",{value:s.id},s.name))])]),
        el("div",{},[el("label",{},"Severity"),el("select",{value:S.newComplaintSeverity,onchange:e=>S.newComplaintSeverity=e.target.value},[el("option",{value:"low"},"Low"),el("option",{value:"medium"},"Medium"),el("option",{value:"high"},"High")])]),
      ]),
      el("label",{},"Description"),
      el("textarea",{placeholder:"Describe the complaint...",value:S.newComplaintDesc,onchange:e=>S.newComplaintDesc=e.target.value}),
      el("button",{class:"primary-btn",onclick:async()=>{
        if(!S.newComplaintDesc.trim()){S.error="Enter a description.";R();return;}
        try{await api("/api/complaints",{method:"POST",body:JSON.stringify({date:S.newComplaintDate||todayStr(),client_name:S.newComplaintClient,staff_id:S.newComplaintStaff||null,description:S.newComplaintDesc,severity:S.newComplaintSeverity})});S.newComplaintDesc="";S.newComplaintClient="";S.newComplaintStaff="";await loadComplaints();R();}catch(e){S.error=e.message;R();}
      }},"Log Complaint"),
    ]),
    ...(!S.complaints.length?[el("div",{class:"center-note"},`No ${S.complaintFilter} complaints.`)]:[]),
    ...S.complaints.map(c=>{
      const isEditing=S.editingComplaintId===c.id;
      const sevColor={low:"#2e7d6e",medium:"#b87a00",high:"#b23b3b"}[c.severity]||"#5c1233";
      const row=el("div",{class:"card-sm",style:`border-left:4px solid ${sevColor};border-radius:0 12px 12px 0;margin-bottom:10px;`});
      row.appendChild(el("div",{style:"display:flex;justify-content:space-between;align-items:flex-start;flex-wrap:wrap;gap:8px;"},[
        el("div",{},[el("div",{style:"font-weight:700;"},c.client_name||"Anonymous"+(c.staff_name?" → "+c.staff_name:"")),el("div",{style:"font-size:12px;color:#8a6b78;"},c.date)]),
        el("div",{style:"display:flex;gap:6px;align-items:center;"},[el("span",{class:`sev-chip ${c.severity}`},c.severity.charAt(0).toUpperCase()+c.severity.slice(1)),el("span",{class:`status-chip ${c.status}`},c.status.replace("_"," ")),el("button",{class:isEditing?"ghost-btn":"sm-btn",onclick:()=>{S.editingComplaintId=isEditing?null:c.id;S.complaintResolution=c.resolution||"";S.complaintStatus=c.status;R();}},isEditing?"Cancel":"Resolve"),el("button",{class:"del-btn",onclick:async()=>{if(!confirm("Delete this complaint?"))return;try{await api(`/api/complaints/${c.id}`,{method:"DELETE"});await loadComplaints();R();}catch(e){S.error=e.message;R();}}},"✕")]),
      ]));
      row.appendChild(el("p",{style:"font-size:13px;color:#3a2530;margin-top:8px;"},c.description));
      if(c.resolution) row.appendChild(el("p",{style:"font-size:12px;color:#2e7d6e;margin-top:4px;"},"Resolution: "+c.resolution));
      if(isEditing){
        const ta=el("textarea",{placeholder:"Resolution notes...",value:S.complaintResolution,style:"margin-top:8px;"}); ta.addEventListener("input",e=>S.complaintResolution=e.target.value);
        const st=el("select",{value:S.complaintStatus,style:"margin-bottom:8px;",onchange:e=>S.complaintStatus=e.target.value},[el("option",{value:"open"},"Open"),el("option",{value:"in_progress"},"In Progress"),el("option",{value:"resolved"},"Resolved")]);
        row.appendChild(ta); row.appendChild(st);
        row.appendChild(el("button",{class:"primary-btn",onclick:async()=>{try{await api(`/api/complaints/${c.id}`,{method:"PUT",body:JSON.stringify({status:S.complaintStatus,resolution:S.complaintResolution})});S.editingComplaintId=null;await loadComplaints();R();}catch(e){S.error=e.message;R();}}},"Update"));
      }
      return row;
    }),
  ]);
}

function buildCoaching(){
  return el("div",{},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;margin-bottom:16px;"},"Coaching Notes"),
    el("div",{class:"card",style:"margin-bottom:16px;"},[
      el("label",{},"Select Team Member"),
      el("select",{value:S.coachingStaffId,onchange:async e=>{S.coachingStaffId=e.target.value;if(S.coachingStaffId){await loadCoaching();R();}}},
        [el("option",{value:""},"— select —"),...S.staffList.map(s=>el("option",{value:s.id},s.name))]),
    ]),
    ...(S.coachingStaffId?[
      el("div",{class:"card"},[
        el("div",{class:"section-title",style:"margin-top:0;"},"Add Note"),
        el("textarea",{placeholder:"Coaching note...",value:S.coachingNote,onchange:e=>S.coachingNote=e.target.value}),
        el("div",{style:"display:flex;gap:8px;align-items:center;flex-wrap:wrap;"},[
          el("select",{value:S.coachingType,onchange:e=>S.coachingType=e.target.value,style:"flex:0 0 auto;width:140px;margin-bottom:0;"},["general","praise","concern","pip","promotion"].map(t=>el("option",{value:t},t.charAt(0).toUpperCase()+t.slice(1)))),
          el("button",{class:"primary-btn",onclick:async()=>{
            if(!S.coachingNote.trim()) return;
            try{await api(`/api/staff/${S.coachingStaffId}/coaching`,{method:"POST",body:JSON.stringify({note:S.coachingNote,type:S.coachingType})});S.coachingNote="";await loadCoaching();R();}catch(e){S.error=e.message;R();}
          }},"Add Note"),
        ]),
      ]),
      el("div",{class:"section-title"},"Timeline"),
      ...(!S.coachingNotes.length?[el("div",{style:"font-size:13px;color:#b99aaa;"},"No notes yet.")]:[]),
      ...S.coachingNotes.map(n=>el("div",{class:"coaching-item"},[
        el("span",{class:`coaching-type ${n.type}`},n.type.charAt(0).toUpperCase()+n.type.slice(1)),
        el("p",{style:"font-size:13px;color:#3a2530;margin-top:5px;line-height:1.5;"},n.note),
        el("div",{style:"font-size:11px;color:#b99aaa;margin-top:4px;display:flex;justify-content:space-between;"},[el("span",{},n.date+" · "+n.created_by),el("button",{class:"del-btn",style:"font-size:12px;",onclick:async()=>{if(!confirm("Delete this note?"))return;try{await api(`/api/coaching/${n.id}`,{method:"DELETE"});await loadCoaching();R();}catch(e){S.error=e.message;R();}}},"✕")]),
      ])),
    ]:[el("div",{class:"center-note"},"Select a team member to view and add coaching notes.")]),
  ]);
}

function buildAttendance(){
  const allMonthDays=()=>{ const [y,m]=S.attMonth.split("-"); const d=new Date(+y,+m,0); const days=[]; for(let i=1;i<=d.getDate();i++) days.push(`${S.attMonth}-${String(i).padStart(2,"0")}`); return days; };
  const days=allMonthDays();
  const byStaffDate={};
  S.attData.forEach(a=>{ byStaffDate[`${a.staff_id}-${a.date}`]=a; });
  return el("div",{},[
    el("div",{style:"display:flex;justify-content:space-between;align-items:center;margin-bottom:16px;flex-wrap:wrap;gap:8px;"},[
      el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;"},"Attendance Log"),
      el("input",{type:"month",value:S.attMonth,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;",onchange:async e=>{S.attMonth=e.target.value;await loadAttendance();R();}}),
    ]),
    // Summary table
    el("div",{class:"card",style:"margin-bottom:16px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Monthly Summary"),
      el("div",{class:"staff-table-wrap"},el("table",{},[
        el("thead",{},el("tr",{},[el("th",{},"Name"),el("th",{},"Role"),el("th",{},"Days Logged"),el("th",{},"On Time"),el("th",{},"Late"),el("th",{},"Absent"),el("th",{},"Excused"),el("th",{},"")])),
        el("tbody",{},S.staffList.map(s=>{
          const sAtt=S.attData.filter(a=>a.staff_id===s.id);
          const late=sAtt.filter(a=>a.status==="late").length;
          const absent=sAtt.filter(a=>a.status==="absent").length;
          const excused=sAtt.filter(a=>a.status==="excused").length;
          const present=sAtt.filter(a=>a.status==="present").length;
          return el("tr",{},[
            el("td",{},el("button",{style:"background:none;border:none;font-weight:700;color:#5c1233;cursor:pointer;font-size:13px;padding:0;",onclick:()=>{S.attStaffId=S.attStaffId===String(s.id)?"":String(s.id);R();}},s.name)),
            el("td",{style:"font-size:11px;color:#8a6b78;"},s.roleLabel),
            el("td",{},""+sAtt.length),
            el("td",{class:present>0?"green":"grey"},""+present),
            el("td",{class:late>0?"amber":"grey"},""+late),
            el("td",{class:absent>0?"red":"grey"},""+absent),
            el("td",{class:"grey"},""+excused),
            el("td",{},el("button",{class:"sm-btn",onclick:()=>{S.attStaffId=S.attStaffId===String(s.id)?"":String(s.id);R();}},S.attStaffId===String(s.id)?"Hide":"Calendar")),
          ]);
        })),
      ])),
    ]),
    // Calendar view for selected staff
    ...(S.attStaffId?(()=>{
      const st=S.staffList.find(s=>String(s.id)===S.attStaffId);
      if(!st) return [];
      return [el("div",{class:"card"},[
        el("div",{style:"display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;"},[el("div",{class:"section-title",style:"margin:0;"},`${st.name} — ${fmtMonth(S.attMonth)}`),el("button",{class:"ghost-btn",onclick:()=>{S.attStaffId="";R();}},"Close")]),
        el("div",{class:"att-grid"},days.map(d=>{
          const rec=byStaffDate[`${st.id}-${d}`];
          const status=rec?.status||"none";
          const dayNum=parseInt(d.split("-")[2]);
          const statusLabel={present:"✓",late:"⏱",absent:"✗",excused:"E",none:"·"}[status];
          return el("div",{class:`att-cell ${status}`,onclick:()=>{ S.attDate=d; S.attStaffId=String(st.id); S.attStatus=rec?.status||"present"; S.attMinutes=rec?.minutes_late||0; S.attNote=rec?.note||""; S.showAttForm=true; R(); }},[el("div",{class:"att-day"},""+dayNum),el("div",{class:"att-status"},statusLabel)]);
        })),
        el("div",{class:"section-title"},"Legend"),
        el("div",{style:"display:flex;gap:10px;flex-wrap:wrap;font-size:12px;"},[el("span",{style:"color:#2e7d6e;"},"✓ Present"),el("span",{style:"color:#b87a00;"},"⏱ Late"),el("span",{style:"color:#b23b3b;"},"✗ Absent"),el("span",{style:"color:#1a3a7a;"},"E Excused")]),
      ])];
    })():[] ),
    // Attendance entry form
    ...(S.showAttForm?[el("div",{class:"modal-overlay",onclick:e=>{if(e.target.classList.contains("modal-overlay")){S.showAttForm=false;R();}}},[
      el("div",{class:"modal",style:"max-width:380px;"},[
        el("button",{class:"modal-close",onclick:()=>{S.showAttForm=false;R();}},"✕"),
        el("div",{style:"font-weight:700;font-size:16px;margin-bottom:16px;color:#5c1233;"},`Attendance: ${fmtDate(S.attDate)}`),
        el("label",{},"Status"),
        el("select",{value:S.attStatus,onchange:e=>S.attStatus=e.target.value},[el("option",{value:"present"},"✓ Present"),el("option",{value:"late"},"⏱ Late"),el("option",{value:"absent"},"✗ Absent"),el("option",{value:"excused"},"E Excused")]),
        el("label",{},"Minutes Late (if late)"),
        el("input",{type:"number",min:"0",value:S.attMinutes,onchange:e=>S.attMinutes=Number(e.target.value)}),
        el("label",{},"Note (optional)"),
        el("textarea",{value:S.attNote,placeholder:"Any notes...",onchange:e=>S.attNote=e.target.value}),
        el("button",{class:"primary-btn block",onclick:async()=>{
          try{await api(`/api/staff/${S.attStaffId}/attendance`,{method:"PUT",body:JSON.stringify({date:S.attDate,status:S.attStatus,minutes_late:S.attMinutes,note:S.attNote})});S.showAttForm=false;await loadAttendance();R();}catch(e){S.error=e.message;R();}
        }},"Save"),
      ]),
    ])]:[]),
  ]);
}

/* ── ADMIN INBOX ─────────────────────────────────────────── */

function buildReports(){
  return el("div",{class:"body"},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;margin-bottom:20px;"},"Reports & Exports"),
    el("div",{class:"card",style:"margin-bottom:14px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Monthly Payroll CSV"),
      el("p",{style:"font-size:13px;color:#8a6b78;margin-bottom:12px;"},"Export bonus amounts, scores, and revenue for all staff for any month."),
      el("div",{style:"display:flex;gap:10px;align-items:center;flex-wrap:wrap;"},[
        el("input",{type:"month",value:S.payrollMonth,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;",onchange:e=>S.payrollMonth=e.target.value}),
        el("button",{class:"primary-btn",onclick:async()=>{await loadPayroll();exportPayrollCSV();}},"⬇ Download Payroll CSV"),
      ]),
    ]),
    el("div",{class:"card",style:"margin-bottom:14px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Individual Scorecard (Printable)"),
      el("p",{style:"font-size:13px;color:#8a6b78;margin-bottom:12px;"},"Generate a printable monthly scorecard for any staff member."),
      el("div",{style:"display:flex;gap:10px;align-items:center;flex-wrap:wrap;"},[
        el("select",{value:"",style:"flex:1 1 180px;margin-bottom:0;",onchange:async e=>{ if(!e.target.value)return; const mid=e.target.value; const rec=await api(`/api/staff/${mid}/monthly/${S.month}`).catch(()=>null); if(!rec)return; printScorecard(rec); }},
          [el("option",{value:""},"— select staff member —"),...S.staffList.map(s=>el("option",{value:s.id},s.name))]),
        monthPicker(),
      ]),
    ]),
    el("div",{class:"card",style:"margin-bottom:14px;"},[
      el("div",{class:"section-title",style:"margin-top:0;"},"Attendance Report CSV"),
      el("p",{style:"font-size:13px;color:#8a6b78;margin-bottom:12px;"},"Export attendance records for the selected month."),
      el("div",{style:"display:flex;gap:10px;align-items:center;flex-wrap:wrap;"},[
        el("input",{type:"month",value:S.attMonth,style:"border:1px solid #e3c3d3;border-radius:8px;padding:6px 10px;font-size:13px;",onchange:e=>S.attMonth=e.target.value}),
        el("button",{class:"primary-btn",onclick:async()=>{await loadAttendance();exportAttCSV();}},"⬇ Download Attendance CSV"),
      ]),
    ]),
  ]);
}

function exportAttCSV(){
  const rows=[["Staff Name","Role","Date","Status","Minutes Late","Note"],...S.attData.map(a=>{ const st=S.staffList.find(s=>s.id===a.staff_id); return [st?.name||a.staff_id,st?.roleLabel||"",a.date,a.status,a.minutes_late,a.note]; })];
  const csv=rows.map(r=>r.map(c=>`"${String(c||"").replace(/"/g,'""')}"`).join(",")).join("\n");
  const a=document.createElement("a"); a.href="data:text/csv;charset=utf-8,"+encodeURIComponent(csv); a.download=`TOUCHD_Attendance_${S.attMonth}.csv`; a.click();
}

function printScorecard(rec){
  const col=rec.hasData?scoreCol(rec.pct):"#8a6b78";
  const html=`<!DOCTYPE html><html><head><title>TOUCH'D Scorecard</title><style>*{box-sizing:border-box;margin:0;padding:0;font-family:'Helvetica Neue',Arial,sans-serif}body{padding:32px;color:#2b1620;max-width:600px;margin:0 auto}.header{text-align:center;border-bottom:3px solid #5c1233;padding-bottom:16px;margin-bottom:24px}.brand{font-size:28px;font-weight:800;color:#5c1233;letter-spacing:1px}.sub{font-size:12px;color:#8a6b78;margin-top:4px}.name{font-size:22px;font-weight:800;margin-top:12px}.role{font-size:14px;color:#8a6b78;margin-top:2px}.score-section{display:flex;justify-content:space-between;align-items:center;background:#fbf6f8;border-radius:12px;padding:16px 20px;margin:20px 0}.score-circle{width:70px;height:70px;border-radius:50%;border:4px solid ${col};display:flex;align-items:center;justify-content:center;font-size:16px;font-weight:800;color:${col}}.rating-pill{background:${col};color:#fff;padding:6px 14px;border-radius:20px;font-size:13px;font-weight:700;display:inline-block;margin-top:8px}.pillar{margin-bottom:10px}.pillar-lbl{display:flex;justify-content:space-between;font-size:13px;margin-bottom:3px}.bar-track{height:6px;background:#f1e1ea;border-radius:6px}.bar-fill{height:100%;background:linear-gradient(90deg,#c97aa3,#5c1233);border-radius:6px}.section-title{font-size:11px;font-weight:800;text-transform:uppercase;letter-spacing:.5px;color:#5c1233;margin:20px 0 12px}.stat-grid{display:grid;grid-template-columns:repeat(3,1fr);gap:10px}.stat-box{background:#fbf6f8;border-radius:8px;padding:10px}.stat-lbl{font-size:10px;color:#8a6b78;margin-bottom:2px}.stat-val{font-size:16px;font-weight:800;color:#5c1233}.footer{text-align:center;font-size:11px;color:#b99aaa;border-top:1px solid #f1e1ea;padding-top:16px;margin-top:24px}</style></head><body>
  <div class="header"><div class="brand">TOUCH'D</div><div class="sub">The Wig Authority · Performance Scorecard</div><div class="name">${rec.staff.name}</div><div class="role">${rec.staff.roleLabel} · ${rec.month}</div></div>
  ${rec.hasData?`<div class="score-section"><div><div class="section-title" style="margin:0 0 4px;">Monthly KPI Score</div><div style="font-size:34px;font-weight:800;color:${col};">${rec.pct}%</div><div class="rating-pill">${rec.rating.label}</div></div><div class="score-circle">${rec.pct}%</div></div>
  <div class="section-title">Pillar Breakdown</div>${rec.pillars.map(p=>{const v=rec.scores[p.key]??0,pct=Math.round((v/5)*100);return`<div class="pillar"><div class="pillar-lbl"><span>${p.name}</span><span>${v}/5 (${p.weight}% weight)</span></div><div class="bar-track"><div class="bar-fill" style="width:${pct}%"></div></div></div>`;}).join("")}
  <div class="stat-grid"><div class="stat-box"><div class="stat-lbl">Target</div><div class="stat-val">${rec.target}%</div></div><div class="stat-box"><div class="stat-lbl">Minimum</div><div class="stat-val">${rec.minPass}%</div></div>${rec.bonus!=null?`<div class="stat-box"><div class="stat-lbl">Bonus</div><div class="stat-val">${rec.disqualified?"Disq.":"₦"+fmtN(rec.bonus)}</div></div>`:""}</div>
  ${rec.note?`<div class="section-title">Manager Comment</div><p style="font-size:13px;line-height:1.5;">${rec.note}</p>`:""}
  `:`<div style="text-align:center;padding:32px;color:#8a6b78;">No monthly assessment data for this period.</div>`}
  <div class="footer">TOUCH'D · Performance & KPI Framework · Confidential · Printed ${new Date().toLocaleDateString("en-GB")}</div></body></html>`;
  const w=window.open("","_blank"); w.document.write(html); w.document.close(); w.print();
}

/* ── SETTINGS ────────────────────────────────────────────── */
function buildSettings(){
  const isFounder=S.session?.adminRole==="founder";
  if(!isFounder) return el("div",{class:"body"},[el("div",{class:"center-note"},"Settings are only accessible by the Founder account.")]);
  return el("div",{class:"body"},[
    el("div",{style:"font-size:18px;font-weight:800;color:#5c1233;margin-bottom:20px;"},"Settings"),
    el("div",{class:"settings-section"},[
      el("div",{class:"section-title",style:"margin-top:0;font-size:14px;"},"Admin Accounts"),
      el("div",{class:"card"},[
        // Founder account (read-only)
        el("div",{class:"admin-user-row"},[
          el("div",{},[el("div",{style:"font-weight:700;"},"founder"),el("div",{style:"font-size:12px;color:#8a6b78;"},"Password set via .env file")]),
          el("span",{class:"role-badge-founder"},"👑 Founder"),
        ]),
        ...S.adminUsers.map(u=>el("div",{class:"admin-user-row"},[
          el("div",{},[el("div",{style:"font-weight:700;"},u.username),el("div",{style:"font-size:12px;color:#8a6b78;"},"Created "+u.created_at.split("T")[0])]),
          el("div",{style:"display:flex;gap:8px;align-items:center;"},[el("span",{class:u.admin_role==="founder"?"role-badge-founder":"role-badge-ops"},u.admin_role==="founder"?"👑 Founder":"Ops Manager"),el("button",{class:"danger-btn",onclick:async()=>{if(!confirm(`Remove admin account "${u.username}"?`))return;try{await api(`/api/admin/users/${u.id}`,{method:"DELETE"});await loadAdminUsers();R();}catch(e){S.error=e.message;R();}}},"Remove")]),
        ])),
        el("div",{class:"section-title"},"Add Admin Account"),
        el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:10px;"},[
          el("div",{},[el("label",{},"Username"),el("input",{placeholder:"e.g. sarah_ops",value:S.newAdminUsername,oninput:e=>S.newAdminUsername=e.target.value})]),
          el("div",{},[el("label",{},"Password (6+ chars)"),el("input",{type:"password",value:S.newAdminPassword,oninput:e=>S.newAdminPassword=e.target.value})]),
          el("div",{},[el("label",{},"Role"),el("select",{value:S.newAdminRole,onchange:e=>S.newAdminRole=e.target.value},[el("option",{value:"ops_manager"},"Ops Manager"),el("option",{value:"founder"},"Founder")])]),
        ]),
        el("button",{class:"primary-btn",onclick:async()=>{
          S.error="";
          if(!S.newAdminUsername.trim()||!S.newAdminPassword){S.error="Username and password required.";R();return;}
          if(S.newAdminPassword.length<6){S.error="Password must be 6+ characters.";R();return;}
          try{await api("/api/admin/users",{method:"POST",body:JSON.stringify({username:S.newAdminUsername.trim(),password:S.newAdminPassword,admin_role:S.newAdminRole})});S.newAdminUsername="";S.newAdminPassword="";await loadAdminUsers();S.error="✅ Admin account created.";R();}catch(e){S.error=e.message;R();}
        }},"Create Admin Account"),
      ]),
    ]),
    el("div",{class:"settings-section"},[
      el("div",{class:"section-title",style:"margin-top:0;font-size:14px;"},"Change Password"),
      el("div",{class:"card"},[
        el("div",{class:"info-box"},"Note: The Founder account password is set via the ADMIN_PASSWORD environment variable in your .env file. To change it, update that file and restart the server. Sub-admin passwords can be changed here."),
        el("div",{style:"display:grid;grid-template-columns:1fr 1fr;gap:10px;margin-top:12px;"},[
          el("div",{},[el("label",{},"Current Password"),el("input",{type:"password",value:S.currentPw,oninput:e=>S.currentPw=e.target.value})]),
          el("div",{},[el("label",{},"New Password"),el("input",{type:"password",value:S.newPw,oninput:e=>S.newPw=e.target.value})]),
        ]),
        el("button",{class:"primary-btn",onclick:async()=>{
          S.error="";
          if(!S.currentPw||!S.newPw){S.error="Both fields required.";R();return;}
          if(S.newPw.length<6){S.error="New password must be 6+ characters.";R();return;}
          try{const d=await api("/api/admin/change-password",{method:"POST",body:JSON.stringify({current_password:S.currentPw,new_password:S.newPw})});S.currentPw="";S.newPw="";S.error="✅ "+(d.message||"Password changed.");R();}catch(e){S.error=e.message;R();}
        }},"Change Password"),
      ]),
    ]),
  ]);
}

boot();
