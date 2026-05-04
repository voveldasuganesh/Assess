import { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Check, Plus, Camera, Upload } from 'lucide-react';
import { ecoActions, EcoAction } from '../data/sustainabilityData';
import { supabase } from '@/integrations/supabase/client';
import { useAuth } from '../contexts/AuthContext';
import { toast } from '@/hooks/use-toast';

interface ActionLoggerProps {
  onLogAction: (action: EcoAction, photoUrl?: string) => void;
}

const categories = [
  { id: 'all', label: 'All', icon: '🌍' },
  { id: 'transport', label: 'Transport', icon: '🚲' },
  { id: 'energy', label: 'Energy', icon: '⚡' },
  { id: 'water', label: 'Water', icon: '💧' },
  { id: 'waste', label: 'Waste', icon: '♻️' },
  { id: 'initiative', label: 'Initiatives', icon: '🌱' },
];

const ActionLogger = ({ onLogAction }: ActionLoggerProps) => {
  const { user } = useAuth();
  const [selectedCat, setSelectedCat] = useState('all');
  const [loggedToday, setLoggedToday] = useState<Set<string>>(new Set());
  const [uploadingAction, setUploadingAction] = useState<string | null>(null);
  const [photoPreview, setPhotoPreview] = useState<Record<string, string>>({});
  const [photoFiles, setPhotoFiles] = useState<Record<string, File>>({});
  const fileInputRefs = useRef<Record<string, HTMLInputElement | null>>({});

  const filtered = selectedCat === 'all'
    ? ecoActions
    : ecoActions.filter((a) => a.category === selectedCat);

  const handlePhotoSelect = (actionId: string, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5 * 1024 * 1024) {
      toast({ title: 'File too large', description: 'Photo must be under 5MB', variant: 'destructive' });
      return;
    }
    const url = URL.createObjectURL(file);
    setPhotoPreview((prev) => ({ ...prev, [actionId]: url }));
    setPhotoFiles((prev) => ({ ...prev, [actionId]: file }));
  };

  const uploadPhoto = async (actionId: string): Promise<string | null> => {
    const file = photoFiles[actionId];
    if (!file || !user) return null;

    const ext = file.name.split('.').pop();
    const path = `${user.id}/${actionId}_${Date.now()}.${ext}`;

    const { error } = await supabase.storage
      .from('action-photos')
      .upload(path, file);

    if (error) {
      toast({ title: 'Upload failed', description: error.message, variant: 'destructive' });
      return null;
    }

    const { data: urlData } = supabase.storage
      .from('action-photos')
      .getPublicUrl(path);

    return urlData.publicUrl;
  };

  const handleLog = async (action: EcoAction) => {
    if (loggedToday.has(action.id)) return;

    if (action.requiresPhoto && !photoFiles[action.id]) {
      toast({
        title: '📸 Photo Required',
        description: `Please upload a photo as proof for "${action.name}"`,
        variant: 'destructive',
      });
      return;
    }

    setUploadingAction(action.id);
    let photoUrl: string | undefined;

    if (action.requiresPhoto && photoFiles[action.id]) {
      const url = await uploadPhoto(action.id);
      if (!url) {
        setUploadingAction(null);
        return;
      }
      photoUrl = url;
    }

    setLoggedToday((prev) => new Set(prev).add(action.id));
    onLogAction(action, photoUrl);
    setUploadingAction(null);

    // Clean up preview
    if (photoPreview[action.id]) {
      URL.revokeObjectURL(photoPreview[action.id]);
      setPhotoPreview((prev) => {
        const next = { ...prev };
        delete next[action.id];
        return next;
      });
      setPhotoFiles((prev) => {
        const next = { ...prev };
        delete next[action.id];
        return next;
      });
    }

    toast({
      title: `+${action.points} points! ${action.icon}`,
      description: `You logged "${action.name}" — great job!`,
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-display font-bold text-foreground">Log Eco Actions</h2>
        <p className="text-muted-foreground mt-1">Track your sustainable activities and earn points</p>
      </div>

      {/* Category Filter */}
      <div className="flex gap-2 overflow-x-auto pb-2">
        {categories.map((cat) => (
          <button
            key={cat.id}
            onClick={() => setSelectedCat(cat.id)}
            className={`flex items-center gap-1.5 px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
              selectedCat === cat.id
                ? 'gradient-eco text-primary-foreground shadow-eco'
                : 'bg-muted text-muted-foreground hover:bg-muted/80'
            }`}
          >
            <span>{cat.icon}</span>
            {cat.label}
          </button>
        ))}
      </div>

      {/* Actions Grid */}
      <motion.div layout className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        <AnimatePresence mode="popLayout">
          {filtered.map((action) => {
            const done = loggedToday.has(action.id);
            const uploading = uploadingAction === action.id;
            return (
              <motion.div
                key={action.id}
                layout
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0, scale: 0.9 }}
                className={`bg-card rounded-2xl p-5 border transition-all ${
                  done ? 'border-primary/30 bg-eco-green-light' : 'border-border shadow-card hover:shadow-elevated'
                }`}
              >
                <div className="flex items-start justify-between mb-3">
                  <span className="text-3xl">{action.icon}</span>
                  <span className="px-2.5 py-1 rounded-full text-xs font-bold gradient-eco text-primary-foreground">
                    +{action.points} pts
                  </span>
                </div>
                <h3 className="font-display font-bold text-foreground">{action.name}</h3>
                <p className="text-sm text-muted-foreground mt-1 mb-2">{action.description}</p>
                {action.unit && (
                  <span className="inline-block px-2 py-0.5 rounded-full text-xs bg-muted text-muted-foreground mb-2">
                    Per {action.unit}
                  </span>
                )}
                <div className="flex items-center gap-2 text-xs text-muted-foreground mb-3">
                  {action.carbonSaved > 0 && <span>🌿 {action.carbonSaved}kg CO₂</span>}
                  {action.energySaved > 0 && <span>⚡ {action.energySaved}kWh</span>}
                  {action.waterSaved > 0 && <span>💧 {action.waterSaved}L</span>}
                </div>

                {/* Photo upload for required actions */}
                {action.requiresPhoto && !done && (
                  <div className="mb-3">
                    <input
                      type="file"
                      accept="image/*"
                      capture="environment"
                      className="hidden"
                      ref={(el) => { fileInputRefs.current[action.id] = el; }}
                      onChange={(e) => handlePhotoSelect(action.id, e)}
                    />
                    {photoPreview[action.id] ? (
                      <div className="relative">
                        <img
                          src={photoPreview[action.id]}
                          alt="Proof"
                          className="w-full h-32 object-cover rounded-xl border border-border"
                        />
                        <button
                          onClick={() => {
                            URL.revokeObjectURL(photoPreview[action.id]);
                            setPhotoPreview((prev) => { const n = { ...prev }; delete n[action.id]; return n; });
                            setPhotoFiles((prev) => { const n = { ...prev }; delete n[action.id]; return n; });
                          }}
                          className="absolute top-1 right-1 bg-background/80 rounded-full p-1 text-xs"
                        >
                          ✕
                        </button>
                      </div>
                    ) : (
                      <motion.button
                        whileHover={{ scale: 1.02 }}
                        whileTap={{ scale: 0.98 }}
                        onClick={() => fileInputRefs.current[action.id]?.click()}
                        className="w-full py-3 border-2 border-dashed border-primary/30 rounded-xl text-sm font-medium text-primary flex items-center justify-center gap-2 hover:bg-primary/5 transition-colors"
                      >
                        <Camera className="w-4 h-4" /> Upload Photo Proof
                      </motion.button>
                    )}
                  </div>
                )}

                <motion.button
                  whileHover={!done ? { scale: 1.03 } : {}}
                  whileTap={!done ? { scale: 0.97 } : {}}
                  onClick={() => handleLog(action)}
                  disabled={done || uploading}
                  className={`w-full py-2.5 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
                    done
                      ? 'bg-primary/10 text-primary cursor-default'
                      : uploading
                        ? 'bg-muted text-muted-foreground cursor-wait'
                        : 'gradient-eco text-primary-foreground shadow-eco hover:opacity-90'
                  }`}
                >
                  {done ? (
                    <><Check className="w-4 h-4" /> Logged Today</>
                  ) : uploading ? (
                    <><Upload className="w-4 h-4 animate-pulse" /> Uploading...</>
                  ) : (
                    <><Plus className="w-4 h-4" /> Log Action</>
                  )}
                </motion.button>
              </motion.div>
            );
          })}
        </AnimatePresence>
      </motion.div>
    </div>
  );
};

export default ActionLogger;
