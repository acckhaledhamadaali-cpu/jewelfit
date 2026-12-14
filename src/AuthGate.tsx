import { createContext, useContext, useEffect, useMemo, useState, type FormEvent, type ReactNode } from 'react'
import { Activity, ArrowRight, Globe2, LockKeyhole, ShieldCheck } from 'lucide-react'

type AuthUser = { id:string; tenantId:string; specialistId:string|null; name:string; email:string; role:'owner'|'admin'|'specialist' }
type AuthContextValue = { user:AuthUser; logout:()=>Promise<void> }
const AuthContext = createContext<AuthContextValue|null>(null)
export function useAuth(){const value=useContext(AuthContext);if(!value)throw new Error('useAuth must be used inside AuthGate');return value}

type GateState='checking'|'database_not_configured'|'migration_required'|'setup_required'|'login'|'authenticated'
type Props={children:ReactNode}

export default function AuthGate({children}:Props){
  const [status,setStatus]=useState<GateState>('checking')
  const [user,setUser]=useState<AuthUser|null>(null)
  const [lang,setLang]=useState<'ar'|'en'>('ar')
  const [error,setError]=useState('')
  const [busy,setBusy]=useState(false)
  const [fields,setFields]=useState({workspaceName:'',ownerName:'',email:'',password:'',setupToken:''})
  const ar=lang==='ar'
  const t=useMemo(()=>ar?{
    subtitle:'إدارة مراكز القياس',login:'تسجيل الدخول',setup:'تهيئة مساحة العمل',workspace:'اسم المركز أو مساحة العمل',owner:'اسم المسؤول',email:'البريد الإلكتروني',password:'كلمة المرور',token:'رمز التهيئة',submit:'متابعة',checking:'جارٍ التحقق من اتصال النظام...',database:'قاعدة البيانات غير مرتبطة',databaseText:'يجب إنشاء قاعدة D1 وربطها بمشروع Pages قبل بدء استخدام النظام.',migration:'قاعدة البيانات متصلة، لكن ملفات التهيئة لم تُنفذ بعد.',migrationText:'نفّذ ملفي SQL بالترتيب من وحدة D1 في Cloudflare ثم أعد تحميل الصفحة.',setupText:'أنشئ حساب المالك الأول. رمز التهيئة يؤخذ من Secret باسم SETUP_TOKEN في Cloudflare.',loginText:'سجّل الدخول بحساب الموظف المعتمد.',error:'تعذر إكمال الطلب. حاول مرة أخرى.',passwordHint:'12 حرفاً على الأقل',language:'English'
  }:{
    subtitle:'Measurement Center Management',login:'Sign in',setup:'Set up workspace',workspace:'Center or workspace name',owner:'Owner name',email:'Email address',password:'Password',token:'Setup token',submit:'Continue',checking:'Checking system connection...',database:'Database is not connected',databaseText:'Create a D1 database and bind it to your Pages project before using the system.',migration:'Database connected, but migrations have not been applied.',migrationText:'Run both SQL migration files in order in the Cloudflare D1 Console, then reload.',setupText:'Create the first owner account. The setup token is the SETUP_TOKEN secret configured in Cloudflare.',loginText:'Sign in with an authorized staff account.',error:'Could not complete the request. Please try again.',passwordHint:'At least 12 characters',language:'العربية'
  },[ar])
  useEffect(()=>{document.documentElement.lang=lang;document.documentElement.dir=ar?'rtl':'ltr'},[lang,ar])
  useEffect(()=>{let active=true;(async()=>{
    try{
      const me=await fetch('/api/auth/me',{credentials:'same-origin'})
      if(me.ok){const data=await me.json() as {user:AuthUser};if(active){setUser(data.user);setStatus('authenticated')}return}
      const health=await fetch('/api/health',{cache:'no-store'})
      const data=await health.json() as {status:string}
      if(active)setStatus(data.status==='setup_required'?'setup_required':data.status==='migration_required'?'migration_required':data.status==='login_required'?'login':'database_not_configured')
    }catch{if(active)setStatus('database_not_configured')}
  })();return()=>{active=false}},[])
  async function submit(e:FormEvent){
    e.preventDefault();setBusy(true);setError('')
    const setup=status==='setup_required'
    const body=setup?{workspaceName:fields.workspaceName,ownerName:fields.ownerName,email:fields.email,password:fields.password,setupToken:fields.setupToken}:{email:fields.email,password:fields.password}
    try{
      const response=await fetch(setup?'/api/auth/setup':'/api/auth/login',{method:'POST',credentials:'same-origin',headers:{'content-type':'application/json'},body:JSON.stringify(body)})
      const data=await response.json() as {error?:string;user?:AuthUser}
      if(!response.ok)throw new Error(data.error||t.error)
      if(setup){setStatus('login');setFields(v=>({...v,password:'',setupToken:''}))}
      else if(data.user){setUser(data.user);setStatus('authenticated')}
      else throw new Error(t.error)
    }catch(e){setError(e instanceof Error?e.message:t.error)}
    finally{setBusy(false)}
  }
  async function logout(){
    try{await fetch('/api/auth/logout',{method:'POST',credentials:'same-origin'})}finally{setUser(null);setStatus('login')}
  }
  if(status==='checking')return <div className="auth-screen"><div className="auth-card auth-center"><div className="auth-logo"><Activity size={25}/></div><b>JewelFit</b><span>{t.checking}</span></div></div>
  if(status==='authenticated'&&user)return <AuthContext.Provider value={{user,logout}}>{children}</AuthContext.Provider>
  const unavailable=status==='database_not_configured'||status==='migration_required'
  return <div className="auth-screen" dir={ar?'rtl':'ltr'}>
    <div className="auth-language"><button onClick={()=>setLang(ar?'en':'ar')}><Globe2 size={16}/>{t.language}</button></div>
    <section className="auth-card">
      <div className="auth-brand"><div className="auth-logo"><Activity size={25}/></div><div><b>JewelFit</b><span>{t.subtitle}</span></div></div>
      {unavailable?<div className="auth-message"><div className="auth-message-icon"><ShieldCheck size={22}/></div><h1>{status==='migration_required'?t.migration:t.database}</h1><p>{status==='migration_required'?t.migrationText:t.databaseText}</p><button className="auth-submit" onClick={()=>location.reload()}>{ar?'إعادة المحاولة':'Retry'}</button></div>:
      <><div className="auth-heading"><h1>{status==='setup_required'?t.setup:t.login}</h1><p>{status==='setup_required'?t.setupText:t.loginText}</p></div>
      <form onSubmit={submit} className="auth-form">
        {status==='setup_required'&&<><label>{t.workspace}<input required maxLength={160} value={fields.workspaceName} onChange={e=>setFields(v=>({...v,workspaceName:e.target.value}))}/></label><label>{t.owner}<input required maxLength={160} value={fields.ownerName} onChange={e=>setFields(v=>({...v,ownerName:e.target.value}))}/></label></>}
        <label>{t.email}<input type="email" required autoComplete="username" value={fields.email} onChange={e=>setFields(v=>({...v,email:e.target.value}))}/></label>
        <label>{t.password}<input type="password" required minLength={status==='setup_required'?12:1} autoComplete={status==='setup_required'?'new-password':'current-password'} value={fields.password} onChange={e=>setFields(v=>({...v,password:e.target.value}))}/>{status==='setup_required'&&<small>{t.passwordHint}</small>}</label>
        {status==='setup_required'&&<label>{t.token}<input type="password" required autoComplete="off" value={fields.setupToken} onChange={e=>setFields(v=>({...v,setupToken:e.target.value}))}/></label>}
        {error&&<div className="auth-error" role="alert">{error}</div>}
        <button className="auth-submit" disabled={busy}>{busy?t.checking:t.submit}<ArrowRight size={17}/></button>
      </form>
      <div className="auth-foot"><LockKeyhole size={14}/><span>{ar?'دخول مخصص للموظفين المصرح لهم فقط':'Authorized staff access only'}</span></div></>}
    </section>
    <div className="auth-copy">JewelFit · {ar?'إدارة مراكز القياس':'Measurement Center Management'}</div>
  </div>
}
