import { Callout } from "@shared/schema";
import { MapPin, Zap, Crown, Sparkles, Clock } from "lucide-react";
import { formatDistanceToNow } from "date-fns";
import { motion } from "framer-motion";

const typeConfig = {
  swarm: {
    icon: Zap,
    color: "text-amber-400",
    bg: "bg-amber-400/10",
    border: "border-amber-400/20",
  },
  alpha: {
    icon: Crown,
    color: "text-red-400",
    bg: "bg-red-400/10",
    border: "border-red-400/20",
  },
  pheno: {
    icon: Sparkles,
    color: "text-purple-400",
    bg: "bg-purple-400/10",
    border: "border-purple-400/20",
  },
};

export function CalloutCard({ callout }: { callout: Callout }) {
  const config = typeConfig[callout.type as keyof typeof typeConfig] || typeConfig.swarm;
  const Icon = config.icon;

  return (
    <motion.div
      initial={{ opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      className={`relative p-4 rounded-lg border ${config.border} ${config.bg} bg-card hover:bg-card/80 transition-colors group`}
    >
      <div className="flex justify-between items-start mb-2">
        <div className="flex items-center gap-2">
          <div className={`p-1.5 rounded bg-background/50 ${config.color}`}>
            <Icon size={18} />
          </div>
          <div>
            <h3 className="font-display font-bold text-lg leading-tight text-white">
              {callout.pokemonName || "Unknown Pokemon"}
            </h3>
            <span className={`text-xs uppercase tracking-wider font-bold ${config.color}`}>
              {callout.type}
            </span>
          </div>
        </div>
        {callout.createdAt && (
          <div className="flex items-center gap-1 text-xs text-muted-foreground bg-background/30 px-2 py-1 rounded">
            <Clock size={12} />
            {formatDistanceToNow(new Date(callout.createdAt), { addSuffix: true })}
          </div>
        )}
      </div>

      <div className="space-y-2 mt-3 text-sm text-gray-300">
        <div className="flex items-start gap-2">
          <MapPin size={16} className="text-muted-foreground mt-0.5 shrink-0" />
          <span>
            <span className="font-semibold text-gray-400">{callout.region ? `${callout.region} - ` : ''}</span>
            {callout.location}
          </span>
        </div>

        {/* Alpha Specifics */}
        {callout.type === 'alpha' && (
          <div className="grid grid-cols-2 gap-2 mt-2 bg-black/20 p-2 rounded text-xs">
            <div><span className="text-muted-foreground">Gender:</span> {callout.gender || 'Any'}</div>
            <div><span className="text-muted-foreground">Egg Grp:</span> {callout.eggGroup || 'Unknown'}</div>
            {callout.ability && <div className="col-span-2"><span className="text-muted-foreground">Ability:</span> {callout.ability}</div>}
            {callout.moveset && <div className="col-span-2"><span className="text-muted-foreground">Moves:</span> {callout.moveset}</div>}
          </div>
        )}

        {/* Pheno Specifics */}
        {callout.type === 'pheno' && (
          <div className="mt-2">
            {callout.availablePokemon && (
              <div className="text-xs bg-black/20 p-2 rounded mb-2">
                <span className="text-muted-foreground block mb-1">Available:</span>
                {callout.availablePokemon}
              </div>
            )}
            {callout.imageUrl && (
              <div className="aspect-video rounded overflow-hidden border border-white/5 relative">
                 {/* Descriptive comment for dynamic image from user input */}
                 {/* User provided callout image */}
                <img src={callout.imageUrl} alt="Pheno location" className="w-full h-full object-cover" />
              </div>
            )}
          </div>
        )}
      </div>
    </motion.div>
  );
}
