import { useState } from 'react';
import { ChevronDown, Monitor, Smartphone, HelpCircle } from 'lucide-react';

const instructions = {
  m: [
    {
      title: 'Radio On-Screen Method',
      steps: [
        'Turn on the radio (it should display "CODE")',
        'Press and hold buttons 2 and 6 together',
        'The serial number will appear instantly',
        'Look for format: M followed by 6 digits (e.g., M123456)',
      ],
      icon: Monitor,
    },
    {
      title: 'Radio Removal Method',
      steps: [
        "If the screen method doesn't work, remove the radio from the dashboard",
        'Use radio removal keys (PC5-132) or thin metal strips',
        'Look for the white label on the metal casing',
        'The serial number starts with M followed by 6 digits',
      ],
      icon: Smartphone,
    },
  ],
  v: [
    {
      title: 'Radio On-Screen Method (6000CD)',
      steps: [
        'Turn on the radio (it should display "CODE")',
        'Press and hold buttons 1 and 6 together for 20 seconds',
        'The radio will cycle through information screens',
        'The serial will appear last — format: V followed by 6 digits (e.g., V654321)',
      ],
      icon: Monitor,
    },
    {
      title: 'Radio Removal Method',
      steps: [
        "If the screen method doesn't work, remove the radio from the dashboard",
        'Use radio removal keys (PC5-132)',
        'Look for the white label on the metal casing or side',
        'The serial number starts with V followed by 6 digits',
      ],
      icon: Smartphone,
    },
  ],
};

interface HowToFindProps {
  type: 'm' | 'v';
}

export function HowToFind({ type }: HowToFindProps) {
  const [isOpen, setIsOpen] = useState(false);
  const methods = instructions[type];

  return (
    <div className="rounded-xl border border-slate-800 bg-slate-900/30">
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="flex w-full items-center justify-between p-4 text-left transition-colors hover:text-white"
        aria-expanded={isOpen}
      >
        <div className="flex items-center gap-2">
          <HelpCircle className="h-4 w-4 text-slate-400" />
          <span className="text-sm font-medium text-slate-300">How to find your serial number</span>
        </div>
        <ChevronDown
          className={`h-4 w-4 text-slate-500 transition-transform duration-200 ${
            isOpen ? 'rotate-180' : ''
          }`}
        />
      </button>

      {isOpen && (
        <div className="border-t border-slate-800 px-4 pb-4 pt-3">
          <div className="space-y-4">
            {methods.map((method, i) => (
              <div key={i}>
                <div className="flex items-center gap-2">
                  <method.icon className="h-3.5 w-3.5 text-emerald-400" />
                  <span className="text-xs font-medium text-slate-300">{method.title}</span>
                </div>
                <ol className="mt-2 space-y-1.5 pl-5">
                  {method.steps.map((step, j) => (
                    <li key={j} className="text-xs leading-relaxed text-slate-400">
                      {j + 1}. {step}
                    </li>
                  ))}
                </ol>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}