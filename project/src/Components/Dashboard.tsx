import { motion } from 'framer-motion';
import { Zap, Droplets, Wind, TrendingUp, Target, Award } from 'lucide-react';
import { UserStats } from '../data/sustainabilityData';
import { AreaChart, Area, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts';

interface DashboardProps {
  stats: UserStats;
  onNavigate: (tab: string) => void;
}

const Dashboard = ({ stats, onNavigate }: DashboardProps) => {
  const weekDays = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  const chartData = stats.weeklyPoints.map((p, i) => ({ day: weekDays[i], points: p }));
  const nextLevelPoints = stats.level * 250;
  const progress = (stats.totalPoints % 250) / 250;

  const impactCards = [
    { label: 'Carbon Saved', value: `${stats.carbonSaved} kg`, icon: Wind, gradient: 'gradient-eco', iconColor: 'text-primary-foreground' },
    { label: 'Energy Saved', value: `${stats.energySaved} kWh`, icon: Zap, gradient: 'gradient-sun', iconColor: 'text-secondary-foreground' },
    { label: 'Water Saved', value: `${stats.waterSaved} L`, icon: Droplets, gradient: 'gradient-sky', iconColor: 'text-primary-foreground' },
  ];

  const container = {
    hidden: {},
    show: { transition: { staggerChildren: 0.08 } },
  };
  const item = {
    hidden: { opacity: 0, y: 20 },
    show: { opacity: 1, y: 0 },
  };

  return (
    <motion.div variants={container} initial="hidden" animate="show" className="space-y-6">
      {/* Welcome + Level */}
      <motion.div variants={item} className="bg-card rounded-2xl p-6 shadow-card border border-border">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl sm:text-3xl font-display font-bold text-foreground">
              Welcome back! 🌿
            </h1>
            <p className="text-muted-foreground mt-1">Keep up your eco streak — you're making a difference!</p>
          </div>
          <div className="flex items-center gap-3">
            <div className="text-center">
              <div className="text-3xl font-display font-black text-primary">{stats.totalPoints}</div>
              <div className="text-xs text-muted-foreground font-medium">TOTAL POINTS</div>
            </div>
            <div className="w-px h-10 bg-border" />
            <div className="text-center">
              <div className="text-3xl font-display font-black text-eco-yellow">Lv {stats.level}</div>
              <div className="text-xs text-muted-foreground font-medium">LEVEL</div>
            </div>
          </div>
        </div>
        <div className="mt-4">
          <div className="flex justify-between text-xs text-muted-foreground mb-1">
            <span>Progress to Level {stats.level + 1}</span>
            <span>{Math.round(progress * 100)}%</span>
          </div>
          <div className="h-3 bg-muted rounded-full overflow-hidden">
            <motion.div
              className="h-full gradient-eco rounded-full"
              initial={{ width: 0 }}
              animate={{ width: `${progress * 100}%` }}
              transition={{ duration: 1, ease: 'easeOut' }}
            />
          </div>
        </div>
      </motion.div>

      {/* Impact Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        {impactCards.map((card) => (
          <motion.div
            key={card.label}
            variants={item}
            className="bg-card rounded-2xl p-5 shadow-card border border-border hover:shadow-elevated transition-shadow cursor-pointer"
          >
            <div className="flex items-center gap-3">
              <div className={`w-11 h-11 rounded-xl ${card.gradient} flex items-center justify-center`}>
                <card.icon className={`w-5 h-5 ${card.iconColor}`} />
              </div>
              <div>
                <p className="text-sm text-muted-foreground">{card.label}</p>
                <p className="text-xl font-display font-bold text-foreground">{card.value}</p>
              </div>
            </div>
          </motion.div>
        ))}
      </div>

      {/* Chart + Quick Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <motion.div variants={item} className="lg:col-span-2 bg-card rounded-2xl p-5 shadow-card border border-border">
          <h3 className="font-display font-bold text-foreground mb-4">Weekly Activity</h3>
          <ResponsiveContainer width="100%" height={200}>
            <AreaChart data={chartData}>
              <defs>
                <linearGradient id="colorPoints" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="hsl(152, 60%, 42%)" stopOpacity={0} />
                </linearGradient>
              </defs>
              <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: 'hsl(160, 10%, 45%)' }} />
              <YAxis hide />
              <Tooltip
                contentStyle={{
                  background: 'hsl(0, 0%, 100%)',
                  border: '1px solid hsl(140, 15%, 88%)',
                  borderRadius: '12px',
                  fontSize: '13px',
                }}
              />
              <Area type="monotone" dataKey="points" stroke="hsl(152, 60%, 42%)" strokeWidth={2.5} fill="url(#colorPoints)" />
            </AreaChart>
          </ResponsiveContainer>
        </motion.div>

        <motion.div variants={item} className="bg-card rounded-2xl p-5 shadow-card border border-border space-y-4">
          <h3 className="font-display font-bold text-foreground">Quick Stats</h3>
          {[
            { icon: TrendingUp, label: 'Actions Done', value: stats.actionsCompleted, color: 'text-primary' },
            { icon: Target, label: 'Day Streak', value: `${stats.streak} 🔥`, color: 'text-eco-orange' },
            { icon: Award, label: 'Badges Earned', value: 3, color: 'text-eco-yellow' },
          ].map((s) => (
            <div key={s.label} className="flex items-center justify-between p-3 bg-muted/50 rounded-xl">
              <div className="flex items-center gap-2">
                <s.icon className={`w-4 h-4 ${s.color}`} />
                <span className="text-sm text-muted-foreground">{s.label}</span>
              </div>
              <span className="font-display font-bold text-foreground">{s.value}</span>
            </div>
          ))}
        </motion.div>
      </div>

      {/* Quick Actions */}
      <motion.div variants={item} className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        {[
          { label: 'Log Action', icon: '📝', tab: 'actions' },
          { label: 'Challenges', icon: '🎯', tab: 'challenges' },
          { label: 'Leaderboard', icon: '🏆', tab: 'leaderboard' },
          { label: 'My Impact', icon: '📊', tab: 'impact' },
        ].map((q) => (
          <motion.button
            key={q.label}
            whileHover={{ scale: 1.03 }}
            whileTap={{ scale: 0.97 }}
            onClick={() => onNavigate(q.tab)}
            className="bg-card rounded-2xl p-4 shadow-card border border-border hover:shadow-elevated transition-all text-center"
          >
            <div className="text-2xl mb-2">{q.icon}</div>
            <span className="text-sm font-medium text-foreground">{q.label}</span>
          </motion.button>
        ))}
      </motion.div>
    </motion.div>
  );
};

export default Dashboard;
