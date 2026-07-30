import { useState } from "react";
import { useBoq } from "../context/BoqContext";
import { compileBoq, saveProject, exportPdf, exportExcel, saveRate } from "../api/client";

export default function BoqPage() {
  const { items, removeItem, updateQuantity, clearItems } = useBoq();
  const [rates, setRates] = useState({}); // keyed by `${material}|${unit}` -> unitCost
  const [compiled, setCompiled] = useState(null);
  const [projectName, setProjectName] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState(null);

  const rateKey = (material, unit) => `${material}|${unit}`;

  const handleRateChange = (material, unit, value) => {
    setRates((prev) => ({ ...prev, [rateKey(material, unit)]: value }));
  };

  const handleCompile = async () => {
    setLoading(true);
    setMessage(null);
    try {
      // Group identical material+unit combos and sum quantities first
      const grouped = {};
      items.forEach((i) => {
        const key = rateKey(i.material, i.unit);
        if (!grouped[key]) grouped[key] = { material: i.material, unit: i.unit, quantity: 0 };
        grouped[key].quantity += Number(i.quantity);
      });

      // Push manually entered rates to the backend rate book before compiling
      const savePromises = Object.entries(rates).map(async ([key, unitCost]) => {
        if (unitCost === undefined || unitCost === "") return;
        const [material, unit] = key.split("|");
        return saveRate({ material, unit, unitCost: parseFloat(unitCost) });
      });
      await Promise.all(savePromises);

      const result = await compileBoq(Object.values(grouped));
      setCompiled(result);
    } catch (err) {
      setMessage({ type: "error", text: "Failed to compile BOQ" });
    } finally {
      setLoading(false);
    }
  };

  const handleSaveProject = async () => {
    if (!compiled || !projectName) {
      setMessage({ type: "error", text: "Enter a project name and compile costs first" });
      return;
    }
    try {
      await saveProject({ name: projectName, items: compiled.items, total: compiled.total });
      setMessage({ type: "success", text: "Project saved" });
    } catch {
      setMessage({ type: "error", text: "Failed to save project" });
    }
  };

  const downloadBlob = (blob, filename) => {
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    window.URL.revokeObjectURL(url);
  };

  const handleExport = async (format) => {
    if (!compiled) {
      setMessage({ type: "error", text: "Compile costs before exporting" });
      return;
    }
    const name = projectName || "Project_BOQ";
    const payload = { name, items: compiled.items, total: compiled.total };
    try {
      const blob = format === "pdf" ? await exportPdf(payload) : await exportExcel(payload);
      downloadBlob(blob, `${name.replace(/\s+/g, "_")}_BOQ.${format === "pdf" ? "pdf" : "xlsx"}`);
    } catch {
      setMessage({ type: "error", text: "Export failed" });
    }
  };

  // Distinct material/unit combos currently in the BOQ, for the rate entry table
  const distinctMaterials = Array.from(
    new Map(items.map((i) => [rateKey(i.material, i.unit), i])).values()
  );

  return (
    <div className="space-y-6">
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-semibold text-gray-800">Bill of Quantities</h2>
          {items.length > 0 && (
            <button onClick={clearItems} className="text-xs text-red-600 hover:underline">
              Clear all
            </button>
          )}
        </div>

        {items.length === 0 ? (
          <p className="text-sm text-gray-500">
            No items yet. Go to Calculators, run a trade calculation, and click "Add to BOQ".
          </p>
        ) : (
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-2 font-medium">Trade</th>
                <th className="py-2 font-medium">Material</th>
                <th className="py-2 font-medium">Unit</th>
                <th className="py-2 font-medium text-right">Quantity</th>
                <th className="py-2 font-medium"></th>
              </tr>
            </thead>
            <tbody>
              {items.map((i) => (
                <tr key={i.id} className="border-b border-gray-50">
                  <td className="py-1.5 capitalize text-gray-500">{i.trade}</td>
                  <td className="py-1.5">{i.material}</td>
                  <td className="py-1.5">{i.unit}</td>
                  <td className="py-1.5 text-right">
                    <input
                      type="number"
                      value={i.quantity}
                      onChange={(e) => updateQuantity(i.id, parseFloat(e.target.value) || 0)}
                      className="w-24 text-right border border-gray-200 rounded px-2 py-1"
                    />
                  </td>
                  <td className="py-1.5 text-right">
                    <button onClick={() => removeItem(i.id)} className="text-xs text-red-500 hover:underline">
                      Remove
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {distinctMaterials.length > 0 && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-1">Enter Unit Costs</h2>
          <p className="text-sm text-gray-500 mb-4">
            Enter the unit cost (GHS) for each material to calculate the total project cost.
          </p>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-2 font-medium">Material</th>
                <th className="py-2 font-medium">Unit</th>
                <th className="py-2 font-medium text-right">Unit Cost (GHS)</th>
              </tr>
            </thead>
            <tbody>
              {distinctMaterials.map((i) => (
                <tr key={rateKey(i.material, i.unit)} className="border-b border-gray-50">
                  <td className="py-1.5">{i.material}</td>
                  <td className="py-1.5">{i.unit}</td>
                  <td className="py-1.5 text-right">
                    <input
                      type="number"
                      step="any"
                      placeholder="0.00"
                      value={rates[rateKey(i.material, i.unit)] ?? ""}
                      onChange={(e) => handleRateChange(i.material, i.unit, e.target.value)}
                      className="w-28 text-right border border-gray-200 rounded px-2 py-1"
                    />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>

          <button
            onClick={handleCompile}
            disabled={loading}
            className="mt-4 bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Compiling..." : "Compile Costs"}
          </button>
        </div>
      )}

      {compiled && (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-800 mb-4">Costed BOQ</h2>
          <table className="w-full text-sm mb-4">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-2 font-medium">Material</th>
                <th className="py-2 font-medium">Unit</th>
                <th className="py-2 font-medium text-right">Qty</th>
                <th className="py-2 font-medium text-right">Unit Cost</th>
                <th className="py-2 font-medium text-right">Amount</th>
              </tr>
            </thead>
            <tbody>
              {compiled.items.map((i, idx) => (
                <tr key={idx} className="border-b border-gray-50">
                  <td className="py-1.5">{i.material}</td>
                  <td className="py-1.5">{i.unit}</td>
                  <td className="py-1.5 text-right">{i.quantity}</td>
                  <td className="py-1.5 text-right">{i.unitCost.toFixed(2)}</td>
                  <td className="py-1.5 text-right font-medium">{i.amount.toFixed(2)}</td>
                </tr>
              ))}
            </tbody>
          </table>
          <div className="flex justify-end text-base font-semibold text-gray-800 border-t border-gray-100 pt-3">
            Total: GHS {compiled.total.toFixed(2)}
          </div>

          <div className="flex flex-wrap items-center gap-3 mt-5 border-t border-gray-100 pt-5">
            <input
              type="text"
              placeholder="Project name"
              value={projectName}
              onChange={(e) => setProjectName(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm flex-1 min-w-[180px]"
            />
            <button
              onClick={handleSaveProject}
              className="bg-gray-800 hover:bg-gray-900 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Save Project
            </button>
            <button
              onClick={() => handleExport("pdf")}
              className="bg-red-600 hover:bg-red-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Export PDF
            </button>
            <button
              onClick={() => handleExport("excel")}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              Export Excel
            </button>
          </div>
        </div>
      )}

      {message && (
        <p className={`text-sm ${message.type === "error" ? "text-red-600" : "text-green-600"}`}>
          {message.text}
        </p>
      )}
    </div>
  );
}
