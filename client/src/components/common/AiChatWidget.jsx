import { useState, useRef, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, X, Send, Loader2, MessageCircle } from 'lucide-react';
import { useSendAiChatMessageMutation } from '../../services/aiApi';

const INITIAL_MESSAGE = {
  role: 'assistant',
  text: 'Namaste! Ask me anything about dehydrated fruits — their health benefits, how they are made, nutrition, or storage tips.',
};

// Renders markdown links [Label](/products/slug) or raw /products/slug as clickable links
const renderMessageWithLinks = (text) => {
  const parts = text.split(/(\[[^\]]+\]\(\/products\/[^\s)]+\)|\/products\/[a-zA-Z0-9-_]+)/g);
  return parts.map((part, i) => {
    const mdMatch = part.match(/^\[([^\]]+)\]\((\/products\/[^\s)]+)\)$/);
    if (mdMatch) {
      return (
        <Link
          key={i}
          to={mdMatch[2]}
          className="underline font-semibold text-forest hover:text-forest/80"
        >
          {mdMatch[1]}
        </Link>
      );
    }
    if (part.startsWith('/products/')) {
      return (
        <Link
          key={i}
          to={part}
          className="underline font-semibold text-forest hover:text-forest/80"
        >
          {part}
        </Link>
      );
    }
    return part;
  });
};

const AiChatWidget = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState([INITIAL_MESSAGE]);
  const [sendAiChatMessage, { isLoading }] = useSendAiChatMessageMutation();
  const messagesEndRef = useRef(null);

  // Draggable position (bottom-right default, slightly raised)
  const [position, setPosition] = useState(() => ({
    x: typeof window !== 'undefined' ? Math.max(16, window.innerWidth - 130) : 20,
    y: typeof window !== 'undefined' ? Math.max(16, window.innerHeight - 130) : 20,
  }));
  const dragState = useRef({ dragging: false, startX: 0, startY: 0, origX: 0, origY: 0, moved: false });

  useEffect(() => {
    const handlePointerMove = (e) => {
      if (!dragState.current.dragging) return;
      const dx = e.clientX - dragState.current.startX;
      const dy = e.clientY - dragState.current.startY;
      if (Math.abs(dx) > 4 || Math.abs(dy) > 4) {
        dragState.current.moved = true;
      }
      const nextX = Math.min(Math.max(8, dragState.current.origX + dx), window.innerWidth - 110);
      const nextY = Math.min(Math.max(8, dragState.current.origY + dy), window.innerHeight - 52);
      setPosition({ x: nextX, y: nextY });
    };

    const handlePointerUp = () => {
      dragState.current.dragging = false;
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
    };
  }, []);

  const handlePointerDown = (e) => {
    dragState.current = {
      dragging: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: position.x,
      origY: position.y,
      moved: false,
    };
  };

  const handleToggle = () => {
    if (dragState.current.moved) return;
    setIsOpen((prev) => !prev);
  };

  useEffect(() => {
    if (isOpen) {
      messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
    }
  }, [messages, isOpen]);

  const handleSend = async (e) => {
    e.preventDefault();
    const trimmed = input.trim();
    if (!trimmed || isLoading) return;

    const userMsg = { role: 'user', text: trimmed };
    const updatedMessages = [...messages, userMsg];
    setMessages(updatedMessages);
    setInput('');

    try {
      const res = await sendAiChatMessage({
        message: trimmed,
        history: updatedMessages.slice(1), // exclude initial greeting
      }).unwrap();

      setMessages((prev) => [
        ...prev,
        { role: 'assistant', text: res?.data?.reply || 'Sorry, no response.' },
      ]);
    } catch (err) {
      setMessages((prev) => [
        ...prev,
        {
          role: 'assistant',
          text: err?.data?.message || 'Could not reach AI assistant. Please try again.',
        },
      ]);
    }
  };

  const openAbove = typeof window === 'undefined' || position.y > window.innerHeight / 2;
  const alignRight = typeof window === 'undefined' || position.x > window.innerWidth / 2;

  return (
    <div
      style={{ left: `${position.x}px`, top: `${position.y}px` }}
      className="fixed z-50"
    >
      {/* Side / Floating Chat Popup */}
      {isOpen && (
        <div
          className={`absolute ${openAbove ? 'bottom-14' : 'top-14'} ${
            alignRight ? 'right-0' : 'left-0'
          } w-80 sm:w-96 h-[28rem] rounded-2xl border border-forest/20 bg-oat-card shadow-2xl flex flex-col overflow-hidden`}
        >
          {/* Header */}
          <div className="flex items-center justify-between px-4 py-3 bg-forest text-oat">
            <div className="flex items-center gap-2">
              <Sparkles className="w-4 h-4" />
              <div>
                <h3 className="text-sm font-bold leading-tight">AI Fruit Assistant</h3>
                <p className="text-[11px] text-oat/80">Benefits, recipes &amp; making process</p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-md hover:bg-oat/15 transition-colors cursor-pointer"
              aria-label="Close AI chat"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-3 space-y-3 bg-oat/50">
            {messages.map((msg, idx) => (
              <div
                key={idx}
                className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[82%] rounded-xl px-3 py-2 text-xs leading-relaxed whitespace-pre-wrap ${
                    msg.role === 'user'
                      ? 'bg-forest text-oat rounded-br-none'
                      : 'bg-oat-card border border-forest/15 text-forest rounded-bl-none'
                  }`}
                >
                  {msg.role === 'user' ? msg.text : renderMessageWithLinks(msg.text)}
                </div>
              </div>
            ))}

            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-oat-card border border-forest/15 text-forest rounded-xl rounded-bl-none px-3 py-2 text-xs flex items-center gap-1.5">
                  <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  <span>Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input */}
          <form
            onSubmit={handleSend}
            className="p-2.5 border-t border-forest/15 bg-oat-card flex items-center gap-2"
          >
            <input
              type="text"
              value={input}
              onChange={(e) => setInput(e.target.value)}
              placeholder="Ask about any dehydrated fruit..."
              className="flex-1 px-3 py-2 text-xs rounded-lg border border-forest/20 bg-oat text-forest placeholder:text-ink-muted focus:outline-none focus:border-forest"
            />
            <button
              type="submit"
              disabled={!input.trim() || isLoading}
              className="p-2 rounded-lg bg-forest text-oat hover:bg-forest/90 disabled:opacity-50 transition-colors cursor-pointer"
              aria-label="Send message"
            >
              <Send className="w-4 h-4" />
            </button>
          </form>
        </div>
      )}

      {/* Floating Draggable Toggle Button */}
      <button
        type="button"
        onPointerDown={handlePointerDown}
        onClick={handleToggle}
        className="flex items-center gap-2 px-4 py-3 rounded-full bg-forest text-oat shadow-lg hover:bg-forest/90 transition-transform hover:scale-105 cursor-grab active:cursor-grabbing touch-none select-none"
        aria-label="Toggle AI Fruit Assistant"
      >
        {isOpen ? <X className="w-5 h-5" /> : <MessageCircle className="w-5 h-5" />}
        <span className="text-xs font-bold tracking-wide">Ask AI</span>
      </button>
    </div>
  );
};

export default AiChatWidget;
