import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';

interface BottomActionBarProps {
  totalLabel?: string;
  totalAmount: string;
  buttonText: string;
  buttonLink: string;
  secondaryButton?: {
    text: string;
    link: string;
  };
}

export default function BottomActionBar({ 
  totalLabel = 'Total Payment', 
  totalAmount, 
  buttonText, 
  buttonLink 
}: BottomActionBarProps) {
  return (
    <div className="fixed bottom-0 left-0 w-full bg-[#FFFAF2] dark:bg-[#053229] border-t border-[#355E58]/25 dark:border-slate-800 p-4 pb-8 z-50">
      <div className="max-w-3xl mx-auto flex gap-4">
        <div className="flex-1">
          <p className="text-xs text-[#355E58] dark:text-[#BCDDDC] font-medium uppercase tracking-wider mb-1">{totalLabel}</p>
          <p className="text-2xl font-black text-[#053229] dark:text-white">{totalAmount}</p>
        </div>
        <Link to={buttonLink} className="flex-1 bg-[#053229] text-[#FFFAF2] font-bold rounded-xl flex items-center justify-center gap-2 hover:bg-[#053229]/90 transition-all active:scale-95 shadow-lg shadow-primary/20">
          {buttonText}
          <ArrowRight className="w-4 h-4" />
        </Link>
      </div>
    </div>
  );
}
