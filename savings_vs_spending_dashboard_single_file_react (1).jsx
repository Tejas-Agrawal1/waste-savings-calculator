/*
App.jsx - Single-file React component (improved line graphs and cleaned items)
Tailwind CSS optional for styling. Recharts is used for charts.

Updates:
- Line chart labels improved with proper punctuation
- HYSA label expanded to High-Yield Savings Account
- Removed duplicate/redundant costs from items list
*/

import React, { useMemo, useState } from "react";
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  Tooltip,
  Legend,
  CartesianGrid,
  ResponsiveContainer,
  BarChart,
  Bar,
} from "recharts";

const initialItems = [
  { id: "coffee", title: "Daily coffee", description: "$5 per day", annualCost: 5 * 365 },
  { id: "lunch", title: "Eating out lunch", description: "$12 per day", annualCost: 12 * 365 },
  { id: "apartment", title: "Luxury apartment upgrade", description: "$600 per month", annualCost: 600 * 12 },
  { id: "car", title: "Car (upgrade difference)", description: "$400 per month", annualCost: 400 * 12 },
  { id: "subscriptions", title: "Subscription bundles", description: "$60 per month", annualCost: 60 * 12 },
  { id: "cookvsout", title: "Eat out vs cook at home", description: "$300 extra per month", annualCost: 300 * 12 },
  { id: "gym", title: "Unused gym membership", description: "$50 per month", annualCost: 50 * 12 },
  { id: "streaming", title: "Streaming + premium add-ons", description: "$40 per month", annualCost: 40 * 12 },
];

const RATES = [
  { id: "no", label: "No interest (kept cash)", rate: 0 },
  { id: "sav", label: "Savings (3%)", rate: 0.03 },
  { id: "hysa", label: "High-Yield Savings Account (5%)", rate: 0.05 },
  { id: "sp500", label: "S&P 500 (10%)", rate: 0.10 },
];

const COLORS = {
  spent: "#9CA3AF",
  no: "#6B7280",
  sav: "#059669",
  hysa: "#2563EB",
  sp500: "#F59E0B",
};

function futureValueOfMonthlyContribution(monthly, annualRate, years) {
  if (annualRate === 0) return monthly * 12 * years;
  const m = 12;
  const r = annualRate / m;
  const n = years * m;
  return monthly * ((Math.pow(1 + r, n) - 1) / r);
}

function nice(num) {
  if (!isFinite(num)) return "—";
  return num.toLocaleString(undefined, { maximumFractionDigits: 0 });
}

export default function App() {
  const [items, setItems] = useState(initialItems);
  const [selectedId, setSelectedId] = useState(items[0].id);
  const [timeOptions] = useState([1, 5, 10]);
  const [customName, setCustomName] = useState("");
  const [customInitial, setCustomInitial] = useState(0);
  const [customMonthly, setCustomMonthly] = useState(0);

  const selected = items.find((i) => i.id === selectedId) || items[0];
  const monthlyContribution = selected.annualCost / 12;

  const tableData = useMemo(() => RATES.map((rateObj) => {
    const values = {};
    timeOptions.forEach((yrs) => {
      values[yrs] = futureValueOfMonthlyContribution(monthlyContribution, rateObj.rate, yrs);
    });
    return { id: rateObj.id, label: rateObj.label, rate: rateObj.rate, values };
  }), [monthlyContribution, timeOptions]);

  const lineChartData = useMemo(() => {
    const years = Array.from({ length: 10 }, (_, i) => i + 1);
    return years.map((yr) => {
      const point = { year: `${yr} yr` };
      RATES.forEach((r) => {
        point[r.id] = futureValueOfMonthlyContribution(monthlyContribution, r.rate, yr);
      });
      return point;
    });
  }, [monthlyContribution]);

  const barChartData = useMemo(() => timeOptions.map((yrs) => {
    const obj = { label: `${yrs} yr` };
    obj.spent = -1 * (monthlyContribution * 12 * yrs);
    RATES.forEach((r) => {
      obj[r.id] = futureValueOfMonthlyContribution(monthlyContribution, r.rate, yrs);
    });
    return obj;
  }), [monthlyContribution, timeOptions]);

  function addCustomExpense(e) {
    e.preventDefault();
    if (!customName || (Number(customInitial) === 0 && Number(customMonthly) === 0)) return;
    const id = `custom_${Date.now()}`;
    const annualCost = Number(customInitial) + Number(customMonthly) * 12;
    const newItem = { id, title: customName, description: `$${customMonthly}/mo + $${customInitial} init`, annualCost };
    setItems((prev) => [newItem, ...prev]);
    setSelectedId(id);
    setCustomName("");
    setCustomInitial(0);
    setCustomMonthly(0);
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="max-w-6xl mx-auto">
        <header className="mb-6">
          <h1 className="text-2xl font-semibold">Savings vs Spending Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">See how much you'd have if you invested the money instead of buying repeat purchases.</p>
        </header>

        <main className="grid md:grid-cols-3 gap-6">
          <section className="md:col-span-1">
            <h2 className="text-lg font-medium mb-3">Repeat purchases</h2>
            <div className="space-y-3">
              {items.map((it) => (
                <button key={it.id} onClick={() => setSelectedId(it.id)}
                  className={`w-full text-left p-3 rounded-xl shadow-sm border transition flex justify-between items-center ${
                    selectedId === it.id ? "bg-white border-blue-300 ring-1 ring-blue-200" : "bg-white/80 border-transparent hover:shadow"
                  }`}
                >
                  <div>
                    <div className="font-medium">{it.title}</div>
                    <div className="text-xs text-gray-500">{it.description}</div>
                  </div>
                  <div className="text-sm text-gray-700">${(it.annualCost / 12).toFixed(0)}/mo</div>
                </button>
              ))}
            </div>

            <div className="mt-4 p-3 rounded-lg bg-white shadow-sm">
              <div className="text-sm text-gray-600">Selected</div>
              <div className="font-semibold text-lg">{selected.title}</div>
              <div className="text-sm text-gray-500">{selected.description}</div>
              <div className="mt-2 text-sm">Annual cost: <span className="font-medium">${nice(selected.annualCost)}</span></div>
              <div className="text-sm">Monthly equivalent: <span className="font-medium">${nice(monthlyContribution)}</span></div>
            </div>

            <form onSubmit={addCustomExpense} className="mt-4 p-3 rounded-lg bg-white shadow-sm">
              <h3 className="font-medium mb-2">Add your expense</h3>
              <label className="block text-xs text-gray-600">Name</label>
              <input value={customName} onChange={(e) => setCustomName(e.target.value)} className="w-full p-2 border rounded mb-2" placeholder="e.g. Fancy sneakers" />
              <label className="block text-xs text-gray-600">Initial cost (one-time)</label>
              <input type="number" value={customInitial} onChange={(e) => setCustomInitial(e.target.value)} className="w-full p-2 border rounded mb-2" />
              <label className="block text-xs text-gray-600">Monthly cost</label>
              <input type="number" value={customMonthly} onChange={(e) => setCustomMonthly(e.target.value)} className="w-full p-2 border rounded mb-3" />
              <button type="submit" className="w-full bg-blue-600 text-white p-2 rounded">Add expense</button>
            </form>
          </section>

          <section className="md:col-span-2">
            <div className="bg-white p-4 rounded-xl shadow-sm">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-medium">Growth over time</h3>
                <div className="text-xs text-gray-500">Monthly contributions = the money you'd otherwise spend.</div>
              </div>

              <div style={{ height: 300 }}>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={lineChartData}>
                    <CartesianGrid strokeDasharray="3 3" />
                    <XAxis dataKey="year" />
                    <YAxis tickFormatter={(v) => `${Math.round(v / 1000)}k`} />
                    <Tooltip formatter={(v) => `$${Number(v).toFixed(0)}`} />
                    <Legend />
                    <Line type="monotone" dataKey="no" stroke={COLORS.no} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="sav" stroke={COLORS.sav} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="hysa" stroke={COLORS.hysa} strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="sp500" stroke={COLORS.sp500} strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
              </div>

              <div className="mt-4">
                <h4 className="font-medium mb-2">Comparison at 1 / 5 / 10 years</h4>
                <div style={{ height: 260 }}>
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={barChartData}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="label" />
                      <YAxis tickFormatter={(v) => (v === 0 ? "0" : `${Math.round(v / 1000)}k`)} />
                      <Tooltip formatter={(v) => `$${Number(v).toFixed(0)}`} />
                      <Legend />
                      <Bar dataKey="spent" fill={COLORS.spent} name="Spent (cash out)" />
                      <Bar dataKey="no" fill={COLORS.no} name="Kept cash (no interest)" />
                      <Bar dataKey="sav" fill={COLORS.sav} name="Savings 3%" />
                      <Bar dataKey="hysa" fill={COLORS.hysa} name="High-Yield Savings Account 5%" />
                      <Bar dataKey="sp500" fill={COLORS.sp500} name="S&P 500 10%" />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            <div className="mt-4 bg-white p-4 rounded-xl shadow-sm">
              <h4 className="font-medium mb-2">Table</h4>
              <div className="overflow-x-auto">
                <table className="w-full text-sm border-collapse">
                  <thead>
                    <tr className="text-left text-xs text-gray-500 border-b">
                      <th className="pb-2">Scenario</th>
                      {timeOptions.map((t) => (<th key={t} className="pb-2">{t} yr</th>))}
                    </tr>
                  </thead>
                  <tbody>
                    <tr className="border-b">
                      <td className="py-2 font-medium">Spent (cash out)</td>
                      {timeOptions.map((t) => (<td key={t} className="py-2">${nice(-1 * (monthlyContribution * 12 * t))}</td>))}
                    </tr>
                    {tableData.map((row) => (
                      <tr key={row.id} className="border-b">
                        <td className="py-2 font-medium">{row.label}</td>
                        {timeOptions.map((t) => (<td key={t} className="py-2">${nice(row.values[t])}</td>))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </section>
        </main>

        <footer className="mt-6 text-xs text-gray-500">
          Notes: calculations assume you invest the monthly equivalent of the selected item as a fixed monthly contribution. Returns are nominal and don't account for taxes, fees, or inflation.
        </footer>
      </div>
    </div>
  );
}
