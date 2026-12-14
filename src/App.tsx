import { useEffect, useMemo, useState } from 'react'
import { Activity, Building2, ChevronDown, ChevronLeft, Globe2, LayoutDashboard, Menu, Monitor, Plus, Search, Settings, ShieldCheck, Users, Weight, X, UserRound, ClipboardList, LogOut } from 'lucide-react'
import { useAuth } from './AuthGate'

type Company = { id: string; name: string; location: string }
type Specialist = { id: string; name: string; email: string; companyId: string }
type Device = { id: string; name: string; model: string; companyId: string; specialistId: string }
type Section = 'overview' | 'companies' | 'devices' | 'specialists' | 'settings'
type Modal = 'company' | 'device' | 'specialist' | null

const copy = {
  ar: {
    subtitle:'إدارة مراكز القياس', overview:'نظرة عامة', companies:'الشركات والمراكز', devices:'الأجهزة', specialists:'الأخصائيون', settings:'الإعدادات',
    workspace:'مساحة العمل', workspaceName:'مساحة الإدارة', secure:'الخصوصية والأمان', secureNote:'لا توجد بيانات عملاء في هذه النسخة',
    heading:'إدارة منظومتك من مكان واحد', intro:'أضف الشركات، سجّل أجهزتها، وعيّن الأخصائي المسؤول عن كل جهاز.',
    addCompany:'إضافة شركة', addDevice:'إضافة جهاز', addSpecialist:'إضافة أخصائي', totalCompanies:'الشركات', totalDevices:'الأجهزة', totalSpecialists:'الأخصائيون', assignments:'الأجهزة المعيّنة',
    quickTitle:'إعداد المنظومة', quickIntro:'ابدأ بإضافة بيانات التشغيل الفعلية.', companiesTitle:'الشركات المسجلة', devicesTitle:'الأجهزة المسجلة', specialistsTitle:'الأخصائيون',
    search:'ابحث بالاسم أو الموديل...', company:'الشركة', device:'الجهاز', model:'الموديل', specialist:'الأخصائي المسؤول', location:'الموقع', email:'البريد الإلكتروني',
    noCompanies:'لا توجد شركات مضافة بعد', noDevices:'لا توجد أجهزة مسجلة بعد', noSpecialists:'لا يوجد أخصائيون مضافون بعد', emptyHint:'ابدأ بإضافة أول سجل فعلي لتظهر بياناته هنا.',
    createCompany:'شركة جديدة', createDevice:'تسجيل جهاز', createSpecialist:'إضافة أخصائي جديد', name:'الاسم', cancel:'إلغاء', save:'إضافة', choose:'اختر', required:'هذا الحقل مطلوب',
    companyName:'اسم الشركة أو المركز', city:'المدينة / الفرع', deviceName:'اسم تعريفي للجهاز', deviceModel:'طراز الجهاز', specialistName:'اسم الأخصائي', emailPlaceholder:'name@example.com',
    language:'اللغة', arabic:'العربية', english:'English', noAssignment:'غير معيّن', assigned:'مُعيّن', unassigned:'غير معيّن',
    overviewHint:'لن تظهر إحصائيات أو أرقام حتى تُسجّل بيانات فعلية.', logout:'تسجيل الخروج', loading:'جارٍ تحميل البيانات...', loadError:'تعذر تحميل البيانات من الخادم.', systemStatus:'حالة النظام', frontendOnly:'يتطلب إعداد قاعدة D1 في Cloudflare قبل التشغيل',
    footer:'JewelFit · إدارة مراكز القياس', noCustomerData:'لا توجد بيانات عملاء أو قياسات تجريبية. بيانات الشركات والأجهزة والأخصائيين التي تضيفها هنا مؤقتة في هذه المرحلة.',
    duplicate:'يوجد سجل بهذا الاسم بالفعل.', saved:'تم حفظ البيانات بنجاح.', filterAll:'كل الشركات', unassignedDevices:'أجهزة دون أخصائي'
  },
  en: {
    subtitle:'Measurement Center Management', overview:'Overview', companies:'Companies & Centers', devices:'Devices', specialists:'Specialists', settings:'Settings',
    workspace:'Workspace', workspaceName:'Admin workspace', secure:'Privacy & security', secureNote:'No client data in this version',
    heading:'Manage your operation in one place', intro:'Add companies, register their devices, and assign a specialist to each device.',
    addCompany:'Add company', addDevice:'Add device', addSpecialist:'Add specialist', totalCompanies:'Companies', totalDevices:'Devices', totalSpecialists:'Specialists', assignments:'Assigned devices',
    quickTitle:'Set up your workspace', quickIntro:'Start by adding your real operational records.', companiesTitle:'Registered companies', devicesTitle:'Registered devices', specialistsTitle:'Specialists',
    search:'Search by name or model...', company:'Company', device:'Device', model:'Model', specialist:'Assigned specialist', location:'Location', email:'Email',
    noCompanies:'No companies added yet', noDevices:'No devices registered yet', noSpecialists:'No specialists added yet', emptyHint:'Add your first real record to see it listed here.',
    createCompany:'New company', createDevice:'Register device', createSpecialist:'Add a specialist', name:'Name', cancel:'Cancel', save:'Add', choose:'Select',
    required:'This field is required', companyName:'Company or center name', city:'City / branch', deviceName:'Device display name', deviceModel:'Device model', specialistName:'Specialist name', emailPlaceholder:'name@example.com',
    language:'Language', arabic:'العربية', english:'English', noAssignment:'Not assigned', assigned:'Assigned', unassigned:'Unassigned',
    overviewHint:'No metrics will appear until real records are entered.', logout:'Sign out', loading:'Loading records...', loadError:'Could not load records from the server.', systemStatus:'System status', frontendOnly:'Cloudflare D1 setup is required before operation',
    footer:'JewelFit · Measurement Center Management', noCustomerData:'No sample clients or measurements. Companies, devices, and specialists you add here are temporary at this stage.',
    duplicate:'A record with this name already exists.', saved:'Saved successfully.', filterAll:'All companies', unassignedDevices:'Devices without a specialist'
  }
} as const

export default function App() {
  const { user, logout } = useAuth()
  const [lang,setLang] = useState<'ar'|'en'>('ar')
  const t = copy[lang]
  const rtl = lang === 'ar'
  const [section,setSection] = useState<Section>('overview')
  const [modal,setModal] = useState<Modal>(null)
  const [mobileOpen,setMobileOpen] = useState(false)
  const [query,setQuery] = useState('')
  const [companies,setCompanies] = useState<Company[]>([])
  const [specialists,setSpecialists] = useState<Specialist[]>([])
  const [devices,setDevices] = useState<Device[]>([])
  const [notice,setNotice] = useState('')
  const [loading,setLoading] = useState(true)
  const [form,setForm] = useState({name:'',location:'',model:'',companyId:'',specialistId:'',email:''})

  useEffect(()=>{ document.documentElement.lang=lang; document.documentElement.dir=rtl?'rtl':'ltr'; document.title='JewelFit | '+(rtl?'إدارة مراكز القياس':'Center Management') },[lang,rtl])
  useEffect(()=>{let active=true;(async()=>{
    try{
      const [co,sp,de]=await Promise.all([fetch('/api/companies',{credentials:'same-origin'}),fetch('/api/specialists',{credentials:'same-origin'}),fetch('/api/devices',{credentials:'same-origin'})])
      if(!co.ok||!sp.ok||!de.ok)throw new Error('api')
      const [companiesData,specialistsData,devicesData]=await Promise.all([co.json(),sp.json(),de.json()]) as [{items:Company[]},{items:Specialist[]},{items:Device[]}]
      if(active){setCompanies(companiesData.items||[]);setSpecialists(specialistsData.items||[]);setDevices(devicesData.items||[])}
    }catch{if(active)setNotice(t.loadError)}
    finally{if(active)setLoading(false)}
  })();return()=>{active=false}},[])
  const filteredDevices=useMemo(()=>devices.filter(d=>(d.name+' '+d.model).toLowerCase().includes(query.toLowerCase())),[devices,query])
  const nav=[['overview',LayoutDashboard,t.overview],['companies',Building2,t.companies],['devices',Monitor,t.devices],['specialists',Users,t.specialists],['settings',Settings,t.settings]] as const
  function openModal(kind:Modal){setForm({name:'',location:'',model:'',companyId:'',specialistId:'',email:''});setNotice('');setModal(kind)}
  async function save(event:React.FormEvent){event.preventDefault();const name=form.name.trim();if(!name)return
    if(modal==='specialist'&&!form.companyId){setNotice(t.required);return}
    if(modal==='device'&&(!form.companyId||!form.model.trim())){setNotice(t.required);return}
    const endpoint=modal==='company'?'/api/companies':modal==='specialist'?'/api/specialists':'/api/devices'
    const body=modal==='company'?{name,location:form.location.trim()}:modal==='specialist'?{name,email:form.email.trim(),companyId:form.companyId}:{name,model:form.model.trim(),companyId:form.companyId,specialistId:form.specialistId}
    try{
      const response=await fetch(endpoint,{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
      const result=await response.json() as {id:string;name:string;location?:string;email?:string;companyId?:string;model?:string;specialistId?:string|null;error?:string}
      if(!response.ok)throw new Error(result.error||t.loadError)
      if(modal==='company')setCompanies(v=>[...v,result as Company])
      if(modal==='specialist')setSpecialists(v=>[...v,result as Specialist])
      if(modal==='device')setDevices(v=>[...v,{...(result as Device)}])
      setModal(null);setNotice(t.saved)
    }catch(e){setNotice(e instanceof Error?e.message:t.loadError)}
  }
  const companyName=(id:string)=>companies.find(c=>c.id===id)?.name||'—'
  const specialistName=(id:string)=>specialists.find(s=>s.id===id)?.name||t.noAssignment
  const empty=(title:string)=><div className="empty"><div className="empty-icon"><ClipboardList size={23}/></div><b>{title}</b><span>{t.emptyHint}</span></div>
  return <div className="app" dir={rtl?'rtl':'ltr'}>
    <aside className={'sidebar '+(mobileOpen?'open':'')}>
      <div className="brand"><div className="brand-mark"><Activity size={22}/></div><div><b>JewelFit</b><span>{t.subtitle}</span></div><button className="icon-btn close-menu" onClick={()=>setMobileOpen(false)}><X size={18}/></button></div>
      <div className="workspace"><div className="workspace-symbol"><Building2 size={18}/></div><div><small>{t.workspace}</small><b>{t.workspaceName}</b></div><ChevronDown size={15}/></div>
      <div className="nav-label">{t.overview}</div>
      <nav>{nav.map(([id,Icon,label])=><button key={id} className={'nav-link '+(section===id?'selected':'')} onClick={()=>{setSection(id);setMobileOpen(false)}}><Icon size={18}/><span>{label}</span><ChevronLeft className="nav-arrow" size={15}/></button>)}</nav>
      <div className="sidebar-bottom"><div className="security"><ShieldCheck size={19}/><div><b>{t.secure}</b><span>{t.secureNote}</span></div></div><div className="sidebar-foot">JewelFit · v0.2</div></div>
    </aside>
    {mobileOpen&&<button className="scrim" onClick={()=>setMobileOpen(false)} aria-label="Close navigation"/>}
    <main className="main">
      <header className="topbar"><div className="top-start"><button className="icon-btn menu-btn" onClick={()=>setMobileOpen(true)}><Menu size={20}/></button><div className="crumb">JewelFit <ChevronLeft size={14}/><b>{nav.find(x=>x[0]===section)?.[2]}</b></div></div><div className="top-actions"><button className="language" onClick={()=>setLang(rtl?'en':'ar')}><Globe2 size={16}/>{rtl?'English':'العربية'}</button><span className="admin-label">{user.name}</span><button className="language" onClick={()=>void logout()}><LogOut size={15}/>{t.logout}</button></div></header>
      <div className="content">
        <section className="hero"><div><div className="eyebrow"><span/> JEWELFIT MANAGEMENT</div><h1>{section==='overview'?t.heading:nav.find(x=>x[0]===section)?.[2]}</h1><p>{section==='overview'?t.intro:t.quickIntro}</p></div><div className="hero-actions"><button className="btn btn-primary" onClick={()=>openModal('company')}><Plus size={17}/>{t.addCompany}</button><button className="btn btn-outline" onClick={()=>openModal('device')}><Plus size={17}/>{t.addDevice}</button></div></section>
        {notice&&<div className="notice" role="status">{notice}<button onClick={()=>setNotice('')}><X size={15}/></button></div>}
        {loading?<section className="panel">{empty(t.loading)}</section>:section==='overview'&&<><section className="metrics">
          {[[Building2,t.totalCompanies,companies.length],[Monitor,t.totalDevices,devices.length],[Users,t.totalSpecialists,specialists.length],[Weight,t.assignments,devices.filter(d=>d.specialistId).length]].map(([Icon,label,value],i)=>{const I=Icon as typeof Building2;return <article className="metric" key={i}><div className={'metric-icon m'+i}><I size={19}/></div><span>{label as string}</span><strong>{value as number}</strong></article>})}
        </section><div className="section-heading"><div><h2>{t.quickTitle}</h2><p>{t.quickIntro}</p></div></div><div className="setup-grid">
          <button className="setup-card" onClick={()=>openModal('company')}><span className="setup-icon"><Building2 size={22}/></span><b>{t.addCompany}</b><small>{t.companiesTitle}</small><Plus size={18} className="setup-plus"/></button>
          <button className="setup-card" onClick={()=>openModal('device')}><span className="setup-icon"><Monitor size={22}/></span><b>{t.addDevice}</b><small>{t.devicesTitle}</small><Plus size={18} className="setup-plus"/></button>
          <button className="setup-card" onClick={()=>openModal('specialist')}><span className="setup-icon"><UserRound size={22}/></span><b>{t.addSpecialist}</b><small>{t.specialistsTitle}</small><Plus size={18} className="setup-plus"/></button>
        </div><div className="empty-overview"><ShieldCheck size={19}/><div><b>{t.systemStatus}</b><span>{t.overviewHint}</span></div></div></>}
        {section==='companies'&&<section className="panel"><div className="panel-head"><div><h2>{t.companiesTitle}</h2><p>{companies.length}</p></div><button className="btn btn-primary" onClick={()=>openModal('company')}><Plus size={16}/>{t.addCompany}</button></div>{companies.length? <div className="record-list">{companies.map(c=><div className="record" key={c.id}><div className="record-icon"><Building2 size={19}/></div><div className="record-main"><b>{c.name}</b><span>{c.location||'—'}</span></div><small>{devices.filter(d=>d.companyId===c.id).length} {t.devices}</small></div>)}</div>:empty(t.noCompanies)}</section>}
        {section==='devices'&&<section className="panel"><div className="panel-head"><div><h2>{t.devicesTitle}</h2><p>{devices.length}</p></div><button className="btn btn-primary" onClick={()=>openModal('device')}><Plus size={16}/>{t.addDevice}</button></div><div className="search"><Search size={17}/><input value={query} onChange={e=>setQuery(e.target.value)} placeholder={t.search}/></div>{filteredDevices.length?<div className="record-list">{filteredDevices.map(d=><div className="record" key={d.id}><div className="record-icon"><Monitor size={19}/></div><div className="record-main"><b>{d.name}</b><span>{companyName(d.companyId)} · {d.model||'—'}</span></div><small>{specialistName(d.specialistId)}</small></div>)}</div>:empty(t.noDevices)}</section>}
        {section==='specialists'&&<section className="panel"><div className="panel-head"><div><h2>{t.specialistsTitle}</h2><p>{specialists.length}</p></div><button className="btn btn-primary" onClick={()=>openModal('specialist')}><Plus size={16}/>{t.addSpecialist}</button></div>{specialists.length?<div className="record-list">{specialists.map(s=><div className="record" key={s.id}><div className="record-icon"><UserRound size={19}/></div><div className="record-main"><b>{s.name}</b><span>{s.email||'—'}</span></div><small>{devices.filter(d=>d.specialistId===s.id).length} {t.devices} · {companyName(s.companyId)}</small></div>)}</div>:empty(t.noSpecialists)}</section>}
        {section==='settings'&&<section className="panel settings-panel"><h2>{t.language}</h2><button className="language-setting" onClick={()=>setLang('ar')}>{t.arabic} {lang==='ar'?'✓':''}</button><button className="language-setting" onClick={()=>setLang('en')}>{t.english} {lang==='en'?'✓':''}</button><div className="empty-overview"><ShieldCheck size={19}/><div><b>{t.systemStatus}</b><span>{t.frontendOnly}</span></div></div></section>}
        <footer>{t.footer}<span>{t.frontendOnly}</span></footer>
      </div>
    </main>
    {modal&&<div className="modal-layer" onMouseDown={()=>setModal(null)}><section className="modal" onMouseDown={e=>e.stopPropagation()}><div className="modal-title"><div><h2>{modal==='company'?t.createCompany:modal==='device'?t.createDevice:t.createSpecialist}</h2><p>{t.required}</p></div><button className="icon-btn" onClick={()=>setModal(null)}><X size={19}/></button></div><form onSubmit={save}>
      {modal==='company'&&<><label>{t.companyName}<input required autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>{t.city}<input value={form.location} onChange={e=>setForm({...form,location:e.target.value})}/></label></>}
      {modal==='specialist'&&<><label>{t.specialistName}<input required autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>{t.company}<select required value={form.companyId} onChange={e=>setForm({...form,companyId:e.target.value})}><option value="">{t.choose}</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>{t.email}<input type="email" placeholder={t.emailPlaceholder} value={form.email} onChange={e=>setForm({...form,email:e.target.value})}/></label></>}
      {modal==='device'&&<><label>{t.deviceName}<input required autoFocus value={form.name} onChange={e=>setForm({...form,name:e.target.value})}/></label><label>{t.model}<input required value={form.model} onChange={e=>setForm({...form,model:e.target.value})} placeholder="InBody K3B"/></label><label>{t.company}<select required value={form.companyId} onChange={e=>setForm({...form,companyId:e.target.value,specialistId:''})}><option value="">{t.choose}</option>{companies.map(c=><option key={c.id} value={c.id}>{c.name}</option>)}</select></label><label>{t.specialist}<select value={form.specialistId} onChange={e=>setForm({...form,specialistId:e.target.value})}><option value="">{t.noAssignment}</option>{specialists.filter(s=>s.companyId===form.companyId).map(s=><option key={s.id} value={s.id}>{s.name}</option>)}</select></label></>}
      {notice&&<p className="form-error">{notice}</p>}<div className="modal-actions"><button type="button" className="btn btn-outline" onClick={()=>setModal(null)}>{t.cancel}</button><button className="btn btn-primary" type="submit">{t.save}</button></div>
    </form></section></div>}
  </div>
}
