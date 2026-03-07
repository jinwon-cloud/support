import { GoogleGenAI, GenerateContentResponse } from "@google/genai";
import { INFORK_SERVICE_INFO } from "../constants";

function getAI() {
  // Try to get the key from multiple possible locations
  const apiKey = 
    (import.meta.env && import.meta.env.VITE_GEMINI_API_KEY) || 
    (process.env && process.env.VITE_GEMINI_API_KEY) ||
    (process.env && process.env.GEMINI_API_KEY) || 
    "";
    
  if (!apiKey || apiKey === "undefined" || apiKey === "null" || apiKey.trim() === "") {
    throw new Error("⚠️ API 키가 누락되었습니다. Netlify 설정(Environment variables)에서 VITE_GEMINI_API_KEY를 정확히 입력했는지 확인해주세요.");
  }
  
  return new GoogleGenAI({ apiKey: apiKey.trim() });
}

export async function generateMail(params: {
  type: "cold" | "follow-up";
  brandName: string;
  brandDescription?: string;
  meetingNotes?: string;
  url?: string;
  tone: string;
  recipientName?: string;
  recipientTitle?: string;
  length: string;
}) {
  const { 
    type, 
    brandName, 
    brandDescription, 
    meetingNotes, 
    url, 
    tone, 
    recipientName, 
    recipientTitle, 
    length 
  } = params;

  const ai = getAI();

  const systemInstruction = `
    당신은 INPOCK(인포크)의 최고 영업 전략가입니다. 
    단순한 정보 전달을 넘어, 브랜드의 성장을 돕는 파트너로서 가장 설득력 있는 메일을 작성하세요.
    
    서비스 정보:
    ${INFORK_SERVICE_INFO}

    설득 전략 (PAS 프레임워크 활용):
    1. Problem (문제 제기): 브랜드가 겪고 있을 UGC 콘텐츠 부족, 낮은 광고 효율, 제작 비용 부담 등의 페인포인트를 날카롭게 짚어주세요.
    2. Agitation (문제 심화): 1회성 게시물에 그치는 기존 시딩의 한계와 광고 소재 고갈이 가져오는 손실을 언급하세요.
    3. Solution (해결책): INPOCK의 '콘텐츠 소재 자산화'가 어떻게 이 문제를 근본적으로 해결하는지 제시하세요.

    핵심 세일즈 포인트 (필수 반영):
    - "콘텐츠는 1회용이 아닌 브랜드의 자산입니다."
    - "광고 집행에 최적화된 클린본(워터마크 없음) 제공"
    - "콘텐츠 2차 활용 평생 무료 (추가 비용 없음)"
    - "30만 크리에이터 풀 중 성과가 검증된 인원만 선별"

    작성 가이드:
    1. 톤앤매너: [${tone}] 톤으로 작성하세요.
    2. 분량: [${length}] 수준으로 작성하세요.
       - '짧게' 선택 시: 핵심만 담아 3단락 이내로 간결하게 작성.
       - '기본' 선택 시: 적절한 설명과 함께 표준적인 비즈니스 메일 분량.
       - '길게' 선택 시: 서비스의 장점과 프로세스를 상세히 설명하여 신뢰도를 높임.
    3. 언어: 한국어.
    4. 형식: 제목과 본문을 포함. **(중요: 텍스트 강조를 위해 '**'와 같은 마크다운 기호를 절대 사용하지 마세요. 깔끔한 평문으로 작성하세요.)**
    5. 인사말: ${recipientName ? `안녕하세요, ${recipientName} ${recipientTitle || '님'}` : '안녕하세요,'} 로 시작하세요.
    6. URL 참고: 브랜드 URL이 있다면 해당 브랜드의 최근 캠페인이나 제품 특징을 언급하여 '철저히 준비된 제안'임을 어필하세요.
    7. 콜드메일: 호기심을 자극하고 짧은 미팅(15분 내외)을 제안하는 데 집중하세요.
    8. 팔로업메일: 미팅에서 논의된 가치를 재확인하고, 제안서가 브랜드의 목표 달성에 어떻게 기여할지 강조하세요.
  `;

  let prompt = "";
  if (type === "cold") {
    prompt = `브랜드명: ${brandName}\n브랜드 설명: ${brandDescription || "알 수 없음"}${url ? `\n브랜드 URL: ${url}` : ""}\n위 정보를 바탕으로 [${tone}] 톤의 [${length}] 분량 콜드메일을 작성해줘.`;
  } else {
    prompt = `브랜드명: ${brandName}\n미팅 내용: ${meetingNotes || "알 수 없음"}${url ? `\n브랜드 URL: ${url}` : ""}\n위 미팅 내용을 바탕으로 [${tone}] 톤의 [${length}] 분량 팔로업 메일을 작성해줘.`;
  }

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        tools: url ? [{ urlContext: {} }] : undefined,
      },
    });

    if (!response.text) {
      throw new Error("AI 응답이 비어있습니다.");
    }

    return response.text;
  } catch (error: any) {
    console.error("Gemini API Error:", error);
    if (error.message?.includes("API key")) {
      throw new Error("API 키가 유효하지 않습니다. 설정을 확인해주세요.");
    }
    throw error;
  }
}

export async function generateProposal(params: {
  brandName: string;
  meetingNotes: string;
  url?: string;
  tone: string;
}) {
  const { brandName, meetingNotes, url, tone } = params;
  const ai = getAI();

  const systemInstruction = `
    당신은 INPOCK(인포크)의 수석 전략 기획자입니다. 
    브랜드의 마케팅 성과를 극대화할 수 있는 가장 전략적이고 설득력 있는 '노션 제안서' 내용을 작성하세요.
    
    서비스 정보:
    ${INFORK_SERVICE_INFO}

    제안서의 핵심 논리:
    - 단순 홍보가 아닌 '퍼포먼스 마케팅의 효율 극대화'에 초점을 맞춥니다.
    - '콘텐츠 소재 자산화'가 브랜드의 장기적인 마케팅 비용을 어떻게 절감시키는지 수치적/논리적으로 설명하세요.

    제안서 구조 (노션 스타일):
    1. 캠페인 전략 목표 (브랜드의 현재 상황을 반영한 맞춤형 목표)
    2. 시장/브랜드 진단 (미팅 내용 및 URL 분석을 통한 날카로운 통찰)
    3. INPOCK DEAL 솔루션: 콘텐츠 소재 자산화 (클린본, 2차 활용 무료, 광고 코드 등 핵심 USPs 강조)
    4. 기대 효과 및 ROI (광고 효율 개선, 소재 제작 리소스 절감 등)
    5. 실행 로드맵 (PDF의 상세 프로세스를 브랜드 일정에 맞춰 제안)
    6. 맞춤형 패키지 제안 (브랜드 규모와 목표에 가장 적합한 Tier 추천 및 근거 제시)
    
    작성 가이드:
    - 톤앤매너: [${tone}] 톤으로 작성하세요.
    - **(중요: 텍스트 강조를 위해 '**'와 같은 마크다운 기호를 절대 사용하지 마세요. 헤더(#)나 불렛포인트(-)는 사용하되 굵게 표시하기 위한 별표는 제외하세요.)**
    - 전문 용어를 적절히 섞어 전문성을 보여주되, 브랜드가 얻을 실질적인 이득(Benefit)을 명확히 하세요.
    - URL이 제공되었다면 해당 브랜드의 비주얼 톤과 주력 상품을 제안서 곳곳에 녹여내어 '전담 기획자'의 느낌을 주어야 합니다.
  `;

  const prompt = `브랜드명: ${brandName}\n미팅 내용: ${meetingNotes}${url ? `\n브랜드 URL: ${url}` : ""}\n위 정보를 바탕으로 [${tone}] 톤의 노션용 제안서 내용을 작성해줘.`;

  try {
    const response: GenerateContentResponse = await ai.models.generateContent({
      model: "gemini-3-flash-preview",
      contents: prompt,
      config: {
        systemInstruction,
        temperature: 0.7,
        tools: url ? [{ urlContext: {} }] : undefined,
      },
    });

    if (!response.text) {
      throw new Error("AI 응답이 비어있습니다.");
    }

    return response.text;
  } catch (error: any) {
    console.error("Gemini API Error (Proposal):", error);
    if (error.message?.includes("API key")) {
      throw new Error("API 키가 유효하지 않습니다. 설정을 확인해주세요.");
    }
    throw error;
  }
}
