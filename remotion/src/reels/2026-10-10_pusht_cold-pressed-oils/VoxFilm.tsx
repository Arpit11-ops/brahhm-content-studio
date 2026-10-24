import React from 'react';
import {AbsoluteFill, interpolate, useCurrentFrame} from 'remotion';
import {Cut, Pack, type PackName} from './Kit';
import {Burst} from './Kit';
import {expoOut, lerp, pop, ramp} from './motion';
import {C, T, display, hand, sans, wd} from './theme';
import type {AssetName} from './assets';

const on=(f:number,a:number,b:number)=>f>=a&&f<b;
const word=(k:Exclude<keyof typeof T,'end'>,i:number)=>wd(k,i);
const OIL={
  ground:{bg:'#E8C49A',ink:'#4A2A15',accent:'#C98A20',pack:'groundnut' as PackName,seed:'peanuts' as AssetName,label:'GROUNDNUT'},
  sun:{bg:'#F1D16F',ink:'#4A3510',accent:'#C7A42A',pack:'sunflower' as PackName,seed:'sunseeds' as AssetName,label:'SUNFLOWER'},
  sesame:{bg:'#C7E3D0',ink:'#173F2A',accent:'#A33A25',pack:'sesame' as PackName,seed:'sesame' as AssetName,label:'WHITE SESAME'},
  mustard:{bg:'#EBDD7F',ink:'#3E3810',accent:'#7E5515',pack:'mustard' as PackName,seed:'mustardseeds' as AssetName,label:'BLACK MUSTARD'},
} as const;
type OilKey=keyof typeof OIL;

const Highlighter:React.FC<{x:number;y:number;width:number;start:number;color?:string;rotate?:number}>=({x,y,width,start,color='#E8C34B',rotate=-2})=>{const f=useCurrentFrame();const p=ramp(f,start,start+14,expoOut);return <div style={{position:'absolute',left:x,top:y,width,height:48,background:color,opacity:.78,transformOrigin:'left center',scale:`${p} 1`,rotate:`${rotate}deg`,mixBlendMode:'multiply'}}/>};
const Rule:React.FC<{x:number;y:number;width:number;start:number;color?:string}>=({x,y,width,start,color=C.forest})=>{const f=useCurrentFrame();return <div style={{position:'absolute',left:x,top:y,width,height:5,background:color,transformOrigin:'left center',scale:`${ramp(f,start,start+12,expoOut)} 1`}}/>};
const Arrow:React.FC<{x1:number;y1:number;x2:number;y2:number;start:number;color?:string}>=({x1,y1,x2,y2,start,color=C.forest})=>{const f=useCurrentFrame();const p=ramp(f,start,start+16,expoOut);const mx=x1+(x2-x1)*p,my=y1+(y2-y1)*p;return <svg width={1080} height={1920} style={{position:'absolute',inset:0,pointerEvents:'none'}}><path d={`M ${x1} ${y1} L ${mx} ${my}`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"/><path d={`M ${mx} ${my} l -24 -14 M ${mx} ${my} l -4 26`} fill="none" stroke={color} strokeWidth="7" strokeLinecap="round"/></svg>};
const Label:React.FC<{children:React.ReactNode;x:number;y:number;start:number;color?:string;size?:number}>=({children,x,y,start,color=C.ink,size=30})=>{const f=useCurrentFrame();return <div style={{position:'absolute',left:x,top:y,fontFamily:sans,fontWeight:700,fontSize:size,letterSpacing:2,color,opacity:ramp(f,start,start+8)}}>{children}</div>};

const Hook:React.FC<{f:number}>=({f})=>{if(!on(f,0,T.years+8))return null;const pack=pop(f,10,{damping:14,stiffness:130});return <AbsoluteFill>
  <div style={{position:'absolute',inset:0,background:C.paper}}/>
  <Label x={80} y={190} start={0} size={28}>A QUESTION ABOUT OIL</Label>
  <div style={{position:'absolute',left:70,top:360,fontFamily:display,fontWeight:900,fontSize:174,lineHeight:.82,color:C.ink,letterSpacing:-4}}>WHAT<br/>DOES<br/><span style={{position:'relative'}}>“COLD</span><br/><span style={{position:'relative'}}>PRESSED”</span><br/>MEAN?</div>
  <Highlighter x={66} y={737} width={600} start={word('hook',8)} />
  <Rule x={70} y={1310} width={560} start={word('hook',9)} />
  <Pack p="groundnut" x={850} y={1020+lerp(f,10,34,300,0)} width={300} scale={interpolate(pack,[0,1],[.75,1])} rotate={lerp(f,10,34,7,0)} shineAt={word('hook',9)} />
  <Label x={78} y={1370} start={word('hook',9)} size={24}>THE WORDS ON EVERY BOTTLE</Label>
</AbsoluteFill>};

const Timeline:React.FC<{f:number}>=({f})=>{if(!on(f,T.years-4,T.four+5))return null;const p=ramp(f,word('years',4),word('years',8),expoOut);const year=2003+Math.round(23*p);return <AbsoluteFill style={{background:C.paper}}>
  <Label x={80} y={180} start={T.years} size={28}>THE DATE IN THE LOGO</Label>
  <div style={{position:'absolute',left:92,top:430,width:880,height:12,background:'rgba(19,52,15,.2)'}}><div style={{position:'absolute',left:0,top:0,width:`${p*100}%`,height:'100%',background:C.gold}}/></div>
  {[0,1,2,3,4,5].map((i)=>(<React.Fragment key={i}><div style={{position:'absolute',left:92+i*176,top:402,width:4,height:68,background:C.forest,opacity:ramp(f,T.years+2,T.years+10)}}/><div style={{position:'absolute',left:68+i*176,top:500,fontFamily:sans,fontWeight:700,fontSize:28,color:C.forest}}>{2003+i*5}</div></React.Fragment>))}
  <div style={{position:'absolute',left:90,top:760,fontFamily:display,fontWeight:900,fontSize:380,lineHeight:.76,color:C.ink}}>{year===2026?'23':String(year).slice(-2)}</div>
  <div style={{position:'absolute',left:104,top:1110,fontFamily:display,fontWeight:800,fontSize:94,letterSpacing:9,color:C.ink}}>YEARS</div>
  <Highlighter x={100} y={1260} width={480} start={word('years',9)} />
  <div style={{position:'absolute',left:100,top:1250,fontFamily:hand,fontSize:64,color:C.soil,rotate:'-3deg'}}>in organic food</div>
</AbsoluteFill>};

const Range:React.FC<{f:number}>=({f})=>{if(!on(f,T.four-3,T.ground+6))return null;const keys:OilKey[]=['ground','sun','sesame','mustard'];return <AbsoluteFill style={{background:C.paper}}>
  <Label x={76} y={160} start={T.four} size={28}>ONE LINE · FOUR OILS</Label>
  <div style={{position:'absolute',left:76,top:260,fontFamily:display,fontWeight:900,fontSize:154,lineHeight:.8,color:C.ink}}>THE SAME<br/>PROCESS</div>
  <Highlighter x={72} y={500} width={540} start={word('four',4)} />
  {keys.map((k,i)=>{const o=OIL[k],at=T.four+10+i*5,s=pop(f,at,{damping:15,stiffness:150});return <React.Fragment key={k}><div style={{position:'absolute',left:76+i*240,top:760,width:210,height:680,background:o.bg,opacity:ramp(f,at-3,at+8),scale:`1 ${interpolate(s,[0,1],[.2,1])}`,transformOrigin:'bottom'}}/><Pack p={o.pack} x={181+i*240} y={1060+lerp(f,at,at+14,260,0)} width={134} scale={interpolate(s,[0,1],[.65,1])} rotate={interpolate(s,[0,1],[i%2?5:-5,0])}/><Label x={88+i*240} y={1470} start={at+9} size={20}>{o.label}</Label></React.Fragment>})}
</AbsoluteFill>};

const OilBeat:React.FC<{f:number;k:OilKey;start:number;line:string;small:string}>=({f,k,start,line,small})=>{const o=OIL[k];if(!on(f,start-2,start+76))return null;const s=pop(f,start,{damping:17,stiffness:130});const press=word(k,1);return <AbsoluteFill style={{background:o.bg}}>
  <div style={{position:'absolute',left:72,top:160,fontFamily:display,fontWeight:900,fontSize:138,lineHeight:.8,color:o.ink}}>{o.label}</div>
  <Label x={78} y={410} start={start} size={28} color={o.ink}>HOW IT BECOMES OIL</Label>
  <div style={{position:'absolute',left:78,top:560,width:390,fontFamily:sans,fontWeight:700,fontSize:48,lineHeight:1.08,color:o.ink}}>{line}</div>
  <Highlighter x={72} y={720} width={350} start={press} color={o.accent}/>
  <div style={{position:'absolute',left:70,top:1000,width:360,height:220,border:`6px solid ${o.ink}`,borderRadius:18,background:'rgba(247,241,220,.22)',opacity:ramp(f,start,start+8)}}><Cut name={o.seed} w={300} x={180} y={110} scale={interpolate(s,[0,1],[.3,1])} rotate={-4}/></div>
  <Arrow x1={410} y1={1100} x2={610} y2={1100} start={press+4} color={o.ink}/>
  <Pack p={o.pack} x={820} y={1080+lerp(f,start,start+17,260,0)} width={300} scale={interpolate(s,[0,1],[.72,1])} shineAt={start+12}/>
  <Label x={72} y={1510} start={press+8} size={24} color={o.ink}>{small}</Label>
  <Burst x={250} y={1110} start={press+2} count={12} spread={7} up={7} gravity={.25} life={22} colors={[o.accent,o.ink]} size={[4,9]} seed={start}/>
</AbsoluteFill>};

const Single:React.FC<{f:number}>=({f})=>{const compareStart=T.single-90;if(!on(f,compareStart,T.cta+5))return null;const keys:OilKey[]=['ground','sun','sesame','mustard'];const compareEnd=T.single+72;const showCompare=f<compareEnd;return <AbsoluteFill style={{background:C.paper}}>
  {showCompare ? <>
    <Label x={78} y={170} start={compareStart} size={28}>THE PROCESS MATTERS</Label>
    <div style={{position:'absolute',left:76,top:300,fontFamily:display,fontWeight:900,fontSize:146,lineHeight:.82,color:C.ink}}>COLD<br/>PRESSED</div>
    <Highlighter x={72} y={545} width={455} start={T.single+8} />
    <div style={{position:'absolute',left:76,top:680,width:400,fontFamily:sans,fontWeight:700,fontSize:42,lineHeight:1.08,color:C.ink}}>Seeds are pressed slowly<br/>until the oil comes out</div>
    <div style={{position:'absolute',left:585,top:300,fontFamily:display,fontWeight:900,fontSize:146,lineHeight:.82,color:'#5A3B22'}}>REGULAR<br/>OIL</div>
    <div style={{position:'absolute',left:585,top:680,width:410,fontFamily:sans,fontWeight:700,fontSize:42,lineHeight:1.08,color:'#5A3B22'}}>Extracted, filtered,<br/>then refined for clarity</div>
    <Rule x={540} y={250} width={5} start={T.single-2} color={C.gold}/>
    <div style={{position:'absolute',left:76,top:1090,width:400,height:7,background:C.forest,transformOrigin:'left',scale:`${ramp(f,T.single+22,T.single+38)} 1`}}/>
    <div style={{position:'absolute',left:585,top:1090,width:400,height:7,background:'#8E6A45',transformOrigin:'left',scale:`${ramp(f,T.single+30,T.single+46)} 1`}}/>
    <Label x={78} y={1150} start={T.single+28} size={24}>SEED → PRESS → OIL</Label>
    <Label x={585} y={1150} start={T.single+36} size={24} color="#5A3B22">EXTRACT → REFINE → OIL</Label>
  </> : <>
    <Label x={78} y={170} start={compareEnd} size={28}>THE SIMPLE RULE</Label>
    <div style={{position:'absolute',left:76,top:270,fontFamily:display,fontWeight:900,fontSize:164,lineHeight:.8,color:C.ink}}>ONE SEED.<br/>ONE OIL.</div>
    <Highlighter x={72} y={620} width={510} start={word('single',5)} />
    <div style={{position:'absolute',left:76,top:610,fontFamily:hand,fontSize:62,color:C.soil,rotate:'-3deg'}}>nothing blended in</div>
    {keys.map((k,i)=>{const o=OIL[k],at=compareEnd+10+i*4,s=pop(f,at,{damping:16,stiffness:150}),x=145+i*260;return <React.Fragment key={k}><Cut name={o.seed} w={150} x={x} y={1050} scale={interpolate(s,[0,1],[.3,1])} rotate={i%2?6:-6} opacity={ramp(f,at,at+5)}/><Arrow x1={x} y1={1110} x2={x} y2={1270} start={at+4} color={o.accent}/><Pack p={o.pack} x={x} y={1450+lerp(f,at,at+15,260,0)} width={132} scale={interpolate(s,[0,1],[.7,1])}/></React.Fragment>})}
  </>}
</AbsoluteFill>};

const Close:React.FC<{f:number}>=({f})=>{if(!on(f,T.cta-4,T.end+1))return null;const keys:OilKey[]=['ground','sun','sesame','mustard'];return <AbsoluteFill style={{background:C.paper}}>
  <Label x={80} y={190} start={T.cta} size={28}>FOUR BOTTLES · ONE STANDARD</Label>
  <div style={{position:'absolute',left:74,top:330,fontFamily:display,fontWeight:900,fontSize:150,lineHeight:.8,color:C.ink}}>COLD<br/>PRESSED</div>
  <Highlighter x={70} y={585} width={480} start={T.cta} />
  <Rule x={74} y={760} width={860} start={T.cta+5}/>
  {keys.map((k,i)=>{const o=OIL[k],at=T.cta+5+i*4,s=pop(f,at,{damping:16,stiffness:150});return <Pack key={k} p={o.pack} x={145+i*260} y={1210+lerp(f,at,at+15,250,0)} width={190} scale={interpolate(s,[0,1],[.62,1])} shineAt={word('cta',1)+i*3}/>})}
  <div style={{position:'absolute',left:0,top:1550,width:1080,textAlign:'center',fontFamily:sans,fontWeight:700,fontSize:52,color:C.ink,opacity:ramp(f,word('cta',8),word('cta',10)+8)}}>Order at pusht.in</div>
</AbsoluteFill>};

export const VoxFilm:React.FC=()=>{const f=useCurrentFrame();return <AbsoluteFill><Hook f={f}/><Timeline f={f}/><Range f={f}/><OilBeat f={f} k="ground" start={T.ground} line="Peanuts go in. The oil comes out." small="pressed from organic peanuts"/><OilBeat f={f} k="sun" start={T.sun} line="Sunflower seeds make the pale gold oil." small="the pale gold one"/><OilBeat f={f} k="sesame" start={T.sesame} line="White sesame turns deep amber." small="pressed to a deep amber"/><OilBeat f={f} k="mustard" start={T.mustard} line="Black mustard. The label says free from argemone oil." small="free from argemone oil"/><Single f={f}/><Close f={f}/></AbsoluteFill>};
