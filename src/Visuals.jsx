import { For, Show, createSignal, onMount, onCleanup } from 'solid-js';
import { Pause, Play, RotateCw, Cloud, Database, Server, Workflow, Boxes, Terminal, GitBranch, Package, Globe, Cpu, Network } from 'lucide-solid';
import { Processor } from './Processor';

export function Orbit(props) {
  let canvas,engine,closed=false;
  const [ring,setRing]=createSignal(false);
  const [ready,setReady]=createSignal(false);
  const fallback=()=>{engine?.dispose();engine=null;setReady(false)};
  onMount(async()=>{
    try {
      const { start }=await import('./orbit');
      if(closed)return;
      engine=start(canvas,{ring,paused:props.paused},fallback);
      setReady(true);
    } catch {fallback()}
  });
  onCleanup(()=>{closed=true;fallback()});
  return <div class="orbit">
    <div class="stage">
      <canvas ref={canvas} aria-hidden="true" hidden={!ready()}/>
      <Show when={!ready()}><Processor/></Show>
    </div>
    <div class="controls">
      <small><Globe/> {ready()?'DRAG TO ROTATE':'CLOUD SYSTEM'}</small>
      <Show when={ready()}>
        <button class="morph" aria-label="입자 고리 모드" aria-pressed={ring()} onClick={()=>{setRing(v=>!v);engine.schedule()}}>{ring()?'구체로':'고리로'}</button>
        <button aria-label="입자 45도 회전" onClick={()=>engine.rotate(Math.PI/4)}><RotateCw/></button>
      </Show>
      <button aria-label={props.paused()?'모션 재생':'모션 일시정지'} onClick={()=>{props.toggle();engine?.schedule()}}>
        {props.paused()?<Play/>:<Pause/>}
      </button>
    </div>
  </div>;
}

const tech = [[Cloud,'AWS'],[Server,'EC2'],[Database,'RDS'],[Boxes,'SQS'],[Terminal,'Lambda'],[Workflow,'GitHub Actions']];
export function Stack(){
  return <div class="stack" aria-label="주요 기술"><For each={tech}>{([Icon,label])=>
    <span><Icon/>{label}</span>
  }</For></div>;
}

export function Preview(props){
  const icons=props.aws?[Network,Server,Database]:[GitBranch,Package,Globe];
  return <div aria-hidden="true" class="preview" classList={{amber:props.aws}}>
    <svg viewBox="0 0 480 150" preserveAspectRatio="none">
      <path d="M0 75H95C170 75 150 40 240 40S310 75 385 75H480"/>
      <path d="M0 75H95C170 75 150 40 240 40S310 75 385 75H480" class="flow"/>
    </svg>
    <For each={icons}>{Icon=><div><Icon/></div>}</For>
  </div>;
}
export const nodeIcons=[[Network,Server,Server],[Database,Database,Database],[Package,Boxes,Cpu]];
