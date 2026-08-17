import { Copy, MessageSquareText, SendHorizonal, Sparkles, Trash2 } from 'lucide-react';
import { useState } from 'react';

const suggestedQuestions = [
  'Why is Transaction T1024 suspicious?',
  'Show connected fraud accounts.',
  'Explain this fraud.',
  'Find similar historical cases.',
  'What are the strongest risk indicators?',
];

const starterMessages = [
  { id: 'm1', role: 'assistant', content: 'I am FinGuard AI. I can summarize fraud patterns, graph linkages, and explain the evidence behind high-risk transactions.', timestamp: '09:42 AM' },
];

const AssistantPage = () => {
  const [messages, setMessages] = useState(starterMessages);
  const [input, setInput] = useState('');

  const handleSend = () => {
    if (!input.trim()) return;
    const nextUserMessage = { id: Date.now().toString(), role: 'user', content: input, timestamp: 'Now' };
    const assistantReply = { id: `${Date.now()}-a`, role: 'assistant', content: 'This transaction matches a coordinated fraud pattern. Shared device D44 and IP 192.xxx appear across multiple accounts, and the merchant JetWave Travel has anomalous activity consistent with mule settlement behavior.', timestamp: 'Now' };
    setMessages((current) => [...current, nextUserMessage, assistantReply]);
    setInput('');
  };

  return (
    <div className="space-y-6">
      <div>
        <div className="text-xs uppercase tracking-[0.22em] text-blue-500">AI investigation</div>
        <h1 className="mt-2 text-3xl font-semibold text-slate-900 dark:text-white">AI Assistant</h1>
      </div>

      <div className="grid gap-6 xl:grid-cols-[0.8fr_1.6fr]">
        <div className="card-surface p-5">
          <div className="mb-4 flex items-center gap-2 text-lg font-semibold text-slate-900 dark:text-white"><Sparkles className="h-5 w-5 text-cyan-500" /> Suggested questions</div>
          <div className="space-y-2">
            {suggestedQuestions.map((question) => (
              <button key={question} type="button" onClick={() => setInput(question)} className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 text-left text-sm text-slate-700 transition hover:border-blue-300 hover:bg-blue-50 dark:border-slate-800 dark:bg-slate-900/60 dark:text-slate-200">
                {question}
              </button>
            ))}
          </div>
        </div>

        <div className="card-surface flex h-[620px] flex-col overflow-hidden">
          <div className="flex items-center justify-between border-b border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center gap-2 font-semibold text-slate-900 dark:text-white"><MessageSquareText className="h-5 w-5 text-blue-500" /> FinGuard AI Agent</div>
            <button type="button" className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-slate-50 px-2 py-1.5 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-300"><Trash2 className="h-3.5 w-3.5" /> Clear</button>
          </div>

          <div className="flex-1 space-y-4 overflow-y-auto p-4">
            {messages.map((message) => (
              <div key={message.id} className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[80%] rounded-2xl px-4 py-3 text-sm ${message.role === 'user' ? 'bg-blue-500 text-white' : 'bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-200'}`}>
                  <div>{message.content}</div>
                  <div className={`mt-2 text-[10px] ${message.role === 'user' ? 'text-blue-100' : 'text-slate-500 dark:text-slate-400'}`}>{message.timestamp}</div>
                </div>
              </div>
            ))}
          </div>

          <div className="border-t border-slate-200 p-4 dark:border-slate-800">
            <div className="flex items-center gap-2 rounded-2xl border border-slate-200 bg-slate-50 p-2 dark:border-slate-700 dark:bg-slate-950">
              <input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about this fraud pattern..." className="flex-1 bg-transparent px-2 py-2 text-sm text-slate-700 outline-none placeholder:text-slate-400 dark:text-slate-200" />
              <button type="button" onClick={handleSend} className="inline-flex items-center gap-2 rounded-xl bg-gradient-to-r from-blue-500 to-cyan-500 px-3 py-2 text-sm font-medium text-white"><SendHorizonal className="h-4 w-4" /> Send</button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AssistantPage;
