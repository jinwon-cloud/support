/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { 
  Mail, 
  FileText, 
  Send, 
  Copy, 
  Check, 
  Sparkles, 
  ChevronRight, 
  Info,
  Users,
  Target,
  Zap,
  LayoutDashboard
} from 'lucide-react';
import { generateMail, generateProposal } from './services/geminiService';

type Tab = 'mail' | 'proposal' | 'info';

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('mail');
  const [loading, setLoading] = useState(false);
  const [copied, setCopied] = useState(false);
  
  // Mail Generator State
  const [mailType, setMailType] = useState<'cold' | 'follow-up'>('cold');
  const [brandName, setBrandName] = useState('');
  const [brandDesc, setBrandDesc] = useState('');
  const [brandUrl, setBrandUrl] = useState('');
  const [recipientName, setRecipientName] = useState('');
  const [recipientTitle, setRecipientTitle] = useState('');
  const [mailTone, setMailTone] = useState('전문적/공식적');
  const [mailLength, setMailLength] = useState('기본');
  const [meetingNotes, setMeetingNotes] = useState('');
  const [mailResult, setMailResult] = useState('');

  // Proposal Generator State
  const [propBrandName, setPropBrandName] = useState('');
  const [propBrandUrl, setPropBrandUrl] = useState('');
  const [propTone, setPropTone] = useState('전문적/공식적');
  const [propMeetingNotes, setPropMeetingNotes] = useState('');
  const [proposalResult, setProposalResult] = useState('');

  const handleGenerateMail = async () => {
    if (!brandName) return;
    setLoading(true);
    try {
      const result = await generateMail({
        type: mailType,
        brandName,
        brandDescription: brandDesc,
        meetingNotes: meetingNotes,
        url: brandUrl,
        tone: mailTone,
        recipientName,
        recipientTitle,
        length: mailLength
      });
      setMailResult(result || '');
    } catch (error: any) {
      console.error(error);
      setMailResult(error.message || '메일 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const handleGenerateProposal = async () => {
    if (!propBrandName || !propMeetingNotes) return;
    setLoading(true);
    try {
      const result = await generateProposal({
        brandName: propBrandName,
        meetingNotes: propMeetingNotes,
        url: propBrandUrl,
        tone: propTone
      });
      setProposalResult(result || '');
    } catch (error: any) {
      console.error(error);
      setProposalResult(error.message || '제안서 생성 중 오류가 발생했습니다.');
    } finally {
      setLoading(false);
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="min-h-screen bg-[#F8F9FA] text-[#1A1A1A] font-sans selection:bg-emerald-100">
      {/* Sidebar / Navigation */}
      <div className="fixed left-0 top-0 h-full w-64 bg-white border-r border-gray-200 p-6 flex flex-col z-10">
        <div className="flex items-center gap-3 mb-10 px-2">
          <div className="w-10 h-10 bg-emerald-500 rounded-xl flex items-center justify-center text-white shadow-lg shadow-emerald-200">
            <Sparkles size={24} />
          </div>
          <div>
            <h1 className="font-bold text-lg leading-tight uppercase">INPOCK</h1>
            <p className="text-xs text-gray-500 font-medium uppercase tracking-wider">Sales Assistant</p>
          </div>
        </div>

        <nav className="space-y-2 flex-1">
          <button 
            onClick={() => setActiveTab('mail')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'mail' ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Mail size={20} />
            <span>메일 생성기</span>
          </button>
          <button 
            onClick={() => setActiveTab('proposal')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'proposal' ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <FileText size={20} />
            <span>제안서 생성기</span>
          </button>
          <button 
            onClick={() => setActiveTab('info')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl transition-all duration-200 ${activeTab === 'info' ? 'bg-emerald-50 text-emerald-700 font-semibold shadow-sm' : 'text-gray-500 hover:bg-gray-50'}`}
          >
            <Info size={20} />
            <span>서비스 정보</span>
          </button>
        </nav>

        <div className="mt-auto p-4 bg-gray-50 rounded-2xl border border-gray-100">
          <p className="text-xs text-gray-400 mb-1">Current Service</p>
          <p className="text-sm font-bold text-gray-700">INPOCK 셀렉티드 캠페인</p>
        </div>
      </div>

      {/* Main Content */}
      <main className="ml-64 p-10 max-w-6xl">
        <AnimatePresence mode="wait">
          {activeTab === 'mail' && (
            <motion.div 
              key="mail"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <header>
                <h2 className="text-3xl font-bold tracking-tight mb-2">메일 생성기</h2>
                <p className="text-gray-500">브랜드 맞춤형 콜드메일 및 미팅 팔로업 메일을 생성합니다.</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Form Section */}
                <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                  <div className="space-y-4">
                    <label className="block text-sm font-semibold text-gray-700">메일 유형</label>
                    <div className="flex p-1 bg-gray-100 rounded-xl">
                      <button 
                        onClick={() => setMailType('cold')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mailType === 'cold' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}
                      >
                        콜드메일 (제안)
                      </button>
                      <button 
                        onClick={() => setMailType('follow-up')}
                        className={`flex-1 py-2 rounded-lg text-sm font-medium transition-all ${mailType === 'follow-up' ? 'bg-white text-emerald-600 shadow-sm' : 'text-gray-500'}`}
                      >
                        팔로업 (미팅 후)
                      </button>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">브랜드명</label>
                    <input 
                      type="text" 
                      value={brandName}
                      onChange={(e) => setBrandName(e.target.value)}
                      placeholder="예: 나이키, 올리브영"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">수신자 이름</label>
                      <input 
                        type="text" 
                        value={recipientName}
                        onChange={(e) => setRecipientName(e.target.value)}
                        placeholder="예: 홍길동"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">직책</label>
                      <input 
                        type="text" 
                        value={recipientTitle}
                        onChange={(e) => setRecipientTitle(e.target.value)}
                        placeholder="예: 대표님, 매니저님"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">메일 톤</label>
                      <select 
                        value={mailTone}
                        onChange={(e) => setMailTone(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all bg-white"
                      >
                        <option>전문적/공식적</option>
                        <option>친근한/캐주얼</option>
                        <option>간결한/임팩트</option>
                        <option>열정적/스토리텔링</option>
                      </select>
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">메일 길이</label>
                      <select 
                        value={mailLength}
                        onChange={(e) => setMailLength(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all bg-white"
                      >
                        <option>짧게</option>
                        <option>기본</option>
                        <option>길게</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-1">
                      브랜드 홈페이지/SNS URL
                      <span className="text-[10px] font-normal text-gray-400">(선택사항)</span>
                    </label>
                    <input 
                      type="url" 
                      value={brandUrl}
                      onChange={(e) => setBrandUrl(e.target.value)}
                      placeholder="https://brand.com 또는 인스타그램 링크"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  {mailType === 'cold' ? (
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">브랜드/제품 설명</label>
                      <textarea 
                        rows={4}
                        value={brandDesc}
                        onChange={(e) => setBrandDesc(e.target.value)}
                        placeholder="브랜드의 특징이나 현재 고민하고 있을 법한 지점을 적어주세요."
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none"
                      />
                    </div>
                  ) : (
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">미팅 주요 내용</label>
                      <textarea 
                        rows={4}
                        value={meetingNotes}
                        onChange={(e) => setMeetingNotes(e.target.value)}
                        placeholder="미팅에서 논의된 핵심 포인트, 브랜드의 요구사항 등을 적어주세요."
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none"
                      />
                    </div>
                  )}

                  <button 
                    onClick={handleGenerateMail}
                    disabled={loading || !brandName}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Zap size={20} />
                        메일 생성하기
                      </>
                    )}
                  </button>
                </div>

                {/* Result Section */}
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                      <Send size={18} className="text-emerald-500" />
                      생성된 메일 내용
                    </h3>
                    {mailResult && (
                      <button 
                        onClick={() => copyToClipboard(mailResult)}
                        className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-all"
                      >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? '복사됨' : '복사하기'}
                      </button>
                    )}
                  </div>
                  <div className="flex-1 bg-white p-8 rounded-3xl border border-gray-200 shadow-sm min-h-[400px] relative overflow-hidden">
                    {!mailResult && !loading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 p-10 text-center">
                        <Mail size={48} className="mb-4 opacity-20" />
                        <p>정보를 입력하고 생성 버튼을 누르면<br/>여기에 메일 내용이 나타납니다.</p>
                      </div>
                    )}
                    {loading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="font-medium text-emerald-600">메일을 작성하고 있습니다...</p>
                      </div>
                    )}
                    <div className="whitespace-pre-wrap text-sm leading-relaxed text-gray-700">
                      {mailResult}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'proposal' && (
            <motion.div 
              key="proposal"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <header>
                <h2 className="text-3xl font-bold tracking-tight mb-2">제안서 생성기</h2>
                <p className="text-gray-500">미팅 내용을 바탕으로 노션에 바로 사용할 수 있는 제안서 초안을 만듭니다.</p>
              </header>

              <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                {/* Form Section */}
                <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm space-y-6">
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">브랜드명</label>
                      <input 
                        type="text" 
                        value={propBrandName}
                        onChange={(e) => setPropBrandName(e.target.value)}
                        placeholder="예: 나이키, 올리브영"
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                      />
                    </div>
                    <div className="space-y-2">
                      <label className="block text-sm font-semibold text-gray-700">제안서 톤</label>
                      <select 
                        value={propTone}
                        onChange={(e) => setPropTone(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all bg-white"
                      >
                        <option>전문적/공식적</option>
                        <option>친근한/캐주얼</option>
                        <option>간결한/임팩트</option>
                        <option>열정적/스토리텔링</option>
                      </select>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700 flex items-center gap-1">
                      브랜드 홈페이지/SNS URL
                      <span className="text-[10px] font-normal text-gray-400">(선택사항)</span>
                    </label>
                    <input 
                      type="url" 
                      value={propBrandUrl}
                      onChange={(e) => setPropBrandUrl(e.target.value)}
                      placeholder="https://brand.com 또는 인스타그램 링크"
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all"
                    />
                  </div>

                  <div className="space-y-2">
                    <label className="block text-sm font-semibold text-gray-700">미팅 상세 내용</label>
                    <textarea 
                      rows={10}
                      value={propMeetingNotes}
                      onChange={(e) => setPropMeetingNotes(e.target.value)}
                      placeholder="미팅에서 논의된 브랜드의 현재 상황, 목표, 예산 범위, 선호하는 크리에이터 스타일 등을 상세히 적어주세요."
                      className="w-full px-4 py-3 rounded-xl border border-gray-200 focus:ring-2 focus:ring-emerald-500 focus:border-transparent outline-none transition-all resize-none"
                    />
                  </div>

                  <button 
                    onClick={handleGenerateProposal}
                    disabled={loading || !propBrandName || !propMeetingNotes}
                    className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-bold py-4 rounded-2xl shadow-lg shadow-emerald-100 flex items-center justify-center gap-2 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
                  >
                    {loading ? (
                      <div className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin" />
                    ) : (
                      <>
                        <Sparkles size={20} />
                        제안서 내용 생성하기
                      </>
                    )}
                  </button>
                </div>

                {/* Result Section */}
                <div className="flex flex-col h-full">
                  <div className="flex items-center justify-between mb-4">
                    <h3 className="font-bold text-gray-700 flex items-center gap-2">
                      <FileText size={18} className="text-emerald-500" />
                      노션 복사용 내용
                    </h3>
                    {proposalResult && (
                      <button 
                        onClick={() => copyToClipboard(proposalResult)}
                        className="flex items-center gap-1.5 text-xs font-bold text-emerald-600 bg-emerald-50 px-3 py-1.5 rounded-full hover:bg-emerald-100 transition-all"
                      >
                        {copied ? <Check size={14} /> : <Copy size={14} />}
                        {copied ? '복사됨' : '복사하기'}
                      </button>
                    )}
                  </div>
                  <div className="flex-1 bg-white p-8 rounded-3xl border border-gray-200 shadow-sm min-h-[500px] relative overflow-hidden">
                    {!proposalResult && !loading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center text-gray-400 p-10 text-center">
                        <LayoutDashboard size={48} className="mb-4 opacity-20" />
                        <p>미팅 내용을 입력하고 생성 버튼을 누르면<br/>노션에 붙여넣을 마크다운 내용이 생성됩니다.</p>
                      </div>
                    )}
                    {loading && (
                      <div className="absolute inset-0 flex flex-col items-center justify-center bg-white/80 backdrop-blur-sm z-10">
                        <div className="w-10 h-10 border-4 border-emerald-500 border-t-transparent rounded-full animate-spin mb-4" />
                        <p className="font-medium text-emerald-600">제안서를 기획하고 있습니다...</p>
                      </div>
                    )}
                    <div className="prose prose-sm max-w-none text-gray-700 whitespace-pre-wrap font-mono text-[13px]">
                      {proposalResult}
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}

          {activeTab === 'info' && (
            <motion.div 
              key="info"
              initial={{ opacity: 0, y: 10 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -10 }}
              className="space-y-8"
            >
              <header>
                <h2 className="text-3xl font-bold tracking-tight mb-2">서비스 정보</h2>
                <p className="text-gray-500">INPOCK 셀렉티드 캠페인(Selected Campaign)의 핵심 가치와 프로세스입니다.</p>
              </header>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="w-12 h-12 bg-blue-50 text-blue-600 rounded-2xl flex items-center justify-center mb-4">
                    <Target size={24} />
                  </div>
                  <h4 className="font-bold text-lg mb-2">콘텐츠 소재 자산화</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    단순 도달을 넘어, 브랜드가 광고 소재로 평생 무료 활용 가능한 고품질 UGC 콘텐츠 자산을 확보합니다.
                  </p>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="w-12 h-12 bg-emerald-50 text-emerald-600 rounded-2xl flex items-center justify-center mb-4">
                    <Users size={24} />
                  </div>
                  <h4 className="font-bold text-lg mb-2">30만 크리에이터</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    INPOCK이 보유한 30만 명 이상의 크리에이터 풀에서 카테고리 적합도와 제작 역량이 검증된 인원을 매칭합니다.
                  </p>
                </div>
                <div className="bg-white p-6 rounded-3xl border border-gray-200 shadow-sm">
                  <div className="w-12 h-12 bg-purple-50 text-purple-600 rounded-2xl flex items-center justify-center mb-4">
                    <Zap size={24} />
                  </div>
                  <h4 className="font-bold text-lg mb-2">광고 최적화 산출물</h4>
                  <p className="text-sm text-gray-500 leading-relaxed">
                    워터마크 없는 클린본 영상과 파트너십 광고 코드를 제공하여 퍼포먼스 광고 효율을 극대화합니다.
                  </p>
                </div>
              </div>

              <div className="bg-white p-8 rounded-3xl border border-gray-200 shadow-sm">
                <h3 className="font-bold text-xl mb-6">캠페인 프로세스</h3>
                <div className="space-y-6">
                  {[
                    { step: '01', title: '캠페인 생성', desc: '브랜드가 콘텐츠 가이드 포함하여 캠페인 생성' },
                    { step: '02', title: '크리에이터 모집', desc: 'INPOCK에서 모집 후 리스트 제공 (모집 인원의 2배수)' },
                    { step: '03', title: '크리에이터 선택', desc: '브랜드가 리스트 중 최종 인원 선별' },
                    { step: '04', title: '영상 전달 및 피드백', desc: '제작된 영상 확인 후 피드백(1회) 및 수정 진행' },
                    { step: '05', title: '최종 산출물 전달', desc: '최종 영상, 클린본, 광고 코드 및 리포트 전달' },
                  ].map((item, idx) => (
                    <div key={idx} className="flex gap-4">
                      <div className="flex-shrink-0 w-10 h-10 rounded-full bg-gray-100 flex items-center justify-center font-bold text-gray-500 text-sm">
                        {item.step}
                      </div>
                      <div>
                        <h5 className="font-bold text-gray-800">{item.title}</h5>
                        <p className="text-sm text-gray-500">{item.desc}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-emerald-900 text-white p-8 rounded-3xl shadow-xl">
                <h3 className="font-bold text-xl mb-6">Pricing Packages (VAT 별도)</h3>
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                  <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <h4 className="font-bold text-emerald-300 mb-1">Tier C</h4>
                    <p className="text-xs text-emerald-50/60 mb-3">팔로워 1k+ / 조회수 5k+ 보장</p>
                    <div className="space-y-1 text-sm">
                      <p className="flex justify-between"><span>10명</span> <span className="font-bold">300만원</span></p>
                      <p className="flex justify-between"><span>15명</span> <span className="font-bold">450만원</span></p>
                      <p className="flex justify-between"><span>20명</span> <span className="font-bold">600만원</span></p>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <h4 className="font-bold text-emerald-300 mb-1">Tier B</h4>
                    <p className="text-xs text-emerald-50/60 mb-3">팔로워 5k+ / 조회수 10k+ 보장</p>
                    <div className="space-y-1 text-sm">
                      <p className="flex justify-between"><span>10명</span> <span className="font-bold">425만원</span></p>
                      <p className="flex justify-between"><span>15명</span> <span className="font-bold">637만원</span></p>
                      <p className="flex justify-between"><span>20명</span> <span className="font-bold">850만원</span></p>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <h4 className="font-bold text-emerald-300 mb-1">Tier A</h4>
                    <p className="text-xs text-emerald-50/60 mb-3">팔로워 10k+ / 조회수 20k+ 보장</p>
                    <div className="space-y-1 text-sm">
                      <p className="flex justify-between"><span>10명</span> <span className="font-bold">675만원</span></p>
                      <p className="flex justify-between"><span>15명</span> <span className="font-bold">1012만원</span></p>
                      <p className="flex justify-between"><span>20명</span> <span className="font-bold">1350만원</span></p>
                    </div>
                  </div>
                  <div className="bg-white/10 backdrop-blur-md p-5 rounded-2xl border border-white/10">
                    <h4 className="font-bold text-emerald-300 mb-1">협찬 광고</h4>
                    <p className="text-xs text-emerald-50/60 mb-3">팔로워 1k+ / 조회수 5k+ 보장</p>
                    <div className="space-y-1 text-sm">
                      <p className="flex justify-between"><span>10명</span> <span className="font-bold">50만원</span></p>
                      <p className="flex justify-between"><span>15명</span> <span className="font-bold">75만원</span></p>
                      <p className="flex justify-between"><span>20명</span> <span className="font-bold">100만원</span></p>
                    </div>
                  </div>
                </div>
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>
    </div>
  );
}
