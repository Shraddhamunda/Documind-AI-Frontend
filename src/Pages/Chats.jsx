import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Send,
  Plus,
  MessageSquare,
  FileText,
  LoaderCircle,
  Bot,
  User,
  BookOpen,
} from "lucide-react";

import api from "../services/api";

function Chat() {
  const { documentId } = useParams();

  const [conversations, setConversations] = useState([]);
  const [activeConversation, setActiveConversation] = useState(null);
  const [messages, setMessages] = useState([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [sending, setSending] = useState(false);
  const [error, setError] = useState("");

  // Load conversations for this document
  const fetchConversations = async () => {
    try {
      setLoading(true);
      const response = await api.get(`/documents/${documentId}/conversations`);

      setConversations(response.data.conversations || []);
    } catch (err) {
      setError("Unable to load conversations.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [documentId]);

  // Create a new conversation
  const createConversation = async () => {
    try {
      setError("");

      const response = await api.post("/conversations", {
        document_id: documentId,
        title: "New Conversation",
      });

      const conversation = response.data;

      setConversations((prev) => [conversation, ...prev]);
      setActiveConversation(conversation.id);
      setMessages([]);
    } catch (err) {
      const detail = err.response?.data?.detail;

      setError(
        typeof detail === "string"
          ? detail
          : "Unable to send your question. Please try again.",
      );
    }
  };

  // Load messages from an existing conversation
  const loadMessages = async (conversationId) => {
    try {
      setError("");
      setActiveConversation(conversationId);

      const response = await api.get(
        `/conversations/${conversationId}/messages`,
      );

      setMessages(response.data.messages || []);
    } catch (err) {
      setError("Unable to load conversation messages.");
    }
  };

  // Send a question to the RAG backend
  const sendMessage = async (e) => {
    e.preventDefault();

    if (!question.trim() || sending) return;

    let conversationId = activeConversation;

    try {
      setSending(true);
      setError("");

      // Automatically create a conversation if none is selected
      if (!conversationId) {
        const response = await api.post("/conversations", {
          document_id: documentId,
          title: "New Conversation",
        });

        conversationId = response.data.id;

        setActiveConversation(conversationId);
        setConversations((prev) => [response.data, ...prev]);
      }

      const userQuestion = question.trim();
      setQuestion("");

      const response = await api.post(`/conversations/${conversationId}/chat`, {
        question: userQuestion,
      });

      // The backend already saves both messages in the database.
      setMessages((prev) => [
        ...prev,
        {
          role: "user",
          content: userQuestion,
          sources: [],
        },
        {
          role: "assistant",
          content: response.data.answer,
          sources: response.data.sources || [],
        },
      ]);

      fetchConversations();
    } catch (err) {
      setError(
        err.response?.data?.detail ||
          "Unable to send your question. Please try again.",
      );
      setQuestion((prev) => prev || "");
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="flex h-[calc(100vh-80px)] bg-slate-50">
      {/* Conversation Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 flex flex-col">
        <div className="p-5 border-b border-slate-200">
          <button
            onClick={createConversation}
            className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white py-3 rounded-xl font-medium"
          >
            <Plus size={18} />
            New Conversation
          </button>
        </div>

        <div className="p-5 flex-1 overflow-y-auto">
          <p className="text-xs uppercase text-slate-400 font-semibold mb-4">
            Recent Conversations
          </p>

          {loading ? (
            <p className="text-sm text-slate-400">Loading...</p>
          ) : conversations.length === 0 ? (
            <p className="text-sm text-slate-400">No conversations yet.</p>
          ) : (
            <div className="space-y-2">
              {conversations.map((conversation) => (
                <button
                  key={conversation.id}
                  onClick={() => loadMessages(conversation.id)}
                  className={`w-full text-left flex items-center gap-3 p-3 rounded-xl text-sm transition ${
                    activeConversation === conversation.id
                      ? "bg-blue-50 text-blue-700"
                      : "text-slate-600 hover:bg-slate-100"
                  }`}
                >
                  <MessageSquare size={17} />
                  <span className="truncate">{conversation.title}</span>
                </button>
              ))}
            </div>
          )}
        </div>
      </aside>

      {/* Chat Area */}
      <section className="flex-1 flex flex-col min-w-0">
        <div className="bg-white border-b border-slate-200 px-6 py-4 flex items-center gap-3">
          <div className="bg-blue-100 text-blue-600 p-2 rounded-xl">
            <FileText size={21} />
          </div>

          <div>
            <h2 className="font-semibold text-slate-800">Document Assistant</h2>
            <p className="text-xs text-slate-500">
              Ask questions about your uploaded PDF
            </p>
          </div>
        </div>

        <div className="flex-1 overflow-y-auto p-6">
          {messages.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center">
              <div className="bg-blue-100 text-blue-600 p-5 rounded-2xl mb-5">
                <Bot size={38} />
              </div>

              <h2 className="text-xl font-bold text-slate-800">
                Chat with your document
              </h2>

              <p className="text-slate-500 text-sm mt-2 max-w-md">
                Ask questions about the document. DocuMind AI will retrieve
                relevant information and provide answers with source references.
              </p>

              <div className="flex flex-wrap justify-center gap-2 mt-6">
                <span className="bg-white border rounded-lg px-3 py-2 text-xs text-slate-500">
                  Summarize this document
                </span>
                <span className="bg-white border rounded-lg px-3 py-2 text-xs text-slate-500">
                  What are the key points?
                </span>
              </div>
            </div>
          ) : (
            <div className="max-w-4xl mx-auto space-y-6">
              {messages.map((message, index) => (
                <div
                  key={message.id || index}
                  className={`flex gap-3 ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  {message.role === "assistant" && (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-blue-100 text-blue-600 flex items-center justify-center">
                      <Bot size={20} />
                    </div>
                  )}

                  <div
                    className={`max-w-[85%] ${
                      message.role === "user" ? "order-first" : ""
                    }`}
                  >
                    <div
                      className={`rounded-2xl p-4 ${
                        message.role === "user"
                          ? "bg-blue-600 text-white"
                          : "bg-white border border-slate-200 text-slate-800"
                      }`}
                    >
                      <p className="text-sm whitespace-pre-wrap leading-7">
                        {message.content}
                      </p>
                    </div>

                    {message.role === "assistant" &&
                      message.sources?.length > 0 && (
                        <div className="mt-3 bg-white border border-slate-200 rounded-xl p-4">
                          <div className="flex items-center gap-2 text-xs font-semibold text-slate-600 mb-3">
                            <BookOpen size={15} />
                            Sources
                          </div>

                          <div className="space-y-3">
                            {message.sources.map((source, sourceIndex) => (
                              <div
                                key={source.id || sourceIndex}
                                className="border-l-2 border-blue-500 pl-3"
                              >
                                <p className="text-xs font-semibold text-blue-700">
                                  Page {source.page_number ?? "N/A"}
                                </p>
                                <p className="text-xs text-slate-600 mt-1 line-clamp-3">
                                  {source.content}
                                </p>
                                <p className="text-xs text-slate-400 mt-1">
                                  Similarity:{" "}
                                  {typeof source.similarity === "number"
                                    ? source.similarity.toFixed(2)
                                    : "N/A"}
                                </p>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                  </div>

                  {message.role === "user" && (
                    <div className="w-9 h-9 shrink-0 rounded-xl bg-slate-200 text-slate-600 flex items-center justify-center">
                      <User size={20} />
                    </div>
                  )}
                </div>
              ))}

              {sending && (
                <div className="flex items-center gap-3 text-slate-500 text-sm">
                  <LoaderCircle size={20} className="animate-spin" />
                  DocuMind AI is thinking...
                </div>
              )}
            </div>
          )}
        </div>

        {error && <p className="text-sm text-red-600 px-6 pb-2">{error}</p>}

        <form
          onSubmit={sendMessage}
          className="bg-white border-t border-slate-200 p-5"
        >
          <div className="max-w-4xl mx-auto flex items-center gap-3 border border-slate-300 rounded-2xl p-2 focus-within:border-blue-500">
            <input
              value={question}
              onChange={(e) => setQuestion(e.target.value)}
              placeholder="Ask anything about your document..."
              className="flex-1 outline-none px-3 py-2 text-sm"
            />

            <button
              type="submit"
              disabled={sending || !question.trim()}
              className="bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white p-3 rounded-xl"
            >
              <Send size={18} />
            </button>
          </div>

          <p className="text-center text-xs text-slate-400 mt-2">
            Answers are generated using your uploaded document.
          </p>
        </form>
      </section>
    </div>
  );
}

export default Chat;
