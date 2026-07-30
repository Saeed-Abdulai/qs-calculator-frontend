import { useState } from "react";
import { BoqProvider, useBoq } from "./context/BoqContext";
import CalculatorsPage from "./pages/CalculatorsPage";
import BoqPage from "./pages/BoqPage";

function AppShell() {
  const [tab, setTab] = useState("calculators");
  const { items } = useBoq();

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white border-b border-gray-200">
        <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-gray-900">QS Materials Calculator</h1>
            <p className="text-xs text-gray-500">Automated quantity take-off & BOQ costing</p>
          </div>
          <nav className="flex gap-2">
            <button
              onClick={() => setTab("calculators")}
              className={`text-sm font-medium px-4 py-2 rounded-lg transition ${
                tab === "calculators" ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              Calculators
            </button>
            <button
              onClick={() => setTab("boq")}
              className={`text-sm font-medium px-4 py-2 rounded-lg transition relative ${
                tab === "boq" ? "bg-brand-600 text-white" : "text-gray-600 hover:bg-gray-100"
              }`}
            >
              BOQ
              {items.length > 0 && (
                <span className="ml-2 inline-flex items-center justify-center bg-white text-brand-700 text-xs font-bold rounded-full w-5 h-5">
                  {items.length}
                </span>
              )}
            </button>
          </nav>
        </div>
      </header>

      <main className="max-w-6xl mx-auto px-4 py-8">
        {tab === "calculators" ? <CalculatorsPage /> : <BoqPage />}
      </main>
    </div>
  );
}

export default function App() {
  return (
    <BoqProvider>
      <AppShell />
    </BoqProvider>
  );
}
