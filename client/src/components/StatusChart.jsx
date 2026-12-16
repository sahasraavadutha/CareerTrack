import { Cell, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts';
import { STATUSES, STATUS_STYLES } from '../utils/constants.js';

export default function StatusChart({ byStatus, total }) {
  const data = STATUSES.map((name) => ({ name, value: byStatus[name] }));

  return (
    <div>
      <div className="h-52">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart>
            <Pie data={data.filter((d) => d.value > 0)} dataKey="value" nameKey="name" innerRadius={55} outerRadius={85} paddingAngle={2}>
              {data.filter((d) => d.value > 0).map((entry) => (
                <Cell key={entry.name} fill={STATUS_STYLES[entry.name].color} />
              ))}
            </Pie>
            <Tooltip />
          </PieChart>
        </ResponsiveContainer>
      </div>
      {/* A text legend, so the chart does not rely on colour alone. */}
      <ul className="mt-2 space-y-1 text-sm">
        {data.map(({ name, value }) => (
          <li key={name} className="flex items-center gap-2">
            <span className="h-3 w-3 rounded-full" style={{ background: STATUS_STYLES[name].color }} />
            <span className="flex-1">{name}</span>
            <span className="text-slate-500">{value} ({Math.round((value / total) * 100)}%)</span>
          </li>
        ))}
      </ul>
    </div>
  );
}
