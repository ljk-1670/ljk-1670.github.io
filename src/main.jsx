import { createSignal, For, onCleanup, onMount } from 'solid-js';
import { render } from 'solid-js/web';
import { Orbit, Stack, Preview, nodeIcons } from './Visuals';
import { Dynamic } from 'solid-js/web';
import { Sun, Moon, ArrowDownRight, ArrowUpRight, SquareTerminal } from 'lucide-solid';

const github = 'https://github.com/ljk-1670';
const repo = github + '/ljk-1670.github.io';
const links = [['top','소개'], ['lab','인프라 실습'], ['work','프로젝트']];
const cases = [
  {name:'가용성', title:'웹 서버 한 대가 멈춘다면?', nodes:['ALB','EC2 · A','EC2 · B'],
    normal:'로드 밸런서가 두 가용 영역의 웹 서버로 요청을 분산합니다.',
    action:'A 서버 중지', result:'상태 검사에서 A가 실패하면 새 요청은 B로만 전달됩니다. B가 전체 트래픽을 감당할 수 있는지 응답 시간과 5xx 비율을 확인합니다.',
    changed:['ALB','A 중지','B 처리']},
  {name:'데이터베이스', title:'상품 목록 조회가 몰린다면?', nodes:['주 DB','목록 조회','결제'],
    normal:'목록 조회와 결제 요청이 같은 주 DB를 사용해 읽기 부하가 결제 지연으로 이어질 수 있습니다.',
    action:'읽기 복제본 추가', result:'상품 목록은 복제본에서 읽습니다. 복제 지연으로 재고가 다르게 보일 수 있어 결제 시 주 DB에서 재고를 조건부로 차감합니다.',
    changed:['주문 서비스','복제본 · 조회','주 DB · 결제']},
  {name:'비동기 처리', title:'주문 알림이 늦어진다면?', nodes:['주문 확정','알림 전송','응답'],
    normal:'주문 처리 중 알림 전송까지 기다리면 고객에게 완료 화면을 늦게 보여주게 됩니다.',
    action:'SQS로 분리', result:'알림 작업을 SQS에 넣고 응답합니다. Lambda가 작업을 처리하며 같은 주문 이벤트가 다시 와도 한 번만 발송되도록 처리 기록을 확인합니다.',
    changed:['주문 확정','SQS','Lambda']}
];

function Header() {
  const [light,setLight] = createSignal(localStorage.getItem('theme') === 'light');
  const [active,setActive] = createSignal('top');
  function theme(value) {
    document.documentElement.classList.toggle('light',value);
    setLight(value);
  }
  theme(light());
  onMount(() => {
    const track = () => {
      const end = scrollY + innerHeight >= document.documentElement.scrollHeight - 3;
      setActive(end ? 'work' : links.filter(([id]) => document.getElementById(id).getBoundingClientRect().top < 160).at(-1)?.[0] || 'top');
    };
    track();
    window.addEventListener('scroll',track);
    onCleanup(() => window.removeEventListener('scroll',track));
  });
  return <header><div class="bar">
    <a class="brand" href="#top"><b aria-hidden="true"><SquareTerminal/></b> 이준경</a>
    <nav aria-label="페이지 메뉴"><For each={links}>{([id,name]) =>
      <a href={'#'+id} aria-current={active()===id?'location':undefined}>{name}</a>
    }</For></nav>
    <button class="mode" aria-label={light()?'다크 모드로 변경':'라이트 모드로 변경'}
      onClick={() => { theme(!light()); localStorage.setItem('theme',light()?'light':'dark'); }}>
      {light()?<Moon/>:<Sun/>}</button>
    <a href={github}>GitHub <ArrowUpRight/></a>
  </div></header>;
}

function Lab() {
  const [index,choose] = createSignal(0);
  const [test,run] = createSignal(false);
  const current = () => cases[index()];
  return <section id="lab">
    <small>01 / INFRA LAB</small>
    <h2>주문 서비스 인프라 실습</h2>
    <div class="panel">
      <div class="tabs" role="group" aria-label="시뮬레이션 선택">
        <For each={cases}>{(item,i) =>
          <button aria-pressed={index()===i()} onClick={() => {choose(i());run(false)}}>{item.name}</button>
        }</For>
      </div>
      <div class="simulation">
        <div><h3>{current().title}</h3>
          <p aria-live="polite">{test()?current().result:current().normal}</p>
          <button class="action" onClick={() => run(!test())}>{test()?'↺ 초기화':current().action+' →'}</button>
        </div>
        <div class="diagram">
          <small>SIMULATION / {test()?'변경 후':'기본 구성'}</small>
          <div class="nodes" classList={{linear:index()===2}}>
            <For each={test()?current().changed:current().nodes}>{(node,i)=>
              <span classList={{down:test() && index()===0 && i()===1}}><Dynamic component={nodeIcons[index()][i()]}/>{node}</span>
            }</For>
          </div>
        </div>
      </div>
    </div>
  </section>;
}

function App() {
  const [paused,setPaused] = createSignal(matchMedia('(prefers-reduced-motion: reduce)').matches);
  onMount(() => {
    const observer=new IntersectionObserver(entries=>entries.forEach(entry=>{
      if(entry.isIntersecting) {
        entry.target.classList.add('appear');
        observer.unobserve(entry.target);
      }
    }));
    document.querySelectorAll('#lab, #work, article').forEach(item=>observer.observe(item));
    onCleanup(()=>observer.disconnect());
  });
  return <>
    <a href="#main" class="skip">본문 바로가기</a>
    <Header/>
    <main id="main" classList={{paused:paused()}}>
      <section class="hero" aria-label="소개">
        <div>
          <small><i/> AWS  /  JUNIOR ENGINEER</small>
          <h1 lang="en">Cloud <strong>&amp;</strong><br/><em>DevOps</em><br/>Engineer<span>.</span></h1>
          <p>안녕하세요, 주니어 개발자 이준경입니다.<br/>AWS에서 서비스 장애에 대비하는 방법과<br/>코드로 배포를 자동화하는 과정을 공부합니다.</p>
          <div class="buttons display-flex flex-wrap">
            <a class="action filled" href="#lab">인프라 실습하기 <ArrowDownRight/></a>
            <a class="action" href="#work">프로젝트 보기</a>
          </div>
        </div>
        <Orbit paused={paused} toggle={()=>setPaused(v=>!v)}/>
      </section>
      <Stack/><Lab/>
      <section id="work">
        <small>02 / PROJECTS</small>
        <h2>코드와 설계 기록</h2>
        <div class="cards">
          <article><Preview/><small>01 / CI · CD</small><h3>포트폴리오 자동 배포</h3>
            <p>main에 코드를 올리면 GitHub Actions가 Solid 앱을 Vite로 빌드하고 dist 폴더를 Pages에 배포합니다.</p>
            <a href={repo+'/blob/main/.github/workflows/dist.yml'}>dist.yml 보기 ↗</a>
            <a href={repo+'/actions/workflows/dist.yml'}>배포 기록 ↗</a></article>
          <article><Preview aws/><small>02 / AWS</small><h3>주문 서비스 확장 설계</h3>
            <p>EC2와 RDS를 기본으로 두고 조회량과 주문량이 늘어날 때 읽기 복제본과 메시지 대기열을 어디에 둘지 설계했습니다.</p>
            <a href="#lab">구성 변경 실습 ↑</a></article>
        </div>
      </section>
    </main>
    <footer>© 이준경 <a href="#top">맨 위로 ↑</a></footer>
  </>;
}
const mount = document.getElementById('app');
mount.replaceChildren();
render(App,mount);
