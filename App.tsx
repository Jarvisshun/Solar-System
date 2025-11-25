import React, { useState, useEffect, useRef } from 'react';
import HologramCanvas from './components/Hologram';
import { SystemState, LogEntry, DiagnosticData, Language } from './types';
import Scanner from './components/Scanner';
import HandController from './components/HandController';
import { ArcReactor } from './components/ArcReactor';
import { getJarvisAnalysis } from './services/jarvisService';
import { 
  Scan, 
  Printer, 
  Activity, 
  Cpu, 
  Zap, 
  AlertTriangle,
  RotateCcw,
  Terminal,
  Globe,
  Hand,
  Maximize,
  Move
} from 'lucide-react';

const TRANSLATIONS = {
  en: {
    title: "J.A.R.V.I.S.",
    scanBtn: "INITIATE SCAN",
    rotateBtn: "ROTATE",
    diagnoseBtn: "DIAGNOSE",
    fabricateBtn: "SIMULATE",
    resetBtn: "SYSTEM RESET",
    cmdDeck: "COMMAND DECK",
    integrity: "INTEGRITY CHECK",
    structural: "STRUCTURAL",
    energy: "ENERGY CORE",
    status: "SYSTEM STATUS",
    logs: "SYSTEM LOG",
    online: "ONLINE",
    standingBy: "Standing by. Initializing holographic subsystems.",
    kernelLoaded: "J.A.R.V.I.S. Kernel Loaded",
    driversInit: "Holographic drivers initialized",
    secure: "Connection to Stark Industries Server: SECURE",
    visualReceptors: "Initializing visual receptors...",
    scanInstruction: "Activating optical scanners. Please present the target.",
    pointCloud: "Point cloud acquired. Generating stellar mesh...",
    modelRendered: "Solar system model rendered. Interactive mode engaged.",
    fabricationStart: "Simulation sequence initiated. Calculating orbital trajectories.",
    fabricationComplete: "Simulation complete. Data synchronized.",
    artifactReady: "The system simulation is stable, sir.",
    reset: "System reset. Ready for new project.",
    cleared: "Workspace cleared.",
    executing: "Executing",
    layer: "Processing phase",
    complete: "COMPLETE",
    footer: "Stark Industries Confidential Prototype // Level 10 Clearance Required",
    gestureActive: "GESTURE CONTROL ENGAGED",
    gestureGuide: "GESTURE GUIDE",
    rotateDesc: "1 HAND PINCH + DRAG",
    zoomDesc: "2 HANDS PINCH + STRETCH",
    idleDesc: "RELEASE TO IDLE"
  },
  zh: {
    title: "贾维斯",
    scanBtn: "启动扫描",
    rotateBtn: "旋转视角",
    diagnoseBtn: "系统诊断",
    fabricateBtn: "模拟运行",
    resetBtn: "系统重置",
    cmdDeck: "指挥台",
    integrity: "完整性检查",
    structural: "结构",
    energy: "核心能量",
    status: "系统状态",
    logs: "系统日志",
    online: "在线",
    standingBy: "待命。正在初始化全息子系统。",
    kernelLoaded: "贾维斯 内核已加载",
    driversInit: "全息驱动程序已初始化",
    secure: "斯塔克工业服务器连接：安全",
    visualReceptors: "正在初始化视觉传感器...",
    scanInstruction: "激活光学扫描仪。请展示目标。",
    pointCloud: "点云已获取。正在生成星系网格...",
    modelRendered: "太阳系模型已渲染。交互模式已启用。",
    fabricationStart: "模拟序列已启动。正在计算轨道轨迹。",
    fabricationComplete: "模拟完成。数据已同步。",
    artifactReady: "系统模拟稳定，先生。",
    reset: "系统重置。准备新项目。",
    cleared: "工作区已清除。",
    executing: "正在执行",
    layer: "处理阶段",
    complete: "完成",
    footer: "斯塔克工业机密原型 // 需要10级权限",
    gestureActive: "手势控制已激活",
    gestureGuide: "手势操作指南",
    rotateDesc: "单手捏合 + 拖动 (旋转)",
    zoomDesc: "双手捏合 + 拉伸 (缩放)",
    idleDesc: "松开手指以待机"
  }
};

export default function App() {
  const [state, setState] = useState<SystemState>(SystemState.IDLE);
  const [language, setLanguage] = useState<Language>('en');
  const [printProgress, setPrintProgress] = useState(0);
  const [logs, setLogs] = useState<LogEntry[]>([]);
  const [jarvisText, setJarvisText] = useState(TRANSLATIONS['en'].standingBy);
  const [diagnostics, setDiagnostics] = useState<DiagnosticData>({
    integrity: 98,
    energy: 100,
    cpu: 12,
    status: 'OPTIMAL'
  });

  // Rotation & Scale State for Gesture Control
  const [rotation, setRotation] = useState({ x: 0, y: 0 });
  const [scale, setScale] = useState(1);
  const [gestureMode, setGestureMode] = useState<'IDLE' | 'ROTATE' | 'ZOOM'>('IDLE');

  const t = TRANSLATIONS[language];
  const logsEndRef = useRef<HTMLDivElement>(null);

  const toggleLanguage = () => {
    const newLang = language === 'en' ? 'zh' : 'en';
    setLanguage(newLang);
    setJarvisText(newLang === 'zh' ? "语言协议已更新：中文。" : "Language protocol updated: English.");
  };

  const addLog = (message: string, type: LogEntry['type'] = 'info') => {
    const newLog: LogEntry = {
      id: Math.random().toString(36).substr(2, 9),
      timestamp: new Date().toLocaleTimeString('en-US', { hour12: false }),
      message,
      type
    };
    setLogs(prev => [...prev.slice(-15), newLog]);
  };

  useEffect(() => {
    logsEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [logs]);

  useEffect(() => {
    addLog(t.kernelLoaded, 'success');
    setTimeout(() => addLog(t.driversInit, 'info'), 500);
    setTimeout(() => addLog(t.secure, 'success'), 1200);
  }, []);

  const handleScanStart = () => {
    setState(SystemState.SCANNING);
    addLog(t.visualReceptors, 'info');
    setJarvisText(t.scanInstruction);
  };

  const handleScanComplete = async () => {
    setState(SystemState.ANALYZING);
    addLog(t.pointCloud, 'success');
    
    const context = language === 'zh' 
      ? "用户刚刚扫描了一个空间区域。我们现在正在加载太阳系的详细模型进行测试。" 
      : "User just scanned a spatial region. We are now loading a detailed model of the Solar System for testing.";
      
    const text = await getJarvisAnalysis(context, language);
    setJarvisText(text);
    
    setTimeout(() => {
        setState(SystemState.DESIGN);
        addLog(t.modelRendered, 'info');
        setDiagnostics(prev => ({ ...prev, cpu: 45, status: 'EDITING' }));
    }, 1500);
  };

  const handleDesignAction = async (action: string) => {
    addLog(`${t.executing}: ${action.toUpperCase()}`, 'info');
    
    const context = language === 'zh'
        ? `用户正在太阳系模型上执行 ${action} 操作。`
        : `User is performing ${action} on the Solar System model.`;

    const text = await getJarvisAnalysis(context, language);
    setJarvisText(text);
    
    if (action === 'analyze') {
       setDiagnostics(prev => ({
           integrity: Math.floor(Math.random() * 20) + 80,
           energy: Math.floor(Math.random() * 30) + 70,
           cpu: Math.floor(Math.random() * 40) + 30,
           status: 'ANALYZING'
       }));
    }
  };

  const handleGestureUpdate = (data: { rotationDelta: {x: number, y: number}, scaleDelta: number, mode: 'IDLE' | 'ROTATE' | 'ZOOM' }) => {
    setGestureMode(data.mode);
    
    if (data.mode === 'ROTATE') {
        // Invert X for natural feel
        setRotation(prev => ({
            x: prev.x - data.rotationDelta.x * 0.5, 
            y: prev.y + data.rotationDelta.y * 0.5
        }));
    } else if (data.mode === 'ZOOM') {
        setScale(prev => {
            const newScale = prev + data.scaleDelta * 0.5;
            return Math.max(0.2, Math.min(newScale, 3)); // Clamp scale
        });
    }
  };

  const handlePrint = async () => {
    setState(SystemState.PRINTING);
    addLog(t.fabricationStart, 'warning');
    setJarvisText(language === 'zh' ? "模拟开始。正在计算行星轨迹..." : "Simulation started. Calculating planetary trajectories...");
    
    let progress = 0;
    const interval = setInterval(() => {
      progress += 1;
      setPrintProgress(progress);
      setDiagnostics(prev => ({ ...prev, energy: 100 - (progress * 0.5), cpu: 80 + (Math.random() * 10) }));
      
      if (progress % 20 === 0) {
          addLog(`${t.layer} ${progress}%`, 'info');
      }

      if (progress >= 100) {
        clearInterval(interval);
        setState(SystemState.COMPLETE);
        addLog(t.fabricationComplete, 'success');
        setJarvisText(t.artifactReady);
        setDiagnostics(prev => ({ ...prev, energy: 100, cpu: 10, status: 'READY' }));
      }
    }, 100);
  };

  const handleReset = () => {
    setState(SystemState.IDLE);
    setPrintProgress(0);
    setRotation({ x: 0, y: 0 });
    setScale(1);
    setJarvisText(t.reset);
    addLog(t.cleared, 'warning');
  };

  return (
    <div className="relative w-screen h-screen overflow-hidden bg-black text-cyan-500 font-sans select-none">
      {/* Background Grid */}
      <div className="absolute inset-0 bg-grid-pattern opacity-10 pointer-events-none" />
      
      {/* 3D Viewport */}
      <div className="absolute inset-0 z-0">
        <HologramCanvas systemState={state} printProgress={printProgress} rotation={rotation} scale={scale} />
      </div>

      {/* Conditional Modules */}
      {state === SystemState.SCANNING && <Scanner onScanComplete={handleScanComplete} language={language} />}
      
      {/* --- HUD INTERFACE --- */}
      
      {/* Top Bar - Glassmorphism */}
      <div className="absolute top-4 left-4 right-4 h-16 flex items-center justify-between px-6 bg-black/40 backdrop-blur-xl border border-white/10 rounded-2xl z-20 shadow-lg">
        <div className="flex items-center gap-4">
          <ArcReactor className="w-8 h-8 scale-75" />
          <h1 className="text-xl font-bold tracking-[0.2em] text-white/90 hologram-text">{t.title}</h1>
        </div>
        <div className="flex gap-6 text-xs font-mono opacity-80 items-center text-cyan-200">
            {gestureMode !== 'IDLE' && (
                <span className="flex items-center gap-2 text-yellow-400 animate-pulse bg-yellow-400/10 px-3 py-1 rounded-full border border-yellow-400/30">
                    <Hand size={14} /> {gestureMode === 'ROTATE' ? 'ROTATION LINKED' : 'SCALE LINKED'}
                </span>
            )}
            <button 
                onClick={toggleLanguage}
                className="flex items-center gap-2 px-4 py-2 border border-white/10 rounded-full hover:bg-white/10 transition-colors text-white/70"
            >
                <Globe size={14} />
                {language === 'en' ? 'EN' : 'CN'}
            </button>
        </div>
      </div>

      {/* Center Top: Gesture Guide */}
      {(state === SystemState.DESIGN || state === SystemState.PRINTING || state === SystemState.COMPLETE) && (
          <div className="absolute top-24 left-1/2 transform -translate-x-1/2 flex gap-4 pointer-events-none z-10">
              <div className={`flex flex-col items-center gap-2 p-3 rounded-xl backdrop-blur-md border transition-all duration-300 ${gestureMode === 'ROTATE' ? 'bg-cyan-500/20 border-cyan-400' : 'bg-black/30 border-white/5 opacity-50'}`}>
                  <Move size={20} className="text-cyan-300" />
                  <span className="text-[10px] text-cyan-100 font-mono text-center">{t.rotateDesc}</span>
              </div>
              <div className={`flex flex-col items-center gap-2 p-3 rounded-xl backdrop-blur-md border transition-all duration-300 ${gestureMode === 'ZOOM' ? 'bg-cyan-500/20 border-cyan-400' : 'bg-black/30 border-white/5 opacity-50'}`}>
                  <Maximize size={20} className="text-cyan-300" />
                  <span className="text-[10px] text-cyan-100 font-mono text-center">{t.zoomDesc}</span>
              </div>
          </div>
      )}

      {/* Main Control Deck - Bottom Center Floating */}
      <div className="absolute bottom-8 left-1/2 transform -translate-x-1/2 w-[600px] max-w-[90vw] h-24 bg-black/60 backdrop-blur-xl border border-white/10 rounded-3xl flex items-center justify-center gap-4 px-6 z-20 shadow-[0_10px_40px_rgba(0,0,0,0.5)]">
            <button 
                onClick={handleScanStart}
                disabled={state !== SystemState.IDLE && state !== SystemState.COMPLETE}
                className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-white/10 text-cyan-400 transition-all disabled:opacity-20 disabled:cursor-not-allowed w-20"
            >
                <Scan size={24} /> 
                <span className="text-[10px] font-bold">{language === 'en' ? 'SCAN' : '扫描'}</span>
            </button>

            <div className="w-[1px] h-12 bg-white/10"></div>

            <button 
                onClick={() => handleDesignAction('analyze')}
                disabled={state !== SystemState.DESIGN}
                className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-white/10 text-cyan-400 transition-all disabled:opacity-20 disabled:cursor-not-allowed w-20"
            >
                <Activity size={24} /> 
                <span className="text-[10px] font-bold">{language === 'en' ? 'DIAG' : '诊断'}</span>
            </button>

            <button 
                onClick={handlePrint}
                disabled={state !== SystemState.DESIGN}
                className="flex flex-col items-center gap-1 p-4 rounded-2xl bg-cyan-500/20 border border-cyan-500/50 text-cyan-100 hover:bg-cyan-500/30 transition-all disabled:opacity-20 disabled:cursor-not-allowed scale-110 shadow-[0_0_15px_rgba(0,255,255,0.3)] mx-2"
            >
                <Printer size={28} /> 
                <span className="text-[10px] font-bold mt-1">{language === 'en' ? 'SIM' : '模拟'}</span>
            </button>

            <button 
                onClick={handleReset}
                className="flex flex-col items-center gap-1 p-3 rounded-xl hover:bg-white/10 text-red-400 transition-all w-20"
            >
                <RotateCcw size={24} /> 
                <span className="text-[10px] font-bold">{language === 'en' ? 'RST' : '重置'}</span>
            </button>
      </div>

      {/* Left Widget: Diagnostics */}
      <div className="hidden md:flex flex-col absolute top-32 left-8 w-64 bg-black/20 backdrop-blur-lg border border-white/5 rounded-2xl p-4 gap-4 transition-all hover:bg-black/40">
           <div className="flex justify-between items-center border-b border-white/10 pb-2">
                <span className="text-xs font-bold text-cyan-300 tracking-widest">{t.integrity}</span>
                <span className="text-[10px] text-cyan-700 font-mono">SYS.098</span>
           </div>
           
           <div className="space-y-3">
                <div className="flex items-center justify-between text-xs text-cyan-100/70">
                    <span>CPU LOAD</span>
                    <span>{diagnostics.cpu}%</span>
                </div>
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-cyan-400 transition-all duration-300" style={{ width: `${diagnostics.cpu}%` }}></div>
                </div>

                <div className="flex items-center justify-between text-xs text-cyan-100/70">
                    <span>REACTOR</span>
                    <span>{diagnostics.energy}%</span>
                </div>
                <div className="w-full h-1 bg-white/10 rounded-full overflow-hidden">
                    <div className="h-full bg-yellow-400 transition-all duration-300" style={{ width: `${diagnostics.energy}%` }}></div>
                </div>
           </div>

           <div className="mt-2 pt-2 border-t border-white/5 flex items-center justify-between">
               <span className="text-[10px] text-cyan-600">STATUS</span>
               <span className="text-sm font-mono text-cyan-300 font-bold">{diagnostics.status}</span>
           </div>
      </div>

      {/* Right Widget: J.A.R.V.I.S. Chat */}
      <div className="absolute top-32 right-8 w-80 flex flex-col gap-4">
           {/* Camera Preview Widget (Top Right) */}
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden border border-cyan-500/30 bg-black/50 shadow-lg">
                {(state === SystemState.DESIGN || state === SystemState.PRINTING || state === SystemState.COMPLETE) ? (
                    <HandController onGestureUpdate={handleGestureUpdate} language={language} />
                ) : (
                    <div className="w-full h-full flex items-center justify-center text-cyan-800 font-mono text-xs">
                        CAMERA OFFLINE
                    </div>
                )}
            </div>

            {/* AI Response Bubble */}
            <div className="bg-black/30 backdrop-blur-xl border border-white/10 rounded-2xl p-5 min-h-[120px] flex flex-col relative overflow-hidden group hover:border-cyan-500/30 transition-colors">
                <div className="absolute -right-4 -top-4 w-20 h-20 bg-cyan-500/10 rounded-full blur-2xl group-hover:bg-cyan-500/20 transition-all"></div>
                
                <h3 className="text-[10px] font-bold text-cyan-500 mb-2 uppercase tracking-widest flex items-center gap-2">
                    <div className="w-1.5 h-1.5 bg-cyan-400 rounded-full animate-pulse"></div>
                    AI ASSISTANT
                </h3>
                <p className="text-sm font-medium text-white/90 leading-relaxed font-sans">
                    "{jarvisText}"
                </p>
            </div>

            {/* Mini Logs */}
            <div className="h-32 bg-black/20 backdrop-blur-md rounded-xl border border-white/5 p-3 overflow-hidden flex flex-col">
                <div className="flex-1 overflow-y-auto space-y-1 pr-1 mask-linear-fade">
                    {logs.map((log) => (
                        <div key={log.id} className="text-[10px] font-mono flex gap-2 opacity-70 hover:opacity-100 transition-opacity">
                            <span className="text-cyan-700">{log.timestamp}</span>
                            <span className={log.type === 'error' ? 'text-red-400' : 'text-cyan-300'}>{log.message}</span>
                        </div>
                    ))}
                    <div ref={logsEndRef} />
                </div>
            </div>
      </div>

    </div>
  );
}