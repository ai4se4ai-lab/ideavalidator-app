'use client';

import { useState } from 'react';
import { Sparkles, Copy, Check, RefreshCw } from 'lucide-react';
import { SavedItem } from '@/types';

interface HooksGeneratorProps {
  item: SavedItem;
  onHooksGenerated: (hooks: string[]) => void;
  isGenerating: boolean;
  setIsGenerating: (val: boolean) => void;
}

export default function HooksGenerator({
  item,
  onHooksGenerated,
  isGenerating,
  setIsGenerating,
}: HooksGeneratorProps) {
  const [copiedIndex, setCopiedIndex] = useState<number | null>(null);
  const [localHooks, setLocalHooks] = useState<string[]>(item.hooks || []);

  const generateHooks = async () => {
    setIsGenerating(true);
    
    // Simulate AI hook generation (in production, this would call an API)
    await new Promise(resolve => setTimeout(resolve, 1500));
    
    const hooks = generateHooksFromContent(item.title, item.content);
    setLocalHooks(hooks);
    onHooksGenerated(hooks);
    setIsGenerating(false);
  };

  const copyHook = async (hook: string, index: number) => {
    try {
      await navigator.clipboard.writeText(hook);
      setCopiedIndex(index);
      setTimeout(() => setCopiedIndex(null), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const displayHooks = localHooks.length > 0 ? localHooks : item.hooks || [];

  return (
    <div className="p-5 space-y-4">
      {displayHooks.length === 0 ? (
        <div className="text-center py-6">
          <p className="text-[var(--text-secondary)] mb-4">
            Generate engaging social media hooks from this content
          </p>
          <button
            onClick={generateHooks}
            disabled={isGenerating}
            className="btn btn-primary"
          >
            {isGenerating ? (
              <>
                <RefreshCw className="w-4 h-4 animate-spin" />
                Generating...
              </>
            ) : (
              <>
                <Sparkles className="w-4 h-4" />
                Generate Hooks
              </>
            )}
          </button>
        </div>
      ) : (
        <>
          <div className="flex items-center justify-between">
            <h4 className="text-sm font-semibold text-[var(--text-primary)]">
              Generated Hooks
            </h4>
            <button
              onClick={generateHooks}
              disabled={isGenerating}
              className="flex items-center gap-1 text-xs font-medium text-[var(--primary-700)] hover:text-[var(--primary-900)] transition-colors"
            >
              <RefreshCw className={`w-3 h-3 ${isGenerating ? 'animate-spin' : ''}`} />
              Regenerate
            </button>
          </div>

          <div className="space-y-3">
            {displayHooks.map((hook, index) => (
              <div
                key={index}
                className="group flex items-start gap-3 p-4 rounded-xl bg-white border border-[var(--border-light)] hover:border-[var(--primary-200)] transition-colors"
              >
                <span className="flex-shrink-0 w-6 h-6 rounded-full bg-[var(--primary-100)] text-[var(--primary-700)] text-xs font-semibold flex items-center justify-center">
                  {index + 1}
                </span>
                <p className="flex-1 text-sm text-[var(--text-primary)] leading-relaxed">
                  {hook}
                </p>
                <button
                  onClick={() => copyHook(hook, index)}
                  className={`
                    flex-shrink-0 p-2 rounded-lg transition-all
                    ${copiedIndex === index
                      ? 'bg-[var(--primary-100)] text-[var(--primary-700)]'
                      : 'text-[var(--text-muted)] hover:bg-[var(--bg-cream)] hover:text-[var(--text-primary)] opacity-0 group-hover:opacity-100'
                    }
                  `}
                  title="Copy to clipboard"
                >
                  {copiedIndex === index ? (
                    <Check className="w-4 h-4" />
                  ) : (
                    <Copy className="w-4 h-4" />
                  )}
                </button>
              </div>
            ))}
          </div>

          <div className="pt-3 border-t border-[var(--border-light)]">
            <p className="text-xs text-[var(--text-muted)]">
              💡 Tip: Use these hooks as opening lines for your social media posts to grab attention instantly.
            </p>
          </div>
        </>
      )}
    </div>
  );
}

/**
 * Generate hooks from content (client-side implementation)
 * In production, this could be replaced with an AI API call
 */
function generateHooksFromContent(title: string, content: string): string[] {
  const hooks: string[] = [];
  
  // Extract key concepts
  const words = content.toLowerCase().split(/\s+/);
  const hasNumbers = /\d+/.test(content);
  const hasQuestion = content.includes('?');
  
  // Hook patterns based on content
  const patterns = [
    // Curiosity hook
    () => `Most people don't realize this about ${extractTopic(title)}...`,
    // Numbers hook
    () => hasNumbers 
      ? `Here's what ${extractNumbers(content)} taught me about ${extractTopic(title)}:`
      : `The ${Math.floor(Math.random() * 3) + 3} things I learned about ${extractTopic(title)} that nobody talks about:`,
    // Question hook
    () => `What if I told you that ${extractTopic(title).toLowerCase()} could change everything?`,
    // Story hook  
    () => `I spent ${['weeks', 'months', '100+ hours'][Math.floor(Math.random() * 3)]} studying ${extractTopic(title).toLowerCase()}. Here's the truth:`,
    // Contrarian hook
    () => `Everyone's talking about ${extractTopic(title).toLowerCase()}, but they're missing the point.`,
  ];
  
  // Generate 4-5 unique hooks
  const selectedPatterns = shuffleArray([...patterns]).slice(0, Math.floor(Math.random() * 2) + 4);
  
  for (const pattern of selectedPatterns) {
    hooks.push(pattern());
  }
  
  return hooks;
}

function extractTopic(title: string): string {
  // Remove common prefixes and clean up
  const cleaned = title
    .replace(/^(how|why|what|the|a|an)\s+/i, '')
    .replace(/[:.!?]+$/, '')
    .split(/[:.!?]/)[0]
    .trim();
  
  // Capitalize first letter
  return cleaned.charAt(0).toUpperCase() + cleaned.slice(1);
}

function extractNumbers(content: string): string {
  const matches = content.match(/\d+[%kKmM]?|\$\d+[kKmM]?/g);
  if (matches && matches.length > 0) {
    return matches[0];
  }
  return 'the data';
}

function shuffleArray<T>(array: T[]): T[] {
  const shuffled = [...array];
  for (let i = shuffled.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
  }
  return shuffled;
}

