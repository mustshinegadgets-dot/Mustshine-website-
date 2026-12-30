import { useId, type ReactNode } from 'react'
import type { InspectionArea, PhoneView, ShowcaseKind } from '../../lib/device-visual'

export type { InspectionArea, PhoneView, ShowcaseKind } from '../../lib/device-visual'

type DeviceIllustrationProps = {
  kind?: ShowcaseKind
  view?: PhoneView
  focus?: InspectionArea
  label?: string
}

export function DeviceIllustration({ kind = 'phone', view = 'front', focus, label }: DeviceIllustrationProps) {
  const id = useId().replaceAll(':', '')
  const title = label ?? `${kind} device illustration${view !== 'front' ? `, ${view} view` : ''}`

  if (kind === 'laptop') return <LaptopArt id={id} title={title} />
  if (kind === 'tablet') return <TabletArt id={id} title={title} />
  if (kind === 'watch') return <WatchArt id={id} title={title} />
  if (kind === 'audio') return <AudioArt id={id} title={title} />
  if (view === 'edge') return <PhoneEdgeArt id={id} focus={focus} title={title} />
  if (view === 'bottom') return <PhoneBottomArt id={id} focus={focus} title={title} />
  return <PhoneFaceArt id={id} view={view} focus={focus} title={title} />
}

function SvgBase({ id, title, children, viewBox = '0 0 320 520' }: { id: string; title: string; children: ReactNode; viewBox?: string }) {
  return <svg className="device-illustration" viewBox={viewBox} role="img" aria-labelledby={`${id}-title`} xmlns="http://www.w3.org/2000/svg">
    <title id={`${id}-title`}>{title}</title>
    {children}
  </svg>
}

function Highlight({ active, children }: { active: boolean; children: ReactNode }) {
  return <g className={active ? 'device-highlight is-active' : 'device-highlight'} aria-hidden="true">{children}</g>
}

function PhoneFaceArt({ id, view, focus, title }: { id: string; view: 'front' | 'rear'; focus?: InspectionArea; title: string }) {
  const rear = view === 'rear'
  return <SvgBase id={id} title={title}>
    <defs>
      <linearGradient id={`${id}-frame`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#68717b" /><stop offset=".16" stopColor="#151a20" /><stop offset=".62" stopColor="#333b44" /><stop offset="1" stopColor="#090c10" /></linearGradient>
      <linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c3d1cf" /><stop offset=".48" stopColor="#697f8b" /><stop offset="1" stopColor="#283744" /></linearGradient>
      <linearGradient id={`${id}-rear`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c7c2b7" /><stop offset=".46" stopColor="#908f89" /><stop offset="1" stopColor="#565a5b" /></linearGradient>
      <linearGradient id={`${id}-shine`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#fff" stopOpacity=".38" /><stop offset=".25" stopColor="#fff" stopOpacity=".02" /><stop offset="1" stopColor="#fff" stopOpacity=".12" /></linearGradient>
    </defs>
    <ellipse cx="166" cy="472" rx="108" ry="18" fill="#111820" opacity=".16" />
    <g className={rear ? 'phone-face phone-face-rear' : 'phone-face phone-face-front'}>
      <rect x="50" y="19" width="220" height="474" rx="39" fill={`url(#${id}-frame)`} />
      <rect x="54" y="23" width="212" height="466" rx="36" fill={rear ? `url(#${id}-rear)` : '#080b10'} stroke="#a6adb1" strokeOpacity=".42" strokeWidth="1.5" />
      {rear ? <>
        <rect x="62" y="30" width="196" height="452" rx="31" fill={`url(#${id}-shine)`} />
        <path d="M75 32c-18 90-13 194 6 277" fill="none" stroke="#fff" strokeOpacity=".18" strokeWidth="2" />
        <rect x="69" y="45" width="105" height="112" rx="29" fill="#555b5d" stroke="#d3d1ca" strokeOpacity=".54" strokeWidth="2" />
        <circle cx="100" cy="79" r="20" fill="#171d22" stroke="#d9dbd8" strokeWidth="4" /><circle cx="100" cy="79" r="10" fill="#253643" /><circle cx="96" cy="75" r="4" fill="#c5d4dd" opacity=".7" />
        <circle cx="144" cy="79" r="20" fill="#171d22" stroke="#d9dbd8" strokeWidth="4" /><circle cx="144" cy="79" r="10" fill="#253643" /><circle cx="140" cy="75" r="4" fill="#c5d4dd" opacity=".7" />
        <circle cx="100" cy="123" r="20" fill="#171d22" stroke="#d9dbd8" strokeWidth="4" /><circle cx="100" cy="123" r="10" fill="#253643" /><circle cx="96" cy="119" r="4" fill="#c5d4dd" opacity=".7" />
        <circle cx="145" cy="124" r="7" fill="#eee8d6" /><circle cx="145" cy="124" r="3" fill="#fff" />
        <Highlight active={focus === 'camera'}><rect x="65" y="40" width="112" height="123" rx="29" /></Highlight>
        <Highlight active={focus === 'body'}><rect x="59" y="28" width="202" height="456" rx="34" /></Highlight>
      </> : <>
        <rect x="61" y="31" width="198" height="450" rx="30" fill={`url(#${id}-glass)`} />
        <path d="M67 405c38-58 73-40 103-92 34-57 48-130 90-166v308c0 12-9 21-21 21H88c-12 0-21-9-21-21Z" fill="#a7b2a9" opacity=".48" />
        <path d="M68 433c39-30 57-12 91-49 31-34 63-47 99-62v139c0 12-9 21-21 21H89c-12 0-21-9-21-21Z" fill="#d0b89c" opacity=".72" />
        <path d="M69 73h180M69 80h180" stroke="#fff" strokeOpacity=".14" />
        <rect x="121" y="42" width="78" height="20" rx="11" fill="#090b0f" />
        <circle cx="180" cy="52" r="3" fill="#293843" />
        <path d="M77 101h66M77 111h45" stroke="#fff" strokeOpacity=".55" strokeWidth="3" strokeLinecap="round" />
        <rect x="77" y="136" width="166" height="212" rx="14" fill="#f2f0e8" fillOpacity=".14" stroke="#fff" strokeOpacity=".3" />
        <path d="M94 311c22-26 42-34 63-61 16-21 31-48 68-67" fill="none" stroke="#f5eee0" strokeWidth="3" strokeLinecap="round" />
        <circle cx="225" cy="184" r="5" fill="#f3cf91" />
        <Highlight active={focus === 'screen' || focus === 'software'}><rect x="57" y="27" width="206" height="458" rx="35" /></Highlight>
      </>}
      <rect x="47" y="120" width="4" height="43" rx="2" fill="#8d969a" /><rect x="47" y="174" width="4" height="43" rx="2" fill="#8d969a" /><rect x="269" y="153" width="4" height="66" rx="2" fill="#8d969a" />
      <Highlight active={focus === 'buttons'}><path d="M43 116h12v51H43zM43 170h12v52H43zM265 149h12v73h-12z" /></Highlight>
    </g>
  </SvgBase>
}

function PhoneEdgeArt({ id, focus, title }: { id: string; focus?: InspectionArea; title: string }) {
  return <SvgBase id={id} title={title} viewBox="0 0 180 520">
    <defs><linearGradient id={`${id}-edge`} x1="0" x2="1"><stop stopColor="#10161b" /><stop offset=".42" stopColor="#b6bdbe" /><stop offset=".58" stopColor="#252c31" /><stop offset="1" stopColor="#07090c" /></linearGradient></defs>
    <ellipse cx="94" cy="475" rx="45" ry="15" fill="#111820" opacity=".16" />
    <rect x="48" y="18" width="84" height="476" rx="36" fill={`url(#${id}-edge)`} stroke="#858e92" strokeWidth="2" />
    <rect x="54" y="23" width="72" height="466" rx="31" fill="#182128" stroke="#d4d7d4" strokeOpacity=".38" />
    <path d="M54 49h72M54 463h72" stroke="#c8cfce" strokeOpacity=".45" />
    <rect x="44" y="119" width="8" height="51" rx="4" fill="#bdc3c2" /><rect x="128" y="159" width="8" height="65" rx="4" fill="#abb2b3" />
    <Highlight active={focus === 'buttons'}><rect x="38" y="111" width="22" height="65" rx="7" /><rect x="122" y="151" width="22" height="80" rx="7" /></Highlight>
    <Highlight active={focus === 'body'}><rect x="45" y="15" width="90" height="482" rx="39" /></Highlight>
  </SvgBase>
}

function PhoneBottomArt({ id, focus, title }: { id: string; focus?: InspectionArea; title: string }) {
  return <SvgBase id={id} title={title} viewBox="0 0 360 220">
    <defs><linearGradient id={`${id}-bottom`} x1="0" x2="0" y1="0" y2="1"><stop stopColor="#aab1b4" /><stop offset=".24" stopColor="#30383f" /><stop offset="1" stopColor="#090c10" /></linearGradient></defs>
    <ellipse cx="180" cy="174" rx="132" ry="20" fill="#111820" opacity=".16" />
    <rect x="20" y="53" width="320" height="92" rx="34" fill={`url(#${id}-bottom)`} stroke="#e1e4e2" strokeOpacity=".48" strokeWidth="2" />
    <rect x="143" y="84" width="74" height="25" rx="10" fill="#07090c" stroke="#8a9295" strokeWidth="2" />
    <path d="M54 92h40M54 101h40M54 110h40M266 92h40M266 101h40M266 110h40" stroke="#090b0e" strokeWidth="3" strokeLinecap="round" />
    <circle cx="113" cy="101" r="3" fill="#080a0d" /><circle cx="247" cy="101" r="3" fill="#080a0d" />
    <Highlight active={focus === 'charging'}><rect x="133" y="74" width="94" height="45" rx="12" /></Highlight>
    <Highlight active={focus === 'audio'}><path d="M45 80h60v44H45zM255 80h60v44h-60z" /></Highlight>
    <Highlight active={focus === 'body'}><rect x="17" y="50" width="326" height="98" rx="37" /></Highlight>
  </SvgBase>
}

function LaptopArt({ id, title }: { id: string; title: string }) {
  return <SvgBase id={id} title={title} viewBox="0 0 520 380">
    <defs><linearGradient id={`${id}-lid`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#3e484e" /><stop offset=".5" stopColor="#10161c" /><stop offset="1" stopColor="#70797a" /></linearGradient><linearGradient id={`${id}-screen`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#d7d5c9" /><stop offset=".5" stopColor="#718997" /><stop offset="1" stopColor="#2f4552" /></linearGradient></defs>
    <ellipse cx="260" cy="338" rx="206" ry="22" fill="#111820" opacity=".16" />
    <path d="M113 38h294c13 0 23 10 23 23v207H90V61c0-13 10-23 23-23Z" fill={`url(#${id}-lid)`} stroke="#c5cbca" strokeWidth="2" />
    <rect x="105" y="52" width="310" height="196" rx="9" fill={`url(#${id}-screen)`} />
    <path d="M106 221c55-80 112-30 157-84 41-50 86-58 150-62v173H106Z" fill="#d5c6aa" opacity=".7" />
    <path d="M105 239h310" stroke="#edf0ed" strokeOpacity=".5" />
    <path d="M29 269h462l-43 60c-5 7-13 11-22 11H92c-9 0-17-4-22-11Z" fill="#aeb5b5" stroke="#f1f1ed" strokeWidth="2" />
    <path d="M60 281h399l-30 40H91Z" fill="#40494e" />
    <g stroke="#aab1b2" strokeWidth="2" opacity=".65"><path d="M77 291h365M70 301h365M64 311h365" /><path d="M105 284v36m28-36v36m28-36v36m28-36v36m28-36v36m28-36v36m28-36v36m28-36v36m28-36v36m28-36v36m28-36v36" /></g>
    <path d="M202 327h116" stroke="#70797a" strokeWidth="5" strokeLinecap="round" />
  </SvgBase>
}

function TabletArt({ id, title }: { id: string; title: string }) {
  return <SvgBase id={id} title={title} viewBox="0 0 420 500">
    <defs><linearGradient id={`${id}-tablet`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#6c7477" /><stop offset=".2" stopColor="#10161c" /><stop offset=".8" stopColor="#30383e" /><stop offset="1" stopColor="#0b0e11" /></linearGradient><linearGradient id={`${id}-glass`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#d7d4c9" /><stop offset=".55" stopColor="#718a94" /><stop offset="1" stopColor="#344854" /></linearGradient></defs>
    <ellipse cx="210" cy="455" rx="142" ry="18" fill="#111820" opacity=".17" />
    <rect x="62" y="19" width="296" height="420" rx="34" fill={`url(#${id}-tablet)`} stroke="#aab1b1" strokeWidth="2" />
    <rect x="73" y="30" width="274" height="398" rx="26" fill={`url(#${id}-glass)`} />
    <path d="M76 348c61-95 101-45 156-111 38-45 69-87 112-105v270c0 14-11 26-26 26H101c-14 0-25-12-25-26Z" fill="#d5c6aa" opacity=".7" />
    <circle cx="210" cy="25" r="2.7" fill="#0b1014" />
  </SvgBase>
}

function WatchArt({ id, title }: { id: string; title: string }) {
  return <SvgBase id={id} title={title} viewBox="0 0 320 520">
    <defs><linearGradient id={`${id}-strap`} x1="0" x2="1"><stop stopColor="#22292e" /><stop offset=".5" stopColor="#879092" /><stop offset="1" stopColor="#171d21" /></linearGradient><linearGradient id={`${id}-watch`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#aab2b3" /><stop offset=".25" stopColor="#252c31" /><stop offset=".85" stopColor="#4d565a" /><stop offset="1" stopColor="#12171a" /></linearGradient></defs>
    <ellipse cx="160" cy="474" rx="76" ry="18" fill="#111820" opacity=".16" />
    <path d="M112 22c-5 46-9 92-9 130h114c0-38-4-84-9-130-1-10-8-16-18-16h-60c-10 0-17 6-18 16Zm0 476c-5-46-9-92-9-130h114c0 38-4 84-9 130-1 10-8 16-18 16h-60c-10 0-17-6-18-16Z" fill={`url(#${id}-strap)`} />
    <path d="M131 39v92m58-92v92m-58 222v92m58-92v92" stroke="#c4c9c7" strokeOpacity=".25" strokeWidth="2" />
    <rect x="72" y="143" width="176" height="234" rx="47" fill={`url(#${id}-watch)`} stroke="#d3d7d5" strokeWidth="3" />
    <rect x="86" y="157" width="148" height="206" rx="36" fill="#0d1318" />
    <rect x="100" y="174" width="120" height="170" rx="27" fill="#293c4a" />
    <circle cx="160" cy="259" r="51" fill="none" stroke="#cab790" strokeWidth="3" /><path d="M160 221v40l25 15" fill="none" stroke="#e5ded0" strokeWidth="3" strokeLinecap="round" />
    <rect x="245" y="217" width="13" height="57" rx="6" fill="#aeb4b4" />
  </SvgBase>
}

function AudioArt({ id, title }: { id: string; title: string }) {
  return <SvgBase id={id} title={title} viewBox="0 0 480 430">
    <defs><linearGradient id={`${id}-band`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#c7cac6" /><stop offset=".28" stopColor="#333b40" /><stop offset=".75" stopColor="#151b20" /><stop offset="1" stopColor="#959c9b" /></linearGradient><linearGradient id={`${id}-cup`} x1="0" x2="1" y1="0" y2="1"><stop stopColor="#7b8383" /><stop offset=".45" stopColor="#242b30" /><stop offset="1" stopColor="#080c10" /></linearGradient></defs>
    <ellipse cx="240" cy="368" rx="170" ry="21" fill="#111820" opacity=".16" />
    <path d="M110 251V176a130 130 0 0 1 260 0v75" fill="none" stroke={`url(#${id}-band)`} strokeWidth="32" strokeLinecap="round" />
    <path d="M129 242V177a111 111 0 0 1 222 0v65" fill="none" stroke="#dde0dc" strokeOpacity=".34" strokeWidth="3" />
    <rect x="76" y="216" width="95" height="137" rx="39" fill={`url(#${id}-cup)`} stroke="#b8bfbe" strokeWidth="3" />
    <rect x="82" y="224" width="82" height="122" rx="34" fill="#11171b" stroke="#636b6c" strokeWidth="3" />
    <rect x="309" y="216" width="95" height="137" rx="39" fill={`url(#${id}-cup)`} stroke="#b8bfbe" strokeWidth="3" />
    <rect x="316" y="224" width="82" height="122" rx="34" fill="#11171b" stroke="#636b6c" strokeWidth="3" />
  </SvgBase>
}
