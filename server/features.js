// TOUCH'D — New Feature Routes
// Mounted into server.js via require('./features')(app, db, auth, adminOnly, monthKey, todayStr, avg, ROLES)

module.exports = function(app, db, auth, adminOnly, monthKey, todayStr, avg, ROLES, isoWeek) {

/* ══ NOTIFICATIONS ════════════════════════════════════════ */
function pushNotif(staffId, adminOnly, type, title, body) {
  try {
    db.prepare(`INSERT INTO notifications (staff_id,admin_only,type,title,body) VALUES (?,?,?,?,?)`)
      .run(staffId, adminOnly?1:0, type, title, body);
  } catch(e) {}
}

// Generate notifications by analysing recent performance
function generateNotifications() {
  const today = todayStr();
  const week = new Date(); week.setDate(week.getDate()-7);
  const weekStr = week.toISOString().split('T')[0];
  const staff = db.prepare("SELECT id,name,role FROM staff").all();

  staff.forEach(s => {
    // Score drop alert
    const recent = db.prepare("SELECT AVG(score) as a FROM daily_entries WHERE staff_id=? AND date>=? AND date<=?").get(s.id,weekStr,today);
    const prev   = db.prepare("SELECT AVG(score) as a FROM daily_entries WHERE staff_id=? AND date<? AND date>=?").get(s.id,weekStr, new Date(new Date(weekStr)-7*86400000).toISOString().split('T')[0]);
    if(recent?.a && prev?.a && (prev.a-recent.a)>=10) {
      const existing = db.prepare("SELECT id FROM notifications WHERE staff_id=? AND type='score_drop' AND date(created_at)=date('now')").get(s.id);
      if(!existing) pushNotif(s.id,true,'score_drop',`📉 Score Drop: ${s.name}`,`Score dropped ${Math.round(prev.a-recent.a)}pts this week (${Math.round(prev.a)}%→${Math.round(recent.a||0)}%). Consider a coaching conversation.`);
    }
    // Low inventory
  });

  // Low stock alerts
  const lowStock = db.prepare("SELECT * FROM inventory_items WHERE current_stock<=min_stock").all();
  lowStock.forEach(item => {
    const existing = db.prepare("SELECT id FROM notifications WHERE type='low_stock' AND title LIKE ? AND date(created_at)=date('now')").get(`%${item.name}%`);
    if(!existing) pushNotif(null,true,'low_stock',`📦 Low Stock: ${item.name}`,`Only ${item.current_stock} ${item.unit} remaining (minimum: ${item.min_stock}). Place an order soon.`);
  });

  // Unread messages older than 2 hours
  const oldMsgs = db.prepare("SELECT m.*,s.name FROM staff_messages m JOIN staff s ON s.id=m.staff_id WHERE m.status='unread' AND m.created_at<datetime('now','-2 hours')").all();
  oldMsgs.forEach(m => {
    const existing = db.prepare("SELECT id FROM notifications WHERE type='unread_msg' AND body LIKE ?").get(`%${m.id}%`);
    if(!existing) pushNotif(null,true,'unread_msg',`✉ Unread Message from ${m.name}`,`"${m.subject}" — sent over 2 hours ago. Message ID: ${m.id}`);
  });
}

app.get("/api/notifications", auth, (req,res) => {
  generateNotifications();
  let rows;
  if(req.user.role==='admin') {
    rows = db.prepare("SELECT * FROM notifications WHERE admin_only=1 OR staff_id IS NULL ORDER BY created_at DESC LIMIT 50").all();
  } else {
    rows = db.prepare("SELECT * FROM notifications WHERE staff_id=? AND admin_only=0 ORDER BY created_at DESC LIMIT 20").all(req.user.staffId);
  }
  res.json(rows);
});

app.get("/api/notifications/count", auth, (req,res) => {
  let cnt;
  if(req.user.role==='admin') {
    cnt = db.prepare("SELECT COUNT(*) as n FROM notifications WHERE (admin_only=1 OR staff_id IS NULL) AND is_read=0").get().n;
  } else {
    cnt = db.prepare("SELECT COUNT(*) as n FROM notifications WHERE staff_id=? AND is_read=0").get(req.user.staffId).n;
  }
  res.json({count:cnt});
});

app.put("/api/notifications/:id/read", auth, (_req,res) => {
  db.prepare("UPDATE notifications SET is_read=1 WHERE id=?").run(_req.params.id);
  res.json({ok:true});
});

app.put("/api/notifications/read-all", auth, (req,res) => {
  if(req.user.role==='admin') {
    db.prepare("UPDATE notifications SET is_read=1 WHERE admin_only=1 OR staff_id IS NULL").run();
  } else {
    db.prepare("UPDATE notifications SET is_read=1 WHERE staff_id=?").run(req.user.staffId);
  }
  res.json({ok:true});
});

/* ══ INVENTORY ════════════════════════════════════════════ */
app.get("/api/inventory", auth, adminOnly, (_req,res) => {
  const items = db.prepare("SELECT * FROM inventory_items ORDER BY category,name").all();
  const withStatus = items.map(i => ({
    ...i,
    status: i.current_stock<=0?"out":i.current_stock<=i.min_stock?"low":"ok",
    recentUsage: db.prepare("SELECT SUM(quantity) as t FROM inventory_usage WHERE item_id=? AND date>=date('now','-30 days')").get(i.id)?.t||0,
  }));
  res.json(withStatus);
});

app.post("/api/inventory", auth, adminOnly, (req,res) => {
  const {name,category,unit,current_stock,min_stock,cost_per_unit}=req.body;
  if(!name) return res.status(400).json({error:"name required"});
  const info=db.prepare("INSERT INTO inventory_items (name,category,unit,current_stock,min_stock,cost_per_unit) VALUES (?,?,?,?,?,?)").run(name.trim(),category||"General",unit||"units",Number(current_stock)||0,Number(min_stock)||5,Number(cost_per_unit)||0);
  res.json({id:info.lastInsertRowid,ok:true});
});

app.put("/api/inventory/:id", auth, adminOnly, (req,res) => {
  const {name,category,unit,current_stock,min_stock,cost_per_unit}=req.body;
  const item=db.prepare("SELECT * FROM inventory_items WHERE id=?").get(req.params.id);
  if(!item) return res.status(404).json({error:"Not found"});
  db.prepare("UPDATE inventory_items SET name=?,category=?,unit=?,current_stock=?,min_stock=?,cost_per_unit=? WHERE id=?")
    .run(name||item.name,category||item.category,unit||item.unit,Number(current_stock)??item.current_stock,Number(min_stock)??item.min_stock,Number(cost_per_unit)??item.cost_per_unit,req.params.id);
  res.json({ok:true});
});

app.delete("/api/inventory/:id", auth, adminOnly, (req,res) => {
  db.prepare("DELETE FROM inventory_items WHERE id=?").run(req.params.id);
  res.json({ok:true});
});

app.post("/api/inventory/:id/usage", auth, adminOnly, (req,res) => {
  const {date,quantity,staff_id,service_type,note}=req.body;
  if(!quantity||Number(quantity)<=0) return res.status(400).json({error:"quantity required"});
  const item=db.prepare("SELECT * FROM inventory_items WHERE id=?").get(req.params.id);
  if(!item) return res.status(404).json({error:"Not found"});
  db.prepare("INSERT INTO inventory_usage (item_id,date,quantity,staff_id,service_type,note) VALUES (?,?,?,?,?,?)").run(req.params.id,date||todayStr(),Number(quantity),staff_id||null,service_type||"",note||"");
  // Deduct stock
  db.prepare("UPDATE inventory_items SET current_stock=MAX(0,current_stock-?) WHERE id=?").run(Number(quantity),req.params.id);
  res.json({ok:true});
});

app.post("/api/inventory/:id/restock", auth, adminOnly, (req,res) => {
  const {quantity,note}=req.body;
  if(!quantity||Number(quantity)<=0) return res.status(400).json({error:"quantity required"});
  db.prepare("UPDATE inventory_items SET current_stock=current_stock+? WHERE id=?").run(Number(quantity),req.params.id);
  db.prepare("INSERT INTO inventory_orders (item_id,quantity_ordered,quantity_received,status,received_at,note) VALUES (?,?,?,'received',datetime('now'),?)").run(req.params.id,Number(quantity),Number(quantity),note||"Restocked");
  res.json({ok:true});
});

app.get("/api/inventory/:id/usage", auth, adminOnly, (req,res) => {
  const month=req.query.month||monthKey();
  res.json(db.prepare("SELECT u.*,s.name as staff_name FROM inventory_usage u LEFT JOIN staff s ON s.id=u.staff_id WHERE u.item_id=? AND u.date LIKE ? ORDER BY u.date DESC").all(req.params.id,`${month}%`));
});

/* ══ INVENTORY — CX REQUEST WORKFLOW ══════════════════════
   cx_trainee / cx_officer / cx_senior can propose add/edit/delete
   on inventory items, but every proposal needs admin sign-off
   before it actually changes inventory_items. Admin keeps direct
   CRUD via the routes above, unchanged.
═════════════════════════════════════════════════════════ */
const CX_INVENTORY_ROLES = ["cx_trainee","cx_officer","cx_senior"];

function requireCXRole(req,res,next){
  if(req.user.role!=="staff") return res.status(403).json({error:"Staff session required"});
  const s=db.prepare("SELECT role FROM staff WHERE id=?").get(req.user.staffId);
  if(!s || !CX_INVENTORY_ROLES.includes(s.role)) return res.status(403).json({error:"Only Client Experience staff can manage inventory requests"});
  next();
}

// CX: view current inventory (read-only) so they know what exists to edit/delete
app.get("/api/cx/inventory", auth, requireCXRole, (_req,res) => {
  const items = db.prepare("SELECT * FROM inventory_items ORDER BY category,name").all();
  res.json(items.map(i => ({...i, status: i.current_stock<=0?"out":i.current_stock<=i.min_stock?"low":"ok"})));
});

// CX: submit an add/edit/delete proposal
app.post("/api/inventory/requests", auth, requireCXRole, (req,res) => {
  const {action,item_id,name,category,unit,current_stock,min_stock,cost_per_unit}=req.body;
  if(!["add","edit","delete"].includes(action)) return res.status(400).json({error:"action must be add, edit, or delete"});
  if((action==="edit"||action==="delete") && !item_id) return res.status(400).json({error:"item_id required for edit/delete"});
  if(action==="add" && !name) return res.status(400).json({error:"name required"});
  if(item_id){
    const item=db.prepare("SELECT id FROM inventory_items WHERE id=?").get(item_id);
    if(!item) return res.status(404).json({error:"Item not found"});
  }
  const info=db.prepare(`INSERT INTO inventory_requests
    (staff_id,action,item_id,name,category,unit,current_stock,min_stock,cost_per_unit)
    VALUES (?,?,?,?,?,?,?,?,?)`)
    .run(req.user.staffId, action, item_id||null, name?name.trim():null, category||null, unit||null,
         current_stock!=null?Number(current_stock):null, min_stock!=null?Number(min_stock):null, cost_per_unit!=null?Number(cost_per_unit):null);
  pushNotif(null,true,"inventory_request",`📦 Inventory ${action} request`,`A Client Experience team member submitted an inventory ${action} request awaiting your approval.`);
  res.json({id:info.lastInsertRowid,ok:true,status:"pending"});
});

// CX: view own submitted requests + their status
app.get("/api/me/inventory-requests", auth, requireCXRole, (req,res) => {
  res.json(db.prepare("SELECT * FROM inventory_requests WHERE staff_id=? ORDER BY created_at DESC").all(req.user.staffId));
});

// Admin: view all requests (optionally filtered by status)
app.get("/api/inventory/requests", auth, adminOnly, (req,res) => {
  const {status}=req.query;
  let sql="SELECT r.*,s.name AS staff_name,s.role AS staff_role FROM inventory_requests r JOIN staff s ON s.id=r.staff_id WHERE 1=1";
  const params=[];
  if(status && status!=="all"){ sql+=" AND r.status=?"; params.push(status); }
  sql+=" ORDER BY r.created_at DESC";
  res.json(db.prepare(sql).all(...params));
});

// Admin: approve — applies the proposed change to inventory_items
app.post("/api/inventory/requests/:id/approve", auth, adminOnly, (req,res) => {
  const r=db.prepare("SELECT * FROM inventory_requests WHERE id=?").get(req.params.id);
  if(!r) return res.status(404).json({error:"Not found"});
  if(r.status!=="pending") return res.status(400).json({error:"Request already "+r.status});

  if(r.action==="add"){
    db.prepare("INSERT INTO inventory_items (name,category,unit,current_stock,min_stock,cost_per_unit) VALUES (?,?,?,?,?,?)")
      .run(r.name, r.category||"General", r.unit||"units", r.current_stock||0, r.min_stock||5, r.cost_per_unit||0);
  } else if(r.action==="edit"){
    const item=db.prepare("SELECT * FROM inventory_items WHERE id=?").get(r.item_id);
    if(!item) return res.status(404).json({error:"Original item no longer exists"});
    db.prepare("UPDATE inventory_items SET name=?,category=?,unit=?,current_stock=?,min_stock=?,cost_per_unit=? WHERE id=?")
      .run(r.name||item.name, r.category||item.category, r.unit||item.unit,
           r.current_stock!=null?r.current_stock:item.current_stock,
           r.min_stock!=null?r.min_stock:item.min_stock,
           r.cost_per_unit!=null?r.cost_per_unit:item.cost_per_unit, r.item_id);
  } else if(r.action==="delete"){
    db.prepare("DELETE FROM inventory_items WHERE id=?").run(r.item_id);
  }

  db.prepare("UPDATE inventory_requests SET status='approved',reviewed_by=?,reviewed_at=datetime('now') WHERE id=?")
    .run(req.user.username||req.user.adminRole||"admin", req.params.id);
  res.json({ok:true});
});

// Admin: reject
app.post("/api/inventory/requests/:id/reject", auth, adminOnly, (req,res) => {
  const r=db.prepare("SELECT * FROM inventory_requests WHERE id=?").get(req.params.id);
  if(!r) return res.status(404).json({error:"Not found"});
  if(r.status!=="pending") return res.status(400).json({error:"Request already "+r.status});
  db.prepare("UPDATE inventory_requests SET status='rejected',reason=?,reviewed_by=?,reviewed_at=datetime('now') WHERE id=?")
    .run(req.body.reason||"", req.user.username||req.user.adminRole||"admin", req.params.id);
  res.json({ok:true});
});

/* ══ CLIENT REVIEWS ═══════════════════════════════════════ */
// Public review form (no auth)
app.get("/review", (_req,res) => {
  const staff = db.prepare("SELECT id,name FROM staff WHERE role LIKE 'stylist%' OR role LIKE 'cx%' ORDER BY name").all();
  const staffOptions = staff.map(s=>`<option value="${s.id}">${s.name}</option>`).join('');
  res.send(`<!DOCTYPE html>
<html><head><meta charset="UTF-8"><meta name="viewport" content="width=device-width,initial-scale=1">
<title>TOUCH'D — Leave a Review</title>
<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:'Helvetica Neue',Arial,sans-serif;background:linear-gradient(135deg,#5c1233,#2b0f1a);min-height:100vh;display:flex;align-items:center;justify-content:center;padding:20px}
.card{background:#fff;border-radius:20px;padding:32px;max-width:440px;width:100%;box-shadow:0 20px 60px rgba(0,0,0,.3)}
.logo{font-size:26px;font-weight:800;color:#5c1233;text-align:center;letter-spacing:1px;margin-bottom:4px}
.sub{text-align:center;font-size:13px;color:#8a6b78;margin-bottom:24px}
label{display:block;font-size:11px;font-weight:700;color:#5c1233;text-transform:uppercase;letter-spacing:.4px;margin-bottom:5px}
input,select,textarea{width:100%;padding:10px 12px;border-radius:8px;border:1px solid #e3c3d3;font-size:14px;font-family:inherit;margin-bottom:14px}
.stars{display:flex;gap:8px;margin-bottom:14px;font-size:32px;cursor:pointer}
.star{color:#e3c3d3;transition:color .1s}.star.active{color:#f5ca5c}
button{background:#5c1233;color:#fff;border:none;padding:12px;border-radius:8px;font-weight:700;font-size:15px;width:100%;cursor:pointer}
.success{text-align:center;padding:40px 20px;display:none}
.success h2{color:#2e9e6a;font-size:22px;margin-bottom:10px}
</style></head>
<body><div class="card">
<div id="form-section">
<div class="logo">TOUCH'D</div>
<div class="sub">The Wig Authority · Share Your Experience</div>
<label>Your Name (optional)</label><input id="name" placeholder="e.g. Amara">
<label>Stylist / Staff Member</label>
<select id="staff"><option value="">— General Review —</option>${staffOptions}</select>
<label>Your Rating</label>
<div class="stars" id="stars">
  <span class="star" data-v="1">★</span><span class="star" data-v="2">★</span>
  <span class="star" data-v="3">★</span><span class="star" data-v="4">★</span>
  <span class="star" data-v="5">★</span>
</div>
<input type="hidden" id="rating" value="5">
<label>Your Comments</label>
<textarea id="comment" rows="4" placeholder="Tell us about your experience..."></textarea>
<button onclick="submitReview()">Submit Review</button>
</div>
<div class="success" id="success">
<h2>💜 Thank You!</h2>
<p style="color:#8a6b78;">Your review has been received. We're grateful for your feedback and look forward to serving you again.</p>
<p style="margin-top:16px;font-weight:700;color:#5c1233;">TOUCH'D — Do Everything With Love</p>
</div>
</div>
<script>
let rating=5;
document.querySelectorAll('.star').forEach(s=>{
  s.addEventListener('click',()=>{rating=+s.dataset.v;document.getElementById('rating').value=rating;document.querySelectorAll('.star').forEach(st=>st.classList.toggle('active',+st.dataset.v<=rating));});
});
document.querySelectorAll('.star').forEach(s=>s.classList.add('active'));
async function submitReview(){
  const r=await fetch('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({client_name:document.getElementById('name').value||'Anonymous',staff_id:document.getElementById('staff').value||null,rating:+document.getElementById('rating').value,comment:document.getElementById('comment').value,source:'form'})});
  if(r.ok){document.getElementById('form-section').style.display='none';document.getElementById('success').style.display='block';}
}
</script></body></html>`);
});

app.post("/api/reviews", (req,res) => { // public, no auth
  const {client_name,staff_id,rating,comment,source}=req.body;
  if(!rating||rating<1||rating>5) return res.status(400).json({error:"rating 1-5 required"});
  db.prepare("INSERT INTO client_reviews (staff_id,date,client_name,rating,comment,source) VALUES (?,date('now'),?,?,?,?)").run(staff_id||null,client_name||"Anonymous",Number(rating),comment||"",source||"form");
  // Update staff daily review avg if staff specified
  if(staff_id){
    const today=todayStr();
    const reviews=db.prepare("SELECT AVG(rating) as a,COUNT(*) as c FROM client_reviews WHERE staff_id=? AND date=date('now')").get(staff_id);
    db.prepare("UPDATE daily_entries SET reviews_received=?,review_score_avg=? WHERE staff_id=? AND date=?").run(reviews.c,Math.round(reviews.a*10)/10,staff_id,today);
  }
  res.json({ok:true});
});

app.get("/api/reviews", auth, adminOnly, (req,res) => {
  const limit=Number(req.query.limit)||50;
  const rows=db.prepare("SELECT r.*,s.name as staff_name FROM client_reviews r LEFT JOIN staff s ON s.id=r.staff_id ORDER BY r.created_at DESC LIMIT ?").all(limit);
  const summary=db.prepare("SELECT AVG(rating) as avg_rating, COUNT(*) as total, SUM(CASE WHEN rating>=4 THEN 1 ELSE 0 END) as positive FROM client_reviews").get();
  res.json({reviews:rows,summary});
});

app.get("/api/reviews/summary", auth, adminOnly, (_req,res) => {
  const byStaff=db.prepare("SELECT r.staff_id,s.name,AVG(r.rating) as avg,COUNT(*) as cnt FROM client_reviews r JOIN staff s ON s.id=r.staff_id GROUP BY r.staff_id ORDER BY avg DESC").all();
  res.json(byStaff);
});

/* ══ LEADERBOARD ══════════════════════════════════════════ */
app.get("/leaderboard", (_req,res) => {
  res.sendFile(require('path').join(__dirname,'..','client','leaderboard.html'));
});

app.get("/api/leaderboard", auth, (_req,res) => {
  const today=todayStr();
  const weekStart=new Date(); weekStart.setDate(weekStart.getDate()-weekStart.getDay()+1);
  const weekStr=weekStart.toISOString().split('T')[0];
  const staff=db.prepare("SELECT id,name,role FROM staff ORDER BY name").all();
  const board=staff.map(s=>{
    const week=db.prepare("SELECT AVG(score) as a,SUM(revenue) as r,SUM(wigs_added) as w,SUM(clients_served) as c FROM daily_entries WHERE staff_id=? AND date>=?").get(s.id,weekStr);
    const today_e=db.prepare("SELECT score FROM daily_entries WHERE staff_id=? AND date=?").get(s.id,today);
    return {id:s.id,name:s.name,role:s.role,roleLabel:ROLES[s.role]?.label,group:ROLES[s.role]?.group,weekAvg:week?.a?Math.round(week.a*10)/10:null,weekRevenue:week?.r||0,weekWigs:week?.w||0,weekClients:week?.c||0,todayScore:today_e?.score||null};
  }).filter(s=>s.weekAvg!=null).sort((a,b)=>(b.weekAvg||0)-(a.weekAvg||0));
  res.json({week:weekStr,board,updatedAt:new Date().toISOString()});
});

/* ══ AI COACHING SUGGESTIONS ══════════════════════════════
   Supports three providers, checked in this order unless forced:
   1. GEMINI_API_KEY    — Google Gemini, free tier (Flash/Flash-Lite), no card required.
   2. GROQ_API_KEY      — Groq (groq.com), free tier, no card required.
   3. ANTHROPIC_API_KEY — paid, used only if neither key above is set.
   Set AI_PROVIDER=gemini|groq|anthropic in .env to force one explicitly. */
app.post("/api/staff/:id/ai-coaching", auth, adminOnly, async (req,res) => {
  const GEMINI_KEY = process.env.GEMINI_API_KEY;
  const GROQ_KEY = process.env.GROQ_API_KEY;
  const ANTHROPIC_KEY = process.env.ANTHROPIC_API_KEY;
  const forced = (process.env.AI_PROVIDER||"").toLowerCase();
  const provider = ["gemini","groq","anthropic"].includes(forced) ? forced
    : GEMINI_KEY ? "gemini" : GROQ_KEY ? "groq" : ANTHROPIC_KEY ? "anthropic" : null;

  if(!provider) return res.status(400).json({error:"No AI provider configured. Add GEMINI_API_KEY to your .env file (free, no card required — get one at aistudio.google.com/apikey), or GROQ_API_KEY (also free), or ANTHROPIC_API_KEY (paid)."});
  if(provider==="gemini" && !GEMINI_KEY) return res.status(400).json({error:"AI_PROVIDER is set to gemini but GEMINI_API_KEY is missing from .env"});
  if(provider==="groq" && !GROQ_KEY) return res.status(400).json({error:"AI_PROVIDER is set to groq but GROQ_API_KEY is missing from .env"});
  if(provider==="anthropic" && !ANTHROPIC_KEY) return res.status(400).json({error:"AI_PROVIDER is set to anthropic but ANTHROPIC_API_KEY is missing from .env"});

  const s=db.prepare("SELECT id,name,role FROM staff WHERE id=?").get(req.params.id);
  if(!s) return res.status(404).json({error:"Not found"});

  const role=ROLES[s.role]; const roleLabel=role?.label||s.role; const group=role?.group||"";
  const target=role?.target||80; const minPass=role?.minPass||70;

  // Gather last 4 weeks of performance
  const fourWeeks=new Date(); fourWeeks.setDate(fourWeeks.getDate()-28);
  const entries=db.prepare("SELECT * FROM daily_entries WHERE staff_id=? AND date>=? ORDER BY date").all(s.id,fourWeeks.toISOString().split('T')[0]);
  const recentCoaching=db.prepare("SELECT * FROM coaching_notes WHERE staff_id=? ORDER BY date DESC LIMIT 3").all(s.id);
  const activePip=db.prepare("SELECT * FROM pips WHERE staff_id=? AND status='active'").get(s.id);
  const targets=db.prepare("SELECT * FROM staff_targets WHERE staff_id=?").get(s.id);

  const avgScore=entries.length?Math.round(entries.reduce((a,e)=>a+e.score,0)/entries.length*10)/10:null;
  const totalRevenue=entries.reduce((a,e)=>a+e.revenue,0);
  const totalClients=entries.reduce((a,e)=>a+e.clients_served,0);
  const totalNewClients=entries.reduce((a,e)=>a+e.new_clients,0);
  const totalReturningClients=entries.reduce((a,e)=>a+e.returning_clients,0);
  const totalRetailSales=entries.reduce((a,e)=>a+e.retail_sales,0);
  const totalRedos=entries.reduce((a,e)=>a+e.redos,0);
  const totalComplaints=entries.reduce((a,e)=>a+e.complaints,0);
  const totalOvertimeMin=entries.reduce((a,e)=>a+e.overtime_minutes,0);
  const totalInquiries=entries.reduce((a,e)=>a+e.inquiries,0);
  const totalInquiriesConverted=entries.reduce((a,e)=>a+e.inquiries_converted,0);
  const totalReviews=entries.reduce((a,e)=>a+e.reviews_received,0);
  const rebookingRate=totalClients?Math.round(entries.reduce((a,e)=>a+e.clients_rebooked,0)/totalClients*1000)/10:null;
  const noShowRate=totalClients?Math.round(entries.reduce((a,e)=>a+e.no_shows,0)/(totalClients+entries.reduce((a,e)=>a+e.no_shows,0))*1000)/10:null;
  const inquiryConversionRate=totalInquiries?Math.round(totalInquiriesConverted/totalInquiries*1000)/10:null;
  const avgReviewScore=totalReviews?Math.round(entries.reduce((a,e)=>a+e.review_score_avg*e.reviews_received,0)/totalReviews*10)/10:null;

  const prompt=`You are a professional salon business coach for TOUCH'D, a premium wig and salon brand in Lagos, Nigeria. The brand values are Excellence, Integrity, Grace, and Empathy. The brand motto is "Do Everything With Love."

Analyse this team member's performance and give 3-5 specific, actionable, empathetic coaching suggestions.

STAFF: ${s.name}
ROLE: ${roleLabel} (${group})
KPI TARGET: ${target}% | MINIMUM: ${minPass}%

LAST 28 DAYS PERFORMANCE:
- Average Score: ${avgScore||"No data"}${avgScore!=null?"%":""}
- vs Target: ${avgScore?(avgScore>=target?"✓ Meeting target":"✗ "+Math.round(target-avgScore)+"pts below target"):"No data"}
- Revenue Generated: ₦${totalRevenue.toLocaleString()}${targets?.monthly_revenue_target?` (monthly target: ₦${targets.monthly_revenue_target.toLocaleString()})`:""}
- Retail Sales: ₦${totalRetailSales.toLocaleString()}
- Clients Served: ${totalClients} (${totalNewClients} new, ${totalReturningClients} returning)
- Rebooking Rate: ${rebookingRate??"—"}${rebookingRate!=null?"%":""} (target ${targets?.rebooking_target||70}%+)
- No-show Rate: ${noShowRate??"—"}${noShowRate!=null?"%":""}
- Redos (quality issues): ${totalRedos}
- Client Complaints: ${totalComplaints}
- Reviews Received: ${totalReviews}${avgReviewScore!=null?` (avg ${avgReviewScore}/5)`:""}
- Inquiry Conversion: ${totalInquiries?`${totalInquiriesConverted}/${totalInquiries} (${inquiryConversionRate}%)`:"No inquiries logged"}
- Overtime: ${totalOvertimeMin} minutes over the period
${activePip?`- ACTIVE PIP: Yes (started ${activePip.start_date})`:"- On PIP: No"}

RECENT COACHING NOTES: ${recentCoaching.length?recentCoaching.map(n=>`[${n.date}] ${n.note}`).join(" | "):"None"}

Give coaching suggestions that are:
1. Specific to their numbers above — including quality signals (redos, complaints, reviews), not just the score
2. Kind, constructive and in the TOUCH'D culture ("Do Everything With Love")
3. Actionable — what they should DO differently this week
4. No more than 2-3 sentences each
5. Reference their name, ${s.name.split(" ")[0]}, directly

Format as a numbered list. Start with something positive about their performance before addressing areas to improve.`;

  try {
    let text;
    if(provider==="gemini"){
      const model=process.env.GEMINI_MODEL||"gemini-3.5-flash";
      // Gemini 2.5 models use thinkingBudget (0 = fully off).
      // Gemini 3.x models use thinkingLevel instead — sending thinkingBudget to a 3.x
      // model (or vice versa) errors, so pick the right key for whichever model is configured.
      // Gemini 3 Flash/Flash-Lite can't fully disable thinking, so "low" is their floor.
      const thinkingConfig = model.startsWith("gemini-3") ? {thinkingLevel:"low"} : {thinkingBudget:0};
      const requestBody=JSON.stringify({
        contents:[{parts:[{text:prompt}]}],
        generationConfig:{maxOutputTokens:1500, thinkingConfig}
      });

      // Retry once on 429 (rate limit / quota) — Gemini's error response usually
      // includes a suggested retryDelay; fall back to 5s if it's not present.
      let response, data;
      for(let attempt=0; attempt<2; attempt++){
        response=await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${GEMINI_KEY}`,{
          method:"POST", headers:{"Content-Type":"application/json"}, body:requestBody
        });
        data=await response.json();
        if(response.status!==429 || attempt===1) break;
        const retryInfo=data.error?.details?.find(d=>d["@type"]?.includes("RetryInfo"));
        const delaySec=retryInfo?.retryDelay?parseFloat(retryInfo.retryDelay):5;
        await new Promise(r=>setTimeout(r, Math.min(delaySec,15)*1000));
      }
      if(!response.ok){
        if(response.status===429) return res.status(429).json({error:`Gemini's free-tier rate limit was hit twice in a row (model: ${model}). This usually clears within a minute — try again shortly. If it happens often, you may be generating coaching suggestions faster than the free tier allows (a few per minute); consider spacing requests out or checking your quota at ai.dev/rate-limit.`});
        return res.status(500).json({error:data.error?.message||"Gemini API error"});
      }
      const candidate=data.candidates?.[0];
      text=candidate?.content?.parts?.map(p=>p.text||"").join("")||"";
      if(candidate?.finishReason==="MAX_TOKENS" && !text.trim().match(/[.!?]["')]?$/)){
        text+="\n\n⚠️ (Response was cut off before finishing. Try again, or raise maxOutputTokens in the server code if this keeps happening.)";
      }
    } else if(provider==="groq"){
      const response=await fetch("https://api.groq.com/openai/v1/chat/completions",{
        method:"POST",
        headers:{"Content-Type":"application/json","Authorization":`Bearer ${GROQ_KEY}`},
        body:JSON.stringify({model:process.env.GROQ_MODEL||"llama-3.3-70b-versatile",max_tokens:600,messages:[{role:"user",content:prompt}]})
      });
      const data=await response.json();
      if(!response.ok) return res.status(500).json({error:data.error?.message||"Groq API error"});
      text=data.choices?.[0]?.message?.content||"";
    } else {
      const response=await fetch("https://api.anthropic.com/v1/messages",{
        method:"POST",
        headers:{"Content-Type":"application/json","x-api-key":ANTHROPIC_KEY,"anthropic-version":"2023-06-01"},
        body:JSON.stringify({model:"claude-sonnet-4-6",max_tokens:600,messages:[{role:"user",content:prompt}]})
      });
      const data=await response.json();
      if(!response.ok) return res.status(500).json({error:data.error?.message||"Anthropic API error"});
      text=data.content?.[0]?.text||"";
    }
    res.json({suggestions:text, staffName:s.name, role:roleLabel, avgScore, provider, generatedAt:new Date().toISOString()});
  } catch(e) {
    res.status(500).json({error:`Failed to reach ${provider==="gemini"?"Gemini":provider==="groq"?"Groq":"Anthropic"}: `+e.message});
  }
});

}; // end module.exports
