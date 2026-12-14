import { useMemo, useState } from 'react'
import { Activity, Bell, CalendarDays, ChevronDown, ChevronLeft, ClipboardList, FileText, HeartPulse, LayoutDashboard, Menu, Plus, Search, Settings, ShieldCheck, Sparkles, UserRound, Users, Weight, X } from 'lucide-react'

type Client = {
  id: string; name: string; phone: string; age: number; height: number
  gender: 'أنثى' | 'ذكر'; lastVisit: string; measurements: number; status: 'نشط' | 'متابعة'
}

const demoClients: Client[] = [
  { id: 'JF-1001', name: 'عميلة تجريبية ١', phone: '05XXXXXXXX', age: 29, height: 165, gender: 'أنثى', lastVisit: 'اليوم', measurements: 4, status: 'نشط' },
  { id: 'JF-1002', name: 'عميل تجريبي ٢', phone: '05XXXXXXXX', age: 35, height: 178, gender: 'ذكر', lastVisit: 'أمس', measurements: 2, status: 'متابعة' },
  { id: 'JF-1003', name: 'عميلة تجريبية ٣', phone: '05XXXXXXXX', age: 24, height: 160, gender: 'أنثى', lastVisit: 'قبل ٣ أيام', measurements: 6, status: 'نشط' },
  { id: 'JF-1004', name: 'عميل تجريبي ٤', phone: '05XXXXXXXX', age: 41, height: 172, gender: 'ذكر', lastVisit: 'قبل أسبوع', measurements: 3, status: 'متابعة' },
]

const navigation = [
  { label: 'لوحة التحكم', icon: LayoutDashboard },
  { label: 'العملاء', icon: Users },
  { label: 'قياسات InBody', icon: Activity },
  { label: 'التقارير', icon: FileText },
]

export default function App() {
  const [clients, setClients] = useState(demoClients)
  const [query, setQuery] = useState('')
  const [activeNav, setActiveNav] = useState('لوحة التحكم')
  const [showAdd, setShowAdd] = useState(false)
  const [showSession, setShowSession] = useState(false)
  const [selected, setSelected] = useState<Client | null>(null)
  const [mobileMenu, setMobileMenu] = useState(false)
  const [form, setForm] = useState({ name: '', phone: '', age: '', height: '', gender: 'أنثى' as Client['gender'] })

  const filtered = useMemo(() => clients.filter(c => (c.name + c.id + c.phone).toLowerCase().includes(query.toLowerCase())), [clients, query])
  const stats = [
    { title: 'إجمالي العملاء', value: '١٢٨', note: '+١٢ هذا الشهر', icon: Users, tone: 'blue' },
    { title: 'قياسات هذا الشهر', value: '٨٦', note: '+٨٫٤٪ عن الشهر السابق', icon: Activity, tone: 'teal' },
    { title: 'جلسات اليوم', value: '٠٧', note: '٣ مواعيد قادمة', icon: CalendarDays, tone: 'gold' },
    { title: 'تقارير بانتظار المراجعة', value: '٠٣', note: 'تحتاج اعتماد الأخصائي', icon: ClipboardList, tone: 'violet' },
  ]

  function saveClient(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault()
    const next: Client = {
      id: 'JF-' + String(1001 + clients.length), name: form.name.trim(),
      phone: form.phone.trim() || 'غير مسجل', age: Number(form.age), height: Number(form.height),
      gender: form.gender, lastVisit: 'لم يزر المركز بعد', measurements: 0, status: 'نشط',
    }
    setClients(current => [next, ...current])
    setForm({ name: '', phone: '', age: '', height: '', gender: 'أنثى' })
    setShowAdd(false)
  }

  return <div className="app-shell">
    <aside className={'sidebar ' + (mobileMenu ? 'sidebar-open' : '')}>
      <div className="brand">
        <div className="brand-mark"><HeartPulse size={23} /></div>
        <div><strong>JewelFit</strong><span>إدارة المركز بذكاء</span></div>
        <button className="icon-button mobile-close" onClick={() => setMobileMenu(false)} aria-label="إغلاق القائمة"><X size={19} /></button>
      </div>
      <div className="workspace"><div className="workspace-avatar">ج</div><div><b>جوهرة الرشاقة</b><span>المركز الرئيسي · حفر الباطن</span></div><ChevronDown size={16} /></div>
      <div className="nav-caption">القائمة الرئيسية</div>
      <nav>{navigation.map(item => {
        const Icon = item.icon
        return <button key={item.label} className={'nav-item ' + (activeNav === item.label ? 'active' : '')} onClick={() => { setActiveNav(item.label); setMobileMenu(false) }}>
          <Icon size={19} /><span>{item.label}</span>{item.label === 'التقارير' && <span className="nav-count">3</span>}
        </button>
      })}</nav>
      <div className="nav-caption secondary-caption">الإدارة</div>
      <button className="nav-item" onClick={() => setActiveNav('الإعدادات')}><Settings size={19} /><span>الإعدادات</span></button>
      <button className="nav-item" onClick={() => setActiveNav('المساعدة')}><ShieldCheck size={19} /><span>الخصوصية والأمان</span></button>
      <div className="sidebar-bottom">
        <div className="security-card"><ShieldCheck size={19} /><div><b>الخصوصية أولويتنا</b><span>بيانات العملاء محمية</span></div></div>
        <div className="profile"><div className="profile-avatar">م</div><div><b>مدير المركز</b><span>مسؤول النظام</span></div><ChevronDown size={16} /></div>
      </div>
    </aside>
    {mobileMenu && <button className="mobile-backdrop" onClick={() => setMobileMenu(false)} aria-label="إغلاق القائمة" />}

    <main className="main-area">
      <header className="topbar">
        <div className="topbar-start"><button className="icon-button mobile-menu-button" onClick={() => setMobileMenu(true)} aria-label="فتح القائمة"><Menu size={21} /></button><div className="breadcrumb">الرئيسية <ChevronLeft size={14} /> <b>{activeNav}</b></div></div>
        <div className="topbar-actions"><span className="today-label"><CalendarDays size={16} /> الأحد، ١٤ ديسمبر ٢٠٢٦</span><button className="icon-button notification-button" aria-label="الإشعارات"><Bell size={19} /><i /></button><div className="top-avatar">م</div></div>
      </header>

      <div className="page-content">
        <div className="welcome-row">
          <div><div className="eyebrow"><Sparkles size={15} /> مركزك في صورة أوضح</div><h1>صباح الخير، مدير المركز</h1><p>إليك ملخص أداء المركز ونشاط العملاء.</p></div>
          <button className="primary-button" onClick={() => setShowAdd(true)}><Plus size={18} /> إضافة عميل جديد</button>
        </div>
        <div className="demo-notice"><span className="demo-dot" /><b>نسخة تجريبية</b><span>الأسماء والأرقام المعروضة بيانات افتراضية لا تمثل عملاء حقيقيين.</span></div>

        <section className="stats-grid">{stats.map(stat => {
          const Icon = stat.icon
          return <article className="stat-card" key={stat.title}><div className={'stat-icon ' + stat.tone}><Icon size={20} /></div><span className="stat-title">{stat.title}</span><div className="stat-value">{stat.value}</div><div className="stat-change">{stat.note}</div></article>
        })}</section>

        <section className="content-grid">
          <div className="panel clients-panel">
            <div className="panel-heading"><div><h2>العملاء</h2><p>متابعة ملفات العملاء وقياساتهم</p></div><button className="text-button" onClick={() => setActiveNav('العملاء')}>عرض الكل <ChevronLeft size={16} /></button></div>
            <div className="table-toolbar"><div className="search-box"><Search size={17} /><input value={query} onChange={e => setQuery(e.target.value)} placeholder="ابحث بالاسم أو رقم الملف..." /></div><button className="filter-button"><span>كل الحالات</span><ChevronDown size={15} /></button></div>
            <div className="table-wrap"><table><thead><tr><th>العميل</th><th>آخر زيارة</th><th>عدد القياسات</th><th>الحالة</th><th></th></tr></thead><tbody>
              {filtered.map(client => <tr key={client.id}><td><div className="client-cell"><div className="client-avatar">{client.name.slice(0, 1)}</div><div><b>{client.name}</b><span>{client.id}</span></div></div></td><td>{client.lastVisit}</td><td><span className="measure-count">{client.measurements} قياسات</span></td><td><span className={'status-pill ' + (client.status === 'نشط' ? 'status-active' : 'status-follow')}><i />{client.status}</span></td><td><button className="row-action" onClick={() => setSelected(client)}>فتح الملف <ChevronLeft size={14} /></button></td></tr>)}
              {filtered.length === 0 && <tr><td colSpan={5} className="empty-state">لا توجد نتائج مطابقة للبحث.</td></tr>}
            </tbody></table></div>
          </div>

          <div className="right-column">
            <div className="panel quick-panel"><div className="panel-heading"><div><h2>إجراءات سريعة</h2><p>ابدأ المهمة مباشرة</p></div></div>
              <button className="quick-action" onClick={() => setShowAdd(true)}><span className="quick-icon blue"><UserRound size={19} /></span><span><b>إضافة عميل</b><small>إنشاء ملف عميل جديد</small></span><ChevronLeft size={17} /></button>
              <button className="quick-action" onClick={() => { setSelected(null); setShowSession(true) }}><span className="quick-icon teal"><Weight size={19} /></span><span><b>قياس InBody جديد</b><small>تسجيل جلسة قياس جديدة</small></span><ChevronLeft size={17} /></button>
              <button className="quick-action" onClick={() => setActiveNav('التقارير')}><span className="quick-icon gold"><FileText size={19} /></span><span><b>مراجعة التقارير</b><small>التقارير بانتظار الاعتماد</small></span><ChevronLeft size={17} /></button>
            </div>
            <div className="integration-card"><div className="integration-head"><div className="masterfit-icon"><Activity size={19} /></div><span className="integration-status"><i /> قيد دراسة الربط</span></div><h3>تكامل InBody K3B</h3><p>نجهّز مساراً آمناً لاستقبال تفاصيل القياسات من منصة Masterfit بعد التحقق من واجهة التكامل المتاحة.</p><div className="integration-foot"><span>Masterfit</span><span>لم يتم الربط بعد</span></div></div>
          </div>
        </section>
        <footer className="footer"><span>JewelFit © 2026</span><span>نموذج أولي — لا يحتوي على بيانات حقيقية</span></footer>
      </div>
    </main>

    {showAdd && <div className="modal-backdrop" onClick={() => setShowAdd(false)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><h2>إضافة عميل جديد</h2><p>أدخل البيانات الأساسية لإنشاء الملف التجريبي.</p></div><button className="icon-button" onClick={() => setShowAdd(false)} aria-label="إغلاق"><X size={20} /></button></div>
      <form onSubmit={saveClient}><label>اسم العميل<input required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="الاسم الكامل" /></label><label>رقم الجوال<input value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} placeholder="05xxxxxxxx" /></label><div className="form-row"><label>العمر<input required type="number" min="10" max="110" value={form.age} onChange={e => setForm({ ...form, age: e.target.value })} /></label><label>الطول (سم)<input required type="number" min="100" max="230" value={form.height} onChange={e => setForm({ ...form, height: e.target.value })} /></label></div><label>الجنس<select value={form.gender} onChange={e => setForm({ ...form, gender: e.target.value as Client['gender'] })}><option>أنثى</option><option>ذكر</option></select></label><div className="modal-actions"><button type="button" className="secondary-button" onClick={() => setShowAdd(false)}>إلغاء</button><button type="submit" className="primary-button">حفظ الملف التجريبي</button></div></form>
    </section></div>}

    {showSession && <div className="modal-backdrop" onClick={() => setShowSession(false)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><h2>قياس InBody جديد</h2><p>اختر العميل لعرض بياناته قبل الجلسة.</p></div><button className="icon-button" onClick={() => setShowSession(false)} aria-label="إغلاق"><X size={20} /></button></div><div className="notice-box"><ShieldCheck size={18} /><span>هذه شاشة تجريبية؛ لا ترسل بيانات إلى جهاز InBody أو Masterfit حتى الآن.</span></div><label>العميل<select value={selected?.id ?? ''} onChange={e => setSelected(clients.find(c => c.id === e.target.value) ?? null)}><option value="" disabled>اختر العميل</option>{clients.map(c => <option key={c.id} value={c.id}>{c.name} — {c.id}</option>)}</select></label>{selected && <div className="client-facts"><span>العمر: <b>{selected.age}</b></span><span>الطول: <b>{selected.height} سم</b></span><span>الجنس: <b>{selected.gender}</b></span></div>}<div className="modal-actions"><button className="secondary-button" onClick={() => setShowSession(false)}>إغلاق</button><button className="primary-button" disabled={!selected} onClick={() => { setShowSession(false); setActiveNav('قياسات InBody') }}>عرض جلسة تجريبية</button></div></section></div>}

    {selected && !showSession && <div className="modal-backdrop" onClick={() => setSelected(null)}><section className="modal" onClick={e => e.stopPropagation()}><div className="modal-head"><div><h2>ملف {selected.name}</h2><p>{selected.id} · بيانات تجريبية</p></div><button className="icon-button" onClick={() => setSelected(null)} aria-label="إغلاق"><X size={20} /></button></div><div className="profile-details"><div><span>العمر</span><b>{selected.age} سنة</b></div><div><span>الطول</span><b>{selected.height} سم</b></div><div><span>الجنس</span><b>{selected.gender}</b></div><div><span>عدد القياسات</span><b>{selected.measurements}</b></div></div><div className="notice-box"><Activity size={18} /><span>سيظهر سجل القياسات التاريخي ونتائج InBody هنا بعد بناء قاعدة البيانات وربط مصدر القياسات.</span></div><div className="modal-actions"><button className="secondary-button" onClick={() => setSelected(null)}>إغلاق</button><button className="primary-button" onClick={() => setShowSession(true)}>قياس جديد</button></div></section></div>}
  </div>
}
