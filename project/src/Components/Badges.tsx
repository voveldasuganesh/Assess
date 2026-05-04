import { motion } from 'framer-motion';
import { badges } from '../data/sustainabilityData';
import { Lock } from 'lucide-react';

const Badges = () => {
  const container = { hidden: {}, show: { transition: { staggerChildren: 0.08 } } };
  const item = { hidden: { opacity: 0, scale: 0.8 }, show: { opacity: 1, scale: 1 } };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Badges & Achievements 🏅</h2>
        <p className="text-muted-foreground mt-1">Unlock badges by reaching eco milestones</p>
      </div>

      <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-4">
        {badges.map((badge) => (
          <motion.div
            key={badge.id}
            variants={item}
            whileHover={badge.unlocked ? { scale: 1.05, rotate: 2 } : {}}
            className={`relative bg-card rounded-2xl p-6 border text-center transition-all ${
              badge.unlocked
                ? 'border-primary/30 shadow-eco'
                : 'border-border opacity-60'
            }`}
          >
            {!badge.unlocked && (
              <div className="absolute top-3 right-3">
                <Lock className="w-4 h-4 text-muted-foreground" />
              </div>
            )}
            <div className={`text-4xl mb-3 ${!badge.unlocked ? 'grayscale' : ''}`}>
              {badge.icon}
            </div>
            <h3 className="font-display font-bold text-sm text-foreground">{badge.name}</h3>
            <p className="text-xs text-muted-foreground mt-1">{badge.description}</p>
            <div className="mt-3 text-xs font-bold text-primary">
              {badge.unlocked ? '✅ Unlocked' : `${badge.requiredPoints} pts needed`}
            </div>
          </motion.div>
        ))}
      </motion.div>
    </div>
  );
};

export default Badges;
