// 단디 대화 요청. 답변이 만들어지는 대로 조각(text)을 하나씩 돌려줌
const CHAT_URL = import.meta.env.VITE_CHAT_URL || '/api/chat';

export const ERROR_TEXT = {
  no_key: '아직 AI와 연결되지 않았어. frontend 폴더의 .env.local 파일에 ANTHROPIC_API_KEY를 넣으면 대화할 수 있어!',
  busy: '지금 질문이 많이 몰렸나 봐. 잠시 후에 다시 물어봐 줘.',
  offline: 'AI 서버에 연결하지 못했어. 인터넷 연결을 확인해 줘.',
  refusal: '그 이야기는 내가 답하기 어려워. 소비나 투자 이야기를 해 볼까?',
  failed: '답변을 만들다가 문제가 생겼어. 다시 한번 물어봐 줄래?',
};

export class DandiError extends Error {
  constructor(code) {
    super(code);
    this.code = ERROR_TEXT[code] ? code : 'failed';
  }
}

export async function* askDandi({ messages, context, signal }) {
  let response;
  try {
    response = await fetch(CHAT_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ messages, context }),
      signal,
    });
  } catch (error) {
    if (error.name === 'AbortError') throw error;
    throw new DandiError('offline');
  }
  // 서버가 없는 배포 환경에서는 이 주소가 HTML이나 404를 돌려줌
  if (!response.headers.get('Content-Type')?.includes('ndjson')) throw new DandiError('failed');

  const reader = response.body.pipeThrough(new TextDecoderStream()).getReader();
  let buffer = '';
  for (;;) {
    const { value, done } = await reader.read();
    if (done) throw new DandiError('failed'); // done 표시 없이 끊긴 경우
    buffer += value;
    const lines = buffer.split('\n');
    buffer = lines.pop();
    for (const line of lines.filter(Boolean)) {
      const data = JSON.parse(line);
      if (data.type === 'text') yield data.text;
      else if (data.type === 'done') return;
      else throw new DandiError(data.code);
    }
  }
}
