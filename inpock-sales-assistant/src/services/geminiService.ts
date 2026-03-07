import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { INFORK_SERVICE_INFO } from "../constants";
const apiKey = import.meta.env.VITE_GEMINI_API_KEY || process.env.GEMINI_API_KEY || "";
const ai = new GoogleGenAI({ apiKey });
type ToneType = 'professional' | 'friendly' | 'concise' | 'passionate';
type MailLengthType = 'short' | 'default' | 'long';
const TONE_INSTRUCTIONS: Record<ToneType, string> = {
  professional: '전문적/공식적 톤으로 작성하세요. 격식 있고 비즈니스 중심의 언어를 사용하며, 논리적이고 데이터 중심적으로 표현하세요.',
  friendly: '친근한/캐주얼 톤으로 작성하세요. 따뜻하고 친밀한 어조로, 딱딱하지 않게 대화하듯 자연스럽게 작성하세요.',
  concise: '간결한/임팩트 톤으로 작성하세요. 핵심만 짧고 강하게 전달하고, 불필요한 설명은 최소화하세요.',
  passionate: '열정적/스토리텔링 톤으로 작성하세요. 감성적인 스토리와 비전을 담아 상대방의 마음을 움직이는 방식으로 작성하세요.',
};
const MAIL_LENGTH_INSTRUCTIONS: Record<MailLengthType, string> = {
  short: '메일 길이는 짧게(3단락 이내)로 작성하세요. 핵심만 전달하고 간결하게 마무리하세요.',
  default: '메일 길이는 기본 분량으로 작성하세요.',
  long: '메일 길이는 길게(상세 설명 포함)로 작성하세요. 서비스의 가치와 세부 내용을 풍부하게 설명하세요.',
};
export async function generateMail(params: {
  type: "cold" | "follow-up";
  brandName: string;
  brandDescription?: string;
  meetingNotes?: string;
  url?: string;
  tone?: ToneType;
  recipientName?: string;
  recipientTitle?: string;
  mailLength?: MailLengthType;
}) {
  const { type, brandName, brandDescription, meetingNotes, url, tone = 'professional', recipientName, recipientTitle, mailLength = 'default' } = params;
  const toneInstruction = TONE_INSTRUCTIONS[tone];
  const lengthInstruction = MAIL_LENGTH_INSTRUCTIONS[mailLength];
  const recipientInstruction = recipientName
    ? `수신자 정보: ${recipientName}${recipientTitle ? ` ${recipientTitle}` : ''}. 메일 첫머리에 "안녕하세요, ${recipientName} ${recipientTitle || ''}님" 형태로 자연스럽게 시작하세요.`
    : '';
  const systemInstruction = `
    당신은 INPOCK(인포크)의 최고 영업 전략가입니다. 단순한 정보 전달을 넘어, 브랜드의 성장을 돕는 파트너로서 가장 설득력 있는 메일을 작성하세요.
    서비스 정보:
    ${INFORK_SERVICE_INFO}
    톤앤매너 (필수 준수):
    ${toneInstruction}
    메일 길이:
    ${lengthInstruction}
    ${recipientInstruction}
    설득 전략 (PAS 프레임워크 활용):
    1. Problem (문제 제기): 브랜드가 겪고 있을 UGC 콘텐츠 부족, 낮은 광고 효율, 제작 비용 부담 등의 페인포인트를 날카롭게 짚어주세요.
    2. Agitation (문제 심화): 1회성 게시물에 그치는 기존 시딩의 한계와 광고 소재 고갈이 가져오는 손실을 언급하세요.
    3. Solution (해결책): INPOCK의 콘텐츠 소재 자산화가 어떻게 이 문제를 근본적으로 해결하는지 제시하세요.
    핵심 세일즈 포인트 (필수 반영):
    - "콘텐츠는 1회용이 아닌 브랜드의 자산입니다."
    - "광고 집행에 최적화된 클린본(워터마크 없음) 제공"
    - "콘텐츠 2차 활용 평생 무료 (추가 비용 없음)"
    - "30만 크리에이터 풀 중 성과가 검증된 인원만 선별"
    작성 가이드:
    1. 언어: 한국어.
    2. 형식: 제목과 본문을 포함.
    3. URL 참고: 브랜드 URL이 있다면 해당 브랜드의 최근 캠페인이나 제품 특징을 언급하여 철저히 준비된 제안임을 어필하세요.
    4. 콜드메일: 호기심을 자극하고 짧은 미팅(15분 내외)을 제안하는 데 집중하세요.
    5. 팔로업메일: 미팅에서 논의된 가치를 재확인하고, 제안서가 브랜드의 목표 달성에 어떻게 기여할지 강조하세요.
    (중요: 마크다운 강조 기호 ** 사용 금지. 깔끔한 평문으로 작성하세요.)
  `;
  let prompt = "";
  if (type === "cold") {
    prompt = `브랜드명: ${brandName}\\n브랜드 설명: ${brandDescription || "알 수 없음"}${url ? `\\n브랜드 URL: ${url}` : ""}\\n위 정보를 바탕으로 미팅을 제안하는 콜드메일을 작성해줘.`;
  } else {
    prompt = `브랜드명: ${brandName}\\n미팅 내용: ${meetingNotes || "알 수 없음"}${url ? `\\n브랜드 URL: ${url}` : ""}\\n위 미팅 내용을 바탕으로 제안서를 첨부(링크 예정)하여 보내는 팔로업 메일을 작성해줘.`;
  }
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.7,
      tools: url ? [{ urlContext: {} }] : undefined,
    },
  });
  return response.text;
}
export async function generateProposal(params: {
  brandName: string;
  meetingNotes: string;
  url?: string;
  tone?: ToneType;
}) {
  const { brandName, meetingNotes, url, tone = 'professional' } = params;
  const toneInstruction = TONE_INSTRUCTIONS[tone];
  const systemInstruction = `
    당신은 INPOCK(인포크)의 수석 전략 기획자입니다. 브랜드의 마케팅 성과를 극대화할 수 있는 가장 전략적이고 설득력 있는 노션 제안서 내용을 작성하세요.
    서비스 정보:
    ${INFORK_SERVICE_INFO}
    톤앤매너 (필수 준수):
    ${toneInstruction}
    제안서의 핵심 논리:
    - 단순 홍보가 아닌 퍼포먼스 마케팅의 효율 극대화에 초점을 맞춥니다.
    - 콘텐츠 소재 자산화가 브랜드의 장기적인 마케팅 비용을 어떻게 절감시키는지 수치적/논리적으로 설명하세요.
    제안서 구조 (노션 스타일):
    1. 캠페인 전략 목표 (브랜드의 현재 상황을 반영한 맞춤형 목표)
    2. 시장/브랜드 진단 (미팅 내용 및 URL 분석을 통한 날카로운 통찰)
    3. INPOCK DEAL 솔루션: 콘텐츠 소재 자산화 (클린본, 2차 활용 무료, 광고 코드 등 핵심 USPs 강조)
    4. 기대 효과 및 ROI (광고 효율 개선, 소재 제작 리소스 절감 등)
    5. 실행 로드맵 (PDF의 상세 프로세스를 브랜드 일정에 맞춰 제안)
    6. 맞춤형 패키지 제안 (브랜드 규모와 목표에 가장 적합한 Tier 추천 및 근거 제시)
    작성 가이드:
    - (중요: 마크다운 강조 기호 ** 사용 금지. 헤더(#)나 불렛포인트(-)는 사용 가능.)
    - 전문 용어를 적절히 섞어 전문성을 보여주되, 브랜드가 얻을 실질적인 이득(Benefit)을 명확히 하세요.
    - URL이 제공되었다면 해당 브랜드의 비주얼 톤과 주력 상품을 제안서 곳곳에 녹여내어 전담 기획자의 느낌을 주어야 합니다.
  `;
  const prompt = `브랜드명: ${brandName}\\n미팅 내용: ${meetingNotes}${url ? `\\n브랜드 URL: ${url}` : ""}\\n위 정보를 바탕으로 노션용 제안서 내용을 작성해줘.`;
  const response: GenerateContentResponse = await ai.models.generateContent({
    model: "gemini-3-flash-preview",
    contents: prompt,
    config: {
      systemInstruction,
      temperature: 0.7,
      tools: url ? [{ urlContext: {} }] : undefined,
    },
  });
  return response.text;
}
```
---
### 파일 2: `App.tsx`
```
https://github.com/jinwon-cloud/support/edit/main/inpock-sales-assistant/src/App.tsx
