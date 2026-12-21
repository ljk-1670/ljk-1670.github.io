import { createSignal, For } from 'solid-js';
import { render } from 'solid-js/web';
import './notes.css';

// Keep the complete notes readable before the bundle loads or without JS.
const root = document.querySelector('#design .steps');
const checks = [
  ['가용성', '서버 한 대를 중지한 뒤 ALB의 정상 대상 수와 HTTP 5xx 비율을 함께 확인합니다.'],
  ['데이터베이스', '복제 지연 시간과 상품 조회 응답 시간을 비교하고, 결제 시점에는 재고를 조건부로 차감합니다.'],
  ['비동기 처리', '같은 주문 이벤트를 두 번 보내고 알림 발송 기록이 한 건인지 확인합니다.'],
];

const notes = Array.from(root.children, (article, index) => ({
  service: article.querySelector('.label').textContent,
  title: article.querySelector('h3').textContent,
  body: article.querySelector('p').textContent,
  category: checks[index][0],
  check: checks[index][1],
}));

function DesignNotes() {
  const [category, select] = createSignal('전체');
  const visible = () => notes.filter(note =>
    category() === '전체' || note.category === category()
  );

  return (
    <>
      <div class="filters" role="group" aria-label="설계 주제">
        <For each={['전체', ...notes.map(note => note.category)]}>
          {item => (
            <button type="button" aria-pressed={category() === item}
              onClick={() => select(item)}>{item}</button>
          )}
        </For>
        <span role="status">{visible().length}개 노트</span>
      </div>
      <div class="steps">
        <For each={visible()}>
          {note => (
            <article>
              <span class="label">{note.service}</span>
              <h3>{note.title}</h3>
              <p>{note.body}</p>
              <details>
                <summary>검증 방법</summary>
                <p>{note.check}</p>
              </details>
            </article>
          )}
        </For>
      </div>
    </>
  );
}

root.className = 'notes';
root.replaceChildren();
render(DesignNotes, root);
