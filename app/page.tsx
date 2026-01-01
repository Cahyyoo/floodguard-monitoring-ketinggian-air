"use client";

import { useEffect, useRef, useState } from "react";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/Badge";
import { motion, AnimatePresence } from "framer-motion";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
  ReferenceLine,
  ReferenceArea,
} from "recharts";

export default function DashboardPage() {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [waterLevel, setWaterLevel] = useState(0);
  const [data, setData] = useState<{ time: string; level: number }[]>([]);
  const [hasData, setHasData] = useState(false);

  const [safeMax, setSafeMax] = useState(120);
  const [warningMax, setWarningMax] = useState(160);

  const [toast, setToast] = useState<string | null>(null);
  const lastAlertRef = useRef<string | null>(null);

  const status = hasData
    ? waterLevel <= safeMax
      ? "Normal"
      : waterLevel <= warningMax
      ? "Waspada"
      : "Bahaya"
    : "Monitoring belum berjalan";

  const statusColor =
    status === "Normal"
      ? "bg-emerald-500"
      : status === "Waspada"
      ? "bg-yellow-400"
      : status === "Bahaya"
      ? "bg-red-500"
      : "bg-slate-400";

  // WebSocket untuk menerima data ESP32
  useEffect(() => {
    const ws = new WebSocket("ws://localhost:8080"); // Ganti dengan alamat ESP32/WebSocket server

    ws.onmessage = (event) => {
      try {
        const payload = JSON.parse(event.data); // { level: number }
        const next = payload.level;
        const time = new Date().toLocaleTimeString([], {
          hour: "2-digit",
          minute: "2-digit",
          second: "2-digit",
        });
        setWaterLevel(next);
        setData((d) => [...d.slice(-20), { time, level: next }]);
        setHasData(true);
      } catch (err) {
        console.error("Error parsing data:", err);
      }
    };

    ws.onopen = () => console.log("Connected to ESP32 WebSocket");
    ws.onclose = () => console.log("WebSocket closed");

    return () => ws.close();
  }, []);

  // Toast notifikasi berdasarkan status
  useEffect(() => {
    if (!hasData) return;
    if (status !== lastAlertRef.current) {
      lastAlertRef.current = status;
      if (status === "Waspada")
        setToast("⚠️ Ketinggian air memasuki status WASPADA");
      if (status === "Bahaya")
        setToast("🚨 BAHAYA! Ketinggian air melewati batas aman");
    }
  }, [status, hasData]);

  useEffect(() => {
    if (!toast) return;
    const t = setTimeout(() => setToast(null), 3000);
    return () => clearTimeout(t);
  }, [toast]);

  return (
    <div className="flex min-h-screen bg-gradient-to-b from-slate-100 to-slate-200 text-slate-900 flex-col md:flex-row">
      {/* Mobile Header */}
      <header className="md:hidden flex items-center justify-between bg-white/80 backdrop-blur-md border-b border-slate-200 px-4 py-3 shadow-sm">
        <button
          onClick={() => setSidebarOpen(true)}
          className="p-2 rounded hover:bg-slate-100 transition"
        >
          ☰
        </button>
        <h2 className="font-semibold text-lg">Monitoring Air</h2>
      </header>

      {/* Sidebar Desktop */}
      <aside className="w-64 bg-white/90 backdrop-blur-md border-r border-slate-200 p-6 hidden md:flex flex-col shadow-inner">
        <h2 className="text-xl font-bold mb-6">Monitoring Air</h2>
        <nav className="space-y-3">
          <button className="w-full text-left px-3 py-2 rounded bg-slate-100 hover:bg-slate-200 transition">
            Dashboard
          </button>
        </nav>
      </aside>

      {/* Sidebar Mobile Animated */}
      <AnimatePresence>
        {sidebarOpen && (
          <motion.div
            className="fixed inset-0 z-40 md:hidden"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
          >
            <div
              className="absolute inset-0 bg-black/30"
              onClick={() => setSidebarOpen(false)}
            />
            <motion.aside
              className="absolute left-0 top-0 h-full w-64 bg-white p-6 shadow-2xl"
              initial={{ x: -300 }}
              animate={{ x: 0 }}
              exit={{ x: -300 }}
              transition={{ type: "spring", stiffness: 300, damping: 30 }}
            >
              <h2 className="text-lg font-bold mb-6">Monitoring Air</h2>
              <nav className="space-y-3">
                <button
                  onClick={() => setSidebarOpen(false)}
                  className="w-full text-left px-3 py-2 rounded bg-slate-100 hover:bg-slate-200 transition"
                >
                  Dashboard
                </button>
              </nav>
            </motion.aside>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main Content */}
      <main className="flex-1 p-4 md:p-8 space-y-6">
        {toast && (
          <div className="fixed top-6 right-6 z-50 bg-white/90 backdrop-blur-md border border-slate-200 shadow-lg rounded px-4 py-3 text-sm animate-pulse">
            {toast}
          </div>
        )}

        <h1 className="text-2xl md:text-3xl font-bold mb-4 md:mb-6 text-slate-800">
          Dashboard Monitoring Air
        </h1>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {/* Ketinggian Air Card */}
          <Card className="bg-white/80 shadow-lg border border-slate-200 rounded-xl">
            <CardContent className="p-6 flex flex-col items-center">
              <p className="text-sm text-slate-500 mb-2">Ketinggian Air</p>
              <p className="text-4xl md:text-5xl font-bold text-slate-800">
                {hasData ? `${waterLevel} cm` : "–"}
              </p>
              <Badge
                className={`mt-4 px-3 py-1 rounded-full ${statusColor} text-white`}
              >
                {status}
              </Badge>
            </CardContent>
          </Card>

          {/* Grafik Realtime */}
          <Card className="bg-white/80 shadow-lg border border-slate-200 rounded-xl col-span-1 md:col-span-2">
            <CardContent className="p-4 md:p-6 h-87 md:h-105">
              <p className="text-sm text-slate-500 mb-4">
                Grafik Realtime Ketinggian Air
              </p>
              {hasData ? (
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart
                    data={data}
                    margin={{ top: 0, right: 20, left: 0, bottom: 30 }}
                  >
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis
                      dataKey="time"
                      stroke="#64748b"
                      interval={0}
                      tick={{ fontSize: 12 }}
                      angle={-30}
                      textAnchor="end"
                    />
                    <YAxis
                      stroke="#64748b"
                      unit=" cm"
                      domain={[0, Math.max(warningMax + 50, 200)]}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#ffffff",
                        border: "1px solid #e5e7eb",
                      }}
                    />

                    <ReferenceArea
                      y1={0}
                      y2={safeMax}
                      fill="#22c55e"
                      fillOpacity={0.1}
                    />
                    <ReferenceArea
                      y1={safeMax}
                      y2={warningMax}
                      fill="#eab308"
                      fillOpacity={0.1}
                    />
                    <ReferenceArea
                      y1={warningMax}
                      y2={Math.max(warningMax + 50, 200)}
                      fill="#ef4444"
                      fillOpacity={0.1}
                    />

                    <ReferenceLine
                      y={safeMax}
                      stroke="#22c55e"
                      strokeDasharray="6 6"
                      label={{
                        value: "Aman",
                        fill: "#22c55e",
                        position: "right",
                      }}
                    />
                    <ReferenceLine
                      y={warningMax}
                      stroke="#eab308"
                      strokeDasharray="6 6"
                      label={{
                        value: "Waspada",
                        fill: "#eab308",
                        position: "right",
                      }}
                    />

                    <Line
                      type="monotone"
                      dataKey="level"
                      stroke="#38bdf8"
                      strokeWidth={3}
                      dot={false}
                      isAnimationActive={true}
                    />
                  </LineChart>
                </ResponsiveContainer>
              ) : (
                <div className="flex items-center justify-center h-full text-slate-400 text-lg">
                  Belum ada data dari ESP32
                </div>
              )}
            </CardContent>
          </Card>
        </div>

        {/* Threshold Form */}
        <Card className="bg-white/80 shadow-lg border border-slate-200 rounded-xl max-w-xl">
          <CardContent className="p-6 space-y-6">
            <h2 className="text-lg font-semibold mb-1 text-slate-800">
              Pengaturan Batas Ketinggian Air
            </h2>
            <p className="text-sm text-slate-500">
              Tentukkan batas aman dan waspada untuk sistem peringatan otomatis
            </p>

            <div className="space-y-6">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">Batas Aman</p>
                  <p className="text-sm text-slate-500">Status normal</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={safeMax}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val >= warningMax) return;
                      setSafeMax(val);
                      setToast("✅ Batas aman diperbarui");
                    }}
                    className="w-28 bg-slate-100 border border-slate-300 rounded px-3 py-2 text-right"
                  />
                  <span className="text-sm text-slate-500">cm</span>
                </div>
              </div>

              <div className="flex items-center justify-between gap-4">
                <div>
                  <p className="font-medium">Batas Waspada</p>
                  <p className="text-sm text-slate-500">Mulai peringatan</p>
                </div>
                <div className="flex items-center gap-2">
                  <input
                    type="number"
                    value={warningMax}
                    onChange={(e) => {
                      const val = Number(e.target.value);
                      if (val <= safeMax) return;
                      setWarningMax(val);
                      setToast("⚠️ Batas waspada diperbarui");
                    }}
                    className="w-28 bg-slate-100 border border-slate-300 rounded px-3 py-2 text-right"
                  />
                  <span className="text-sm text-slate-500">cm</span>
                </div>
              </div>

              <div className="rounded bg-slate-100 p-3 text-sm text-slate-600">
                ⚠️ Pastikan nilai <strong>Batas Waspada</strong> lebih besar
                dari <strong>Batas Aman</strong> agar sistem bekerja dengan
                benar.
              </div>
            </div>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
