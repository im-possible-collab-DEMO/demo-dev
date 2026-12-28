// src/pages/DandiChat.jsx
// AI 단디와의 대화창
import { useEffect, useRef, useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import dandi from '../assets/dandi.png';
import { ChevronIcon } from '../components/common/Icons';
import { ERROR_TEXT, askDandi } from '../data/dandiChat';
import { describeForDandi } from '../data/stats';
import { toMode, useVillage } from '../data/village';
import './DandiChat.css';

const STORAGE_KEY = 'finease-dandi-chat';
const MAX_SAVED = 40;
const GREETING = '안녕, 나는 단디야! 소비나 투자에서 궁금한 게 있으면 편하게 물어봐.';
const SUGGESTIONS = {
  spend: ['이번 달 소비 어때?', '어디서 줄이면 좋을까?', '남은 예산으로 잘 버티는 법 알려줘'],
  invest: ['내 투자 비중 어때?', '분산투자가 뭐야?', '투자 전에 뭘 확인해야 해?'],
};

function loadMessages() {
  try {
    return JSON.parse(localStorage.getItem(STORAGE_KEY)) ?? [];
  } catch {
    return [];
  }
}

function saveMessages(messages) {
  try {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(messages.slice(-MAX_SAVED)));
  } catch {
    // 저장하지 못해도 대화는 계속할 수 있음
  }
}

function Bubble({ role, children }) {
  return (
    <div className={`chat-row chat-${role}`}>
      {role === 'assistant' && <img src={dandi} alt="" className="chat-avatar" />}
      <p className="chat-bubble">{children}</p>
    </div>
  );
}

function DandiChat() {
  const navigate = useNavigate();
  const village = useVillage();
  const [searchParams] = useSearchParams();
  const mode = toMode(searchParams.get('mode'));
  const [messages, setMessages] = useState(loadMessages); // [{ role, content }]
  const [input, setInput] = useState(searchParams.get('ask') ?? '');
  const [answer, setAnswer] = useState(null); // 만들어지고 있는 답변. null이면 대기 중이 아님
  const [error, setError] = useState(null);
  const listRef = useRef(null);
  const requestRef = useRef(null);
  const busy = answer !== null;

  useEffect(() => () => requestRef.current?.abort(), []);

  useEffect(() => {
    listRef.current.scrollTop = listRef.current.scrollHeight;
  }, [messages, answer, error]);

  const request = async (history) => {
    const controller = new AbortController();
    requestRef.current = controller;
    setMessages(history);
    saveMessages(history);
    setError(null);
    setAnswer('');
    let text = '';
    try {
      const context = describeForDandi(village);
      for await (const chunk of askDandi({ messages: history.slice(-19), context, signal: controller.signal })) {
        text += chunk;
        setAnswer(text);
      }
    } catch (e) {
      if (!controller.signal.aborted) {
        console.warn('단디 답변 실패:', e.message);
        setError(ERROR_TEXT[e.code] ?? ERROR_TEXT.failed);
        setAnswer(null);
        return;
      }
    }
    if (requestRef.current !== controller) return;
    // 중간에 멈췄어도 그때까지 받은 답은 남김
    if (text.trim()) {
      const next = [...history, { role: 'assistant', content: text.trim() }];
      setMessages(next);
      saveMessages(next);
    }
    setAnswer(null);
  };

  const send = (content) => {
    const text = content.trim();
    if (!text || busy) return;
    setInput('');
    // 답을 받지 못한 질문 뒤에 새로 물으면 앞의 질문은 새 질문으로 바뀜
    const history = messages.at(-1)?.role === 'user' ? messages.slice(0, -1) : messages;
    request([...history, { role: 'user', content: text }]);
  };

  const reset = () => {
    requestRef.current?.abort();
    requestRef.current = null;
    setMessages([]);
    saveMessages([]);
    setAnswer(null);
    setError(null);
  };

  return (
    <div className="page chat-page">
      <header className="chat-header">
        <button onClick={() => navigate(-1)} aria-label="뒤로 가기">
          <ChevronIcon size={24} />
        </button>
        <img src={dandi} alt="" />
        <div>
          <h1>AI 단디</h1>
          <p>{busy ? '답을 생각하는 중이야…' : '내 기록을 보고 답해 줘요'}</p>
        </div>
        <button className="chat-reset" onClick={reset} disabled={!messages.length}>
          새 대화
        </button>
      </header>

      <div className="chat-list" ref={listRef} aria-live="polite">
        <Bubble role="assistant">{GREETING}</Bubble>
        {messages.map((m, i) => (
          <Bubble key={i} role={m.role}>
            {m.content}
          </Bubble>
        ))}
        {busy && (
          <Bubble role="assistant">
            {answer || (
              <span className="chat-typing" aria-label="답변 준비 중">
                <i />
                <i />
                <i />
              </span>
            )}
          </Bubble>
        )}
        {error && (
          <>
            <Bubble role="assistant">{error}</Bubble>
            <button className="chat-retry" onClick={() => request(messages)}>
              다시 물어보기
            </button>
          </>
        )}
      </div>

      <div className="chat-footer">
        {!messages.length && (
          <div className="chat-suggestions">
            {SUGGESTIONS[mode].map((text) => (
              <button key={text} onClick={() => send(text)}>
                {text}
              </button>
            ))}
          </div>
        )}
        <form
          className="chat-form"
          onSubmit={(e) => {
            e.preventDefault();
            send(input);
          }}
        >
          <input
            value={input}
            onChange={(e) => setInput(e.target.value)}
            maxLength={500}
            placeholder="단디에게 물어보기"
            aria-label="단디에게 물어보기"
          />
          {busy ? (
            <button type="button" onClick={() => requestRef.current?.abort()}>
              멈추기
            </button>
          ) : (
            <button type="submit" disabled={!input.trim()}>
              보내기
            </button>
          )}
        </form>
        <p className="chat-note">답변을 위해 소비·투자 기록 요약이 AI 서버로 전송돼요. AI의 답은 틀릴 수 있어요.</p>
      </div>
    </div>
  );
}

export default DandiChat;
