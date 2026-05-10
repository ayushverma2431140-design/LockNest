import { useVaultStore } from '../../store';
import { format, isSameDay } from 'date-fns';
import { Sparkles, CalendarHeart } from 'lucide-react';
import { motion } from 'motion/react';

export default function MemoriesTab() {
  const files = useVaultStore((state) => state.files);
  const mediaFiles = files.filter(f => f.type === 'image' || f.type === 'video').sort((a,b) => b.date - a.date);

  // Group by day
  const groupedList: { dateString: string, items: typeof mediaFiles }[] = [];
  
  mediaFiles.forEach(file => {
    const dString = format(file.date, 'MMMM d, yyyy');
    const existing = groupedList.find(g => g.dateString === dString);
    if (existing) {
      existing.items.push(file);
    } else {
      groupedList.push({ dateString: dString, items: [file] });
    }
  });

  return (
    <div className="h-full w-full flex flex-col pt-8 pb-32 px-6">
      <div className="flex items-center justify-between mb-8">
        <div>
          <h1 className="text-3xl font-display font-bold text-white flex items-center gap-2">
            Memories <Sparkles className="text-neon-pink" />
          </h1>
          <p className="text-white/40 text-sm mt-1">Timeline flashback</p>
        </div>
      </div>

      <div className="flex-1 space-y-8">
        {groupedList.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-48 opacity-50">
            <CalendarHeart size={48} className="mb-4 text-white/20" />
            <p>Your timeline is empty.</p>
          </div>
        ) : (
          groupedList.map((group) => (
            <div key={group.dateString} className="relative">
              {/* Timeline Connector */}
              <div className="absolute top-8 bottom-0 left-3.5 w-px bg-white/10" />
              
              <div className="flex items-center gap-4 mb-4">
                <div className="w-7 h-7 rounded-full bg-white/10 backdrop-blur-md flex items-center justify-center border border-white/20 z-10">
                  <div className="w-2 h-2 rounded-full bg-neon-pink shadow-[0_0_8px_rgba(255,42,133,0.8)]" />
                </div>
                <h2 className="font-semibold text-white/80">{group.dateString}</h2>
              </div>
              
              <div className="pl-11 grid grid-cols-2 gap-3">
                {group.items.map((item, idx) => (
                  <motion.div
                    initial={{ opacity: 0, scale: 0.9 }}
                    whileInView={{ opacity: 1, scale: 1 }}
                    viewport={{ once: true }}
                    transition={{ delay: idx * 0.1 }}
                    key={item.id}
                    className="aspect-square rounded-2xl overflow-hidden glass-panel"
                  >
                    {item.type === 'image' && item.url ? (
                      <img src={item.url} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center bg-white/5">
                        <span className="text-xs text-white/40">{item.name}</span>
                      </div>
                    )}
                  </motion.div>
                ))}
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
