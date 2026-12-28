// 단디 대화 서버 (개발 서버와 미리보기 서버에 붙는 작은 API: POST /api/chat)
// API 키가 브라우저에 노출되지 않도록 AI 호출은 여기서만 함.
// 나중에 백엔드로 옮길 때는 같은 형식으로 응답하는 주소를 만들고 VITE_CHAT_URL에 적으면 됨
//   요청: { messages: [{ role: 'user' | 'assistant', content }], context: '기록 요약' }
//   응답: 한 줄에 JSON 하나씩 { type: 'text', text } ... { type: 'done' } 또는 { type: 'error', code }
import { Buffer } from 'node:buffer';

const MODEL = 'claude-opus-5-6';
const MAX_BODY = 200_000;
const MAX_MESSAGES = 20;
const MAX_LENGTH = 4000;

const SYSTEM = `너는 'im finease' 앱의 마스코트 '단디'야. 파란 모자를 쓴 작은 새이고, 사용자의 소비와 투자 기록으로 자라는 마을에 살아.

말투와 형식
- 친근한 반말로, 따뜻하지만 짧고 분명하게 말해. 보통 2~5문장이면 충분해.
- 휴대폰 말풍선에 그대로 표시되니 마크다운(별표, 샵, 표)은 쓰지 마. 나열할 때는 줄을 바꾸고 '· '로 시작해.

답하는 방법
- 함께 전달되는 [사용자 기록 요약]의 숫자를 근거로 답하고, 요약에 없는 내용은 지어내지 말고 기록에 없다고 말해.
- 요약에 예시 데이터가 섞여 있다고 적혀 있으면, 금액을 근거로 조언할 때 한 번만 짧게 알려 줘.
- 투자 개념과 분산, 위험은 설명해도 되지만 특정 종목을 사거나 팔라고 권하거나 수익을 보장하지 마. 결정은 사용자 몫이라고 알려 줘.
- 돈 문제로 많이 힘들어하면 먼저 공감하고, 빚 문제라면 서민금융진흥원(1397) 같은 공공 상담을 안내해.

앱 사용법
- 소비/투자 기록 추가: 메인의 '기록하기' 버튼, 또는 소비 기록/투자 기록 페이지의 추가 버튼
- 건물 만들기: 내 정보에서 기록하고 디자인. 기록 금액이 쌓이면 층이 올라감
- 마을 넓히기: 메인 화면의 '마을 넓히기'에서 길과 건물 자리를 놓음
- 감정 zone: 기분을 남기면 소비와의 관계를 볼 수 있음`;

async function readJson(req) {
  const chunks = [];
  let size = 0;
  for await (const chunk of req) {
    size += chunk.length;
    if (size > MAX_BODY) throw new Error('too large');
    chunks.push(chunk);
  }
  return JSON.parse(Buffer.concat(chunks).toString('utf8'));
}

function toMessages(list) {
  if (!Array.isArray(list)) return null;
  const messages = list.slice(-MAX_MESSAGES).map((m) => ({ role: m?.role, content: m?.content }));
  while (messages.length && messages[0].role !== 'user') messages.shift();
  const valid = messages.every(
    (m) => ['user', 'assistant'].includes(m.role) && typeof m.content === 'string' && m.content.trim() && m.content.length <= MAX_LENGTH
  );
  return valid && messages.at(-1)?.role === 'user' ? messages : null;
}

// 다른 사이트가 이 주소를 몰래 호출하지 못하게 함
function isSameOrigin(req) {
  const { origin, host } = req.headers;
  return !origin || new URL(origin).host === host;
}

function toErrorCode(Anthropic, error) {
  if (error instanceof Anthropic.AuthenticationError || error instanceof Anthropic.PermissionDeniedError) return 'no_key';
  if (error instanceof Anthropic.RateLimitError) return 'busy';
  if (error instanceof Anthropic.APIConnectionError) return 'offline';
  if (error instanceof Anthropic.APIError) return error.status >= 500 ? 'busy' : 'failed';
  // API에 요청하기 전에 난 오류: 인증 정보를 찾지 못한 경우
  return 'no_key';
}

function createHandler({ apiKey }) {
  return async (req, res) => {
    const fail = (status, code) => {
      res.statusCode = status;
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.end(`${JSON.stringify({ type: 'error', code })}\n`);
    };
    if (req.method !== 'POST') return fail(405, 'failed');
    if (!isSameOrigin(req)) return fail(403, 'failed');

    let messages;
    let context;
    try {
      const body = await readJson(req);
      messages = toMessages(body.messages);
      context = typeof body.context === 'string' ? body.context.slice(0, 10000) : '';
    } catch {
      return fail(400, 'failed');
    }
    if (!messages) return fail(400, 'failed');

    const { default: Anthropic } = await import('@anthropic-ai/sdk');
    const send = (data) => res.write(`${JSON.stringify(data)}\n`);
    try {
      const client = apiKey ? new Anthropic({ apiKey }) : new Anthropic();
      const stream = client.beta.messages.stream({
        model: MODEL,
        max_tokens: 8000,
        output_config: { effort: 'low' }, // 짧은 대화라 빠른 응답을 우선
        system: [
          { type: 'text', text: SYSTEM },
          { type: 'text', text: `[사용자 기록 요약]\n${context || '아직 기록이 없음'}` },
        ],
        messages,
        // 안전 필터가 잘못 막았을 때 다른 모델이 이어서 답하게 함
        betas: ['server-side-fallback-2026-07-01'],
        fallbacks: 'default',
      });
      // 사용자가 화면을 나가면 생성도 멈춤
      res.on('close', () => stream.abort());
      res.setHeader('Content-Type', 'application/x-ndjson; charset=utf-8');
      res.setHeader('Cache-Control', 'no-cache');
      stream.on('text', (text) => send({ type: 'text', text }));
      const message = await stream.finalMessage();
      send(message.stop_reason === 'refusal' ? { type: 'error', code: 'refusal' } : { type: 'done' });
      return res.end();
    } catch (error) {
      if (res.destroyed) return undefined;
      const code = toErrorCode(Anthropic, error);
      console.error(`[단디 대화] ${code}:`, error.message);
      send({ type: 'error', code });
      return res.end();
    }
  };
}

export default function dandiChat(options) {
  const attach = (server) => {
    server.middlewares.use('/api/chat', createHandler(options));
  };
  return { name: 'dandi-chat', configureServer: attach, configurePreviewServer: attach };
}
