"use client";

import { useState } from "react";
import Link from "next/link";
import {
  Area,
  CartesianGrid,
  ComposedChart,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { useAppStore } from "@/lib/store/app-store";
import { getHistoricalRecordsForPlant } from "@/lib/historical-data";

const views = {
  oxygen: {
    title: "Oxygen & temperature",
    primary: "do",
    secondary: "mltC",
    primaryName: "DO (mg/L)",
    secondaryName: "Temperature (°C)",
    unit: "mg/L",
  },
  organics: {
    title: "Effluent COD & BOD",
    primary: "cod",
    secondary: "bod5",
    primaryName: "COD (mg/L)",
    secondaryName: "BOD (mg/L)",
    unit: "mg/L",
  },
  energy: {
    title: "Specific energy",
    primary: "specificEnergyKwhM3",
    secondary: "influentFlow",
    primaryName: "Energy (kWh/m³)",
    secondaryName: "Inflow (m³/day)",
    unit: "kWh/m³",
  },
} as const;

export function HistoricalOverviewChart() {
  const { selectedPlantId } = useAppStore();
  const [view, setView] = useState<keyof typeof views>("oxygen");
  const records = getHistoricalRecordsForPlant(selectedPlantId);
  const latest = records[records.length - 1];
  const config = views[view];
  return (
    <section className="workspace-panel workspace-history">
      <div className="workspace-panel-heading">
        <div>
          <h2 className="workspace-section-heading">The longer view.</h2>
          <p>48 months of published history · {selectedPlantId} train</p>
        </div>
        <label className="workspace-chart-select">
          <span className="sr-only">Historical chart view</span>
          <select
            value={view}
            onChange={(event) =>
              setView(event.target.value as keyof typeof views)
            }
          >
            {Object.entries(views).map(([key, item]) => (
              <option key={key} value={key}>
                {item.title}
              </option>
            ))}
          </select>
        </label>
      </div>
      <div className="workspace-history-body">
        <div className="workspace-history-chart">
          <div className="workspace-chart-legend">
            <span>
              <i />
              {config.primaryName}
            </span>
            <span>
              <i />
              {config.secondaryName}
            </span>
          </div>
          <div className="workspace-chart-canvas">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart
                data={records}
                margin={{ top: 12, right: 5, left: -22, bottom: 0 }}
              >
                <defs>
                  <linearGradient
                    id="history-area-fill"
                    x1="0"
                    y1="0"
                    x2="0"
                    y2="1"
                  >
                    <stop offset="0%" stopColor="#7e9e68" stopOpacity={0.15} />
                    <stop
                      offset="100%"
                      stopColor="#7e9e68"
                      stopOpacity={0.01}
                    />
                  </linearGradient>
                </defs>
                <CartesianGrid
                  vertical={false}
                  stroke="#e8eddf"
                  strokeDasharray="3 6"
                />
                <XAxis
                  dataKey="monthLabel"
                  tickLine={false}
                  axisLine={false}
                  minTickGap={70}
                  tick={{ fill: "#96a087", fontSize: 10 }}
                  dy={10}
                />
                <YAxis
                  yAxisId="primary"
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#96a087", fontSize: 10 }}
                  width={48}
                />
                <YAxis
                  yAxisId="secondary"
                  orientation="right"
                  hide={view === "organics"}
                  tickLine={false}
                  axisLine={false}
                  tick={{ fill: "#b0aa93", fontSize: 10 }}
                  width={35}
                />
                <Tooltip
                  contentStyle={{
                    border: "1px solid #dce5d1",
                    borderRadius: 6,
                    fontSize: 12,
                    boxShadow: "0 6px 25px #244e3e12",
                  }}
                  labelStyle={{ color: "#3e6547", marginBottom: 5 }}
                />
                <Area
                  yAxisId="primary"
                  type="monotone"
                  dataKey={config.primary}
                  name={config.primaryName}
                  stroke="#557d4d"
                  strokeWidth={2}
                  fill="url(#history-area-fill)"
                  dot={false}
                  activeDot={{ r: 4 }}
                  connectNulls={false}
                />
                <Line
                  yAxisId={view === "organics" ? "primary" : "secondary"}
                  type="monotone"
                  dataKey={config.secondary}
                  name={config.secondaryName}
                  stroke="#b2a889"
                  strokeWidth={1.5}
                  strokeDasharray="4 4"
                  dot={false}
                  connectNulls={false}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </div>
        <aside className="workspace-history-aside">
          <span className="workspace-section-label">Latest reported month</span>
          <strong>{latest?.monthLabel || "No record"}</strong>
          <div>
            <span>Effluent COD</span>
            <b>
              {latest?.cod ?? "—"}
              <small>mg/L</small>
            </b>
          </div>
          <div>
            <span>Dissolved oxygen</span>
            <b>
              {latest?.do ?? "—"}
              <small>mg/L</small>
            </b>
          </div>
          <div>
            <span>Specific energy</span>
            <b>
              {latest?.specificEnergyKwhM3 ?? "—"}
              <small>kWh/m³</small>
            </b>
          </div>
          <p>
            Historical monthly aggregates.
            <br />
            No live sensor connection.
          </p>
        </aside>
      </div>
      <div className="workspace-history-footer">
        <a
          href="https://data.mendeley.com/datasets/t48gky2cn7/1"
          target="_blank"
          rel="noreferrer"
        >
          Mendeley Data · CC BY 4.0
        </a>
        <Link href="/flight-recorder">Explore the full history</Link>
      </div>
    </section>
  );
}
