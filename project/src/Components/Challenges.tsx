import { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Clock, CheckCircle, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface ChallengeData {
  id: string;
  title: string;
  description: string;
  icon: string;
  target: number;
  reward: number;
  deadline: string;
  category: string;
  is_active: boolean;
  user_progress: number;
  joined: boolean;
  completed: boolean;
}

const Challenges = () => {
  const { user } = useAuth();
  const [challenges, setChallenges] = useState<ChallengeData[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchChallenges = async () => {
    const { data: challengesData } = await supabase
      .from('challenges')
      .select('*')
      .eq('is_active', true)
      .order('deadline', { ascending: true });

    if (!challengesData) { setLoading(false); return; }

    const enriched: ChallengeData[] = await Promise.all(
      challengesData.map(async (c) => {
        let userProgress = 0, joined = false, completed = false;
        if (user) {
          const { data: participation } = await supabase
            .from('challenge_participants')
            .select('current_progress, completed')
            .eq('challenge_id', c.id)
            .eq('user_id', user.id)
            .maybeSingle();
          if (participation) {
            userProgress = participation.current_progress;
            joined = true;
            completed = participation.completed;
          }
        }
        return { ...c, user_progress: userProgress, joined, completed };
      })
    );

    setChallenges(enriched);
    setLoading(false);
  };

  useEffect(() => { fetchChallenges(); }, [user]);

  const handleJoin = async (challengeId: string) => {
    if (!user) return;
    const { error } = await supabase.from('challenge_participants').insert({
      user_id: user.id,
      challenge_id: challengeId,
    });
    if (error) {
      toast({ title: 'Error', description: error.message, variant: 'destructive' });
    } else {
      toast({ title: 'Challenge joined! 🎯', description: 'Start completing actions to make progress.' });
      fetchChallenges();
    }
  };

  const container = { hidden: {}, show: { transition: { staggerChildren: 0.1 } } };
  const item = { hidden: { opacity: 0, y: 20 }, show: { opacity: 1, y: 0 } };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-20">
        <motion.div animate={{ rotate: 360 }} transition={{ repeat: Infinity, duration: 1 }} className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Active Challenges 🎯</h2>
        <p className="text-muted-foreground mt-1">Join challenges for bonus points and bragging rights</p>
      </div>

      {challenges.length === 0 ? (
        <div className="text-center py-12">
          <div className="text-4xl mb-3">🎯</div>
          <p className="text-muted-foreground">No active challenges right now. Check back soon!</p>
        </div>
      ) : (
        <motion.div variants={container} initial="hidden" animate="show" className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {challenges.map((c) => {
            const pct = c.joined ? Math.min((c.user_progress / c.target) * 100, 100) : 0;
            const daysLeft = Math.max(0, Math.ceil((new Date(c.deadline).getTime() - Date.now()) / 86400000));
            return (
              <motion.div
                key={c.id}
                variants={item}
                className="bg-card rounded-2xl p-6 shadow-card border border-border hover:shadow-elevated transition-shadow"
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{c.icon}</span>
                  <div className="flex items-center gap-2">
                    {c.completed && (
                      <span className="flex items-center gap-1 text-xs font-bold text-primary bg-eco-green-light px-2.5 py-1 rounded-full">
                        <CheckCircle className="w-3 h-3" /> Done
                      </span>
                    )}
                    <span className="flex items-center gap-1 text-xs text-muted-foreground bg-muted px-2.5 py-1 rounded-full">
                      <Clock className="w-3 h-3" /> {daysLeft}d left
                    </span>
                  </div>
                </div>
                <h3 className="font-display font-bold text-lg text-foreground">{c.title}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-4">{c.description}</p>

                {c.joined ? (
                  <>
                    <div className="mb-2 flex justify-between text-xs text-muted-foreground">
                      <span>{c.user_progress}/{c.target} completed</span>
                      <span className="font-bold text-primary">+{c.reward} pts</span>
                    </div>
                    <div className="h-3 bg-muted rounded-full overflow-hidden">
                      <motion.div
                        className="h-full gradient-eco rounded-full"
                        initial={{ width: 0 }}
                        animate={{ width: `${pct}%` }}
                        transition={{ duration: 1, ease: 'easeOut' }}
                      />
                    </div>
                  </>
                ) : (
                  <motion.button
                    whileHover={{ scale: 1.02 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => handleJoin(c.id)}
                    className="w-full py-2.5 rounded-xl font-bold text-sm text-primary-foreground gradient-eco shadow-eco hover:opacity-90 transition-all flex items-center justify-center gap-2"
                  >
                    <Plus className="w-4 h-4" /> Join Challenge
                  </motion.button>
                )}
              </motion.div>
            );
          })}
        </motion.div>
      )}
    </div>
  );
};

export default Challenges;
