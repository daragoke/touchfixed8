const ROLES = {
  stylist_l0: {
    label: "Apprentice Coach (Level 0)", group: "Stylist",
    pillars: [
      { key: "technique", name: "Technique Compliance", weight: 30 },
      { key: "learning",  name: "Learning & Assessments", weight: 25 },
      { key: "attendance",name: "Attendance & Punctuality", weight: 15 },
      { key: "comm",      name: "Communication", weight: 15 },
      { key: "culture",   name: "Culture & Coachability", weight: 15 },
    ],
    target: 80, minPass: 65,
  },
  stylist_babe: {
    label: "TOUCH'D Babe (Level 1)", group: "Stylist",
    pillars: [
      { key: "technical",  name: "Technical Excellence", weight: 30 },
      { key: "client",     name: "Client Experience", weight: 20 },
      { key: "discipline", name: "Discipline & Professionalism", weight: 20 },
      { key: "revenue",    name: "Productivity & Revenue", weight: 20 },
      { key: "growth",     name: "Growth & Culture", weight: 10 },
    ],
    target: 75, minPass: 70,
  },
  stylist_core: {
    label: "Core (Level 2)", group: "Stylist",
    pillars: [
      { key: "technical",  name: "Technical Excellence", weight: 30 },
      { key: "client",     name: "Client Experience", weight: 20 },
      { key: "discipline", name: "Discipline & Professionalism", weight: 20 },
      { key: "revenue",    name: "Productivity & Revenue", weight: 20 },
      { key: "growth",     name: "Growth & Culture", weight: 10 },
    ],
    target: 80, minPass: 75,
  },
  stylist_corex: {
    label: "Core X (Level 3)", group: "Stylist",
    pillars: [
      { key: "technical",  name: "Technical Excellence", weight: 30 },
      { key: "client",     name: "Client Experience", weight: 20 },
      { key: "discipline", name: "Discipline & Professionalism", weight: 20 },
      { key: "revenue",    name: "Productivity & Revenue", weight: 20 },
      { key: "growth",     name: "Growth & Culture", weight: 10 },
    ],
    target: 85, minPass: 80,
  },
  stylist_prime: {
    label: "Prime (Level 4)", group: "Stylist",
    pillars: [
      { key: "technical",  name: "Technical Excellence", weight: 25 },
      { key: "leadership", name: "Leadership & Culture", weight: 25 },
      { key: "client",     name: "Client Experience", weight: 20 },
      { key: "revenue",    name: "Productivity & Revenue", weight: 20 },
      { key: "growth",     name: "Growth & Innovation", weight: 10 },
    ],
    target: 85, minPass: 82,
  },
  stylist_icon: {
    label: "Icon (Level 5)", group: "Stylist",
    pillars: [
      { key: "technical",  name: "Technical Excellence", weight: 25 },
      { key: "leadership", name: "Leadership & Culture", weight: 25 },
      { key: "client",     name: "Client Experience", weight: 20 },
      { key: "revenue",    name: "Productivity & Revenue", weight: 20 },
      { key: "growth",     name: "Growth & Innovation", weight: 10 },
    ],
    target: 90, minPass: 85,
  },
  stylist_master: {
    label: "Master (Level 6)", group: "Stylist",
    pillars: [
      { key: "technical",  name: "Technical Excellence", weight: 25 },
      { key: "leadership", name: "Leadership & Culture", weight: 25 },
      { key: "client",     name: "Client Experience", weight: 20 },
      { key: "revenue",    name: "Productivity & Revenue", weight: 20 },
      { key: "growth",     name: "Growth & Innovation", weight: 10 },
    ],
    target: 95, minPass: 90,
  },
  cx_trainee: {
    label: "CX Trainee (Level 1)", group: "Client Experience",
    pillars: [
      { key: "comm",      name: "Communication Excellence", weight: 35 },
      { key: "journey",   name: "Client Journey", weight: 30 },
      { key: "prof",      name: "Professionalism", weight: 20 },
      { key: "learning",  name: "Learning & Systems", weight: 15 },
    ],
    target: 75, minPass: 65,
  },
  cx_officer: {
    label: "CX Officer (Level 2–3)", group: "Client Experience",
    pillars: [
      { key: "comm",      name: "Communication Excellence", weight: 30 },
      { key: "journey",   name: "Client Journey Management", weight: 25 },
      { key: "rebooking", name: "Rebooking & Retention", weight: 25 },
      { key: "prof",      name: "Professionalism", weight: 10 },
      { key: "sales",     name: "Sales & Product Knowledge", weight: 10 },
    ],
    target: 80, minPass: 70,
  },
  cx_senior: {
    label: "CX Senior Officer (Level 3)", group: "Client Experience",
    pillars: [
      { key: "comm",      name: "Communication Excellence", weight: 25 },
      { key: "journey",   name: "Client Journey Management", weight: 25 },
      { key: "rebooking", name: "Rebooking & Retention", weight: 25 },
      { key: "leadership",name: "Leadership", weight: 15 },
      { key: "sales",     name: "Sales & Product Knowledge", weight: 10 },
    ],
    target: 85, minPass: 80,
  },
  ops_manager: {
    label: "Operations Manager", group: "Support",
    pillars: [
      { key: "ops",     name: "Operational Excellence", weight: 35 },
      { key: "team",    name: "Team Performance Management", weight: 25 },
      { key: "comm",    name: "Communication & Reporting", weight: 20 },
      { key: "process", name: "Process Improvement", weight: 10 },
      { key: "culture", name: "Brand & Culture", weight: 10 },
    ],
    target: 80, minPass: 70,
  },
  admin_pc: {
    label: "Admin / People & Culture", group: "Support",
    pillars: [
      { key: "records",  name: "Records & Documentation", weight: 30 },
      { key: "systems",  name: "Systems & Processes", weight: 25 },
      { key: "people",   name: "People Support", weight: 25 },
      { key: "comm",     name: "Communication", weight: 10 },
      { key: "culture",  name: "Culture & Professionalism", weight: 10 },
    ],
    target: 80, minPass: 70,
  },
  facility: {
    label: "Facility Management", group: "Support",
    pillars: [
      { key: "clean",     name: "Cleanliness & Presentation", weight: 40 },
      { key: "inventory", name: "Inventory & Supplies", weight: 25 },
      { key: "maint",     name: "Maintenance & Safety", weight: 20 },
      { key: "reliability",name: "Reliability", weight: 15 },
    ],
    target: 80, minPass: 70,
  },
  domestic: {
    label: "Domestic Staff", group: "Support",
    pillars: [
      { key: "clean",      name: "Cleanliness Standards", weight: 45 },
      { key: "reliability",name: "Reliability & Attendance", weight: 30 },
      { key: "comm",       name: "Communication", weight: 15 },
      { key: "conduct",    name: "Conduct & Professionalism", weight: 10 },
    ],
    target: 80, minPass: 70,
  },
  security: {
    label: "Security", group: "Support",
    pillars: [
      { key: "safety",   name: "Access & Safety", weight: 35 },
      { key: "conduct",  name: "Client-Facing Conduct", weight: 30 },
      { key: "incident", name: "Incident Management", weight: 20 },
      { key: "reliability",name: "Reliability", weight: 15 },
    ],
    target: 80, minPass: 70,
  },
};

// Promotion path: consecutive weeks needed at threshold to qualify
const PROMOTION_REQUIREMENTS = {
  stylist_l0:    { weeks: 4,  threshold: 80, nextRole: "stylist_babe",  nextLabel: "TOUCH'D Babe (Level 1)",  founderRequired: true  },
  stylist_babe:  { weeks: 8,  threshold: 75, nextRole: "stylist_core",  nextLabel: "Core (Level 2)",           founderRequired: false },
  stylist_core:  { weeks: 8,  threshold: 80, nextRole: "stylist_corex", nextLabel: "Core X (Level 3)",         founderRequired: false },
  stylist_corex: { weeks: 8,  threshold: 85, nextRole: "stylist_prime", nextLabel: "Prime (Level 4)",          founderRequired: true  },
  stylist_prime: { weeks: 12, threshold: 85, nextRole: "stylist_icon",  nextLabel: "Icon (Level 5)",           founderRequired: true  },
  stylist_icon:  { weeks: 12, threshold: 90, nextRole: "stylist_master",nextLabel: "Master (Level 6)",         founderRequired: true  },
  cx_trainee:    { weeks: 4,  threshold: 75, nextRole: "cx_officer",    nextLabel: "CX Officer (Level 2–3)",   founderRequired: false },
  cx_officer:    { weeks: 8,  threshold: 80, nextRole: "cx_senior",     nextLabel: "CX Senior Officer",        founderRequired: false },
  cx_senior:     { weeks: 8,  threshold: 85, nextRole: null,            nextLabel: "CX Supervisor",            founderRequired: true  },
};

const RATING_SCALE = [
  { min: 90, label: "Outstanding",           action: "Eligible for promotion review",  color: "#7a1f4b" },
  { min: 80, label: "Exceeds Expectations",  action: "On track — continue",            color: "#a8447a" },
  { min: 70, label: "Meets Expectations",    action: "Maintain — grow toward next",    color: "#2e7d6e" },
  { min: 60, label: "Needs Improvement",     action: "Coaching plan required",         color: "#d99a3f" },
  { min: 0,  label: "Unsatisfactory",        action: "Formal review or PIP",           color: "#b23b3b" },
];

function getRating(pct) {
  return RATING_SCALE.find((r) => pct >= r.min) || RATING_SCALE[RATING_SCALE.length - 1];
}

function getBonus(pct) {
  if (pct >= 90) return 50000;
  if (pct >= 80) return 35000;
  if (pct >= 70) return 20000;
  if (pct >= 60) return 10000;
  return 0;
}

function computePct(role, scores) {
  const cfg = ROLES[role];
  if (!cfg || !scores) return null;
  let pct = 0;
  cfg.pillars.forEach((p) => {
    const v = scores[p.key] != null ? Number(scores[p.key]) : 0;
    pct += (v / 5) * p.weight;
  });
  return Math.round(pct * 10) / 10;
}

// ISO week key: "YYYY-Www"
function isoWeek(dateStr) {
  const d = new Date(dateStr + "T12:00:00Z");
  const day = d.getUTCDay() || 7;
  d.setUTCDate(d.getUTCDate() + 4 - day);
  const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1));
  const wk = Math.ceil(((d - yearStart) / 86400000 + 1) / 7);
  return `${d.getUTCFullYear()}-W${String(wk).padStart(2, "0")}`;
}

// ─── OFFICIAL CAREER PATHWAYS & SALARY BANDS ──────────────
const CAREER_PATHS = {
  stylist: {
    name: "Stylist Track",
    icon: "✂️",
    color: "#5c1233",
    logic: true,
    levels: [
      { id:"stylist_l0",    title:"Level 0 — Apprentice Coach",  min:60000,   max:null,    benefits:"Basic",                    badge:"" },
      { id:"stylist_l1",    title:"Level 1",                     min:60000,   max:null,    benefits:"Basic",                    badge:"" },
      { id:"stylist_babe",  title:"Babe",                        min:130000,  max:null,    benefits:"Bonus Eligible",           badge:"✨" },
      { id:"stylist_core",  title:"Core",                        min:230000,  max:null,    benefits:"Bonus + Perks",            badge:"⭐" },
      { id:"stylist_corex", title:"Core X",                      min:290000,  max:null,    benefits:"Bonus + Perks",            badge:"⭐" },
      { id:"stylist_prime", title:"Prime",                       min:350000,  max:null,    benefits:"Full Perks",               badge:"👑" },
      { id:"stylist_icon",  title:"Icon",                        min:650000,  max:null,    benefits:"Full Benefits",            badge:"💎" },
      { id:"stylist_master",title:"Master",                      min:700000,  max:1200000, benefits:"Full Benefits + Perf. Bonus", badge:"🏆" },
    ],
  },
  cx: {
    name: "Client Experience Track",
    icon: "💬",
    color: "#1a3a7a",
    logic: true,
    levels: [
      { id:"cx_l1",          title:"CX Level 1",            min:150000,  max:null,    benefits:"Basic",                       badge:"" },
      { id:"cx_l2",          title:"CX Level 2",            min:175000,  max:null,    benefits:"Basic",                       badge:"" },
      { id:"cx_l3",          title:"CX Level 3",            min:200000,  max:null,    benefits:"Basic",                       badge:"" },
      { id:"cx_officer1",    title:"CX Officer 1",          min:230000,  max:null,    benefits:"+ Commission",                badge:"🎖" },
      { id:"cx_officer2",    title:"CX Officer 2",          min:240000,  max:null,    benefits:"+ Commission",                badge:"🎖" },
      { id:"cx_officer3",    title:"CX Officer 3",          min:250000,  max:null,    benefits:"+ Commission",                badge:"🎖" },
      { id:"cx_asst_mgr",    title:"Assistant Manager",     min:350000,  max:null,    benefits:"+ Commission",                badge:"⭐" },
      { id:"cx_manager",     title:"Manager",               min:400000,  max:null,    benefits:"+ Commission",                badge:"👑" },
      { id:"cx_district_mgr",title:"District Manager",      min:700000,  max:null,    benefits:"Full Benefits",               badge:"💎" },
      { id:"cx_asst_reg",    title:"Assistant Regional",    min:850000,  max:null,    benefits:"Full Benefits",               badge:"💎" },
      { id:"cx_regional",    title:"Regional Manager",      min:1200000, max:null,    benefits:"Full Benefits",               badge:"🏆" },
    ],
  },
  facility: {
    name: "Domestic & Facility Track",
    icon: "🏠",
    color: "#2e7d6e",
    logic: true,
    levels: [
      { id:"fac_cleaner",       title:"Cleaner",                    min:60000,  max:null,   benefits:"Basic",           badge:"" },
      { id:"fac_housekeeper",   title:"Housekeeper",                min:75000,  max:null,   benefits:"Basic",           badge:"" },
      { id:"fac_asst_mgr",      title:"Assistant Facility Manager", min:100000, max:null,   benefits:"Basic",           badge:"⭐" },
      { id:"fac_manager",       title:"Facility Manager",           min:150000, max:null,   benefits:"Perks",           badge:"👑" },
      { id:"fac_district",      title:"District Manager",           min:300000, max:null,   benefits:"Perks",           badge:"💎" },
      { id:"fac_district_sr",   title:"Senior District Manager",    min:500000, max:null,   benefits:"Full Benefits",   badge:"🏆" },
    ],
  },
  admin: {
    name: "Admin Track",
    icon: "📋",
    color: "#7a4d00",
    logic: true,
    levels: [
      { id:"admin_asst_hr",     title:"Assistant Human Resources",  min:130000,  max:null,   benefits:"Basic",               badge:"" },
      { id:"admin_hr_officer",  title:"Admin HR Officer",           min:150000,  max:null,   benefits:"Basic",               badge:"" },
      { id:"admin_sr_officer",  title:"Senior Admin Officer",       min:250000,  max:null,   benefits:"Perks",               badge:"⭐" },
      { id:"admin_manager",     title:"Admin Manager",              min:300000,  max:null,   benefits:"Perks",               badge:"👑" },
      { id:"admin_head",        title:"Head of Admin",              min:350000,  max:null,   benefits:"Perks",               badge:"💎" },
      { id:"ops_manager",       title:"Operations Manager",         min:400000,  max:null,   benefits:"Full Benefits",       badge:"💎" },
      { id:"admin_gm",          title:"General Manager",            min:500000,  max:null,   benefits:"Full Benefits",       badge:"🏆" },
      { id:"admin_regional_mgr",title:"Regional Manager",           min:1200000, max:null,   benefits:"Super Full Benefits", badge:"🌟" },
    ],
  },
  hr: {
    name: "Human Resources Track",
    icon: "👥",
    color: "#3a1a5c",
    logic: true,
    levels: [
      { id:"hr_asst",      title:"Assistant Human Resources", min:175000,  max:null, benefits:"Basic",           badge:"" },
      { id:"hr_officer",   title:"HR Officer",                min:200000,  max:null, benefits:"Basic",           badge:"" },
      { id:"hr_supervisor",title:"HR Supervisor",             min:250000,  max:null, benefits:"Perks",           badge:"⭐" },
      { id:"hr_manager",   title:"HR Manager",                min:350000,  max:null, benefits:"Full Benefits",   badge:"👑" },
      { id:"hr_head",      title:"Head of HR",                min:400000,  max:null, benefits:"Full Benefits",   badge:"💎" },
      { id:"hr_director",  title:"Director of HR",            min:600000,  max:null, benefits:"Full Benefits",   badge:"💎" },
      { id:"hr_chief",     title:"Chief HR Officer",          min:1000000, max:null, benefits:"Full Benefits",   badge:"🏆" },
    ],
  },
  pa: {
    name: "Admin Assistants & PA Track",
    icon: "🗂",
    color: "#8a2456",
    logic: true,
    levels: [
      { id:"aa_admin_asst",  title:"Admin Assistant",              min:150000, max:null, benefits:"Basic",  badge:"" },
      { id:"aa_pa",          title:"Personal Assistant",           min:170000, max:null, benefits:"Basic",  badge:"" },
      { id:"aa_senior_pa",   title:"Senior Personal Assistant",    min:200000, max:null, benefits:"Perks",  badge:"⭐" },
      { id:"aa_epa",         title:"Executive Personal Assistant", min:350000, max:null, benefits:"Perks",  badge:"👑" },
      { id:"aa_senior_epa",  title:"Senior EPA",                   min:400000, max:null, benefits:"Perks",  badge:"💎" },
      { id:"aa_chief_staff", title:"Chief of Staff",               min:700000, max:null, benefits:"Full Benefits", badge:"🏆" },
    ],
  },
};

module.exports = { ROLES, PROMOTION_REQUIREMENTS, RATING_SCALE, CAREER_PATHS, getRating, getBonus, computePct, isoWeek };
