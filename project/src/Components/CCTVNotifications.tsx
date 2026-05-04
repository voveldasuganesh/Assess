import { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Bell, Check, Camera, Fan, Lightbulb, Snowflake, MapPin } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface Notification {
  id: string;
  location: string;
  device_type: string;
  message: string;
  responded: boolean;
  points_awarded: number;
  created_at: string;
  responded_at: string | null;
}

const deviceIcons: Record<string, React.ReactNode> = {
  fan: <Fan className="w-5 h-5" />,
  light: <Lightbulb className="w-5 h-5" />,
  ac: <Snowflake className="w-5 h-5" />,
};

const deviceLabels: Record<string, string> = {
  fan: 'Fan',
  light: 'Light',
  ac: 'Air Conditioner',
};

const CCTVNotifications = () => {
  const { user } = useAuth();
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchNotifications = async () => {
    if (!user) return;
    const { data } = await supabase
      .from('cctv_notifications')
      .select('*')
      .eq('user_id', user.id)
      .order('created_at', { ascending: false });

    if (data) setNotifications(data as Notification[]);
    setLoading(false);
  };

  useEffect(() => {
    fetchNotifications();
  }, [user]);

  // Simulate CCTV alerts for demo
  const simulateAlert = async () => {
    if (!user) return;
    const locations = ['Room 101 - CS Block', 'Library 2nd Floor', 'Lab B3 - Engineering', 'Cafeteria Hall A', 'Room 205 - Science Block'];
    const devices: ('fan' | 'light' | 'ac')[] = ['fan', 'light', 'ac'];
    const loc = locations[Math.floor(Math.random() * locations.length)];
    const dev = devices[Math.floor(Math.random() * devices.length)];

    const { error } = await supabase.from('cctv_notifications').insert({
      user_id: user.id,
      location: loc,
      device_type: dev,
      message: `CCTV detected an unused ${deviceLabels[dev]} left ON at ${loc}. Please turn it off to save energy!`,
      points_awarded: 20,
    } as any);

    if (!error) {
      toast({ title: '📹 New CCTV Alert!', description: `Unused ${deviceLabels[dev]} detected at ${loc}` });
      fetchNotifications();
    }
  };

  const handleRespond = async (notification: Notification) => {
    if (!user || notification.responded) return;

    await supabase
      .from('cctv_notifications')
      .update({ responded: true, responded_at: new Date().toISOString() } as any)
      .eq('id', notification.id);

    // Award points
    const { data: profile } = await supabase
      .from('profiles')
      .select('total_points, level, energy_saved, actions_completed')
      .eq('user_id', user.id)
      .single();

    if (profile) {
      const newPoints = profile.total_points + notification.points_awarded;
      await supabase.from('profiles').update({
        total_points: newPoints,
        level: Math.floor(newPoints / 250) + 1,
        energy_saved: Number(profile.energy_saved) + 3.0,
        actions_completed: profile.actions_completed + 1,
      }).eq('user_id', user.id);
    }

    // Log as eco action
    await supabase.from('eco_action_logs').insert({
      user_id: user.id,
      action_id: '13',
      action_name: `Turned off ${deviceLabels[notification.device_type]} at ${notification.location}`,
      points: notification.points_awarded,
      carbon_saved: 1.0,
      energy_saved: 3.0,
      water_saved: 0,
      category: 'energy',
    });

    toast({
      title: `+${notification.points_awarded} points! 📹`,
      description: `Thanks for turning off the ${deviceLabels[notification.device_type]}!`,
    });

    fetchNotifications();
  };

  const pending = notifications.filter((n) => !n.responded);
  const responded = notifications.filter((n) => n.responded);

  const timeAgo = (date: string) => {
    const diff = Date.now() - new Date(date).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 60) return `${mins}m ago`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `${hrs}h ago`;
    return `${Math.floor(hrs / 24)}d ago`;
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-display font-bold text-foreground flex items-center gap-2">
            <Camera className="w-6 h-6 text-primary" /> CCTV Alerts
          </h2>
          <p className="text-muted-foreground mt-1">
            Campus CCTV monitors detect unused fans, lights & ACs. Respond to earn points!
          </p>
        </div>
        <motion.button
          whileHover={{ scale: 1.03 }}
          whileTap={{ scale: 0.97 }}
          onClick={simulateAlert}
          className="px-4 py-2 rounded-xl text-sm font-bold gradient-eco text-primary-foreground shadow-eco"
        >
          🎬 Simulate Alert
        </motion.button>
      </div>

      {/* Pending Alerts */}
      {pending.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-display font-bold text-destructive flex items-center gap-2">
            <Bell className="w-5 h-5 animate-bounce" /> Pending Alerts ({pending.length})
          </h3>
          <AnimatePresence>
            {pending.map((n) => (
              <motion.div
                key={n.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                exit={{ opacity: 0, x: 20 }}
                className="bg-destructive/5 border-2 border-destructive/20 rounded-2xl p-5"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-xl bg-destructive/10 flex items-center justify-center text-destructive shrink-0">
                    {deviceIcons[n.device_type]}
                  </div>
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-bold text-foreground">{deviceLabels[n.device_type]} Left ON</span>
                      <span className="px-2 py-0.5 rounded-full text-xs font-bold bg-primary/10 text-primary">+{n.points_awarded} pts</span>
                    </div>
                    <p className="text-sm text-muted-foreground mb-1">{n.message}</p>
                    <div className="flex items-center gap-1 text-xs text-muted-foreground">
                      <MapPin className="w-3 h-3" /> {n.location} · {timeAgo(n.created_at)}
                    </div>
                  </div>
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleRespond(n)}
                    className="px-4 py-2 rounded-xl text-sm font-bold gradient-eco text-primary-foreground shadow-eco shrink-0"
                  >
                    ✅ I Turned It Off
                  </motion.button>
                </div>
              </motion.div>
            ))}
          </AnimatePresence>
        </div>
      )}

      {/* No pending alerts */}
      {!loading && pending.length === 0 && (
        <div className="text-center py-8 bg-card rounded-2xl border border-border">
          <div className="text-4xl mb-2">✅</div>
          <p className="text-muted-foreground font-medium">No pending alerts — campus is energy-efficient!</p>
          <p className="text-xs text-muted-foreground mt-1">Click "Simulate Alert" to test the system</p>
        </div>
      )}

      {/* Responded */}
      {responded.length > 0 && (
        <div className="space-y-3">
          <h3 className="text-lg font-display font-bold text-foreground">✅ Responded ({responded.length})</h3>
          {responded.map((n) => (
            <div key={n.id} className="bg-card rounded-2xl p-4 border border-border opacity-70">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center text-primary">
                  {deviceIcons[n.device_type]}
                </div>
                <div className="flex-1">
                  <span className="font-medium text-sm text-foreground">{deviceLabels[n.device_type]} at {n.location}</span>
                  <p className="text-xs text-muted-foreground">{timeAgo(n.created_at)} · +{n.points_awarded} pts earned</p>
                </div>
                <Check className="w-5 h-5 text-primary" />
              </div>
            </div>
          ))}
        </div>
      )}

      {loading && (
        <div className="text-center py-12 text-muted-foreground">Loading notifications...</div>
      )}
    </div>
  );
};

export default CCTVNotifications;
