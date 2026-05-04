import { motion } from 'framer-motion';
import { leaderboard } from '../data/sustainabilityData';
import { Trophy, Medal } from 'lucide-react';

const Leaderboard = () => {
  const top3 = leaderboard.slice(0, 3);
  const rest = leaderboard.slice(3);

  const podiumOrder = [top3[1], top3[0], top3[2]];
  const podiumHeights = ['h-24', 'h-32', 'h-20'];
  const podiumColors = ['gradient-sky', 'gradient-eco', 'gradient-sun'];
  const podiumLabels = ['🥈', '🥇', '🥉'];

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Leaderboard 🏆</h2>
        <p className="text-muted-foreground mt-1">See who's leading the green revolution on campus</p>
      </div>

      {/* Podium */}
      <motion.div
        initial={{ opacity: 0, y: 30 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-center items-end gap-4 pt-8 pb-4"
      >
        {podiumOrder.map((entry, i) => entry && (
          <motion.div
            key={entry.rank}
            initial={{ height: 0 }}
            animate={{ height: 'auto' }}
            transition={{ delay: 0.2 + i * 0.15, duration: 0.5, ease: 'easeOut' }}
            className="flex flex-col items-center"
          >
            <div className="text-3xl mb-1">{entry.avatar}</div>
            <p className="text-sm font-bold text-foreground text-center truncate max-w-[100px]">{entry.name}</p>
            <p className="text-xs text-muted-foreground">{entry.points} pts</p>
            <div className={`w-20 sm:w-24 ${podiumHeights[i]} ${podiumColors[i]} rounded-t-xl mt-2 flex items-start justify-center pt-2`}>
              <span className="text-2xl">{podiumLabels[i]}</span>
            </div>
          </motion.div>
        ))}
      </motion.div>

      {/* Rest of list */}
      <div className="bg-card rounded-2xl shadow-card border border-border overflow-hidden">
        {rest.map((entry, i) => (
          <motion.div
            key={entry.rank}
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 + i * 0.05 }}
            className={`flex items-center justify-between px-5 py-4 ${
              i < rest.length - 1 ? 'border-b border-border' : ''
            }`}
          >
            <div className="flex items-center gap-4">
              <span className="w-8 text-center font-display font-bold text-muted-foreground">
                {entry.rank}
              </span>
              <span className="text-2xl">{entry.avatar}</span>
              <div>
                <p className="font-medium text-foreground">{entry.name}</p>
                <p className="text-xs text-muted-foreground">{entry.department}</p>
              </div>
            </div>
            <div className="text-right">
              <p className="font-display font-bold text-primary">{entry.points}</p>
              <p className="text-xs text-muted-foreground">{entry.actions} actions</p>
            </div>
          </motion.div>
        ))}
      </div>
    </div>
  );
};

export default Leaderboard;
