"use client";
import React, { useState, useEffect } from "react";
import { useAccount, useReadContract, useSendTransaction, useBlockNumber, useBalance } from "@starknet-react/core";
import { Abi } from "starknet";
import dynamic from 'next/dynamic';
import ABI_JSON from "../public/abi.json"; 

const WalletBar = dynamic(() => import("./components/WalletBar"), {
  ssr: false
});

export default function Home() {
  const contractAddress = "0x6163986b62d9cbb4a4e81142cc1b9cad6d0d33b7f1af15bcd43746781e237a3";
  const { address: userAddress } = useAccount();
  const [amount, setAmount] = useState<number>(1);
  const [txLog, setTxLog] = useState<{hash: string, type: string}[]>([]);

  const { data: blockNumber } = useBlockNumber({ blockIdentifier: "latest" });
  const { data: balance } = useBalance({ address: userAddress, watch: true });

  const { data: counterData, isLoading: readLoading } = useReadContract({
    functionName: "get_counter",
    args: [],
    abi: ABI_JSON as Abi,
    address: contractAddress,
    watch: true,
  });

  const { send: increment, data: incData } = useSendTransaction({
    calls: [{ contractAddress, entrypoint: "increase_counter", calldata: [amount.toString()] }],
  });

  const { send: decrement, data: decData } = useSendTransaction({
    calls: [{ contractAddress, entrypoint: "decrease_counter", calldata: [amount.toString()] }],
  });

  useEffect(() => {
    const newHash = incData?.transaction_hash || decData?.transaction_hash;
    const type = incData?.transaction_hash ? "PLUS" : "MINUS";
    if (newHash && !txLog.some(log => log.hash === newHash)) {
      setTxLog(prev => [{hash: newHash, type}, ...prev].slice(0, 5)); // Show up to 5 for long log
    }
  }, [incData, decData]);

  const FallingToken = ({ type, style }: { type: string, style: React.CSSProperties }) => {
    const tokenOpacity = userAddress ? 1 : 0.2;
    if (type === "BTC") return (
      <div className="absolute animate-fall z-0" style={{ ...style, opacity: tokenOpacity }}>
        <div className="w-10 h-10 bg-[#F7931A] border-2 border-yellow-200 rounded-full flex items-center justify-center shadow-lg">
            <span className="text-white font-black text-xl">₿</span>
        </div>
      </div>
    );
    if (type === "ETH") return (
      <div className="absolute animate-fall z-0" style={{ ...style, opacity: tokenOpacity }}>
        <div className="w-10 h-10 flex items-center justify-center">
            <svg width="32" height="32" viewBox="0 0 256 417"><path fill="#343434" d="M127.961 0l-2.795 9.5v275.668l2.795 2.79 127.962-75.638z"/><path fill="#8C8C8C" d="M127.962 0L0 212.32l127.962 75.638V127.14z"/><path fill="#3C3C3B" d="M127.961 312.187l-1.575 1.92V417l1.575-4.606 128.038-180.32z"/><path fill="#8C8C8C" d="M127.962 417V312.187L0 232.074z"/><path fill="#141414" d="M127.961 287.958l127.96-75.637-127.96-58.162z"/><path fill="#393939" d="M0 212.32l127.96 75.638v-133.8z"/></svg>
        </div>
      </div>
    );
    if (type === "STRK") return (
      <div className="absolute animate-fall z-0" style={{ ...style, opacity: tokenOpacity }}>
         <div className="w-10 h-10 bg-[#0C0F1E] border-2 border-[#EC7E49] flex items-center justify-center shadow-lg" style={{ clipPath: "polygon(25% 0%, 75% 0%, 100% 50%, 75% 100%, 25% 100%, 0% 50%)" }}>
            <svg width="22" height="22" viewBox="0 0 45 42"><path d="M22.5 0L27.9 14.1H42.9L30.9 22.8L35.4 36.9L22.5 28.2L9.6 36.9L14.1 22.8L2.1 14.1H17.1L22.5 0Z" fill="#EC7E49"/></svg>
        </div>
      </div>
    );
    return null;
  };

  return (
    <main className="relative overflow-hidden flex min-h-screen flex-col items-center bg-gradient-to-br from-[#0C0F1E] via-[#1B2135] to-[#0C0F1E] font-sans">
      
      <style dangerouslySetInnerHTML={{ __html: `
        @keyframes marquee { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        @keyframes fall { 0% { transform: translateY(-20vh) rotate(0deg); opacity: 0; } 10% { opacity: 1; } 90% { opacity: 1; } 100% { transform: translateY(120vh) rotate(360deg); opacity: 0; } }
        @keyframes tri-glow { 0% { box-shadow: 0 0 10px #EC7E49; } 50% { box-shadow: 0 0 40px #EC7E49; } 100% { box-shadow: 0 0 10px #EC7E49; } }
        @keyframes clout-pulse { 0% { box-shadow: 0 0 5px #22d3ee; } 50% { box-shadow: 0 0 20px #22d3ee; } 100% { box-shadow: 0 0 5px #22d3ee; } }
        .animate-marquee { animation: marquee 30s linear infinite; display: flex; width: max-content; }
        .animate-fall { animation: fall 15s linear infinite; }
        .animate-triangle-glow { animation: tri-glow 3s infinite ease-in-out; }
        .clout-glow { animation: clout-pulse 2s infinite ease-in-out; }
      `}} />

      {/* --- SIDE TOKENS --- */}
      <div className="absolute inset-0 pointer-events-none z-0">
        {["BTC", "ETH", "STRK"].map((type, i) => (
          [...Array(4)].map((_, j) => {
            const side = Math.random() > 0.5 ? (Math.random() * 20) : (80 + Math.random() * 20);
            return <FallingToken key={`${i}-${j}`} type={type} style={{ left: `${side}%`, animationDelay: `${Math.random() * 15}s` }} />;
          })
        ))}
      </div>

      {/* --- TOP BAR --- */}
      <div className="w-full bg-[#0C0F1E]/95 backdrop-blur-md border-b border-white/10 py-3 px-6 z-40 flex justify-between items-center shadow-2xl">
        <div className="flex items-center gap-2 min-w-[180px]">
          <div className="w-2 h-2 rounded-full animate-ping bg-emerald-400"></div>
          <span className="text-[10px] font-black uppercase text-emerald-400">Node: Active</span>
        </div>
        <div className="flex items-center gap-3 bg-white/5 px-6 py-2 rounded-2xl border border-white/10 scale-110 shadow-[0_0_20px_rgba(34,211,238,0.2)]">
          <div className="bg-[#EC7E49] px-2 py-1 rounded-md text-white font-black text-[10px]">STARK</div>
          <h1 className="text-lg font-black text-cyan-400 tracking-widest uppercase">ZK Block Counter Dapp</h1>
        </div>
        <div className="scale-90 origin-right min-w-[180px] flex justify-end"><WalletBar /></div>
      </div>

      <div className="flex-1 flex flex-row items-center justify-center w-full max-w-[1400px] z-10 px-10 gap-8">
        
        {/* BIGGER HISTORY LOG */}
        <div className="hidden lg:flex flex-col gap-6 items-center">
            <div className="p-6 bg-black/60 backdrop-blur-md rounded-[2.5rem] border-2 border-cyan-400/30 shadow-2xl w-64 h-[500px] overflow-hidden flex flex-col transition-all">
              <h3 className="text-xs font-black text-cyan-400 uppercase mb-4 border-b border-cyan-400/30 pb-2 text-center tracking-widest">System History</h3>
              <div className="space-y-4 font-mono overflow-y-auto pr-2 custom-scrollbar">
                {txLog.map((log) => (
                  <div key={log.hash} className="text-[9px] bg-white/5 p-3 rounded-lg border border-white/5">
                    <p className={log.type === "PLUS" ? "text-emerald-400" : "text-[#EC7E49]"}>[{log.type}] CONFIRMED</p>
                    <p className="text-white/40 mt-1 truncate">{log.hash}</p>
                    <a href={`https://starkscan.co{log.hash}`} target="_blank" className="text-cyan-400/60 hover:text-cyan-400 underline italic mt-2 block">Explorer Link</a>
                  </div>
                ))}
              </div>
            </div>
            <div className="p-3 bg-white/5 backdrop-blur-md rounded-[2.5rem] border-2 border-[#EC7E49]/40 shadow-2xl transition-all hover:scale-110">
              <button onClick={() => decrement()} className="bg-[#EC7E49] text-white w-24 h-24 rounded-2xl border-b-8 border-[#b95d32] font-black text-2xl hover:bg-[#ff8e5a]">－</button>
            </div>
        </div>

        {/* BIGGER TRIANGLE CONSOLE */}
        <div className="relative w-[650px] h-[580px] flex items-center justify-center group">
          <div className="absolute inset-0 animate-triangle-glow" style={{ 
              clipPath: "polygon(50% 0%, 0% 100%, 100% 100%)",
              background: "linear-gradient(to bottom, rgba(236,126,73,0.4), rgba(34,211,238,0.15))",
              border: "6px solid #EC7E49",
            }} 
          />
          
          <span className="absolute -top-10 left-1/2 -translate-x-1/2 bg-[#EC7E49] text-white text-sm font-black px-6 py-1.5 rounded shadow-2xl uppercase tracking-widest">Secure</span>
          <span className="absolute bottom-6 -left-16 bg-[#0C0F1E] text-cyan-400 text-xs font-black px-4 py-1.5 rounded border border-cyan-400/50 uppercase">Decentralized</span>
          <span className="absolute bottom-6 -right-16 bg-[#0C0F1E] text-cyan-400 text-xs font-black px-4 py-1.5 rounded border border-cyan-400/50 uppercase">Transparent</span>

          <div className="z-20 flex flex-col items-center justify-center mt-28 space-y-8 text-center">
              <span className="text-xs font-black text-emerald-400 font-mono tracking-[0.5em] uppercase opacity-70">Mainframe Core</span>
              <p className="text-[10rem] leading-none font-black text-cyan-400 drop-shadow-[0_0_50px_rgba(34,211,238,0.6)]">
                {counterData?.toString() || "0"}
              </p>
            <div className="bg-white/10 rounded-3xl p-5 border-2 border-white/10 w-56 shadow-2xl backdrop-blur-sm">
               <span className="text-[10px] font-black text-white/40 block uppercase mb-1">Units</span>
               <input type="number" value={amount} onChange={(e) => setAmount(Number(e.target.value))} className="w-full bg-transparent text-4xl font-black text-white text-center outline-none" />
            </div>
            <div className="bg-cyan-400/10 px-8 py-3 rounded-full border-2 border-cyan-400/30 shadow-lg">
               <p className="text-xs font-black text-cyan-400 uppercase tracking-widest">Bal: {balance?.formatted?.slice(0, 8)} {balance?.symbol}</p>
            </div>
          </div>
        </div>

        {/* RIGHT ISLAND */}
        <div className="flex flex-col gap-10 items-center">
             <div className="flex flex-col gap-4">
                <div className="px-6 py-3 border-2 border-cyan-400 rounded-2xl bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.2)] animate-pulse"><p className="text-xs font-black text-cyan-400 uppercase italic">Cairo 2.0</p></div>
                <div className="px-6 py-3 border-2 border-cyan-400 rounded-2xl bg-cyan-400/10 shadow-[0_0_20px_rgba(34,211,238,0.2)] animate-pulse" style={{animationDelay: '1.5s'}}><p className="text-xs font-black text-cyan-400 uppercase italic">Starknet L2</p></div>
             </div>
             <div className="p-3 bg-white/5 backdrop-blur-md rounded-[2.5rem] border-2 border-cyan-400/40 shadow-2xl transition-all hover:scale-110">
               <button onClick={() => increment()} className="bg-sky-600 text-white w-24 h-24 rounded-2xl border-b-8 border-sky-800 font-black text-2xl hover:bg-sky-500 hover:shadow-cyan-400/20">＋</button>
             </div>
        </div>

      </div>

      {/* --- FOOTER --- */}
      <div className="fixed bottom-6 flex flex-col items-center gap-3 z-20">
        <div className="clout-glow px-8 py-3 bg-black/80 backdrop-blur-xl border-2 border-cyan-400/50 rounded-full flex items-center gap-4 transition-all">
          <div className="w-3 h-3 bg-cyan-400 rounded-full animate-pulse shadow-[0_0_15px_#22d3ee]"></div>
          <p className="text-sm font-black text-white uppercase tracking-[0.3em]">
            Developed by <a href="https://github.com" target="_blank" className="text-cyan-400 hover:text-white underline transition-all">fahim-zk</a>
          </p>
        </div>
      </div>
    </main>
  );
}
