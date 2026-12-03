import { useState } from 'react';
import { CartesianGrid, Line, LineChart, ResponsiveContainer, Tooltip, XAxis, YAxis } from 'recharts';
import styles from './TimelineChart.module.css';

const metrics = {
  ammoniaPpm: { label: 'Ammonia', unit: 'ppm', color: '#d98c56' },
  nitritePpm: { label: 'Nitrite', unit: 'ppm', color: '#9e7ac9' },
  oxygenPct: { label: 'Oxygen', unit: '%', color: '#3d9eaa' },
  health: { label: 'Health score', unit: '/100', color: '#178d83' },
};

export function TimelineChart({ timeline = [] }) {
  const [metric, setMetric] = useState('ammoniaPpm');
  const selected = metrics[metric];
  return (
    <section className={styles.card}>
      <div className={styles.header}><div><p className={styles.eyebrow}>EIGHT WEEK FORECAST</p><h3>Water quality outlook</h3></div>
        <label>Metric<select value={metric} onChange={(event) => setMetric(event.target.value)}>{Object.entries(metrics).map(([key, value]) => <option key={key} value={key}>{value.label}</option>)}</select></label>
      </div>
      <div className={styles.chart}>
        <ResponsiveContainer width="100%" height="100%">
          <LineChart data={timeline} margin={{ top: 12, right: 18, left: 0, bottom: 0 }}>
            <CartesianGrid stroke="var(--border)" strokeDasharray="3 4" vertical={false} />
            <XAxis dataKey="week" tickFormatter={(week) => `W${week}`} tick={{ fill: 'var(--muted)', fontSize: 11 }} axisLine={false} tickLine={false} />
            <YAxis unit={selected.unit} width={54} tick={{ fill: 'var(--muted)', fontSize: 10 }} axisLine={false} tickLine={false} />
            <Tooltip formatter={(value) => [`${value} ${selected.unit}`, selected.label]} labelFormatter={(week) => `Week ${week}`} contentStyle={{ borderRadius: 8, borderColor: 'var(--border)', background: 'var(--surface)', color: 'var(--text)' }} />
            <Line type="monotone" dataKey={metric} stroke={selected.color} strokeWidth={2.5} dot={{ r: 3, fill: selected.color }} activeDot={{ r: 5 }} />
          </LineChart>
        </ResponsiveContainer>
      </div>
    </section>
  );
}
