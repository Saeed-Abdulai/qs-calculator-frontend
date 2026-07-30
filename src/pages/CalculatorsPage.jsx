import { useEffect, useState } from "react";
import { getMaterialsConfig } from "../api/client";
import { tradeDefinitions, resolveOptions } from "../config/tradeFields";
import TradeCalculatorForm from "../components/TradeCalculatorForm";

export default function CalculatorsPage() {
  const [materialsConfig, setMaterialsConfig] = useState(null);
  const [activeTrade, setActiveTrade] = useState(tradeDefinitions[0].trade);
  const [loadError, setLoadError] = useState(null);

  useEffect(() => {
    getMaterialsConfig()
      .then(setMaterialsConfig)
      .catch(() => setLoadError("Could not reach the backend API. Is it running?"));
  }, []);

  if (loadError) {
    return (
      <div className="bg-red-50 border border-red-200 text-red-700 rounded-lg p-4 text-sm">
        {loadError}
      </div>
    );
  }

  if (!materialsConfig) {
    return <p className="text-gray-500 text-sm">Loading material options...</p>;
  }

  const active = tradeDefinitions.find((t) => t.trade === activeTrade);
  const resolvedFields = active.fields.map((f) =>
    f.type === "select" ? { ...f, options: resolveOptions(materialsConfig, f.optionsKey) } : f
  );

  return (
    <div className="flex flex-col lg:flex-row gap-6">
      <nav className="lg:w-56 flex lg:flex-col gap-2 overflow-x-auto lg:overflow-visible">
        {tradeDefinitions.map((t) => (
          <button
            key={t.trade}
            onClick={() => setActiveTrade(t.trade)}
            className={`text-left text-sm font-medium px-3 py-2 rounded-lg whitespace-nowrap transition ${
              activeTrade === t.trade
                ? "bg-brand-600 text-white"
                : "bg-white text-gray-600 border border-gray-200 hover:bg-gray-50"
            }`}
          >
            {t.title}
          </button>
        ))}
      </nav>

      <div className="flex-1">
        <TradeCalculatorForm trade={active.trade} title={active.title} fields={resolvedFields} />
      </div>
    </div>
  );
}
