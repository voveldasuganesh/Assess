import { motion } from 'framer-motion';
import { UserStats } from '../data/sustainabilityData';
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';

interface ImpactViewProps {
  stats: UserStats;
}

const ImpactView = ({ stats }: ImpactViewProps) => {
  const pieData = [
    { name: 'Carbon', value: stats.carbonSaved, color: 'hsl(152, 60%, 42%)' },
    { name: 'Energy', value: stats.energySaved, color: 'hsl(45, 90%, 55%)' },
    { name: 'Water', value: stats.waterSaved / 10, color: 'hsl(200, 70%, 50%)' },
  ];

  const monthlyData = [
    { month: 'Jan', carbon: 3.2, energy: 5.1, water: 40 },
    { month: 'Feb', carbon: 4.5, energy: 7.2, water: 55 },
    { month: 'Mar', carbon: 6.8, energy: 10.0, water: 75 },
    { month: 'Apr', carbon: 14.0, energy: 20.0, water: 150 },
  ];

  const equivalents = [
    { icon: '🌳', label: 'Trees equivalent planted', value: Math.round(stats.carbonSaved / 5) },
    { icon: '🚗', label: 'Car km emissions avoided', value: Math.round(stats.carbonSaved * 6.5) },
    { icon: '💡', label: 'Light bulb hours saved', value: Math.round(stats.energySaved * 16.7) },
    { icon: '🚿', label: 'Showers worth of water saved', value: Math.round(stats.waterSaved / 65) },
  ];

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Your Impact 📊</h2>
        <p className="text-muted-foreground mt-1">See how your eco actions are making the world greener</p>
      </div>

      {/* Big Numbers */}
      <motion.div variants={item} className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {[
          { label: 'CO₂ Reduced', value: `${stats.carbonSaved} kg`, emoji: '🌿', sub: 'Carbon dioxide saved' },
          { label: 'Energy Saved', value: `${stats.energySaved} kWh`, emoji: '⚡', sub: 'Kilowatt hours conserved' },
          { label: 'Water Saved', value: `${stats.waterSaved} L`, emoji: '💧', sub: 'Liters of water conserved' },
        ].map((s) => (
          <div key={s.label} className="bg-card rounded-2xl p-6 shadow-card border border-border text-center">
            <div className="text-3xl mb-2">{s.emoji}</div>
            <div className="text-2xl font-display font-black text-foreground">{s.value}</div>
            <div className="text-sm font-bold text-primary mt-1">{s.label}</div>
            <div className="text-xs text-muted-foreground mt-0.5">{s.sub}</div>
          </div>
        ))}
      </motion.div>

      {/* Charts Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <motion.div variants={item} className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <h3 className="font-display font-bold text-foreground mb-4">Impact Breakdown</h3>
          <ResponsiveContainer width="100%" height={220}>
            <PieChart>
              <Pie data={pieData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={4} dataKey="value">
                {pieData.map((entry, i) => (
                  <Cell key={i} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip formatter={(value: number) => value.toFixed(1)} />
            </PieChart>
          </ResponsiveContainer>
          <div className="flex justify-center gap-4 mt-2">
            {pieData.map((d) => (
              <div key={d.name} className="flex items-center gap-1.5 text-xs text-muted-foreground">
                <div className="w-3 h-3 rounded-full" style={{ background: d.color }} />
                {d.name}
              </div>
            ))}
          </div>
        </motion.div>

        <motion.div variants={item} className="bg-card rounded-2xl p-5 shadow-card border border-border">
          <h3 className="font-display font-bold text-foreground mb-4">Monthly Progress</h3>
          <ResponsiveContainer width="100%" height={220}>
            <BarChart data={monthlyData}>
              <XAxis dataKey="month" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(160, 10%, 45%)' }} />
              <YAxis hide />
              <Tooltip contentStyle={{ borderRadius: '12px', fontSize: '13px', border: '1px solid hsl(140, 15%, 88%)' }} />
              <Bar dataKey="carbon" fill="hsl(152, 60%, 42%)" radius={[6, 6, 0, 0]} name="CO₂ (kg)" />
              <Bar dataKey="energy" fill="hsl(45, 90%, 55%)" radius={[6, 6, 0, 0]} name="Energy (kWh)" />
            </BarChart>
          </ResponsiveContainer>
        </motion.div>
      </div>

      {/* Real-world Equivalents */}
      <motion.div variants={item} className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <h3 className="font-display font-bold text-foreground mb-4">Real-World Equivalents 🌍</h3>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {equivalents.map((eq) => (
            <div key={eq.label} className="text-center p-4 bg-muted/50 rounded-xl">
              <div className="text-3xl mb-2">{eq.icon}</div>
              <div className="text-2xl font-display font-black text-primary">{eq.value}</div>
              <div className="text-xs text-muted-foreground mt-1">{eq.label}</div>
            </div>
          ))}
        </div>
      </motion.div>
    </motion.div>
  );
};

export default ImpactView;
