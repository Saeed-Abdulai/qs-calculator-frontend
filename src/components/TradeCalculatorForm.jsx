import { useState } from "react";
import { calculateTrade } from "../api/client";
import { useBoq } from "../context/BoqContext";

/**
 * Generic form renderer for any trade calculator.
 *
 * @param {Object} props
 * @param {string} props.trade - trade key, e.g. "concrete"
 * @param {string} props.title
 * @param {Array} props.fields - [{ name, label, type: 'number'|'select', options?, step?, placeholder? }]
 */
export default function TradeCalculatorForm({ trade, title, fields }) {
  const [values, setValues] = useState({});
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);
  const { addLineItems } = useBoq();

  const handleChange = (name, value) => {
    setValues((prev) => ({ ...prev, [name]: value }));
  };

  const handleCalculate = async (e) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    try {
      const payload = {};
      fields.forEach((f) => {
        if (values[f.name] === undefined || values[f.name] === "") return;
        payload[f.name] = f.type === "number" ? parseFloat(values[f.name]) : values[f.name];
      });
      const data = await calculateTrade(trade, payload);
      setResult(data);
    } catch (err) {
      setError(err.response?.data?.error || "Calculation failed");
      setResult(null);
    } finally {
      setLoading(false);
    }
  };

  const handleAddToBoq = () => {
    if (result?.lineItems) {
      addLineItems(trade, result.lineItems);
    }
  };

  return (
    <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
      <h2 className="text-lg font-semibold text-gray-800 mb-4">{title}</h2>

      <form onSubmit={handleCalculate} className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {fields.map((f) => (
          <div key={f.name} className="flex flex-col gap-1">
            <label className="text-sm font-medium text-gray-600">{f.label}</label>
            {f.type === "select" ? (
              <select
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={values[f.name] ?? ""}
                onChange={(e) => handleChange(f.name, e.target.value)}
                required
              >
                <option value="" disabled>
                  Select {f.label.toLowerCase()}
                </option>
                {f.options.map((opt) => (
                  <option key={opt} value={opt}>
                    {opt}
                  </option>
                ))}
              </select>
            ) : (
              <input
                type="number"
                step={f.step ?? "any"}
                placeholder={f.placeholder ?? ""}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-brand-500"
                value={values[f.name] ?? ""}
                onChange={(e) => handleChange(f.name, e.target.value)}
                required={f.required !== false}
              />
            )}
          </div>
        ))}

        <div className="sm:col-span-2 flex gap-3 mt-2">
          <button
            type="submit"
            disabled={loading}
            className="bg-brand-600 hover:bg-brand-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition disabled:opacity-50"
          >
            {loading ? "Calculating..." : "Calculate"}
          </button>
          {result && (
            <button
              type="button"
              onClick={handleAddToBoq}
              className="bg-green-600 hover:bg-green-700 text-white text-sm font-medium px-4 py-2 rounded-lg transition"
            >
              + Add to BOQ
            </button>
          )}
        </div>
      </form>

      {error && <p className="text-sm text-red-600 mt-4">{error}</p>}

      {result && (
        <div className="mt-5 border-t border-gray-100 pt-4">
          <h3 className="text-sm font-semibold text-gray-700 mb-2">Results</h3>
          <table className="w-full text-sm">
            <thead>
              <tr className="text-left text-gray-500 border-b border-gray-100">
                <th className="py-1 font-medium">Material</th>
                <th className="py-1 font-medium">Unit</th>
                <th className="py-1 font-medium text-right">Quantity</th>
              </tr>
            </thead>
            <tbody>
              {result.lineItems.map((li, idx) => (
                <tr key={idx} className="border-b border-gray-50">
                  <td className="py-1.5">{li.material}</td>
                  <td className="py-1.5">{li.unit}</td>
                  <td className="py-1.5 text-right">{li.quantity}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
