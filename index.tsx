import React, { useState, useEffect, useRef } from 'react';
import { createRoot } from 'react-dom/client';
import { GoogleGenAI, Type } from "@google/genai";
import * as firebaseApp from 'firebase/app';
import { getAuth, signInWithEmailAndPassword, signOut, onAuthStateChanged, createUserWithEmailAndPassword, updateProfile } from 'firebase/auth';
import { 
  MapPin, 
  Camera, 
  Send, 
  AlertTriangle, 
  CheckCircle, 
  Activity, 
  BarChart3, 
  User, 
  Shield, 
  Menu,
  Phone,
  Droplet,
  Zap,
  Truck,
  Trash2,
  TreePine,
  Loader2,
  FileText,
  Clock,
  Search,
  MessageSquare,
  X,
  Lock,
  ChevronRight,
  TrendingUp,
  AlertCircle,
  Image as ImageIcon,
  XCircle,
  LogOut,
  Upload,
  Maximize2,
  History,
  LayoutDashboard,
  ClipboardList,
  Copy,
  Edit,
  Database,
  Cloud,
  Layers,
  Server,
  Network
} from 'lucide-react';

// --- Configuration & Types ---

// --- FIREBASE CONFIGURATION ---
const firebaseConfig = {
 apiKey: "AIzaSyCrn1KtiN1SvANfGO8VqVoJ2GK2wLcDx2g",
   authDomain: "faneleproject.firebaseapp.com",
     projectId: "faneleproject",
       storageBucket: "faneleproject.firebasestorage.app",
         messagingSenderId: "373212801342",
           appId: "1:373212801342:web:a813cd4ab874fb5b6ae46f",
             measurementId: "G-8M0M8LLCQ3"
};

// Initialize Firebase
const app = firebaseApp.initializeApp(firebaseConfig);
const auth = getAuth(app);

// Johannesburg Regions
const JHB_REGIONS = [
  { id: 'A', name: 'Region A', suburbs: 'Midrand, Ivory Park', color: 'bg-blue-100 text-blue-800', coords: { lat: -25.9964, lng: 28.1257 } },
  { id: 'B', name: 'Region B', suburbs: 'Randburg, Rosebank', color: 'bg-green-100 text-green-800', coords: { lat: -26.1114, lng: 28.0069 } },
  { id: 'C', name: 'Region C', suburbs: 'Roodepoort, Florida', color: 'bg-yellow-100 text-yellow-800', coords: { lat: -26.1625, lng: 27.9150 } },
  { id: 'D', name: 'Region D', suburbs: 'Soweto, Dobsonville', color: 'bg-red-100 text-red-800', coords: { lat: -26.2776, lng: 27.8480 } },
  { id: 'E', name: 'Region E', suburbs: 'Sandton, Alexandra', color: 'bg-purple-100 text-purple-800', coords: { lat: -26.1076, lng: 28.0567 } },
  { id: 'F', name: 'Region F', suburbs: 'Inner City, JHB South', color: 'bg-orange-100 text-orange-800', coords: { lat: -26.2041, lng: 28.0473 } },
  { id: 'G', name: 'Region G', suburbs: 'Ennerdale, Lenasia', color: 'bg-teal-100 text-teal-800', coords: { lat: -26.4137, lng: 27.8286 } },
];

const DEPARTMENTS = {
  WATER: { name: 'Joburg Water', icon: Droplet, color: 'text-blue-500' },
  POWER: { name: 'City Power', icon: Zap, color: 'text-yellow-500' },
  ROADS: { name: 'JRA', icon: Truck, color: 'text-gray-600' },
  WASTE: { name: 'Pikitup', icon: Trash2, color: 'text-green-600' },
  PARKS: { name: 'City Parks', icon: TreePine, color: 'text-emerald-500' },
  OTHER: { name: 'General', icon: FileText, color: 'text-gray-400' }
};

type Complaint = {
  id: string;
  reference: string;
  description: string;
  category: keyof typeof DEPARTMENTS;
  region: string;
  suburb: string;
  urgency: number; // 1-5
  status: 'Pending' | 'In Progress' | 'Resolved';
  timestamp: Date;
  sentiment: string;
  aiAnalysis?: string;
  image?: string;
  userId?: string; // To link to a specific user
  adminNotes?: string[]; // For timeline
};

// --- Mock Data ---

const INITIAL_COMPLAINTS: Complaint[] = [
  {
    id: '1',
    reference: 'JHB-2023-001',
    description: 'Massive pothole on Beyers Naude Drive causing tyre damage.',
    category: 'ROADS',
    region: 'B',
    suburb: 'Randburg',
    urgency: 4,
    status: 'In Progress',
    timestamp: new Date(Date.now() - 86400000), // 1 day ago
    sentiment: 'Frustrated',
    aiAnalysis: 'Hazard causing vehicle damage. Priority dispatch required.',
    userId: 'demo-user',
    adminNotes: []
  },
  {
    id: '2',
    reference: 'JHB-2023-002',
    description: 'No water in Diepkloof Zone 4 since yesterday morning.',
    category: 'WATER',
    region: 'D',
    suburb: 'Soweto',
    urgency: 5,
    status: 'Pending',
    timestamp: new Date(Date.now() - 3600000), // 1 hour ago
    sentiment: 'Urgent',
    aiAnalysis: 'Potential burst pipe affecting multiple households.',
    userId: 'demo-user',
    adminNotes: []
  },
  {
    id: '3',
    reference: 'JHB-2023-003',
    description: 'Street lights not working in Sandton drive.',
    category: 'POWER',
    region: 'E',
    suburb: 'Sandton',
    urgency: 2,
    status: 'Resolved',
    timestamp: new Date(Date.now() - 172800000), // 2 days ago
    sentiment: 'Neutral',
    aiAnalysis: 'Routine maintenance required.',
    userId: 'other',
    adminNotes: []
  }
];

// --- Components ---

const GlassCard: React.FC<{ children?: React.ReactNode; className?: string }> = ({ children, className = "" }) => (
  <div className={`relative overflow-hidden ${className}`}>
    <div className="absolute inset-0 z-0">
      <img 
        src="https://images.unsplash.com/photo-1577086663218-09157207d242?q=80&w=2070&auto=format&fit=crop" 
        alt="Background" 
        className="w-full h-full object-cover" 
      />
      <div className="absolute inset-0 bg-white/40 backdrop-blur-md"></div>
    </div>
    <div className="relative z-10">
      {children}
    </div>
  </div>
);

const RegionMapModal = ({ region, onClose }: { region: any, onClose: () => void }) => {
  if (!region) return null;
  
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-3xl rounded-lg shadow-2xl overflow-hidden flex flex-col h-[500px]">
        <div className="bg-joburg-blue text-white p-4 flex justify-between items-center">
          <div>
            <h3 className="font-bold text-lg uppercase tracking-wide">{region.name} - Map View</h3>
            <p className="text-xs text-blue-100 opacity-80">{region.suburbs}</p>
          </div>
          <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition"><X size={20} /></button>
        </div>
        <div className="flex-1 relative bg-gray-100">
           <iframe 
             width="100%" 
             height="100%" 
             frameBorder="0" 
             scrolling="no" 
             src={`https://maps.google.com/maps?q=${region.coords.lat},${region.coords.lng}&z=12&output=embed`}
             title={`${region.name} Map`}
           ></iframe>
        </div>
        <div className="p-3 bg-gray-50 text-xs text-center text-gray-500 border-t">
          Showing complaint distribution area for {region.name}. Click X to close.
        </div>
      </div>
    </div>
  );
};

const SubmissionSuccessModal = ({ reference, onClose, onTrack }: { reference: string, onClose: () => void, onTrack: () => void }) => {
  const [copied, setCopied] = useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(reference);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-in fade-in zoom-in duration-300">
      <div className="bg-white w-full max-w-md rounded-lg shadow-2xl p-8 text-center relative overflow-hidden">
        {/* Decorative background element */}
        <div className="absolute top-0 left-0 w-full h-2 bg-joburg-gold"></div>
        
        <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-6">
          <CheckCircle className="text-green-600 w-8 h-8" />
        </div>

        <h3 className="text-2xl font-bold text-gray-800 mb-2">Complaint Logged!</h3>
        <p className="text-gray-500 text-sm mb-6">Your service request has been successfully submitted to the City of Johannesburg.</p>

        <div className="bg-gray-50 border border-gray-200 rounded-lg p-4 mb-8 relative group">
          <p className="text-xs text-gray-400 uppercase tracking-wider font-semibold mb-1">Reference Number</p>
          <div className="flex items-center justify-center gap-3">
             <span className="text-2xl font-mono font-bold text-joburg-blue tracking-wider">{reference}</span>
             <button 
               onClick={handleCopy}
               className="p-2 hover:bg-gray-200 rounded-full transition text-gray-500 hover:text-joburg-blue relative flex items-center gap-1 group/btn"
               title="Copy to clipboard"
             >
               {copied ? <CheckCircle size={20} className="text-green-500" /> : <Copy size={20} />}
             </button>
          </div>
          {copied ? (
            <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-green-600 font-bold animate-pulse">Copied!</span>
          ) : (
             <span className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-xs text-gray-400 opacity-0 group-hover:opacity-100 transition">Copy to clipboard</span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
           <button 
             onClick={onClose}
             className="w-full py-3 bg-gray-100 hover:bg-gray-200 text-gray-700 font-bold rounded text-sm transition uppercase tracking-wide"
           >
             Close
           </button>
           <button 
             onClick={onTrack}
             className="w-full py-3 bg-joburg-blue hover:bg-blue-700 text-white font-bold rounded text-sm transition uppercase tracking-wide shadow-lg"
           >
             Track Request
           </button>
        </div>
      </div>
    </div>
  );
};

// Updated FollowUpModal to handle complaints and status updates
const FollowUpModal = ({ target, onClose, onSend }: { target: Complaint | string, onClose: () => void, onSend: (action: string, note: string, status?: string) => void }) => {
  const [action, setAction] = useState('status_update');
  const [note, setNote] = useState('');
  const [status, setStatus] = useState<string>('');
  
  // Determine if we are targeting a specific complaint or a general department
  const isComplaint = typeof target !== 'string';
  const displayTitle = isComplaint ? (target as Complaint).reference : target as string;
  const departmentName = isComplaint ? DEPARTMENTS[(target as Complaint).category]?.name : target as string;
  
  useEffect(() => {
    if (isComplaint) {
      setStatus((target as Complaint).status);
    }
  }, [target]);

  const getActions = (deptName: string) => {
    const base = [
      { id: 'status_update', label: 'General Update', icon: Clock },
      { id: 'escalate', label: 'Escalate Priority', icon: AlertTriangle },
    ];

    if (deptName.includes('Power') || deptName.includes('Water')) {
        base.push({ id: 'dispatch_crew', label: 'Dispatch Technical Crew', icon: Truck });
    }
    if (deptName.includes('Roads') || deptName.includes('Parks')) {
        base.push({ id: 'inspection', label: 'Schedule Inspection', icon: MapPin });
    }
    
    base.push({ id: 'meeting', label: 'Internal Review', icon: User });
    
    return base;
  };

  const actions = getActions(departmentName || 'General');

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/70 backdrop-blur-sm animate-in fade-in duration-200">
        <div className="w-full max-w-lg bg-white rounded-lg shadow-2xl overflow-hidden flex flex-col">
            <div className="bg-joburg-blue text-white p-4 flex justify-between items-center">
                <h3 className="font-bold text-lg uppercase tracking-wide flex items-center gap-2">
                    <MessageSquare size={18} /> Follow Up: {displayTitle}
                </h3>
                <button onClick={onClose} className="hover:bg-white/20 p-1 rounded-full transition"><X size={20} /></button>
            </div>
            
            <div className="p-6 bg-white/90">
                {isComplaint && (
                  <div className="mb-6">
                    <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Update Status</label>
                    <div className="flex gap-2 bg-gray-100 p-1 rounded">
                      {['Pending', 'In Progress', 'Resolved'].map((s) => (
                        <button
                          key={s}
                          onClick={() => setStatus(s)}
                          className={`flex-1 py-2 text-xs font-bold uppercase rounded transition ${
                            status === s 
                            ? (s === 'Resolved' ? 'bg-green-500 text-white shadow' : s === 'Pending' ? 'bg-red-500 text-white shadow' : 'bg-blue-500 text-white shadow') 
                            : 'text-gray-500 hover:bg-white'
                          }`}
                        >
                          {s}
                        </button>
                      ))}
                    </div>
                  </div>
                )}

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-3">Select Action</label>
                <div className="space-y-2 mb-6">
                    {actions.map((act) => (
                        <label key={act.id} className={`flex items-center gap-3 p-3 rounded border cursor-pointer transition ${action === act.id ? 'bg-blue-50 border-joburg-blue text-joburg-blue' : 'border-gray-200 hover:bg-gray-50'}`}>
                            <input 
                                type="radio" 
                                name="action" 
                                value={act.id} 
                                checked={action === act.id} 
                                onChange={(e) => setAction(e.target.value)}
                                className="text-joburg-blue focus:ring-joburg-blue"
                            />
                            <act.icon size={16} />
                            <span className="text-sm font-semibold">{act.label}</span>
                        </label>
                    ))}
                </div>

                <label className="block text-xs font-bold text-gray-500 uppercase tracking-wide mb-2">Add Note (Optional)</label>
                <textarea 
                    value={note}
                    onChange={(e) => setNote(e.target.value)}
                    className="w-full p-3 border border-gray-300 rounded text-sm focus:ring-1 focus:ring-joburg-blue focus:border-joburg-blue mb-6"
                    rows={3}
                    placeholder="Enter specific instructions or query details..."
                />

                <div className="flex gap-3 justify-end">
                    <button onClick={onClose} className="px-4 py-2 text-gray-600 font-bold text-sm uppercase hover:bg-gray-100 rounded">Cancel</button>
                    <button 
                        onClick={() => onSend(action, note, isComplaint ? status : undefined)}
                        className="px-6 py-2 bg-joburg-blue text-white font-bold text-sm uppercase rounded shadow hover:bg-blue-700 transition flex items-center gap-2"
                    >
                        <Send size={14} /> Send Alert
                    </button>
                </div>
            </div>
        </div>
    </div>
  );
};

const LoginPage = ({ onLoginSuccess, onGuestLogin }: { onLoginSuccess: (user: any, type: 'admin' | 'client') => void, onGuestLogin: () => void }) => {
  const [activeTab, setActiveTab] = useState<'resident' | 'official'>('resident');
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);

  const handleAuth = async () => {
    setError('');
    setLoading(true);
    try {
      if (activeTab === 'official') {
        // Enforce specific admin credentials check
        if (email !== 'manager@joburg.org.za') {
          throw new Error('Unauthorized Access. These credentials do not have admin privileges.');
        }
        await signInWithEmailAndPassword(auth, email, password);
        onLoginSuccess({ email }, 'admin');
      } else {
        // Resident Flow
        let userCred;
        if (isSignUp) {
          userCred = await createUserWithEmailAndPassword(auth, email, password);
        } else {
          userCred = await signInWithEmailAndPassword(auth, email, password);
        }
        onLoginSuccess(userCred.user, 'client');
      }
    } catch (e: any) {
      console.error(e);
      if (e.code === 'auth/invalid-credential' || e.code === 'auth/user-not-found' || e.code === 'auth/wrong-password') {
        setError("Invalid email or password.");
      } else {
        setError(e.message || "Authentication failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center p-4 relative overflow-hidden bg-gray-900">
       {/* Background */}
       <div className="absolute inset-0 z-0">
        <img 
          src="https://images.unsplash.com/photo-1577086663218-09157207d242?q=80&w=2070&auto=format&fit=crop" 
          alt="Joburg Night" 
          className="w-full h-full object-cover opacity-60"
        />
        <div className="absolute inset-0 bg-[#003B6F]/60 mix-blend-multiply"></div>
      </div>

      <div className="relative z-10 w-full max-w-md animate-in fade-in slide-in-from-bottom-8 duration-700">
        <div className="text-center mb-8">
          <h1 className="text-4xl font-light text-white tracking-wide mb-2">City of Johannesburg</h1>
          <p className="text-joburg-gold uppercase tracking-widest text-sm font-bold">e-Services Portal</p>
        </div>

        <GlassCard className="rounded-lg shadow-2xl border border-white/20">
          {/* Tabs */}
          <div className="flex border-b border-white/20">
            <button 
              onClick={() => { setActiveTab('resident'); setError(''); }}
              className={`flex-1 py-4 text-sm font-bold uppercase tracking-wide transition ${activeTab === 'resident' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
            >
              Resident / Client
            </button>
            <button 
              onClick={() => { setActiveTab('official'); setError(''); }}
              className={`flex-1 py-4 text-sm font-bold uppercase tracking-wide transition ${activeTab === 'official' ? 'bg-white/20 text-white' : 'text-white/60 hover:text-white hover:bg-white/10'}`}
            >
              City Official
            </button>
          </div>

          <div className="p-8 space-y-6">
             {error && (
                <div className="bg-red-500/20 border border-red-500/50 text-white px-4 py-3 rounded text-sm text-center backdrop-blur-sm">
                  {error}
                </div>
             )}

             <div className="space-y-4">
                <div>
                  <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">Email Address</label>
                  <div className="relative">
                    <User className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                      type="email" 
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      placeholder={activeTab === 'official' ? "manager@joburg.org.za" : "name@example.com"}
                      className="w-full pl-10 pr-4 py-3 bg-white/90 border border-transparent focus:border-joburg-gold focus:ring-0 text-gray-900 placeholder-gray-500 rounded-sm transition"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-xs font-bold text-white/80 uppercase tracking-wider mb-2">Password</label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-3 text-gray-400" size={18} />
                    <input 
                      type="password" 
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full pl-10 pr-4 py-3 bg-white/90 border border-transparent focus:border-joburg-gold focus:ring-0 text-gray-900 rounded-sm transition"
                    />
                  </div>
                </div>
             </div>

             <button 
                onClick={handleAuth}
                disabled={loading}
                className="w-full bg-joburg-blue hover:bg-blue-600 text-white py-3 font-bold uppercase tracking-widest shadow-lg transition transform active:scale-95 flex justify-center items-center gap-2 rounded-sm"
             >
                {loading && <Loader2 size={16} className="animate-spin" />}
                {activeTab === 'official' ? 'Login to Dashboard' : (isSignUp ? 'Create Account' : 'Sign In')}
             </button>

             {activeTab === 'resident' && (
               <div className="space-y-4 pt-2">
                 <div className="flex items-center justify-between text-xs text-white/80">
                    <span className="w-1/3 border-b border-white/20"></span>
                    <span>OR</span>
                    <span className="w-1/3 border-b border-white/20"></span>
                 </div>
                 
                 <button 
                    onClick={onGuestLogin}
                    className="w-full bg-transparent border border-white/40 hover:bg-white/10 text-white py-2 text-xs font-bold uppercase tracking-widest transition rounded-sm"
                 >
                    Continue as Guest
                 </button>
                 
                 <div className="text-center">
                    <button 
                      onClick={() => { setIsSignUp(!isSignUp); setError(''); }}
                      className="text-joburg-gold text-xs font-bold hover:underline uppercase tracking-wide"
                    >
                      {isSignUp ? "Already have an account? Sign In" : "Don't have an account? Create one"}
                    </button>
                 </div>
               </div>
             )}
          </div>
        </GlassCard>
        
        <div className="mt-8 text-center text-white/40 text-xs">
          <p>© 2025 City of Johannesburg. All Rights Reserved.</p>
        </div>
      </div>
    </div>
  );
};

const ChatBot = () => {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<{role: 'user' | 'model', text: string}[]>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);
  const chatSessionRef = useRef<any>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  useEffect(() => {
    scrollToBottom();
  }, [messages, isOpen]);

  const handleSend = async () => {
    if (!input.trim()) return;
    const userMsg = input;
    setMessages(prev => [...prev, { role: 'user', text: userMsg }]);
    setInput('');
    setLoading(true);

    try {
      if (!chatSessionRef.current) {
        const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
        chatSessionRef.current = ai.chats.create({
          model: 'gemini-2.5-flash',
          config: {
            systemInstruction: "You are 'Ask Me', a helpful and friendly virtual assistant for the City of Johannesburg (Joburg). Your goal is to assist citizens with questions about municipal services (Water, Power, Roads, Waste), logging complaints, tracking status, regions, and contact info. Keep your answers concise, professional, and easy to understand. If you don't know something, suggest they call the call center at 0860 562 874."
          }
        });
      }
      
      const result = await chatSessionRef.current.sendMessage({ message: userMsg });
      setMessages(prev => [...prev, { role: 'model', text: result.text }]);
    } catch (e) {
      console.error(e);
      setMessages(prev => [...prev, { role: 'model', text: "I'm having trouble connecting to the city network right now. Please try again later." }]);
    } finally {
      setLoading(false);
    }
  };

  return (
    <>
      <button 
        onClick={() => setIsOpen(!isOpen)}
        className={`fixed bottom-6 right-6 z-50 flex items-center gap-2 px-5 py-3 rounded-full shadow-2xl transition-all hover:scale-105 active:scale-95 ${isOpen ? 'bg-joburg-blue text-white' : 'bg-joburg-gold text-joburg-blue'}`}
      >
        {isOpen ? <X size={24} /> : <MessageSquare size={24} />}
        <span className="font-bold text-sm uppercase tracking-wide">Ask Me</span>
      </button>

      {isOpen && (
        <div className="fixed bottom-24 right-6 w-80 md:w-96 h-[500px] z-50 bg-white rounded-lg shadow-2xl flex flex-col border border-gray-200 animate-in slide-in-from-bottom-10 fade-in duration-300">
          <div className="bg-joburg-blue text-white p-4 rounded-t-lg flex items-center gap-3">
             <div>
               <h3 className="font-bold text-sm uppercase tracking-wide">Joburg Assistant</h3>
               <p className="text-xs text-blue-200">Online | Ask me anything</p>
             </div>
          </div>

          <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-gray-50">
            {messages.length === 0 && (
              <div className="text-center mt-10 text-gray-400 text-sm">
                <p>Hello! How can I help you with City services today?</p>
              </div>
            )}
            {messages.map((msg, idx) => (
              <div key={idx} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
                <div className={`max-w-[85%] p-3 rounded-lg text-sm ${msg.role === 'user' ? 'bg-joburg-blue text-white rounded-br-none' : 'bg-white border border-gray-200 text-gray-800 rounded-bl-none shadow-sm'}`}>
                  {msg.text}
                </div>
              </div>
            ))}
            {loading && (
              <div className="flex justify-start">
                <div className="bg-white border border-gray-200 p-3 rounded-lg rounded-bl-none shadow-sm flex items-center gap-2">
                   <Loader2 size={16} className="animate-spin text-joburg-blue" />
                   <span className="text-xs text-gray-500">Thinking...</span>
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          <div className="p-3 bg-white border-t border-gray-200 rounded-b-lg">
             <div className="relative flex items-center">
               <input 
                 type="text" 
                 value={input}
                 onChange={(e) => setInput(e.target.value)}
                 onKeyDown={(e) => e.key === 'Enter' && handleSend()}
                 placeholder="Type your question..."
                 className="w-full pl-4 pr-12 py-2.5 bg-gray-100 border-none rounded-full text-sm focus:ring-1 focus:ring-joburg-blue focus:bg-white transition"
               />
               <button 
                 onClick={handleSend}
                 disabled={loading || !input.trim()}
                 className="absolute right-1 p-1.5 bg-joburg-gold text-joburg-blue rounded-full hover:brightness-110 disabled:opacity-50 transition"
               >
                 <Send size={18} />
               </button>
             </div>
          </div>
        </div>
      )}
    </>
  );
};

const Header = ({ view, setView, userType, onLogout }: { view: string, setView: (v: string) => void, userType: 'admin' | 'client' | 'guest' | null, onLogout: () => void }) => (
  <header className="relative w-full text-white font-sans">
    <div className="absolute inset-0 z-0">
      <img 
        src="https://images.unsplash.com/photo-1577086663218-09157207d242?q=80&w=2070&auto=format&fit=crop" 
        alt="Joburg Sky" 
        className="w-full h-full object-cover object-top"
      />
      <div className="absolute inset-0 bg-[#003B6F]/80 mix-blend-multiply"></div>
      <div className="absolute inset-0 bg-black/20"></div>
    </div>

    <div className="relative z-10 container mx-auto px-4 py-6 md:py-8">
      <div className="flex flex-col md:flex-row items-center md:items-end justify-between gap-6">
        
        <div className="flex items-center gap-6 cursor-pointer group" onClick={() => setView(userType === 'admin' ? 'admin_dashboard' : 'home')}>
          <div className="hidden md:block pb-2">
            <h1 className="text-3xl lg:text-4xl font-thin tracking-wide text-white leading-none">Johannesburg <span className="font-normal text-joburg-gold">e-Services</span></h1>
          </div>
        </div>

        <div className="w-full md:w-auto flex flex-col items-center md:items-end space-y-4 pb-2">
          
          <nav className="flex flex-wrap justify-center md:justify-end gap-x-6 gap-y-2 text-xs md:text-sm font-semibold uppercase tracking-widest text-white/90">
             {userType === 'admin' ? (
               <>
                 <button 
                    onClick={() => setView('admin_dashboard')} 
                    className={`hover:text-joburg-gold transition pb-1 flex items-center gap-2 ${view === 'admin_dashboard' ? 'text-joburg-gold border-b-2 border-joburg-gold' : 'border-b-2 border-transparent'}`}
                 >
                    <LayoutDashboard size={14} /> City Dashboard
                 </button>
                 <button 
                    onClick={() => setView('admin_reports')} 
                    className={`hover:text-joburg-gold transition pb-1 flex items-center gap-2 ${view === 'admin_reports' ? 'text-joburg-gold border-b-2 border-joburg-gold' : 'border-b-2 border-transparent'}`}
                 >
                    <ClipboardList size={14} /> Reports
                 </button>
               </>
             ) : (
               <>
                 <button 
                   onClick={() => setView('home')} 
                   className={`hover:text-joburg-gold transition pb-1 ${view === 'home' ? 'text-joburg-gold border-b-2 border-joburg-gold' : 'border-b-2 border-transparent'}`}
                 >
                   Home
                 </button>
                 <button 
                   onClick={() => setView('track')} 
                   className={`hover:text-joburg-gold transition pb-1 ${view === 'track' ? 'text-joburg-gold border-b-2 border-joburg-gold' : 'border-b-2 border-transparent'}`}
                 >
                   Track Request
                 </button>
                 {userType === 'client' && (
                    <button 
                      onClick={() => setView('history')} 
                      className={`hover:text-joburg-gold transition pb-1 flex items-center gap-2 ${view === 'history' ? 'text-joburg-gold border-b-2 border-joburg-gold' : 'border-b-2 border-transparent'}`}
                    >
                      <History size={14} /> My History
                    </button>
                 )}
               </>
             )}
             
             <button 
               onClick={onLogout}
               className="ml-4 flex items-center gap-1 text-red-300 hover:text-red-100 transition pb-1"
             >
               <LogOut size={14} /> Logout
             </button>
          </nav>
        </div>
      </div>
      
      <div className="md:hidden mt-4 text-center">
        <h1 className="text-2xl font-thin text-white">Johannesburg e-Services</h1>
      </div>
    </div>
  </header>
);

const LandingHero = ({ onStart }: { onStart: () => void }) => (
  <div className="relative h-[300px] md:h-[400px] w-full bg-gray-900 overflow-hidden group">
    <img 
      src="https://images.unsplash.com/photo-1555992828-ca4dbe41d294?q=80&w=1964&auto=format&fit=crop" 
      alt="Johannesburg City Council" 
      className="absolute inset-0 w-full h-full object-cover opacity-80 transition-transform duration-1000 group-hover:scale-105"
    />
    <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-transparent to-transparent"></div>
    <div className="absolute left-0 top-0 h-full w-full container mx-auto px-4 flex items-center">
      <div className="relative max-w-lg bg-black/60 backdrop-blur-md text-white p-6 rounded-sm border-l-4 border-joburg-gold shadow-2xl">
        <h2 className="text-2xl font-light leading-tight mb-2">
            Service Delivery Reporting
        </h2>
        <p className="text-sm text-gray-200 mb-4">
            Report municipal faults directly to the City of Johannesburg's automated dispatch system.
        </p>
        <button 
        onClick={onStart}
        className="bg-joburg-blue hover:bg-blue-700 text-white px-6 py-2 text-sm font-semibold uppercase tracking-wide transition shadow-lg"
        >
        Log a Fault
        </button>
      </div>
    </div>
  </div>
);

const ComplaintForm = ({ onSubmit, isAnalyzing, onAnalyze, aiData, setAiData, description, setDescription, image, setImage, userType }: any) => {
  const [region, setRegion] = useState(aiData?.region || '');
  const [isCameraOpen, setIsCameraOpen] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  useEffect(() => {
    if (aiData?.region) setRegion(aiData.region);
  }, [aiData]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      const imageUrl = URL.createObjectURL(file);
      setImage(imageUrl);
    }
  };

  const clearImage = (e: React.MouseEvent) => {
    e.stopPropagation();
    setImage(null);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ video: { facingMode: 'environment' } });
      setIsCameraOpen(true);
      setTimeout(() => {
        if (videoRef.current) {
          videoRef.current.srcObject = stream;
          streamRef.current = stream;
        }
      }, 100);
    } catch (err) {
      console.error("Error accessing camera:", err);
      alert("Unable to access camera. Please allow camera permissions or use file upload.");
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
    setIsCameraOpen(false);
  };

  const capturePhoto = () => {
    if (videoRef.current) {
      const canvas = document.createElement('canvas');
      canvas.width = videoRef.current.videoWidth;
      canvas.height = videoRef.current.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        ctx.drawImage(videoRef.current, 0, 0);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setImage(dataUrl);
        stopCamera();
      }
    }
  };

  return (
    <GlassCard className="max-w-4xl mx-auto shadow-xl border-t-4 border-joburg-blue mt-8 mb-16 rounded-sm">
      <div className="p-6 border-b border-gray-200/60 bg-white/70 flex justify-between items-center">
        <h3 className="text-xl font-light text-gray-800 flex items-center gap-2">
          <FileText className="text-joburg-blue" />
          LOG SERVICE REQUEST
        </h3>
        {userType === 'guest' && (
            <span className="text-xs bg-gray-200 text-gray-700 px-2 py-1 rounded font-bold uppercase tracking-wide">Guest Mode</span>
        )}
      </div>

      <div className="p-6 space-y-6">
        <div>
          <label className="block text-sm font-bold text-gray-800 mb-2 uppercase tracking-wide bg-white/50 w-fit px-2 py-0.5 rounded">Describe the issue</label>
          <div className="relative">
            <textarea
              className="w-full p-4 border border-gray-300 bg-white/80 focus:bg-white focus:ring-1 focus:ring-joburg-blue focus:border-joburg-blue h-32 resize-none transition rounded-none backdrop-blur-sm text-gray-900 placeholder-gray-500"
              placeholder="e.g., There is a large water leak on Nelson Mandela Drive in Braamfontein causing traffic..."
              value={description}
              onChange={(e) => setDescription(e.target.value)}
            />
          </div>
        </div>

        {aiData && (
          <div className="bg-blue-50/90 border border-blue-100 p-4 grid grid-cols-1 md:grid-cols-2 gap-4 animate-in fade-in slide-in-from-top-4 duration-500 backdrop-blur-md">
            <div className="col-span-1 md:col-span-2 flex items-center gap-2 text-joburg-blue font-semibold pb-2 border-b border-blue-200">
              <Activity size={16} />
              <span>AI ANALYSIS RESULT</span>
            </div>
            
            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Category</label>
              <div className="mt-1 flex items-center gap-2 text-gray-800 font-medium">
                {DEPARTMENTS[aiData.category as keyof typeof DEPARTMENTS]?.icon && 
                  React.createElement(DEPARTMENTS[aiData.category as keyof typeof DEPARTMENTS].icon, { size: 18, className: DEPARTMENTS[aiData.category as keyof typeof DEPARTMENTS].color })
                }
                {DEPARTMENTS[aiData.category as keyof typeof DEPARTMENTS]?.name || aiData.category}
              </div>
            </div>

            <div>
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Urgency (1-5)</label>
              <div className="mt-1 flex items-center gap-1">
                {[...Array(5)].map((_, i) => (
                  <div key={i} className={`h-2 w-8 ${i < aiData.urgency ? 'bg-red-500' : 'bg-gray-200'}`} />
                ))}
                <span className="ml-2 text-sm font-bold text-red-600">{aiData.urgency}/5</span>
              </div>
            </div>

            <div className="md:col-span-2">
              <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wide">Summary</label>
              <p className="text-sm text-gray-700 mt-1 italic">"{aiData.summary}"</p>
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2 uppercase tracking-wide bg-white/50 w-fit px-2 py-0.5 rounded">Region (Ward)</label>
            <select 
              value={region} 
              onChange={(e) => setRegion(e.target.value)}
              className="w-full p-3 border border-gray-300 bg-white/80 rounded-none focus:ring-1 focus:ring-joburg-blue backdrop-blur-sm text-gray-900"
            >
              <option value="">Select a Region</option>
              {JHB_REGIONS.map(r => (
                <option key={r.id} value={r.id}>{r.name} - {r.suburbs.split(',')[0]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-bold text-gray-800 mb-2 uppercase tracking-wide bg-white/50 w-fit px-2 py-0.5 rounded">Contact Number</label>
            <input 
              type="tel" 
              placeholder="082 123 4567"
              className="w-full p-3 border border-gray-300 bg-white/80 rounded-none focus:ring-1 focus:ring-joburg-blue backdrop-blur-sm text-gray-900"
            />
          </div>
        </div>

        <div className="relative border-2 border-dashed border-gray-400/60 bg-white/60 min-h-[160px] flex flex-col items-center justify-center p-6 text-center transition backdrop-blur-sm group">
          <input 
            type="file" 
            ref={fileInputRef} 
            onChange={handleFileChange} 
            accept="image/*" 
            className="hidden" 
          />
          
          {image ? (
            <div className="relative w-full h-48">
              <img src={image} alt="Preview" className="w-full h-full object-contain" />
              <button 
                onClick={clearImage}
                className="absolute top-2 right-2 bg-white rounded-full p-1 text-red-500 shadow-md hover:bg-gray-100"
              >
                <XCircle size={24} />
              </button>
            </div>
          ) : isCameraOpen ? (
            <div className="relative w-full h-64 bg-black rounded overflow-hidden flex flex-col items-center justify-center">
               <video ref={videoRef} autoPlay playsInline className="w-full h-full object-cover" />
               <div className="absolute bottom-4 flex gap-4">
                  <button onClick={capturePhoto} className="bg-white rounded-full p-3 shadow-lg hover:scale-110 transition">
                     <div className="w-8 h-8 rounded-full border-2 border-black bg-white"></div>
                  </button>
                  <button onClick={stopCamera} className="bg-red-600 text-white rounded-full p-3 shadow-lg hover:bg-red-700 transition">
                     <X size={20} />
                  </button>
               </div>
            </div>
          ) : (
            <div className="flex flex-col gap-4 items-center w-full">
              <ImageIcon className="h-10 w-10 text-gray-400" />
              <p className="text-sm text-gray-600 font-medium">Add a photo to help us locate the issue</p>
              
              <div className="flex gap-4 w-full justify-center">
                 <button 
                   onClick={() => fileInputRef.current?.click()}
                   className="flex items-center gap-2 px-4 py-2 bg-white border border-gray-300 rounded shadow-sm hover:bg-gray-50 transition text-sm font-semibold text-gray-700"
                 >
                   <Upload size={16} />
                   Upload File
                 </button>
                 <button 
                   onClick={startCamera}
                   className="flex items-center gap-2 px-4 py-2 bg-joburg-blue border border-transparent rounded shadow-sm hover:bg-blue-700 transition text-sm font-semibold text-white"
                 >
                   <Camera size={16} />
                   Use Camera
                 </button>
              </div>
            </div>
          )}
        </div>

        <button 
          onClick={onSubmit}
          className="w-full text-white py-4 font-bold text-lg shadow-lg transform active:scale-95 transition flex justify-center items-center gap-2 uppercase tracking-wider hover:brightness-110"
          style={{ backgroundColor: 'rgb(84, 73, 83)' }}
        >
          <Send size={20} />
          Submit Complaint
        </button>
      </div>
    </GlassCard>
  );
};

const HistoryPage = ({ complaints, userId }: { complaints: Complaint[], userId: string }) => {
    const userComplaints = complaints.filter(c => c.userId === userId || c.userId === 'demo-user'); // Include demo data for visualization
    
    return (
        <div className="container mx-auto px-4 py-8 animate-in fade-in duration-500">
            <GlassCard className="max-w-4xl mx-auto shadow-xl border-t-4 border-joburg-blue p-8 rounded-sm">
                <div className="flex justify-between items-center mb-6 border-b border-gray-200 pb-4">
                    <h2 className="text-2xl font-light text-gray-800 uppercase tracking-wide">My Request History</h2>
                    <span className="text-xs font-bold bg-gray-100 px-3 py-1 rounded-full text-gray-500">{userComplaints.length} Records</span>
                </div>

                {userComplaints.length === 0 ? (
                    <div className="text-center py-12 text-gray-500">
                        <History size={48} className="mx-auto mb-4 opacity-30" />
                        <p>No service requests found.</p>
                        <p className="text-sm mt-2">Requests you log will appear here.</p>
                    </div>
                ) : (
                    <div className="overflow-x-auto">
                        <table className="w-full text-left text-sm">
                            <thead>
                                <tr className="border-b border-gray-200 text-gray-500 font-bold uppercase text-xs tracking-wider">
                                    <th className="pb-3 pl-2">Date</th>
                                    <th className="pb-3">Reference</th>
                                    <th className="pb-3">Department</th>
                                    <th className="pb-3">Summary</th>
                                    <th className="pb-3 text-right pr-2">Status</th>
                                </tr>
                            </thead>
                            <tbody className="divide-y divide-gray-100">
                                {userComplaints.map((item) => (
                                    <tr key={item.id} className="hover:bg-white/50 transition bg-transparent group">
                                        <td className="py-4 pl-2 font-medium text-gray-600">{new Date(item.timestamp).toLocaleDateString()}</td>
                                        <td className="py-4 font-bold text-joburg-blue">{item.reference}</td>
                                        <td className="py-4 flex items-center gap-2 text-gray-700">
                                            {DEPARTMENTS[item.category]?.icon && React.createElement(DEPARTMENTS[item.category].icon, { size: 14, className: "opacity-70" })}
                                            {DEPARTMENTS[item.category]?.name}
                                        </td>
                                        <td className="py-4 text-gray-600 max-w-xs truncate" title={item.description}>
                                           {item.description}
                                        </td>
                                        <td className="py-4 text-right pr-2">
                                            <span className={`px-2 py-1 text-[10px] font-bold uppercase rounded-full tracking-wider
                                                ${item.status === 'Resolved' ? 'bg-green-100 text-green-800' : 
                                                item.status === 'Pending' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                                {item.status}
                                            </span>
                                        </td>
                                    </tr>
                                ))}
                            </tbody>
                        </table>
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

const AdminPortal = ({ complaints, adminView, onUpdateComplaint }: { complaints: Complaint[], adminView: 'dashboard' | 'reports', onUpdateComplaint: (id: string, updates: Partial<Complaint>) => void }) => {
  const [selectedMapRegion, setSelectedMapRegion] = useState<any>(null);
  const [followUpTarget, setFollowUpTarget] = useState<Complaint | string | null>(null);
  const [successMessage, setSuccessMessage] = useState<string | null>(null);
  
  // Mock timeline state
  const [timeline, setTimeline] = useState([
      { id: 1, dept: 'City Power', action: 'STATUS_UPDATE', time: '10 mins ago', note: 'Check regarding Region E outage' },
      { id: 2, dept: 'JRA', action: 'ESCALATE', time: '2 hours ago', note: 'Pothole damage claims rising' }
  ]);

  const handleFollowUp = (target: Complaint | string) => {
    setFollowUpTarget(target);
  };

  const handleSendAlert = (action: string, note: string, status?: string) => {
      let deptName = 'General';
      let ref = '';

      if (typeof followUpTarget !== 'string' && followUpTarget !== null) {
        // It's a specific complaint
        deptName = DEPARTMENTS[followUpTarget.category]?.name || 'General';
        ref = followUpTarget.reference;
        
        // Update the complaint status if changed
        if (status && status !== followUpTarget.status) {
          onUpdateComplaint(followUpTarget.id, { 
            status: status as 'Pending' | 'In Progress' | 'Resolved',
            adminNotes: [...(followUpTarget.adminNotes || []), `Status updated to ${status} via Follow Up`]
          });
        }
      } else if (typeof followUpTarget === 'string') {
        deptName = followUpTarget;
      }

      const newAction = {
          id: Date.now(),
          dept: deptName,
          action: action.toUpperCase(),
          time: 'Just now',
          note: note + (ref ? ` [Ref: ${ref}]` : '')
      };
      
      setTimeline([newAction, ...timeline]);
      setFollowUpTarget(null);
      
      // Show success message
      setSuccessMessage(`Action sent to ${deptName}. Issue is being attended to.`);
      setTimeout(() => setSuccessMessage(null), 3000);
  };

  // Stats calculation
  const total = complaints.length;
  const pending = complaints.filter(c => c.status === 'Pending').length;
  const resolved = complaints.filter(c => c.status === 'Resolved').length;
  
  const regionCounts: Record<string, number> = {};
  complaints.forEach(c => { regionCounts[c.region] = (regionCounts[c.region] || 0) + 1; });

  const deptStats = Object.keys(DEPARTMENTS).reduce((acc, key) => {
    const deptComplaints = complaints.filter(c => c.category === key);
    const total = deptComplaints.length;
    const resolved = deptComplaints.filter(c => c.status === 'Resolved').length;
    acc[key] = {
      name: DEPARTMENTS[key as keyof typeof DEPARTMENTS].name,
      total,
      resolved,
      percentage: total === 0 ? 0 : Math.round((resolved / total) * 100)
    };
    return acc;
  }, {} as Record<string, { name: string, total: number, resolved: number, percentage: number }>);

  const maxCount = Math.max(...Object.values(regionCounts), 1);

  return (
    <div className="container mx-auto px-4 py-8 animate-in fade-in duration-500 space-y-8 relative">
      {/* Success Toast */}
      {successMessage && (
        <div className="fixed top-24 right-4 z-50 bg-green-500 text-white px-6 py-4 rounded shadow-2xl animate-in slide-in-from-right duration-300 flex items-center gap-3">
          <CheckCircle size={24} />
          <div>
            <h4 className="font-bold text-sm uppercase">Success</h4>
            <p className="text-xs">{successMessage}</p>
          </div>
        </div>
      )}

      {/* Header Card */}
      <GlassCard className="flex justify-between items-center shadow-sm border-l-4 border-joburg-blue">
        <div className="p-6">
          <h2 className="text-2xl font-light text-gray-800 uppercase tracking-wide bg-white/50 px-2 rounded">
             {adminView === 'dashboard' ? 'City Dashboard' : adminView === 'reports' ? 'Performance Reports' : 'System Architecture'}
          </h2>
          <p className="text-gray-700 font-medium px-2">Administrator Access Only</p>
        </div>
        <div className="hidden md:flex pr-6">
             <div className="bg-white/70 px-4 py-2 text-sm text-gray-700 flex items-center gap-2 rounded-full backdrop-blur-sm shadow-sm font-semibold border border-gray-200">
                <span className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></span>
                System Operational
            </div>
        </div>
      </GlassCard>

      {/* Top Metrics Cards - Visible in Dashboard */}
      {adminView === 'dashboard' && (
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
            <GlassCard className="p-6 shadow-sm border-t-4 border-joburg-blue">
            <div className="text-xs text-gray-600 uppercase font-bold tracking-wider bg-white/50 w-fit px-1">Total Complaints</div>
            <div className="text-4xl font-light text-gray-900 mt-2">{total}</div>
            </GlassCard>
            <GlassCard className="p-6 shadow-sm border-t-4 border-red-500">
            <div className="text-xs text-gray-600 uppercase font-bold tracking-wider bg-white/50 w-fit px-1">Critical Pending</div>
            <div className="text-4xl font-light text-red-700 mt-2">{pending}</div>
            </GlassCard>
            <GlassCard className="p-6 shadow-sm border-t-4 border-joburg-green">
            <div className="text-xs text-gray-600 uppercase font-bold tracking-wider bg-white/50 w-fit px-1">Resolved (24h)</div>
            <div className="text-4xl font-light text-green-700 mt-2">{resolved}</div>
            </GlassCard>
            <GlassCard className="p-6 shadow-sm border-t-4 border-joburg-gold">
            <div className="text-xs text-gray-600 uppercase font-bold tracking-wider bg-white/50 w-fit px-1">Avg. Response</div>
            <div className="text-4xl font-light text-yellow-700 mt-2">4.2h</div>
            </GlassCard>
        </div>
      )}

      {/* Split Views */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-8">
        
        {/* Reports Section: Department Performance */}
        {(adminView === 'reports' || adminView === 'dashboard') && (
            <div className={`${adminView === 'reports' ? 'xl:col-span-2' : ''} space-y-6`}>
                <GlassCard className="p-4 border-b-4 border-gray-300">
                    <h3 className="font-bold text-gray-800 uppercase text-sm tracking-wide bg-white/50 w-fit px-1 mb-4">Departmental Performance</h3>
                    <div className={`grid ${adminView === 'reports' ? 'grid-cols-1 md:grid-cols-3' : 'grid-cols-1 sm:grid-cols-2'} gap-4`}>
                    {Object.keys(deptStats).map((key) => {
                        const dept = deptStats[key];
                        return (
                            <div key={key} className="bg-white/40 p-3 border border-white/60">
                            <div className="flex justify-between items-center mb-2">
                                <span className="font-bold text-gray-900 text-sm">{dept.name}</span>
                                <span className={`text-xs font-bold ${dept.percentage === 100 ? 'text-green-700' : 'text-joburg-blue'}`}>{dept.percentage}%</span>
                            </div>
                            <div className="w-full bg-white/50 h-1.5 mb-3">
                                <div 
                                className={`h-full transition-all duration-1000 ${dept.percentage < 50 ? 'bg-red-500' : dept.percentage < 80 ? 'bg-yellow-500' : 'bg-green-500'}`}
                                style={{ width: `${dept.percentage}%` }}
                                ></div>
                            </div>
                            <div className="flex justify-between items-center text-[10px] text-gray-600 uppercase font-bold mb-2">
                                <span>Pending: {dept.total - dept.resolved}</span>
                                <span>Total: {dept.total}</span>
                            </div>
                            <button 
                                onClick={() => handleFollowUp(dept.name)}
                                className="w-full py-1 bg-white/80 border border-gray-300 text-gray-700 text-[10px] font-bold uppercase tracking-wide hover:bg-joburg-blue hover:text-white transition"
                            >
                                Follow Up
                            </button>
                            </div>
                        );
                    })}
                    </div>
                </GlassCard>
                
                {adminView === 'reports' && (
                     <>
                     <GlassCard className="p-4 border-t-4 border-joburg-gold">
                        <h3 className="font-bold text-gray-800 uppercase text-sm tracking-wide bg-white/50 w-fit px-1 mb-4">System Alerts</h3>
                        <div className="bg-yellow-50 border border-yellow-200 p-4 text-sm text-yellow-800 rounded">
                            <p className="font-bold flex items-center gap-2"><AlertTriangle size={16} /> Load Shedding Stage 3 Active</p>
                            <p className="mt-1">Expect higher than normal call volumes for City Power in Region E and B.</p>
                        </div>
                     </GlassCard>

                     <GlassCard className="p-4 border-t-4 border-purple-500">
                        <h3 className="font-bold text-gray-800 uppercase text-sm tracking-wide bg-white/50 w-fit px-1 mb-4">Manager Action Timeline</h3>
                        <div className="space-y-3 max-h-[400px] overflow-y-auto">
                            {timeline.map((item) => (
                                <div key={item.id} className="flex gap-3 text-sm border-b border-gray-100 pb-2 last:border-0">
                                    <div className="bg-gray-100 p-2 rounded h-fit">
                                        <Clock size={16} className="text-gray-500" />
                                    </div>
                                    <div>
                                        <div className="flex items-center gap-2">
                                            <span className="font-bold text-joburg-blue">{item.dept}</span>
                                            <span className="text-xs text-gray-400">{item.time}</span>
                                        </div>
                                        <p className="text-xs font-bold text-gray-700 uppercase">{item.action.replace('_', ' ')}</p>
                                        {item.note && <p className="text-xs text-gray-500 italic">"{item.note}"</p>}
                                    </div>
                                </div>
                            ))}
                        </div>
                     </GlassCard>
                     </>
                )}
            </div>
        )}

        {/* Dashboard Section: Maps & Feed */}
        {(adminView === 'dashboard') && (
            <div className="space-y-6">
                {/* Visual Heatmap Grid - UPDATED */}
                <GlassCard className="shadow-sm border border-gray-200/60 p-4">
                    <h3 className="font-bold text-gray-800 mb-4 uppercase text-sm tracking-wide bg-white/50 w-fit px-1">Regional Heat Map</h3>
                    <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 bg-white/30 p-2 rounded">
                        {JHB_REGIONS.map(region => {
                        const count = regionCounts[region.id] || 0;
                        
                        // Default Green (0-2)
                        let bgColor = 'bg-green-100';
                        let borderColor = 'border-green-300';
                        let textColor = 'text-green-800';
                        let barColor = 'bg-green-500';

                        if (count > 5) {
                            // Red (> 5)
                            bgColor = 'bg-red-100';
                            borderColor = 'border-red-300';
                            textColor = 'text-red-800';
                            barColor = 'bg-red-600';
                        } else if (count >= 3) {
                            // Yellow (3-5)
                            bgColor = 'bg-yellow-100';
                            borderColor = 'border-yellow-300';
                            textColor = 'text-yellow-800';
                            barColor = 'bg-yellow-500';
                        }

                        return (
                            <div 
                                key={region.id} 
                                onClick={() => setSelectedMapRegion(region)}
                                className={`relative p-3 rounded border ${borderColor} ${bgColor} flex flex-col items-center justify-center text-center transition hover:scale-105 shadow-sm cursor-pointer group overflow-hidden`}
                            >
                                {/* Color Bar Indicator */}
                                <div className={`absolute top-0 left-0 right-0 h-1.5 ${barColor}`} />
                                
                                <span className={`text-xl font-bold ${textColor} mt-1`}>{region.id}</span>
                                <span className="text-[10px] font-bold uppercase text-gray-600 mt-1">{region.suburbs.split(',')[0]}</span>
                                <span className="text-xs font-semibold mt-1 bg-white/60 px-2 py-0.5 rounded-full shadow-sm">{count} Issues</span>
                                <span className="text-[10px] text-gray-500 mt-2 opacity-0 group-hover:opacity-100 transition-opacity flex items-center gap-1">
                                    <MapPin size={10} /> View Map
                                </span>
                            </div>
                        );
                        })}
                    </div>
                </GlassCard>

                {/* Incoming Feed */}
                <GlassCard className="shadow-sm border border-gray-200/60">
                    <div className="p-4 border-b border-gray-200/60 bg-white/70 flex justify-between items-center backdrop-blur-sm">
                        <h3 className="font-bold text-gray-800 uppercase text-sm tracking-wide">Live Feed</h3>
                        <button className="text-sm text-joburg-blue hover:underline font-semibold">Refresh</button>
                    </div>
                    <div className="divide-y divide-gray-100/50 max-h-[300px] overflow-y-auto bg-white/30">
                        {complaints.map(complaint => (
                        <div key={complaint.id} className="p-3 hover:bg-white/60 transition group relative">
                            <div className="flex justify-between items-start mb-1">
                            <div className="flex items-center gap-2">
                                <span className={`px-2 py-0.5 text-[10px] font-bold bg-white/80 border border-gray-200 text-gray-700`}>
                                {complaint.reference}
                                </span>
                                <span className="text-[10px] font-semibold text-gray-700 bg-white/50 px-1 rounded">{DEPARTMENTS[complaint.category]?.name}</span>
                            </div>
                            <div className="flex items-center gap-2">
                                <span className={`text-[10px] px-2 py-0.5 font-bold uppercase tracking-wider
                                    ${complaint.status === 'Resolved' ? 'bg-green-100/90 text-green-800' : 
                                    complaint.status === 'Pending' ? 'bg-red-100/90 text-red-800' : 'bg-blue-100/90 text-blue-800'}`}>
                                    {complaint.status}
                                </span>
                            </div>
                            </div>
                            <div className="flex justify-between items-end mt-1">
                                <p className="text-xs text-gray-800 line-clamp-1">{complaint.description}</p>
                                <button 
                                  onClick={() => handleFollowUp(complaint)}
                                  className="opacity-0 group-hover:opacity-100 transition bg-joburg-blue text-white text-[10px] uppercase font-bold px-2 py-1 rounded shadow hover:bg-blue-700"
                                >
                                  Follow Up
                                </button>
                            </div>
                        </div>
                        ))}
                    </div>
                </GlassCard>
            </div>
        )}
      </div>
      
      {/* Region Map Modal */}
      {selectedMapRegion && (
        <RegionMapModal region={selectedMapRegion} onClose={() => setSelectedMapRegion(null)} />
      )}
      
      {/* Follow Up Modal */}
      {followUpTarget && (
          <FollowUpModal 
              target={followUpTarget} 
              onClose={() => setFollowUpTarget(null)} 
              onSend={handleSendAlert} 
          />
      )}
    </div>
  );
};

const TrackRequest = ({ complaints }: { complaints: Complaint[] }) => {
    const [searchRef, setSearchRef] = useState('');
    const [result, setResult] = useState<Complaint | null | undefined>(undefined);

    const handleSearch = () => {
        if (!searchRef) return;
        const found = complaints.find(c => c.reference.toLowerCase() === searchRef.toLowerCase());
        setResult(found || null);
    };

    return (
        <div className="container mx-auto px-4 py-8 animate-in fade-in duration-500">
            <GlassCard className="max-w-2xl mx-auto shadow-xl border-t-4 border-joburg-blue p-8 rounded-sm">
                <h2 className="text-2xl font-light text-center text-gray-800 uppercase tracking-wide mb-6">Track Service Request</h2>
                
                <div className="flex gap-2 mb-8">
                    <input 
                        type="text" 
                        value={searchRef}
                        onChange={(e) => setSearchRef(e.target.value)}
                        placeholder="Enter Reference Number (e.g., JHB-2023-001)"
                        className="flex-1 p-3 bg-white/80 border border-gray-300 focus:border-joburg-blue focus:ring-1 focus:ring-joburg-blue rounded-none backdrop-blur-sm"
                    />
                    <button 
                        onClick={handleSearch}
                        className="bg-joburg-blue text-white px-6 font-bold uppercase tracking-wider hover:bg-blue-700 transition"
                    >
                        Search
                    </button>
                </div>

                {result === null && (
                    <div className="bg-red-50 border border-red-200 text-red-700 p-4 text-center rounded">
                        <p className="font-bold">No record found.</p>
                        <p className="text-sm">Please check the reference number and try again.</p>
                    </div>
                )}

                {result && (
                    <div className="bg-white/60 border border-gray-200 p-6 rounded shadow-sm">
                        <div className="flex justify-between items-start mb-4 pb-4 border-b border-gray-200">
                            <div>
                                <h3 className="font-bold text-lg text-joburg-blue">{result.reference}</h3>
                                <p className="text-sm text-gray-500">{result.timestamp.toLocaleDateString()}</p>
                            </div>
                            <span className={`px-3 py-1 text-xs font-bold uppercase rounded-full tracking-wider
                                ${result.status === 'Resolved' ? 'bg-green-100 text-green-800' : 
                                result.status === 'Pending' ? 'bg-red-100 text-red-800' : 'bg-blue-100 text-blue-800'}`}>
                                {result.status}
                            </span>
                        </div>
                        
                        <div className="space-y-4">
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Description</label>
                                <p className="text-gray-800">{result.description}</p>
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Department</label>
                                    <p className="font-medium text-gray-700">{DEPARTMENTS[result.category].name}</p>
                                </div>
                                <div>
                                    <label className="text-xs font-bold text-gray-500 uppercase">Region</label>
                                    <p className="font-medium text-gray-700">Region {result.region}</p>
                                </div>
                            </div>
                            {/* Display Admin Updates/History if any */}
                            {result.adminNotes && result.adminNotes.length > 0 && (
                                <div className="mt-4 pt-4 border-t border-gray-200">
                                    <label className="text-xs font-bold text-gray-500 uppercase mb-2 block">Latest Updates</label>
                                    <ul className="text-xs text-gray-600 space-y-1">
                                        {result.adminNotes.map((note, i) => (
                                            <li key={i} className="flex gap-2">
                                                <span className="text-joburg-blue">•</span> {note}
                                            </li>
                                        ))}
                                    </ul>
                                </div>
                            )}
                            <div>
                                <label className="text-xs font-bold text-gray-500 uppercase">Estimated Resolution</label>
                                <p className="text-gray-800 font-medium">
                                    {result.status === 'Resolved' ? 'Completed' : 'Within 48 Hours'}
                                </p>
                            </div>
                        </div>
                    </div>
                )}
            </GlassCard>
        </div>
    );
};

const Footer = () => (
  
      <footer className="bg-[#1a1a1a] text-white py-12 mt-auto">
        <div className="container mx-auto px-4">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8 mb-8">
            <div>
              <h4 className="font-bold text-joburg-gold uppercase mb-4">About</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="https://www.salga.org.za/Municipalities%20MCD%20Gauteng.html" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Mayor's Office</a></li>
                <li><a href="https://joburg.itntnetworks.co.za/council/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">City Council</a></li>
                <li><a href="https://www.gov.za/about-government/contact-directory/provincial-gov/gauteng-provincial-government" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Administration</a></li>
              </ul>
            </div>
            <div>
               <h4 className="font-bold text-joburg-gold uppercase mb-4">Services</h4>
              <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="https://eservices.joburg.org.za/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">e-Services</a></li>
                <li><a href="https://www.citypower.co.za/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">City Power</a></li>
                <li><a href="https://www.johannesburgwater.co.za/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Joburg Water</a></li>
                <li><a href="https://www.pikitup.co.za/" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Pikitup (Waste)</a></li>
              </ul>
            </div>
            <div>
               <h4 className="font-bold text-joburg-gold uppercase mb-4">Media</h4>
               <ul className="space-y-2 text-sm text-gray-400">
                <li><a href="https://www.joburg.org.za/media_" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">City Newsroom</a></li>
                <li><a href="https://joburg.org.za/media_/Speeches/Pages/2025-Speeches/Executive-Mayor-Speeches.aspx" target="_blank" rel="noopener noreferrer" className="hover:text-white transition-colors">Mayoral Speeches</a></li>
                <li><a href="https://ewn.co.za/Topic/Johannesburg" target="_blank" rel="noopevner noreferrer" className="hover:text-white transition-colors">Local News (EWN)</a></li>
              </ul>
            </div>
            <div>
               <h4 className="font-bold text-joburg-gold uppercase mb-4">Contact</h4>
               <p className="text-sm text-gray-400">
                 0860 562 874<br/>
                 city_services@joburg.org.za
               </p>
            </div>
          </div>
          <div className="border-t border-gray-800 pt-8 text-center md:text-left flex flex-col md:flex-row justify-between items-center">
             <div className="flex items-center space-x-2 mb-4 md:mb-0">
                <span className="text-sm font-light">© 2024 City of Johannesburg</span>
             </div>
             <p className="text-xs text-gray-600">Powered by JoziConnect AI</p>
          </div>
        </div>
      </footer>
);

const App = () => {
  const [userType, setUserType] = useState<'admin' | 'client' | 'guest' | null>(null);
  const [user, setUser] = useState<any>(null);
  const [view, setView] = useState('home');
  const [complaints, setComplaints] = useState<Complaint[]>(INITIAL_COMPLAINTS);
  const [successReference, setSuccessReference] = useState<string | null>(null);
  
  // Complaint Form State
  const [description, setDescription] = useState('');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [aiData, setAiData] = useState<any>(null);
  const [image, setImage] = useState<string | null>(null);

  // Auth State Listener
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, (currentUser) => {
       if (currentUser) {
         // Auto-detect admin based on email
         if (currentUser.email === 'manager@joburg.org.za') {
            setUserType('admin');
            setView('admin_dashboard');
         } else {
            setUserType('client');
            // If we are currently at a view that requires login, stay there, otherwise go home
         }
         setUser(currentUser);
       }
    });
    return () => unsubscribe();
  }, []);

  const handleLoginSuccess = (userObj: any, type: 'admin' | 'client') => {
    setUser(userObj);
    setUserType(type);
    if (type === 'admin') setView('admin_dashboard');
    else setView('home');
  };

  const handleGuestLogin = () => {
    setUser({ uid: 'guest', email: 'guest@joburg.org.za' });
    setUserType('guest');
    setView('home');
  };

  const handleLogout = async () => {
    if (userType !== 'guest') {
      await signOut(auth);
    }
    setUserType(null);
    setUser(null);
    setView('home');
    setSuccessReference(null);
  };

  const handleUpdateComplaint = (id: string, updates: Partial<Complaint>) => {
    setComplaints(prev => prev.map(c => c.id === id ? { ...c, ...updates } : c));
  };

  // Debounced AI Analysis
  useEffect(() => {
    const timer = setTimeout(async () => {
      if (description.length > 10 && !aiData) {
        setIsAnalyzing(true);
        try {
          const ai = new GoogleGenAI({ apiKey: process.env.API_KEY });
          const prompt = `Analyze this municipal complaint. Return ONLY JSON.
          Text: "${description}"
          Fields: 
          - category: (WATER, POWER, ROADS, WASTE, PARKS, OTHER)
          - region: (A, B, C, D, E, F, G) - infer from suburb if mentioned, else guess F
          - urgency: (1-5)
          - summary: (Short 6 word summary)
          - sentiment: (Neutral, Frustrated, Urgent)
          `;
          
          const result = await ai.models.generateContent({
             model: 'gemini-2.5-flash',
             contents: prompt,
             config: { responseMimeType: 'application/json' }
          });
          
          const text = result.text;
          const data = JSON.parse(text);
          setAiData(data);
        } catch (error) {
          console.error("AI Analysis failed", error);
        } finally {
          setIsAnalyzing(false);
        }
      }
    }, 1500);

    return () => clearTimeout(timer);
  }, [description]);

  const handleSubmit = () => {
    if (!description) return;

    const newRef = `JHB-2023-${(complaints.length + 1).toString().padStart(3, '0')}`;

    const newComplaint: Complaint = {
      id: Math.random().toString(36).substr(2, 9),
      reference: newRef,
      description,
      category: aiData?.category || 'OTHER',
      region: aiData?.region || 'F',
      suburb: 'Unknown',
      urgency: aiData?.urgency || 3,
      status: 'Pending',
      timestamp: new Date(),
      sentiment: aiData?.sentiment || 'Neutral',
      aiAnalysis: aiData?.summary,
      image: image || undefined,
      userId: user?.uid,
      adminNotes: []
    };

    setComplaints([newComplaint, ...complaints]);
    
    // Clear Form
    setDescription('');
    setAiData(null);
    setImage(null);

    // Show Success Modal
    setSuccessReference(newRef);
  };

  // Main Render Switch
  const renderContent = () => {
    if (!userType) {
      return <LoginPage onLoginSuccess={handleLoginSuccess} onGuestLogin={handleGuestLogin} />;
    }

    switch(view) {
      case 'admin_dashboard':
        return <AdminPortal complaints={complaints} adminView="dashboard" onUpdateComplaint={handleUpdateComplaint} />;
      case 'admin_reports':
        return <AdminPortal complaints={complaints} adminView="reports" onUpdateComplaint={handleUpdateComplaint} />;
      case 'track':
        return <TrackRequest complaints={complaints} />;
      case 'history':
        return <HistoryPage complaints={complaints} userId={user?.uid} />;
      case 'home':
      default:
        // Client/Guest Home View
        return (
          <>
            <LandingHero onStart={() => document.getElementById('complaint-form')?.scrollIntoView({ behavior: 'smooth'})} />
            <div id="complaint-form" className="container mx-auto px-4 -mt-20 relative z-20">
               <ComplaintForm 
                 onSubmit={handleSubmit}
                 isAnalyzing={isAnalyzing}
                 aiData={aiData}
                 setAiData={setAiData}
                 description={description}
                 setDescription={setDescription}
                 image={image}
                 setImage={setImage}
                 userType={userType}
               />
            </div>
            {/* Overlay Success Modal on top of home view if successReference exists */}
            {successReference && (
              <SubmissionSuccessModal 
                reference={successReference}
                onClose={() => setSuccessReference(null)}
                onTrack={() => {
                  setSuccessReference(null);
                  setView('track');
                }}
              />
            )}
          </>
        );
    }
  };

  return (
    <div className="min-h-screen flex flex-col font-sans bg-gray-50">
      {/* Show Header only if logged in */}
      {userType && <Header view={view} setView={setView} userType={userType} onLogout={handleLogout} />}
      
      <main className="flex-grow">
        {renderContent()}
      </main>

      {userType && <Footer />}
      {userType && <ChatBot />}
    </div>
  );
};

const root = createRoot(document.getElementById('root')!);
root.render(<App />);