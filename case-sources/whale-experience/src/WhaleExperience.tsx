import { useEffect, useRef, useState, type FormEvent } from 'react';
import content from './whale-content.json';
import './whale.css';

type Shot = { title: string; image: string; note: string };
const phoneImages = new Set(['frame-import.jpg', 'frame-album-app.jpg', 'calendar-app.jpg']);
const isPhoneImage = (name: string) => phoneImages.has(name);
const imageUrl = (name: string) => `${import.meta.env.BASE_URL}images/whale/${name}`;
const referenceUrl = (name: string) => `${import.meta.env.BASE_URL}images/references/${name}`;
const brandAssetUrl = (name: string) => `${import.meta.env.BASE_URL}images/brand/${name}`;
const accessKey = 'banci-whale-preview-access';
const accessDigest = '5001c32e04a49c04351c83cd74d68f804582362183b6217aa90b341313c92f73';
const accessDuration = 8 * 60 * 60 * 1000;

function hasPreviewAccess() {
  try {
    const saved = JSON.parse(localStorage.getItem(accessKey) || '{}');
    return saved.digest === accessDigest && Number(saved.expires) > Date.now();
  } catch { return false; }
}

export default function WhaleExperience() {
  const [unlocked, setUnlocked] = useState(hasPreviewAccess);
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [checking, setChecking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  useEffect(() => { if (!unlocked) inputRef.current?.focus(); }, [unlocked]);
  useEffect(() => { if (!unlocked) document.title = 'Whale Framely — 输入访问密码'; }, [unlocked]);

  const submit = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (checking) return;
    setChecking(true);
    const bytes = new TextEncoder().encode(password.trim());
    const hash = await crypto.subtle.digest('SHA-256', bytes);
    const digest = Array.from(new Uint8Array(hash), byte => byte.toString(16).padStart(2, '0')).join('');
    setChecking(false);
    if (digest !== accessDigest) { setError('密码不正确，请重新输入。'); setPassword(''); inputRef.current?.focus(); return; }
    localStorage.setItem(accessKey, JSON.stringify({ digest, expires: Date.now() + accessDuration }));
    if (new URLSearchParams(location.search).get('return') === 'prd') {
      location.replace(`${import.meta.env.BASE_URL}whale-experience-prd-v0.3.html`);
      return;
    }
    setUnlocked(true);
  };

  if (unlocked) return <WhaleExperienceContent/>;
  return <main className="wh-access"><div className="wh-access-panel"><span className="wh-access-eyebrow">BANCI / INDEPENDENT PRODUCT STUDY</span><span className="wh-access-mark" aria-hidden="true">W<span>.</span></span><h1>Whale Framely<br/><em>Experience Review</em></h1><p>这份独立产品体验研究需要访问密码。请输入密码后继续阅读。</p><form onSubmit={submit}><label htmlFor="wh-access-password">访问密码</label><div className="wh-access-entry"><input ref={inputRef} id="wh-access-password" type="password" inputMode="numeric" autoComplete="off" value={password} onChange={event => { setPassword(event.target.value); setError(''); }} aria-invalid={!!error} aria-describedby={error ? 'wh-access-error' : undefined} required/><button type="submit" disabled={checking}>{checking ? '验证中…' : '进入案例 ↗'}</button></div>{error && <p id="wh-access-error" className="wh-access-error" role="alert">{error}</p>}</form><small>Independent Product Experience Study · 非 Whale 官方作品</small></div></main>;
}

function SectionTitle({ index, en, cn, intro }: { index: string; en: string; cn: string; intro?: string }) {
  return <div className="wh-section-title"><span className="wh-index">{index} / {String(content.chapters.length).padStart(2, '0')}</span><div><p className="wh-eyebrow">{en}</p><h2>{cn}</h2>{intro && <p className="wh-intro">{intro}</p>}</div></div>;
}

function ShotCard({ shot, onOpen }: { shot: Shot; onOpen: (shot: Shot) => void }) {
  return <article className="wh-shot"><button className={`wh-image-button${isPhoneImage(shot.image) ? ' wh-phone-media' : ''}`} onClick={() => onOpen(shot)} aria-label={`放大查看${shot.title}`}><img src={imageUrl(shot.image)} alt={shot.note} loading="lazy" decoding="async"/><span aria-hidden="true">查看大图 ↗</span></button><div className="wh-shot-copy"><h4>{shot.title}</h4><p>{shot.note}</p></div></article>;
}

function FrameControlDemo() {
  const [editing, setEditing] = useState(false);
  const [liked, setLiked] = useState(false);
  const [showUpdate, setShowUpdate] = useState(true);
  return <div className="wh-frame-demo" aria-label="相框边缘控制交互概念">
    <div className="wh-frame-demo-top"><span>FRAME / INDEPENDENT CONCEPT</span><span>照片优先 · 控制靠边</span></div>
    <div className="wh-frame-demo-layout">
      <div className="wh-frame-demo-view">
        <div className="wh-frame-demo-rail">
          {showUpdate && <button className="wh-frame-update" onClick={() => setShowUpdate(false)}>左上角更新提示 · 点击收起 <span aria-hidden="true">×</span></button>}
          <span>相册 · 家庭照片</span>
        </div>
        <img src={imageUrl('frame-display.jpg')} alt="用户提供的相框播放实拍，作为独立控制概念的内容示意" loading="lazy"/>
        <div className="wh-frame-demo-rail wh-frame-demo-bottom">
          <span>播放模式 · 照片保持可见</span>
          <div><button onClick={() => setLiked(!liked)} aria-pressed={liked}>{liked ? '♥ 已喜欢' : '♡ 喜欢'}</button><button onClick={() => setEditing(!editing)} aria-pressed={editing}>{editing ? '完成调整' : '调整照片'}</button></div>
        </div>
      </div>
      <aside className="wh-frame-demo-side"><small>{editing ? 'EDIT / 调整状态' : 'VIEW / 欣赏状态'}</small><h4>{editing ? '调整留在边缘。' : '让照片成为主角。'}</h4><p>{editing ? '旋转、加入相册与更多管理动作放在侧边；保留完整预览与明确的完成入口。' : '喜欢与调整在照片外侧触达；更新提示位于左上角。中心不放大型面板。'}</p><div className="wh-frame-side-actions">{editing ? <><button onClick={() => setEditing(false)}>↻ 旋转 · 概念</button><button onClick={() => setEditing(false)}>＋ 加入相册 · 概念</button><button onClick={() => setEditing(false)}>完成并返回播放</button></> : <button onClick={() => setEditing(true)}>进入调整模式 ↗</button>}</div><small>CONCEPT / NOT AN OFFICIAL WHALE DESIGN</small></aside>
    </div>
  </div>;
}

function DecisionBrief() {
  return <section className="wh-decision-brief" aria-labelledby="wh-decision-title">
    <div className="wh-decision-head"><span>EXECUTIVE DECISION / 3W2H</span><h2 id="wh-decision-title">{content.decisionBrief.title}</h2><p>{content.decisionBrief.intro}</p><a href="#solutions">查看证据与方案 ↓</a></div>
    <div className="wh-decision-list">{content.decisionBrief.asks.map(item => <article key={item.id} className="wh-decision-item"><div className="wh-decision-name"><small>{item.priority}</small><h3>{item.title}</h3><p>决策门槛：{item.gate}</p></div><dl><div><dt>WHY / 为什么</dt><dd>{item.why}</dd></div><div><dt>WHAT / 改什么</dt><dd>{item.what}</dd></div><div><dt>WHO / 为谁、谁负责</dt><dd>{item.who}</dd></div><div><dt>HOW / 怎么验证</dt><dd>{item.how}</dd></div><div><dt>HOW MUCH / 投入边界</dt><dd>{item.howMuch}</dd></div></dl><div className={`wh-decision-evidence${isPhoneImage(item.evidence) ? ' wh-phone-evidence' : ''}`}><img src={imageUrl(item.evidence)} alt={`${item.title}的现有界面实拍`} loading="lazy" decoding="async"/><span>现有界面实拍</span></div></article>)}</div>
    <p className="wh-decision-note">优先级与投入为当前设计判断，没有使用虚构的研究样本、成本数字或业务 KPI。产品与工程负责人需共同确认排期。</p>
  </section>;
}

function StoryBridge({ beat }: { beat: 'evidence' | 'action' }) {
  const item = content.story[beat];
  return <aside className={`wh-story-bridge wh-story-${beat}`} aria-label={item.eyebrow}><span>{item.eyebrow}</span><div><h3>{item.title}</h3><p>{item.line}</p></div><small>{item.note}</small></aside>;
}

function SolutionCases({ onOpen }: { onOpen: (shot: Shot) => void }) {
  return <section className="wh-solutions" id="solutions" aria-labelledby="wh-solutions-title">
    <div className="wh-walk-heading"><span>10 / UI & UX SOLUTIONS</span><h3 id="wh-solutions-title">从界面证据到可落地方案</h3></div>
    <p className="wh-solutions-intro">下列示意是独立设计提案。左侧为设备或 App 实拍，右侧为交互规则与测试任务；概念图不代表 Whale 已实现功能。</p>
    {content.solutionCases.map(item => <article className="wh-solution-case" key={item.key}><div className="wh-solution-heading"><span>{item.number} / {item.label}</span><h4>{item.title}</h4></div><div className="wh-solution-grid"><ShotCard shot={{title:'现有界面 / 实拍',image:item.image,note:item.observation}} onOpen={onOpen}/><div className="wh-solution-copy"><div><small>DESIGN RESPONSE / 解决方案</small><p>{item.proposal}</p></div><div><small>INTERACTION / 行为规则</small><p>{item.behavior}</p></div><div><small>TEST / 验证任务</small><p>{item.validation}</p></div></div></div>{item.key === 'frame' && <FrameControlDemo/>}</article>)}
    <div className="wh-reference-study"><div className="wh-visual-interlude"><span>{content.story.visual.eyebrow}</span><h3>{content.story.visual.title}</h3><p>{content.story.visual.line}</p><small>{content.story.visual.note}</small></div><div className="wh-walk-heading"><span>REFERENCE / DECISION TRANSFER</span><h3>参考图如何变成界面规则</h3></div><p>{content.referenceStudy.intro}</p><div className="wh-reference-grid">{content.referenceStudy.items.map(item => <figure key={item.image}><a href={referenceUrl(item.image)} target="_blank" rel="noreferrer" aria-label={`单独查看参考图：${item.title}`}><img src={referenceUrl(item.image)} alt={item.alt} loading="lazy" decoding="async"/><span>用户提供的参考图 · 查看原图 ↗</span></a><figcaption><h4>{item.title}</h4><dl><dt>借鉴原则</dt><dd>{item.principle}</dd><dt>落实在 Whale</dt><dd>{item.application}</dd><dt>不照搬</dt><dd>{item.boundary}</dd></dl><small>{item.source}</small></figcaption></figure>)}</div></div>
    <div className="wh-brand-system"><div className="wh-walk-heading"><span>BRAND SYSTEM / CROSS-PRODUCT</span><h3>让两款设备与 App 说同一种视觉语言</h3></div><p>{content.brandSystem.assessment}</p><div className="wh-brand-asset"><div className="wh-brand-asset-logo"><img src={brandAssetUrl(content.brandSystem.asset.image)} alt={content.brandSystem.asset.alt} loading="lazy"/></div><div><small>USER-PROVIDED BRAND ASSET / SCOPE CHECK</small><h4>{content.brandSystem.asset.title}</h4><p>{content.brandSystem.asset.note}</p><span className="wh-brand-asset-color"><i aria-hidden="true"/>SVG 填色 {content.brandSystem.asset.color}</span></div></div><div className="wh-brand-grid">{content.brandSystem.principles.map(item => <article key={item.name}><h4>{item.name}</h4><p>{item.rule}</p><small>检查方式 · {item.check}</small></article>)}</div><p className="wh-brand-note">参考 <a href="https://www.airplanmode.com/" target="_blank" rel="noreferrer">Airplan Mode 官方网站 ↗</a>的主线任务组织与跨屏主题一致性；飞行视觉隐喻不移植到家庭产品。上方参考图明确标为第三方作品，与 Whale 实拍和独立概念分开呈现。</p></div>
  </section>;
}

function CurrentState({ onOpen }: { onOpen: (shot: Shot) => void }) {
  return <div className="wh-state-grid">{content.currentState.items.map(item => <article key={item.name}><ShotCard shot={{title:item.name,image:item.image,note:item.strength}} onOpen={onOpen}/><dl><dt>已有优势 / STRENGTH</dt><dd>{item.strength}</dd><dt>体验摩擦 / FRICTION</dt><dd>{item.friction}</dd><dt>待补证据 / TO CHECK</dt><dd>{item.missing}</dd></dl></article>)}<p className="wh-state-note">{content.currentState.note}</p></div>;
}
function EvidenceGaps() {
  return <section className="wh-section wh-tint" id="completeness"><SectionTitle index="04" en="What We Still Need" cn="要补的是证据，不是更多功能" intro="证据缺口决定下一步研究计划；参考图只用于提问和表达，不替代 Whale 设备实拍。"/><div className="wh-gap-grid">{content.evidenceGaps.map(item=><article key={item.no}><img src={referenceUrl(item.image)} alt={item.reference} loading="lazy" decoding="async"/><div><small>{item.no} / RESEARCH INPUT</small><h3>{item.title}</h3><p>{item.detail}</p><span>{item.reference}</span></div></article>)}</div></section>;
}
function Comparison() {
  return <section className="wh-section wh-comparison" id="comparison"><SectionTitle index="05" en="Product Landscape" cn="大屏、小屏，同一个家庭空间" intro={content.comparison.intro}/><div className="wh-comparison-grid">{content.comparison.items.map(item=><article key={item.product}><div><small>{item.type}</small><h3>{item.product}</h3></div><p>{item.mechanism}</p><div><strong>对 Whale 的启发</strong><p>{item.lesson}</p>{item.url?<a href={item.url} target="_blank" rel="noreferrer">{item.source} ↗</a>:<span>{item.source}</span>}</div></article>)}</div><div className="wh-scale-study"><div><span>03.7″</span><strong>Insta360 Toast</strong><small>单张记忆 · 私密角落</small></div><div><span>10.1″</span><strong>Aura Carver</strong><small>家庭照片 · 共享观看</small></div><p>示意比例只用于讨论尺寸与使用场景；不是 Whale 尺寸参数对照。资料来自各品牌官方页面。</p></div><p className="wh-comparison-conclusion">{content.comparison.conclusion}</p></section>;
}
function Audience() {
  return <section className="wh-section wh-audience" id="audience"><SectionTitle index="06" en="Audience / Working Segments" cn="一家人，不止一种使用角色" intro={content.audience.intro}/><div className="wh-audience-list">{content.audience.segments.map(item => <article key={item.number}><div className="wh-audience-head"><span>{item.number}</span><div><small>{item.scope}</small><h3>{item.role}</h3><a className="wh-audience-requirements" href="#product-prd">对应需求 · {item.requirements} ↘</a></div></div><div className="wh-audience-detail"><div><small>核心任务 / JOB</small><p>{item.task}</p></div><div><small>使用触点 / TOUCHPOINT</small><p>{item.touchpoint}</p></div><div><small>设计需求 / NEED</small><p>{item.need}</p></div><div><small>如何核实 / VALIDATE</small><p>{item.validation}</p></div></div></article>)}</div><div className="wh-audience-notes"><p><strong>决策者边界</strong>{content.audience.decision}</p><p><strong>首轮招募</strong>{content.audience.priority}</p></div></section>;
}
function ProductPrd({ onOpen }: { onOpen: (shot: Shot) => void }) {
  const prd = content.productPrd;
  return <section className="wh-section wh-prd" id="product-prd">
    <SectionTitle index="14" en="Product Requirements / PRD V0.3" cn="最终提案：从证据到决策" intro={prd.boundary}/>
    <div className="wh-prd-lead"><div><span className="wh-concept-label">{prd.version}</span><h3>{prd.title}</h3></div><div><strong>{prd.positioning}</strong><p>{prd.statement}</p><a href={import.meta.env.BASE_URL + prd.document} target="_blank" rel="noreferrer">阅读完整 PRD ↗</a></div></div>
    <div className="wh-prd-narrative"><p className="wh-eyebrow">PRODUCT DEFINITION / 研究提案</p><h3>四个小范围产品切片，<br/>分别定义行为、异常与验收。</h3><p>先围绕照片观看、跨端传输、今日安排与家庭任务建立可验证要求。每项都应在真机与 App 上核对；以下是提案，不是现有功能说明。</p></div>
    <div className="wh-prd-requirements">{content.prdRequirements.map(item => <article key={item.id}>
      <div className="wh-prd-requirement-copy"><span>{item.id} / REQUIREMENT SLICE</span><h3>{item.title}</h3><dl><dt>触发与行为</dt><dd>{item.trigger}</dd><dt>异常与边界</dt><dd>{item.exception}</dd><dt>验收方式</dt><dd>{item.acceptance}</dd></dl></div>
      <button className={`wh-image-button${isPhoneImage(item.image) ? ' wh-phone-media' : ''}`} onClick={() => onOpen({ title: item.title, image: item.image, note: item.trigger })} aria-label={'放大查看' + item.title + '的界面实拍'}><img src={imageUrl(item.image)} alt={item.title + '对应的界面实拍证据'} loading="lazy" decoding="async"/><span aria-hidden="true">查看实拍 ↗</span></button>
    </article>)}</div>
    <div className="wh-prd-decision"><span>DECISION GATE / 下一步判断</span><h3>通过三个门槛，再讨论扩大范围。</h3><ol><li><strong>任务基线</strong><p>同一任务记录现状路径、耗时、误触和主观理解，形成可对照的基线。</p></li><li><strong>实现核对</strong><p>与工程、设备和品牌团队确认状态回执、离线边界、权限与设计规范。</p></li><li><strong>小范围验证</strong><p>用可点击原型与真机测试判断改动是否改善任务完成及观看体验。</p></li></ol><a href={import.meta.env.BASE_URL + prd.document} target="_blank" rel="noreferrer">查看完整需求、边界和验证计划 ↗</a></div>
  </section>;
}

function DashboardDemo() {
  const [member, setMember] = useState('全家');
  const [done, setDone] = useState(false);
  const events = [
    { time: '08:20', title: '上学出发', who: '孩子', kind: '下一步', action: '确认书包' },
    { time: '12:30', title: '家庭午餐', who: '全家', kind: '共同安排', action: '查看详情' },
    { time: '18:00', title: '准备晚餐', who: '家长', kind: '待处理', action: '查看清单' }
  ];
  const visible = events.filter(event => member === '全家' || event.who === member || event.who === '全家');
  return <div className="wh-demo-screen" aria-label="今日优先事项交互概念">
    <div className="wh-demo-top"><div><small>FRAMELY / CONCEPT</small><h4>今天，先看重要的。</h4><p>周一 · 6月15日 <span>示例日期与任务，非真实家庭数据</span></p></div><span className="wh-demo-clock">08:12</span></div>
    <div className="wh-filter" role="group" aria-label="按成员筛选日程">{['全家','孩子','家长'].map(value => <button key={value} className={member === value ? 'selected' : ''} aria-pressed={member === value} onClick={() => setMember(value)}>{value}</button>)}<span aria-live="polite">正在查看：{member} · {visible.length} 项</span>{member !== '全家' && <button className="wh-reset" onClick={() => setMember('全家')}>重置筛选</button>}</div>
    <div className="wh-demo-priority"><div className="wh-priority-time"><span>接下来</span><strong>{visible[0]?.time}</strong></div><div><span className="wh-demo-tag">{visible[0]?.kind} · {visible[0]?.who}</span><h5>{visible[0]?.title}</h5><p>将最需要行动的信息放在第一眼可见的位置。</p></div><button onClick={() => setDone(!done)} aria-pressed={done}>{done ? '已确认 ✓' : visible[0]?.action}</button></div>
    <div className="wh-demo-events">{visible.slice(1).map(event => <div key={event.time}><time>{event.time}</time><strong>{event.title}</strong><span>{event.who}</span><small>{event.action} ↗</small></div>)}</div>
  </div>;
}

function ConnectionDemo() {
  const [status, setStatus] = useState<'connecting' | 'failed' | 'offline' | 'online'>('failed');
  const timeout = useRef<number | undefined>(undefined);
  useEffect(() => () => window.clearTimeout(timeout.current), []);
  const retry = () => { setStatus('connecting'); window.clearTimeout(timeout.current); timeout.current = window.setTimeout(() => setStatus('online'), 1400); };
  const labels = { connecting: '正在重新连接', failed: '连接失败', offline: '离线浏览中', online: '已连接' };
  return <div className="wh-connection-demo" aria-label="连接状态交互概念"><div className="wh-connection-head"><small>CONNECTION / CONCEPT</small><span className={`wh-status-dot ${status}`}>{labels[status]}</span></div><div className="wh-connection-body"><span className="wh-connection-symbol" aria-hidden="true">◌</span><h4 aria-live="polite">{labels[status]}</h4><p>{status === 'failed' ? '设备暂时无法连接网络。请检查 Wi-Fi 后重试；照片上传可能尚未完成。' : status === 'connecting' ? '正在检查网络并恢复连接，请稍候。' : status === 'offline' ? '仍可查看设备中已有照片与已保存的家庭安排。新增内容将在恢复连接后继续处理。' : '网络连接已恢复。请确认待上传内容的完成状态。'}</p><div className="wh-connection-actions">{status !== 'online' && <button className="wh-button-primary" onClick={retry} disabled={status === 'connecting'}>{status === 'connecting' ? '连接中…' : '重新尝试'}</button>}{status !== 'offline' && <button className="wh-button-quiet" onClick={() => { window.clearTimeout(timeout.current); setStatus('offline'); }}>查看离线可用内容</button>}{status === 'online' && <button className="wh-button-quiet" onClick={() => setStatus('failed')}>重放失败状态</button>}</div></div><div className="wh-offline-list"><span>离线可用示例</span><span>已保存的安排 · 设备中已有照片</span></div></div>;
}

function WhaleExperienceContent() {
  const [active, setActive] = useState('overview');
  const [menuOpen, setMenuOpen] = useState(false);
  const [lightbox, setLightbox] = useState<Shot | null>(null);
  const closeRef = useRef<HTMLButtonElement>(null);
  const openerRef = useRef<HTMLElement | null>(null);
  useEffect(() => { document.title = 'Whale Framely — Experience Review | Independent Study'; document.querySelector('meta[name="description"]')?.setAttribute('content', 'Whale Frame 与 Whale Framely Calendar 独立产品体验研究：实拍走查、待验证的体验假设与可交互设计概念。'); }, []);
  useEffect(() => { const observer = new IntersectionObserver(entries => entries.forEach(entry => { if (entry.isIntersecting) setActive(entry.target.id); }), { rootMargin: '-20% 0px -65% 0px' }); content.chapters.forEach(chapter => { const element = document.getElementById(chapter.id); if (element) observer.observe(element); }); return () => observer.disconnect(); }, []);
  useEffect(() => { if (!lightbox) return; closeRef.current?.focus(); const onKey = (event: KeyboardEvent) => { if (event.key === 'Escape') setLightbox(null); if (event.key === 'Tab') { event.preventDefault(); closeRef.current?.focus(); } }; document.addEventListener('keydown', onKey); document.body.style.overflow = 'hidden'; return () => { document.removeEventListener('keydown', onKey); document.body.style.overflow = ''; openerRef.current?.focus(); }; }, [lightbox]);
  const openShot = (shot: Shot) => { openerRef.current = document.activeElement as HTMLElement; setLightbox(shot); };
  const chapterIndex = Math.max(0, content.chapters.findIndex(chapter => chapter.id === active));
  return <div className="whale-root"><a className="wh-skip" href="#whale-main">跳至主要内容</a><div className="wh-progress" role="progressbar" aria-label="章节阅读进度" aria-valuenow={chapterIndex + 1} aria-valuemin={1} aria-valuemax={content.chapters.length}><span style={{ width: `${((chapterIndex + 1) / content.chapters.length) * 100}%` }}/></div>
    <header className="wh-header"><a href="#overview" className="wh-logo" aria-label="Whale Framely 独立案例首页"><span className="wh-logo-author">BANCI<span aria-hidden="true"> / </span></span><span>WHALE FRAMELY<br/><small>INDEPENDENT EXPERIENCE REVIEW</small></span></a><span className="wh-header-note">INDEPENDENT PRODUCT EXPERIENCE STUDY</span><button className="wh-menu-button" type="button" onClick={() => setMenuOpen(!menuOpen)} aria-label={menuOpen ? '关闭章节目录' : '打开章节目录'} aria-expanded={menuOpen} aria-controls="wh-chapters"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden="true"><path d={menuOpen ? 'M5 5L19 19M19 5L5 19' : 'M4 6H20M4 12H20M4 18H20'}/></svg></button></header>
    <nav className={`wh-nav ${menuOpen ? 'open' : ''}`} id="wh-chapters" aria-label="章节目录">{content.chapters.map((chapter, index) => <a key={chapter.id} href={`#${chapter.id}`} aria-current={active === chapter.id ? 'location' : undefined} onClick={() => setMenuOpen(false)}><small>{String(index + 1).padStart(2,'0')}</small>{chapter.label}</a>)}</nav>
    <main id="whale-main"><section className="wh-hero" id="overview"><div className="wh-hero-top"><span>INDEPENDENT PRODUCT EXPERIENCE STUDY</span><span>WHALE FRAME × WHALE FRAMELY CALENDAR</span></div><div className="wh-hero-title"><p className="wh-eyebrow">An experience review for shared life at home</p><h1>Whale Framely<br/><em>— Experience Review</em></h1><div className="wh-hero-bottom"><div><p className="wh-hero-english">Designing for the moments<br/>that matter at home.</p><p className="wh-hero-chinese">为家庭中真正重要的时刻而设计</p></div><a href="#understanding" className="wh-scroll-link">开始阅读 <span aria-hidden="true">↓</span></a></div></div><div className="wh-hero-images">{content.products.map(product => <figure key={product.name}><img src={imageUrl(product.image)} alt={product.alt} decoding="async"/><figcaption>{product.name} <span>用户提供的设备实拍</span></figcaption></figure>)}</div><p className="wh-hero-disclaimer">独立设计研究 · 基于设备与 App 实拍及有限真机观察；已观察事实、设计判断与待验证假设分别标注。Whale 是公司品牌；Whale TV 是旗下另一款产品，不在本次评估范围。本页面为独立研究，不代表 Whale 官方。</p></section>
    <section className="wh-section" id="understanding"><SectionTitle index="02" en="Current Product Reality" cn="先看现状：有哪些基础与摩擦" intro="以下定位是研究视角，用于组织体验评估，不代表 Whale 的正式产品战略。"/><CurrentState onOpen={openShot}/><div className="wh-product-grid">{content.products.map(product => <article className="wh-product" key={product.name}><div className="wh-product-image"><img src={imageUrl(product.image)} alt={product.alt} loading="lazy"/></div><div className="wh-product-text"><span>{product.name}</span><h3>{product.line}</h3><p>{product.summary}</p></div></article>)}</div></section>
    <section className="wh-section" id="walkthrough"><SectionTitle index="03" en="Experience Walkthrough" cn="界面走查：照片能证明什么" intro="先看手机与设备之间的任务，再逐张核对界面事实。点击图片可放大查看细节。"/><div className="wh-cross-device"><div className="wh-walk-heading"><span>APP × DEVICE / 跨端任务</span><h3>一项任务，两个接触点</h3></div><p className="wh-cross-note">成对展示的照片只证明两端各有相应界面，不证明同一次操作已经完成或内容已经同步。</p><div className="wh-cross-grid">{content.crossDevice.map(item => <article key={item.title}><h4>{item.title}</h4><div className="wh-cross-images"><ShotCard shot={{title:'App / 手机端',image:item.app,note:item.appAlt}} onOpen={openShot}/><span aria-hidden="true">→</span><ShotCard shot={{title:'Device / 设备端',image:item.device,note:item.deviceAlt}} onOpen={openShot}/></div><dl><dt>照片可见</dt><dd>{item.visible}</dd><dt>实际试用要验证</dt><dd>{item.toValidate}</dd></dl></article>)}</div></div><div className="wh-walk-group"><div className="wh-walk-heading"><span>01 / WHALE FRAME</span><h3>从管理照片到欣赏照片</h3></div><div className="wh-shot-grid">{content.walkthrough.frame.map(shot => <ShotCard key={shot.title} shot={shot} onOpen={openShot}/>)}</div></div><div className="wh-walk-group"><div className="wh-walk-heading"><span>02 / WHALE FRAMELY CALENDAR</span><h3>从今日概览到家庭协作</h3></div><div className="wh-shot-grid">{content.walkthrough.calendar.map(shot => <ShotCard key={shot.title} shot={shot} onOpen={openShot}/>)}</div></div><p className="wh-evidence-note">素材边界：照片记录了无网络提示，但未覆盖触发原因、恢复过程、完整使用流程或餐食详情；没有把静态照片当作行为数据。</p></section>
    <section className="wh-lighting-study" aria-labelledby="wh-lighting-title"><div className="wh-walk-heading"><span>VIEWING CONDITIONS / 补充观察</span><h3 id="wh-lighting-title">{content.lightingStudy.title}</h3></div><p className="wh-lighting-intro">{content.lightingStudy.intro}</p><div className="wh-lighting-grid">{content.lightingStudy.shots.map(shot => <ShotCard key={shot.image} shot={shot} onOpen={openShot}/>)}</div><div className="wh-lighting-validation"><div><small>待验证问题 / QUESTION</small><p>{content.lightingStudy.question}</p></div><div><small>验证方式 / VALIDATION</small><p>{content.lightingStudy.validation}</p></div></div></section>
    <section className="wh-visual-audit" aria-labelledby="wh-visual-title"><div className="wh-walk-heading"><span>VISUAL SYSTEM / 设计评估</span><h3 id="wh-visual-title">{content.visualAudit.title}</h3></div><p className="wh-lighting-intro">{content.visualAudit.intro}</p><div className="wh-visual-shots">{content.visualAudit.shots.map(shot => <ShotCard key={shot.image} shot={shot} onOpen={openShot}/>)}</div><div className="wh-visual-matrix">{content.visualAudit.dimensions.map(item => <article key={item.name}><h4>{item.name}</h4><div><small>照片可见 / OBSERVATION</small><p>{item.observation}</p></div><div><small>设计判断 / INTERPRETATION</small><p>{item.interpretation}</p></div><div><small>待验证 / VALIDATION</small><p>{item.validation}</p></div></article>)}</div></section>
    <EvidenceGaps/>
    <Comparison/>
    <Audience/>
    <section className="wh-section wh-tint" id="scenarios"><SectionTitle index="07" en="Family Scenarios / Evidence Boundary" cn="从家庭任务开始提问" intro="场景用于组织评估；第一项的更新提示已在真机观察，其余行为结果尚需任务测试。没有虚构访谈或测试数据。"/><div className="wh-scenario-grid">{content.scenarios.map(item => <article key={item.number}><span className="wh-scenario-no">{item.number}</span><h3>{item.title}</h3><p>{item.context}</p><div><small>{item.status === '真机观察' ? '已观察 / 继续核对' : '假设场景 / 待验证'}</small><strong>{item.question}</strong></div></article>)}</div><div className="wh-evidence-summary"><div><span className="wh-eyebrow">EVIDENCE BEFORE SOLUTIONS</span><h3>{content.evidenceSummary.title}</h3><p>{content.evidenceSummary.intro}</p></div><div className="wh-evidence-cards">{content.evidenceSummary.items.map(item => <article key={item.title}><small>{item.label}</small><h4>{item.title}</h4><p>{item.detail}</p></article>)}</div></div></section>
    <DecisionBrief/>
    <StoryBridge beat="evidence"/>
    <section className="wh-section wh-tint" id="findings"><SectionTitle index="08" en="Findings to Validate" cn="把观察与推测分开" intro="每项发现由照片事实、体验假设、可能影响和验证任务组成。优先级为当前研究判断，需结合测试与实现评估复核。"/><div className="wh-findings">{content.findings.map(item => <article key={item.letter} className="wh-finding"><div className="wh-finding-heading"><span>{item.letter}</span><div><small>{item.title}</small><h3>{item.cn}</h3><p>{item.priority}</p></div></div><div className={`wh-finding-image${isPhoneImage(item.image) ? ' wh-phone-evidence' : ''}`}><img src={imageUrl(item.image)} alt={`支持${item.cn}观察的界面实拍`} loading="lazy"/></div><dl><dt>Observation / 可见事实</dt><dd>{item.observation}</dd><dt>Hypothesis / 待验证假设</dt><dd>{item.hypothesis}</dd><dt>Impact / 可能影响</dt><dd>{item.impact}</dd><dt>Validation / 验证方法</dt><dd>{item.validation}</dd></dl></article>)}</div></section>
    <section className="wh-section" id="opportunities"><SectionTitle index="09" en="Design Opportunities" cn="将判断转成可测试的设计" intro="建议描述目标状态；指标是未来测试的衡量方式，不是已取得的结果。"/><div className="wh-opportunities">{content.opportunities.map(item => <article key={item.number}><span>{item.number}</span><div><h3>{item.title}</h3><p>{item.detail}</p></div><div><small>测试任务</small><p>{item.task}</p><small>成功指标</small><p>{item.metric}</p></div></article>)}</div></section>
    <StoryBridge beat="action"/>
    <SolutionCases onOpen={openShot}/>
    <section className="wh-section wh-concept" id="concept"><SectionTitle index="11" en="Concept Exploration" cn="让下一步变得清楚" intro="以下是独立交互概念，不是现有产品界面、功能承诺或 Whale 官方设计。示例任务与日期仅用于演示。"/><div className="wh-concept-block"><div className="wh-concept-intro"><span className="wh-concept-label">CONCEPT / NOT AN OFFICIAL WHALE DESIGN</span><h3>01 / Today first</h3><p>把下一项安排、负责人和行动放在第一屏。切换成员可看到筛选生效状态；确认按钮演示反馈。</p></div><DashboardDemo/></div><div className="wh-concept-block"><div className="wh-concept-intro"><span className="wh-concept-label">CONCEPT / NOT AN OFFICIAL WHALE DESIGN</span><h3>02 / Connection status</h3><p>展示失败原因、重试入口与离线可用内容。可点击按钮体验连接中、连接恢复和离线状态。</p></div><ConnectionDemo/></div></section>
    <section className="wh-section" id="ecosystem"><SectionTitle index="12" en="Ecosystem Perspective" cn="让记忆与协作拥有共同语言" intro="这是可探索的跨产品机会，尚无证据证明账户、内容或数据已在两款设备间同步。"/><div className="wh-ecosystem"><div><span>01 / MEMORY</span><h3>相框连接<br/>家庭记忆。</h3><p>照片从手机进入公共空间，播放界面帮助家人自然地回看与分享。</p></div><div className="wh-ecosystem-line" aria-hidden="true">↔</div><div><span>02 / COORDINATION</span><h3>日历支持<br/>家庭协作。</h3><p>安排、任务与清单为不同成员提供同一份日常参照。</p></div></div><p className="wh-ecosystem-foot">可探索的统一设计语言：一致的成员标识、明确的状态反馈、跨设备可理解的内容层级，以及从管理到观看的顺畅转换。</p></section>
    <section className="wh-section wh-closing" id="closing"><SectionTitle index="13" en="Closing Thought" cn="从一致的视觉，走向有意义的日常"/><p className="wh-closing-line">From visual consistency to<br/><em>meaningful everyday experiences.</em></p><div className="wh-closing-bottom"><p>独立产品体验研究。基于设备与 App 实拍及有限真机观察；设计建议和概念仍需进一步验证。</p><a href="https://banci.studio/" target="_blank" rel="noreferrer">Portfolio / banci.studio ↗</a></div></section><ProductPrd onOpen={openShot}/></main>
    <footer className="wh-footer"><span>© 2026 BANCI · Independent Product Experience Study</span><span>Not an official Whale design or publication.</span><a href="#overview">返回顶部 ↑</a></footer>
    {lightbox && <div className="wh-lightbox" role="presentation" onMouseDown={event => { if (event.target === event.currentTarget) setLightbox(null); }}><div role="dialog" aria-modal="true" aria-label={lightbox.title} className={`wh-lightbox-dialog${isPhoneImage(lightbox.image) ? ' wh-phone-lightbox' : ''}`}><button ref={closeRef} className="wh-lightbox-close" onClick={() => setLightbox(null)} aria-label="关闭大图">关闭 ×</button><img src={imageUrl(lightbox.image)} alt={lightbox.note}/><div><strong>{lightbox.title}</strong><p>{lightbox.note}</p></div></div></div>}
  </div>;
}
