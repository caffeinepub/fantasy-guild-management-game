import React, { useState } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Sparkles, MessageCircle, Loader2, X } from 'lucide-react';
import { useGetAIAdvice } from '../hooks/useQueries';

interface AIAdvisorPanelProps {
  gameContext: {
    gold: number;
    adventurersCount: number;
    availableAdventurers: number;
    activeMissions: number;
    completedMissions: number;
    averageLevel: number;
    totalItems: number;
  };
  onClose?: () => void;
}

const AIAdvisorPanel: React.FC<AIAdvisorPanelProps> = ({ gameContext, onClose }) => {
  const [currentAdvice, setCurrentAdvice] = useState<string>('');
  const getAIAdviceMutation = useGetAIAdvice();

  const generateContextString = () => {
    return `Guild Status: ${gameContext.gold} gold, ${gameContext.adventurersCount} adventurers (${gameContext.availableAdventurers} available), ${gameContext.activeMissions} active missions, ${gameContext.completedMissions} completed missions, average level ${gameContext.averageLevel.toFixed(1)}, ${gameContext.totalItems} items in inventory. Provide strategic advice for guild management.`;
  };

  const getAdvice = async () => {
    const context = generateContextString();
    try {
      const advice = await getAIAdviceMutation.mutateAsync(context);
      setCurrentAdvice(advice);
    } catch (error) {
      console.error('Failed to get AI advice:', error);
      // Fallback to client-side advice if backend fails
      setCurrentAdvice(generateClientSideAdvice());
    }
  };

  const generateClientSideAdvice = (): string => {
    const adviceOptions: string[] = [];

    // Gold management advice
    if (gameContext.gold < 100) {
      adviceOptions.push("Your gold reserves are running low. Focus on completing easier missions to rebuild your treasury before attempting harder challenges.");
    } else if (gameContext.gold > 1000) {
      adviceOptions.push("You have substantial gold reserves! Consider investing in character upgrades or guild hall decorations to boost your long-term capabilities.");
    }

    // Adventurer management
    if (gameContext.availableAdventurers === 0 && gameContext.activeMissions > 0) {
      adviceOptions.push("All your adventurers are currently on missions. Consider recruiting more guild members to maintain operational flexibility.");
    } else if (gameContext.availableAdventurers > 3) {
      adviceOptions.push("You have several idle adventurers. Send them on missions to earn experience and rewards, or they'll grow restless!");
    }

    // Mission strategy
    if (gameContext.activeMissions === 0 && gameContext.availableAdventurers > 0) {
      adviceOptions.push("Your adventurers are ready for action! Check the mission board and assign them to quests that match their skill levels.");
    }

    // Level progression
    if (gameContext.averageLevel < 2) {
      adviceOptions.push("Your guild is still young. Focus on Easy and Medium difficulty missions to level up your adventurers safely.");
    } else if (gameContext.averageLevel >= 4) {
      adviceOptions.push("Your adventurers are becoming quite powerful! Consider tackling Hard or Legendary missions for greater rewards.");
    }

    // Resource management
    if (gameContext.totalItems > 10) {
      adviceOptions.push("Your inventory is well-stocked. Use these items to unlock special abilities or purchase guild hall decorations for permanent bonuses.");
    } else if (gameContext.totalItems < 3) {
      adviceOptions.push("Your item reserves are low. Complete missions that reward items, or visit the trading post to exchange gold for useful resources.");
    }

    // Balanced growth
    if (gameContext.completedMissions > 10 && gameContext.adventurersCount < 4) {
      adviceOptions.push("You've completed many missions with a small team. Recruiting more adventurers will allow you to tackle multiple missions simultaneously.");
    }

    // Guild hall bonuses
    if (gameContext.gold > 500 && gameContext.completedMissions > 5) {
      adviceOptions.push("Your guild is thriving! Invest in guild hall decorations to unlock permanent bonuses like increased gold from missions or faster healing.");
    }

    // General encouragement
    if (gameContext.completedMissions === 0) {
      adviceOptions.push("Welcome to guild management! Start by sending your adventurers on Easy missions to earn gold and experience. Build your reputation gradually!");
    }

    return adviceOptions.length > 0 
      ? adviceOptions[Math.floor(Math.random() * adviceOptions.length)]
      : "Your guild is progressing well. Keep balancing missions, upgrades, and resource management for optimal growth!";
  };

  React.useEffect(() => {
    // Generate initial advice when panel opens
    if (!currentAdvice) {
      setCurrentAdvice(generateClientSideAdvice());
    }
  }, []);

  return (
    <Card className="bg-slate-800/95 border-amber-500/30 shadow-2xl">
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="flex items-center gap-2 text-lg">
            <Sparkles className="w-5 h-5 text-amber-400" />
            Guild Advisor
          </CardTitle>
          {onClose && (
            <Button
              variant="ghost"
              size="sm"
              onClick={onClose}
              className="h-8 w-8 p-0"
            >
              <X className="w-4 h-4" />
            </Button>
          )}
        </div>
        <Badge variant="outline" className="w-fit text-xs bg-purple-500/20 text-purple-400 border-purple-500/30">
          AI-Powered Insights
        </Badge>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Advisor Portrait */}
        <div className="flex items-start gap-3">
          <div className="flex-shrink-0">
            <div className="w-16 h-20 rounded-lg overflow-hidden border-2 border-amber-500/30 shadow-lg">
              <img 
                src="/assets/generated/guild-advisor-portrait.dim_200x250.png"
                alt="Guild Advisor"
                className="w-full h-full object-cover"
              />
            </div>
          </div>
          <div className="flex-1">
            <div className="relative">
              <div className="absolute -left-2 top-2 w-0 h-0 border-t-8 border-t-transparent border-b-8 border-b-transparent border-r-8 border-r-slate-700/90" />
              <div className="bg-slate-700/90 rounded-lg p-3 backdrop-blur-sm">
                <ScrollArea className="max-h-32">
                  {getAIAdviceMutation.isPending ? (
                    <div className="flex items-center gap-2 text-slate-400">
                      <Loader2 className="w-4 h-4 animate-spin" />
                      <span className="text-sm">Consulting ancient wisdom...</span>
                    </div>
                  ) : (
                    <p className="text-sm text-slate-200 leading-relaxed">
                      {currentAdvice || "Greetings, Guild Master! I am here to provide strategic counsel for your guild's prosperity."}
                    </p>
                  )}
                </ScrollArea>
              </div>
            </div>
          </div>
        </div>

        {/* Guild Status Summary */}
        <div className="grid grid-cols-2 gap-2 text-xs">
          <div className="bg-slate-700/50 rounded p-2">
            <div className="text-slate-400">Gold</div>
            <div className="font-semibold text-amber-400">{gameContext.gold}</div>
          </div>
          <div className="bg-slate-700/50 rounded p-2">
            <div className="text-slate-400">Adventurers</div>
            <div className="font-semibold text-blue-400">{gameContext.adventurersCount}</div>
          </div>
          <div className="bg-slate-700/50 rounded p-2">
            <div className="text-slate-400">Active Missions</div>
            <div className="font-semibold text-purple-400">{gameContext.activeMissions}</div>
          </div>
          <div className="bg-slate-700/50 rounded p-2">
            <div className="text-slate-400">Avg Level</div>
            <div className="font-semibold text-emerald-400">{gameContext.averageLevel.toFixed(1)}</div>
          </div>
        </div>

        {/* Action Button */}
        <Button
          onClick={getAdvice}
          disabled={getAIAdviceMutation.isPending}
          className="w-full bg-amber-600 hover:bg-amber-700"
          size="sm"
        >
          <MessageCircle className="w-4 h-4 mr-2" />
          {getAIAdviceMutation.isPending ? 'Consulting...' : 'Get New Advice'}
        </Button>
      </CardContent>
    </Card>
  );
};

export default AIAdvisorPanel;
