import React, { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogDescription, DialogFooter, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import { 
  Sword, 
  Shield, 
  Wand2, 
  Target, 
  Coins, 
  Package, 
  Users, 
  MapPin, 
  Clock, 
  Star,
  Heart,
  Zap,
  Crown,
  Gem,
  ArrowUpDown,
  TrendingUp,
  Sparkles,
  Plus,
  Minus,
  Home,
  Scroll,
  AlertTriangle,
  Save,
  Loader2,
  MessageSquare
} from 'lucide-react';
import { toast } from 'sonner';
import { useInternetIdentity } from '../hooks/useInternetIdentity';
import { useGetCallerUserProfile, useSaveCallerUserProfile, useLoadGameState, useSaveGameState, useRecordEvent, useGetAIAdvice } from '../hooks/useQueries';
import LoginButton from './LoginButton';
import ProfileSetup from './ProfileSetup';
import AIAdvisorPanel from './AIAdvisorPanel';
import type { GameState as BackendGameState } from '../backend';

interface Adventurer {
  id: string;
  name: string;
  class: 'Warrior' | 'Mage' | 'Archer' | 'Rogue';
  level: number;
  health: number;
  maxHealth: number;
  attack: number;
  defense: number;
  magic: number;
  status: 'available' | 'on_mission' | 'resting';
  experience: number;
  missionId?: string;
  upgrades: {
    attackUpgrades: number;
    defenseUpgrades: number;
    magicUpgrades: number;
    healthUpgrades: number;
  };
  specialAbilities: string[];
}

interface Mission {
  id: string;
  name: string;
  description: string;
  difficulty: 'Easy' | 'Medium' | 'Hard' | 'Legendary';
  duration: number;
  requirements: {
    minLevel: number;
    preferredClass?: string;
  };
  rewards: {
    gold: number;
    experience: number;
    items?: string[];
  };
  status: 'available' | 'in_progress' | 'completed';
  assignedAdventurers: string[];
  startTime?: number;
}

interface TradeItem {
  name: string;
  goldValue: number;
  description: string;
  category: 'weapon' | 'armor' | 'potion' | 'material';
}

interface HallDecoration {
  id: string;
  name: string;
  description: string;
  cost: { gold: number; items?: Record<string, number> };
  bonus: { type: string; value: number; description: string };
  image: string;
  purchased: boolean;
  position?: { x: number; y: number };
}

interface RandomEvent {
  id: string;
  name: string;
  description: string;
  image: string;
  choices: {
    text: string;
    outcome: {
      gold?: number;
      items?: Record<string, number>;
      adventurerEffect?: { type: 'damage' | 'heal' | 'experience'; value: number };
      message: string;
    };
  }[];
}

interface LocalGameState {
  gold: number;
  items: Record<string, number>;
  adventurers: Adventurer[];
  missions: Mission[];
  completedMissions: number;
  hallDecorations: HallDecoration[];
  eventHistory: { eventName: string; choice: string; timestamp: number }[];
}

const tradeItems: TradeItem[] = [
  { name: 'Health Potion', goldValue: 25, description: 'Restores health to adventurers', category: 'potion' },
  { name: 'Magic Scroll', goldValue: 40, description: 'Contains ancient magical knowledge', category: 'material' },
  { name: 'Iron Sword', goldValue: 80, description: 'A sturdy weapon for warriors', category: 'weapon' },
  { name: 'Leather Armor', goldValue: 60, description: 'Basic protection for adventurers', category: 'armor' },
  { name: 'Ancient Scroll', goldValue: 120, description: 'Rare magical artifact', category: 'material' },
  { name: 'Magic Crystal', goldValue: 100, description: 'Crystallized magical energy', category: 'material' },
  { name: 'Dragon Scale', goldValue: 300, description: 'Legendary crafting material', category: 'material' },
  { name: 'Legendary Weapon', goldValue: 500, description: 'Weapon of immense power', category: 'weapon' },
  { name: 'Stolen Goods', goldValue: 35, description: 'Recovered stolen items', category: 'material' }
];

const specialAbilities = [
  { name: 'Berserker Rage', cost: { gold: 200, items: { 'Dragon Scale': 1 } }, description: 'Increases attack by 50% for missions', class: 'Warrior' },
  { name: 'Arcane Mastery', cost: { gold: 180, items: { 'Magic Crystal': 2 } }, description: 'Doubles magic effectiveness', class: 'Mage' },
  { name: 'Eagle Eye', cost: { gold: 150, items: { 'Ancient Scroll': 1 } }, description: 'Never misses critical shots', class: 'Archer' },
  { name: 'Shadow Step', cost: { gold: 160, items: { 'Stolen Goods': 2 } }, description: 'Can avoid damage completely', class: 'Rogue' },
  { name: 'Iron Will', cost: { gold: 100, items: { 'Health Potion': 3 } }, description: 'Immune to status effects', class: 'all' }
];

const hallDecorations: HallDecoration[] = [
  {
    id: 'throne',
    name: 'Grand Throne',
    description: 'A majestic throne that inspires your guild members',
    cost: { gold: 300, items: { 'Dragon Scale': 1 } },
    bonus: { type: 'recruitment', value: 20, description: '+20% recruitment discount' },
    image: '/assets/generated/throne-decoration.dim_200x200.png',
    purchased: false,
    position: { x: 15, y: 45 }
  },
  {
    id: 'treasure-chest',
    name: 'Treasure Chest Display',
    description: 'Showcases your guild\'s wealth and success',
    cost: { gold: 200, items: { 'Magic Crystal': 2 } },
    bonus: { type: 'gold', value: 10, description: '+10% gold from missions' },
    image: '/assets/generated/treasure-chest-decoration.dim_150x150.png',
    purchased: false,
    position: { x: 75, y: 60 }
  },
  {
    id: 'tapestry',
    name: 'Guild Tapestry',
    description: 'A beautiful tapestry depicting your guild\'s victories',
    cost: { gold: 150, items: { 'Ancient Scroll': 1 } },
    bonus: { type: 'experience', value: 15, description: '+15% experience from missions' },
    image: '/assets/generated/guild-tapestry.dim_180x250.png',
    purchased: false,
    position: { x: 85, y: 25 }
  },
  {
    id: 'fireplace',
    name: 'Enchanted Fireplace',
    description: 'A magical fireplace that speeds up recovery',
    cost: { gold: 250, items: { 'Health Potion': 3 } },
    bonus: { type: 'healing', value: 50, description: '+50% faster healing for resting adventurers' },
    image: '/assets/generated/fireplace-decoration.dim_200x180.png',
    purchased: false,
    position: { x: 45, y: 55 }
  }
];

const randomEvents: RandomEvent[] = [
  {
    id: 'monster-attack',
    name: 'Monster Attack!',
    description: 'A group of monsters is attacking the guild hall! How do you respond?',
    image: '/assets/generated/monster-attack-event.dim_300x200.png',
    choices: [
      {
        text: 'Send all available adventurers to fight',
        outcome: {
          gold: 100,
          adventurerEffect: { type: 'damage', value: 15 },
          message: 'Your adventurers fought bravely! They defeated the monsters but took some damage. Gained 100 gold from monster loot.'
        }
      },
      {
        text: 'Pay them off with gold',
        outcome: {
          gold: -150,
          message: 'You paid the monsters to leave. They took 150 gold but no one was harmed.'
        }
      },
      {
        text: 'Fortify defenses and wait',
        outcome: {
          gold: -50,
          message: 'You spent 50 gold on defenses. The monsters eventually left, but you lost some resources.'
        }
      }
    ]
  },
  {
    id: 'treasure-discovery',
    name: 'Treasure Discovery!',
    description: 'Your adventurers discovered a hidden treasure cache nearby!',
    image: '/assets/generated/treasure-discovery-event.dim_300x200.png',
    choices: [
      {
        text: 'Claim all the treasure',
        outcome: {
          gold: 200,
          items: { 'Magic Crystal': 1, 'Ancient Scroll': 1 },
          message: 'You claimed the entire treasure! Gained 200 gold and valuable items.'
        }
      },
      {
        text: 'Share with the local village',
        outcome: {
          gold: 100,
          adventurerEffect: { type: 'experience', value: 50 },
          message: 'You shared the treasure with the village. They are grateful! Gained 100 gold and your adventurers earned 50 experience.'
        }
      },
      {
        text: 'Donate to the guild treasury',
        outcome: {
          gold: 150,
          items: { 'Health Potion': 3 },
          message: 'You invested in the guild. Gained 150 gold and 3 Health Potions for future missions.'
        }
      }
    ]
  },
  {
    id: 'merchant-visit',
    name: 'Traveling Merchant',
    description: 'A mysterious merchant offers you a special deal!',
    image: '/assets/generated/merchant-visit-event.dim_300x200.png',
    choices: [
      {
        text: 'Buy rare items (200 gold)',
        outcome: {
          gold: -200,
          items: { 'Dragon Scale': 1, 'Legendary Weapon': 1 },
          message: 'You purchased rare items from the merchant! Lost 200 gold but gained valuable equipment.'
        }
      },
      {
        text: 'Sell excess items',
        outcome: {
          gold: 120,
          message: 'You sold some items to the merchant and gained 120 gold.'
        }
      },
      {
        text: 'Decline the offer',
        outcome: {
          message: 'You politely declined. The merchant moves on to the next town.'
        }
      }
    ]
  }
];

const initialAdventurers: Adventurer[] = [
  {
    id: '1',
    name: 'Sir Gareth',
    class: 'Warrior',
    level: 3,
    health: 100,
    maxHealth: 100,
    attack: 15,
    defense: 12,
    magic: 3,
    status: 'available',
    experience: 150,
    upgrades: { attackUpgrades: 0, defenseUpgrades: 0, magicUpgrades: 0, healthUpgrades: 0 },
    specialAbilities: []
  },
  {
    id: '2',
    name: 'Lyra Moonwhisper',
    class: 'Mage',
    level: 2,
    health: 70,
    maxHealth: 70,
    attack: 6,
    defense: 4,
    magic: 18,
    status: 'available',
    experience: 80,
    upgrades: { attackUpgrades: 0, defenseUpgrades: 0, magicUpgrades: 0, healthUpgrades: 0 },
    specialAbilities: []
  }
];

const availableMissions: Mission[] = [
  {
    id: '1',
    name: 'Goblin Camp Raid',
    description: 'Clear out a goblin encampment threatening nearby villages.',
    difficulty: 'Easy',
    duration: 15,
    requirements: { minLevel: 1 },
    rewards: { gold: 50, experience: 25 },
    status: 'available',
    assignedAdventurers: []
  },
  {
    id: '2',
    name: 'Ancient Ruins Exploration',
    description: 'Explore mysterious ruins and recover ancient artifacts.',
    difficulty: 'Medium',
    duration: 30,
    requirements: { minLevel: 2, preferredClass: 'Mage' },
    rewards: { gold: 120, experience: 60, items: ['Ancient Scroll', 'Magic Crystal'] },
    status: 'available',
    assignedAdventurers: []
  },
  {
    id: '3',
    name: 'Dragon\'s Lair',
    description: 'Face the legendary dragon and claim its treasure hoard.',
    difficulty: 'Legendary',
    duration: 60,
    requirements: { minLevel: 5 },
    rewards: { gold: 500, experience: 200, items: ['Dragon Scale', 'Legendary Weapon'] },
    status: 'available',
    assignedAdventurers: []
  },
  {
    id: '4',
    name: 'Bandit Hideout',
    description: 'Infiltrate and eliminate a dangerous bandit group.',
    difficulty: 'Medium',
    duration: 25,
    requirements: { minLevel: 2, preferredClass: 'Rogue' },
    rewards: { gold: 80, experience: 40, items: ['Stolen Goods'] },
    status: 'available',
    assignedAdventurers: []
  }
];

const getInitialGameState = (): LocalGameState => ({
  gold: 500,
  items: { 'Health Potion': 3, 'Magic Scroll': 1 },
  adventurers: initialAdventurers,
  missions: availableMissions,
  completedMissions: 0,
  hallDecorations: hallDecorations.map(d => ({ ...d })),
  eventHistory: []
});

const GuildManagementGame: React.FC = () => {
  const { identity, isInitializing } = useInternetIdentity();
  const { data: userProfile, isLoading: profileLoading, isFetched: profileFetched } = useGetCallerUserProfile();
  const saveProfileMutation = useSaveCallerUserProfile();
  const { data: loadedGameState, isLoading: gameStateLoading } = useLoadGameState();
  const saveGameStateMutation = useSaveGameState();
  const recordEventMutation = useRecordEvent();
  const getAIAdviceMutation = useGetAIAdvice();

  const isAuthenticated = !!identity;
  const showProfileSetup = isAuthenticated && !profileLoading && profileFetched && userProfile === null;

  const [gameState, setGameState] = useState<LocalGameState>(getInitialGameState());
  const [selectedAdventurer, setSelectedAdventurer] = useState<string | null>(null);
  const [tradeQuantities, setTradeQuantities] = useState<Record<string, number>>({});
  const [currentEvent, setCurrentEvent] = useState<RandomEvent | null>(null);
  const [showEventDialog, setShowEventDialog] = useState(false);
  const [hasLoadedFromBackend, setHasLoadedFromBackend] = useState(false);
  const [isSaving, setIsSaving] = useState(false);
  const [showAIAdvisor, setShowAIAdvisor] = useState(false);
  const [eventAIAdvice, setEventAIAdvice] = useState<string>('');

  // Load game state from backend when user logs in
  useEffect(() => {
    if (isAuthenticated && loadedGameState && !hasLoadedFromBackend) {
      try {
        const backendState = loadedGameState;
        
        // Convert backend format to local format
        const guildMembersMap = new Map(backendState.guildMembers);
        const missionsMap = new Map(backendState.missions);
        const resourcesMap = new Map(backendState.resources.map(([k, v]) => [k, Number(v)]));

        // Parse adventurers from backend
        const adventurersData = guildMembersMap.get('adventurers');
        const adventurers = adventurersData ? JSON.parse(adventurersData) : initialAdventurers;

        // Parse missions from backend
        const missionsData = missionsMap.get('missions');
        const missions = missionsData ? JSON.parse(missionsData) : availableMissions;

        // Parse other data
        const itemsData = resourcesMap.get('items') || 0;
        const items = itemsData ? JSON.parse(String(itemsData)) : { 'Health Potion': 3, 'Magic Scroll': 1 };

        const decorationsData = guildMembersMap.get('hallDecorations');
        const hallDecorationsState = decorationsData ? JSON.parse(decorationsData) : hallDecorations.map(d => ({ ...d }));

        const eventsData = guildMembersMap.get('eventHistory');
        const eventHistory = eventsData ? JSON.parse(eventsData) : [];

        setGameState({
          gold: resourcesMap.get('gold') || 500,
          items,
          adventurers,
          missions,
          completedMissions: resourcesMap.get('completedMissions') || 0,
          hallDecorations: hallDecorationsState,
          eventHistory
        });

        setHasLoadedFromBackend(true);
        toast.success('Game progress loaded!');
      } catch (error) {
        console.error('Error loading game state:', error);
        toast.error('Failed to load game progress');
      }
    }
  }, [isAuthenticated, loadedGameState, hasLoadedFromBackend]);

  // Auto-save game state periodically
  useEffect(() => {
    if (!isAuthenticated || !hasLoadedFromBackend) return;

    const saveInterval = setInterval(() => {
      saveGameToBackend();
    }, 60000); // Save every 60 seconds

    return () => clearInterval(saveInterval);
  }, [isAuthenticated, gameState, hasLoadedFromBackend]);

  const saveGameToBackend = async () => {
    if (!isAuthenticated || isSaving) return;

    try {
      setIsSaving(true);

      // Convert local format to backend format
      const backendState: BackendGameState = {
        guildMembers: [
          ['adventurers', JSON.stringify(gameState.adventurers)],
          ['hallDecorations', JSON.stringify(gameState.hallDecorations)],
          ['eventHistory', JSON.stringify(gameState.eventHistory)]
        ],
        missions: [
          ['missions', JSON.stringify(gameState.missions)]
        ],
        resources: [
          ['gold', BigInt(gameState.gold)],
          ['items', BigInt(JSON.stringify(gameState.items))],
          ['completedMissions', BigInt(gameState.completedMissions)]
        ],
        eventHistory: [],
        aiInteractionHistory: []
      };

      await saveGameStateMutation.mutateAsync(backendState);
    } catch (error) {
      console.error('Error saving game state:', error);
    } finally {
      setIsSaving(false);
    }
  };

  const handleSaveProfile = async (name: string) => {
    await saveProfileMutation.mutateAsync({ name });
  };

  // Random event trigger with AI advice
  useEffect(() => {
    if (!isAuthenticated) return;

    const eventInterval = setInterval(() => {
      if (Math.random() < 0.05) {
        const event = randomEvents[Math.floor(Math.random() * randomEvents.length)];
        setCurrentEvent(event);
        setShowEventDialog(true);
        
        // Generate AI advice for the event
        generateEventAIAdvice(event);
      }
    }, 30000);

    return () => clearInterval(eventInterval);
  }, [isAuthenticated, gameState]);

  const generateEventAIAdvice = async (event: RandomEvent) => {
    const context = `Event: ${event.name}. Guild has ${gameState.gold} gold, ${gameState.adventurers.length} adventurers (${gameState.adventurers.filter(a => a.status === 'available').length} available), average level ${(gameState.adventurers.reduce((sum, a) => sum + a.level, 0) / gameState.adventurers.length).toFixed(1)}. Provide brief strategic advice for this event.`;
    
    try {
      const advice = await getAIAdviceMutation.mutateAsync(context);
      setEventAIAdvice(advice);
    } catch (error) {
      // Fallback to client-side advice
      setEventAIAdvice(generateClientSideEventAdvice(event));
    }
  };

  const generateClientSideEventAdvice = (event: RandomEvent): string => {
    const adviceMap: Record<string, string> = {
      'monster-attack': gameState.adventurers.filter(a => a.status === 'available').length >= 2
        ? "You have enough adventurers to fight. Consider the combat option if your team is healthy."
        : "With limited available adventurers, paying off the monsters might be safer to avoid casualties.",
      'treasure-discovery': gameState.gold < 200
        ? "Your gold is low. Claiming all the treasure would significantly boost your resources."
        : "You're financially stable. Sharing with the village could earn goodwill and experience for your team.",
      'merchant-visit': gameState.gold > 300 && gameState.completedMissions > 5
        ? "You can afford rare items. This is a good opportunity to acquire legendary equipment."
        : "If gold is tight, selling excess items or declining might be wiser."
    };

    return adviceMap[event.id] || "Consider your current resources and guild needs when making this decision.";
  };

  const getHallBonus = (type: string): number => {
    const decoration = gameState.hallDecorations.find(d => d.bonus.type === type && d.purchased);
    return decoration ? decoration.bonus.value : 0;
  };

  // Update mission progress
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prev => {
        const updatedMissions = prev.missions.map(mission => {
          if (mission.status === 'in_progress' && mission.startTime) {
            const elapsed = Date.now() - mission.startTime;
            const duration = mission.duration * 60 * 1000;
            
            if (elapsed >= duration) {
              const success = Math.random() > 0.3;
              
              if (success) {
                toast.success(`Mission "${mission.name}" completed successfully!`);
                
                const goldBonus = getHallBonus('gold');
                const expBonus = getHallBonus('experience');
                const goldReward = Math.floor(mission.rewards.gold * (1 + goldBonus / 100));
                const expReward = Math.floor(mission.rewards.experience * (1 + expBonus / 100));
                
                const updatedAdventurers = prev.adventurers.map(adv => {
                  if (mission.assignedAdventurers.includes(adv.id)) {
                    return {
                      ...adv,
                      status: 'available' as const,
                      experience: adv.experience + expReward,
                      level: Math.floor((adv.experience + expReward) / 100) + 1,
                      missionId: undefined
                    };
                  }
                  return adv;
                });
                
                setGameState(prevState => ({
                  ...prevState,
                  gold: prevState.gold + goldReward,
                  items: {
                    ...prevState.items,
                    ...(mission.rewards.items?.reduce((acc, item) => ({
                      ...acc,
                      [item]: (prevState.items[item] || 0) + 1
                    }), {}) || {})
                  },
                  adventurers: updatedAdventurers,
                  completedMissions: prevState.completedMissions + 1
                }));
              } else {
                toast.error(`Mission "${mission.name}" failed. Adventurers are resting.`);
                
                const updatedAdventurers = prev.adventurers.map(adv => {
                  if (mission.assignedAdventurers.includes(adv.id)) {
                    return {
                      ...adv,
                      status: 'resting' as const,
                      health: Math.max(10, adv.health - 20),
                      missionId: undefined
                    };
                  }
                  return adv;
                });
                
                setGameState(prevState => ({
                  ...prevState,
                  adventurers: updatedAdventurers
                }));
              }
              
              return {
                ...mission,
                status: 'completed' as const,
                assignedAdventurers: [],
                startTime: undefined
              };
            }
          }
          return mission;
        });
        
        return { ...prev, missions: updatedMissions };
      });
    }, 1000);

    return () => clearInterval(interval);
  }, []);

  // Rest adventurers
  useEffect(() => {
    const interval = setInterval(() => {
      setGameState(prev => {
        const healingBonus = getHallBonus('healing');
        const healAmount = Math.floor(5 * (1 + healingBonus / 100));
        
        return {
          ...prev,
          adventurers: prev.adventurers.map(adv => {
            if (adv.status === 'resting' && adv.health < adv.maxHealth) {
              const newHealth = Math.min(adv.maxHealth, adv.health + healAmount);
              return {
                ...adv,
                health: newHealth,
                status: newHealth === adv.maxHealth ? 'available' : 'resting'
              };
            }
            return adv;
          })
        };
      });
    }, 2000);

    return () => clearInterval(interval);
  }, [gameState.hallDecorations]);

  const getClassIcon = (className: string) => {
    switch (className) {
      case 'Warrior': return <Sword className="w-4 h-4" />;
      case 'Mage': return <Wand2 className="w-4 h-4" />;
      case 'Archer': return <Target className="w-4 h-4" />;
      case 'Rogue': return <Shield className="w-4 h-4" />;
      default: return <Sword className="w-4 h-4" />;
    }
  };

  const getDifficultyColor = (difficulty: string) => {
    switch (difficulty) {
      case 'Easy': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'Medium': return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
      case 'Hard': return 'bg-red-500/20 text-red-400 border-red-500/30';
      case 'Legendary': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
      default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
    }
  };

  const sendOnMission = (missionId: string, adventurerId: string) => {
    const mission = gameState.missions.find(m => m.id === missionId);
    const adventurer = gameState.adventurers.find(a => a.id === adventurerId);
    
    if (!mission || !adventurer) return;
    
    if (adventurer.status !== 'available') {
      toast.error('Adventurer is not available for missions');
      return;
    }
    
    if (adventurer.level < mission.requirements.minLevel) {
      toast.error(`Adventurer level too low. Minimum level: ${mission.requirements.minLevel}`);
      return;
    }
    
    setGameState(prev => ({
      ...prev,
      missions: prev.missions.map(m => 
        m.id === missionId 
          ? { ...m, status: 'in_progress', assignedAdventurers: [adventurerId], startTime: Date.now() }
          : m
      ),
      adventurers: prev.adventurers.map(a => 
        a.id === adventurerId 
          ? { ...a, status: 'on_mission', missionId }
          : a
      )
    }));
    
    toast.success(`${adventurer.name} has been sent on "${mission.name}"`);
  };

  const recruitAdventurer = () => {
    const recruitmentBonus = getHallBonus('recruitment');
    const cost = Math.floor(100 * (1 - recruitmentBonus / 100));
    
    if (gameState.gold < cost) {
      toast.error(`Not enough gold to recruit an adventurer (${cost} gold required)`);
      return;
    }

    const names = ['Thorin', 'Elara', 'Kael', 'Zara', 'Finn', 'Maya', 'Rex', 'Luna'];
    const classes: ('Warrior' | 'Mage' | 'Archer' | 'Rogue')[] = ['Warrior', 'Mage', 'Archer', 'Rogue'];
    
    const newAdventurer: Adventurer = {
      id: Date.now().toString(),
      name: names[Math.floor(Math.random() * names.length)],
      class: classes[Math.floor(Math.random() * classes.length)],
      level: 1,
      health: 50 + Math.floor(Math.random() * 30),
      maxHealth: 50 + Math.floor(Math.random() * 30),
      attack: 8 + Math.floor(Math.random() * 6),
      defense: 5 + Math.floor(Math.random() * 6),
      magic: 3 + Math.floor(Math.random() * 10),
      status: 'available',
      experience: 0,
      upgrades: { attackUpgrades: 0, defenseUpgrades: 0, magicUpgrades: 0, healthUpgrades: 0 },
      specialAbilities: []
    };
    
    newAdventurer.maxHealth = newAdventurer.health;
    
    setGameState(prev => ({
      ...prev,
      gold: prev.gold - cost,
      adventurers: [...prev.adventurers, newAdventurer]
    }));
    
    toast.success(`${newAdventurer.name} the ${newAdventurer.class} has joined your guild!`);
  };

  const getMissionProgress = (mission: Mission) => {
    if (mission.status !== 'in_progress' || !mission.startTime) return 0;
    const elapsed = Date.now() - mission.startTime;
    const duration = mission.duration * 60 * 1000;
    return Math.min(100, (elapsed / duration) * 100);
  };

  const getTimeRemaining = (mission: Mission) => {
    if (mission.status !== 'in_progress' || !mission.startTime) return '';
    const elapsed = Date.now() - mission.startTime;
    const duration = mission.duration * 60 * 1000;
    const remaining = Math.max(0, duration - elapsed);
    const minutes = Math.floor(remaining / 60000);
    const seconds = Math.floor((remaining % 60000) / 1000);
    return `${minutes}:${seconds.toString().padStart(2, '0')}`;
  };

  const buyItem = (itemName: string, quantity: number) => {
    const tradeItem = tradeItems.find(item => item.name === itemName);
    if (!tradeItem) return;

    const totalCost = tradeItem.goldValue * quantity;
    if (gameState.gold < totalCost) {
      toast.error('Not enough gold for this trade');
      return;
    }

    setGameState(prev => ({
      ...prev,
      gold: prev.gold - totalCost,
      items: {
        ...prev.items,
        [itemName]: (prev.items[itemName] || 0) + quantity
      }
    }));

    toast.success(`Bought ${quantity}x ${itemName} for ${totalCost} gold`);
    setTradeQuantities(prev => ({ ...prev, [itemName]: 1 }));
  };

  const sellItem = (itemName: string, quantity: number) => {
    const tradeItem = tradeItems.find(item => item.name === itemName);
    if (!tradeItem) return;

    const currentQuantity = gameState.items[itemName] || 0;
    if (currentQuantity < quantity) {
      toast.error('Not enough items to sell');
      return;
    }

    const totalValue = tradeItem.goldValue * quantity;
    
    setGameState(prev => ({
      ...prev,
      gold: prev.gold + totalValue,
      items: {
        ...prev.items,
        [itemName]: Math.max(0, currentQuantity - quantity)
      }
    }));

    toast.success(`Sold ${quantity}x ${itemName} for ${totalValue} gold`);
    setTradeQuantities(prev => ({ ...prev, [itemName]: 1 }));
  };

  const upgradeAdventurerStat = (adventurerId: string, stat: 'attack' | 'defense' | 'magic' | 'health') => {
    const adventurer = gameState.adventurers.find(a => a.id === adventurerId);
    if (!adventurer) return;

    const currentUpgrades = adventurer.upgrades[`${stat}Upgrades`];
    const cost = (currentUpgrades + 1) * 50;

    if (gameState.gold < cost) {
      toast.error(`Not enough gold. Need ${cost} gold for this upgrade.`);
      return;
    }

    setGameState(prev => ({
      ...prev,
      gold: prev.gold - cost,
      adventurers: prev.adventurers.map(a => {
        if (a.id === adventurerId) {
          const statIncrease = stat === 'health' ? 20 : 3;
          const updatedAdventurer = {
            ...a,
            [stat]: a[stat] + statIncrease,
            upgrades: {
              ...a.upgrades,
              [`${stat}Upgrades`]: currentUpgrades + 1
            }
          };
          
          if (stat === 'health') {
            updatedAdventurer.maxHealth = updatedAdventurer.health;
          }
          
          return updatedAdventurer;
        }
        return a;
      })
    }));

    toast.success(`${adventurer.name}'s ${stat} upgraded! (+${stat === 'health' ? 20 : 3})`);
  };

  const unlockSpecialAbility = (adventurerId: string, abilityName: string) => {
    const adventurer = gameState.adventurers.find(a => a.id === adventurerId);
    const ability = specialAbilities.find(a => a.name === abilityName);
    
    if (!adventurer || !ability) return;

    if (adventurer.specialAbilities.includes(abilityName)) {
      toast.error('Adventurer already has this ability');
      return;
    }

    if (ability.class !== 'all' && ability.class !== adventurer.class) {
      toast.error(`This ability is only for ${ability.class} class`);
      return;
    }

    if (gameState.gold < ability.cost.gold) {
      toast.error(`Not enough gold. Need ${ability.cost.gold} gold.`);
      return;
    }

    for (const [itemName, requiredQuantity] of Object.entries(ability.cost.items)) {
      const currentQuantity = gameState.items[itemName] || 0;
      if (currentQuantity < requiredQuantity) {
        toast.error(`Not enough ${itemName}. Need ${requiredQuantity}.`);
        return;
      }
    }

    setGameState(prev => ({
      ...prev,
      gold: prev.gold - ability.cost.gold,
      items: Object.entries(ability.cost.items).reduce((acc, [itemName, quantity]) => ({
        ...acc,
        [itemName]: Math.max(0, (prev.items[itemName] || 0) - quantity)
      }), prev.items),
      adventurers: prev.adventurers.map(a => 
        a.id === adventurerId 
          ? { ...a, specialAbilities: [...a.specialAbilities, abilityName] }
          : a
      )
    }));

    toast.success(`${adventurer.name} learned ${abilityName}!`);
  };

  const purchaseDecoration = (decorationId: string) => {
    const decoration = gameState.hallDecorations.find(d => d.id === decorationId);
    if (!decoration || decoration.purchased) return;

    if (gameState.gold < decoration.cost.gold) {
      toast.error(`Not enough gold. Need ${decoration.cost.gold} gold.`);
      return;
    }

    if (decoration.cost.items) {
      for (const [itemName, requiredQuantity] of Object.entries(decoration.cost.items)) {
        const currentQuantity = gameState.items[itemName] || 0;
        if (currentQuantity < requiredQuantity) {
          toast.error(`Not enough ${itemName}. Need ${requiredQuantity}.`);
          return;
        }
      }
    }

    setGameState(prev => ({
      ...prev,
      gold: prev.gold - decoration.cost.gold,
      items: decoration.cost.items 
        ? Object.entries(decoration.cost.items).reduce((acc, [itemName, quantity]) => ({
            ...acc,
            [itemName]: Math.max(0, (prev.items[itemName] || 0) - quantity)
          }), prev.items)
        : prev.items,
      hallDecorations: prev.hallDecorations.map(d =>
        d.id === decorationId ? { ...d, purchased: true } : d
      )
    }));

    toast.success(`Purchased ${decoration.name}! ${decoration.bonus.description}`);
  };

  const handleEventChoice = async (choiceIndex: number) => {
    if (!currentEvent) return;

    const choice = currentEvent.choices[choiceIndex];
    const outcome = choice.outcome;

    // Record event in backend
    if (isAuthenticated) {
      try {
        await recordEventMutation.mutateAsync({
          eventId: currentEvent.id,
          eventType: currentEvent.name,
          outcome: choice.text
        });
      } catch (error) {
        console.error('Failed to record event:', error);
      }
    }

    setGameState(prev => {
      let newState = { ...prev };

      if (outcome.gold) {
        newState.gold = Math.max(0, prev.gold + outcome.gold);
      }

      if (outcome.items) {
        newState.items = {
          ...prev.items,
          ...Object.entries(outcome.items).reduce((acc, [itemName, quantity]) => ({
            ...acc,
            [itemName]: (prev.items[itemName] || 0) + quantity
          }), {})
        };
      }

      if (outcome.adventurerEffect) {
        newState.adventurers = prev.adventurers.map(adv => {
          if (adv.status === 'available') {
            if (outcome.adventurerEffect!.type === 'damage') {
              const newHealth = Math.max(10, adv.health - outcome.adventurerEffect!.value);
              return {
                ...adv,
                health: newHealth,
                status: newHealth < adv.maxHealth ? 'resting' as const : adv.status
              };
            } else if (outcome.adventurerEffect!.type === 'heal') {
              return {
                ...adv,
                health: Math.min(adv.maxHealth, adv.health + outcome.adventurerEffect!.value)
              };
            } else if (outcome.adventurerEffect!.type === 'experience') {
              return {
                ...adv,
                experience: adv.experience + outcome.adventurerEffect!.value,
                level: Math.floor((adv.experience + outcome.adventurerEffect!.value) / 100) + 1
              };
            }
          }
          return adv;
        });
      }

      newState.eventHistory = [
        ...prev.eventHistory,
        {
          eventName: currentEvent.name,
          choice: choice.text,
          timestamp: Date.now()
        }
      ];

      return newState;
    });

    toast.info(outcome.message);
    setShowEventDialog(false);
    setCurrentEvent(null);
    setEventAIAdvice('');
  };

  const getGameContext = () => {
    const availableAdventurers = gameState.adventurers.filter(a => a.status === 'available').length;
    const activeMissions = gameState.missions.filter(m => m.status === 'in_progress').length;
    const averageLevel = gameState.adventurers.length > 0
      ? gameState.adventurers.reduce((sum, a) => sum + a.level, 0) / gameState.adventurers.length
      : 0;
    const totalItems = Object.values(gameState.items).reduce((sum, count) => sum + count, 0);

    return {
      gold: gameState.gold,
      adventurersCount: gameState.adventurers.length,
      availableAdventurers,
      activeMissions,
      completedMissions: gameState.completedMissions,
      averageLevel,
      totalItems
    };
  };

  // Show loading screen while initializing or loading profile
  if (isInitializing || (isAuthenticated && (profileLoading || gameStateLoading))) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center">
        <div className="text-center space-y-4">
          <Loader2 className="w-12 h-12 animate-spin text-purple-400 mx-auto" />
          <p className="text-slate-300 text-lg">Loading your guild...</p>
        </div>
      </div>
    );
  }

  // Show login screen if not authenticated
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 flex items-center justify-center p-6">
        <Card className="bg-slate-800/50 border-slate-700 max-w-md w-full">
          <CardHeader className="text-center">
            <div className="flex justify-center mb-4">
              <Crown className="w-16 h-16 text-amber-400" />
            </div>
            <CardTitle className="text-3xl bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
              Mystic Guild
            </CardTitle>
            <p className="text-slate-300 mt-4">
              Manage your guild of adventurers, send them on epic missions, and build your legend!
            </p>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="text-center">
              <LoginButton />
            </div>
            <p className="text-xs text-slate-400 text-center">
              Login to save your progress and access your guild from anywhere
            </p>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900">
      <ProfileSetup
        open={showProfileSetup}
        onSave={handleSaveProfile}
        isSaving={saveProfileMutation.isPending}
      />

      <div className="container mx-auto p-6">
        {/* Header */}
        <div className="mb-8">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <Crown className="w-8 h-8 text-amber-400" />
              <div>
                <h1 className="text-4xl font-bold bg-gradient-to-r from-amber-400 to-orange-400 bg-clip-text text-transparent">
                  Mystic Guild
                </h1>
                {userProfile && (
                  <p className="text-sm text-slate-400">Welcome back, {userProfile.name}!</p>
                )}
              </div>
            </div>
            <div className="flex items-center gap-3">
              {isSaving && (
                <div className="flex items-center gap-2 text-sm text-slate-400">
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Saving...
                </div>
              )}
              <Button
                onClick={() => setShowAIAdvisor(!showAIAdvisor)}
                variant="outline"
                size="sm"
                className="bg-purple-600/20 border-purple-500/30 hover:bg-purple-600/30"
              >
                <MessageSquare className="w-4 h-4 mr-2" />
                AI Advisor
              </Button>
              <Button
                onClick={saveGameToBackend}
                disabled={isSaving}
                variant="outline"
                size="sm"
              >
                <Save className="w-4 h-4 mr-2" />
                Save Game
              </Button>
              <LoginButton />
            </div>
          </div>
          
          {/* Resource Bar */}
          <Card className="bg-slate-800/50 border-slate-700">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <div className="flex items-center gap-2">
                    <Coins className="w-5 h-5 text-amber-400" />
                    <span className="text-lg font-semibold text-amber-400">{gameState.gold}</span>
                    <span className="text-sm text-slate-400">Gold</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Users className="w-5 h-5 text-blue-400" />
                    <span className="text-lg font-semibold text-blue-400">{gameState.adventurers.length}</span>
                    <span className="text-sm text-slate-400">Adventurers</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Star className="w-5 h-5 text-purple-400" />
                    <span className="text-lg font-semibold text-purple-400">{gameState.completedMissions}</span>
                    <span className="text-sm text-slate-400">Completed</span>
                  </div>
                </div>
                <Button onClick={recruitAdventurer} className="bg-emerald-600 hover:bg-emerald-700">
                  <Users className="w-4 h-4 mr-2" />
                  Recruit ({Math.floor(100 * (1 - getHallBonus('recruitment') / 100))}g)
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* AI Advisor Panel */}
        {showAIAdvisor && (
          <div className="mb-6">
            <AIAdvisorPanel 
              gameContext={getGameContext()}
              onClose={() => setShowAIAdvisor(false)}
            />
          </div>
        )}

        <Tabs defaultValue="hall" className="space-y-6">
          <TabsList className="grid w-full grid-cols-7 bg-slate-800/50">
            <TabsTrigger value="hall">Guild Hall</TabsTrigger>
            <TabsTrigger value="adventurers">Guild Members</TabsTrigger>
            <TabsTrigger value="missions">Mission Board</TabsTrigger>
            <TabsTrigger value="inventory">Inventory</TabsTrigger>
            <TabsTrigger value="trading">Trading Post</TabsTrigger>
            <TabsTrigger value="upgrades">Upgrades</TabsTrigger>
            <TabsTrigger value="events">Events</TabsTrigger>
          </TabsList>

          {/* Guild Hall Tab - Now First */}
          <TabsContent value="hall">
            <div className="space-y-6">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Home className="w-5 h-5 text-amber-400" />
                    Guild Hall
                  </CardTitle>
                  <p className="text-sm text-slate-400">Your guild's home and headquarters</p>
                </CardHeader>
                <CardContent className="space-y-6">
                  {/* Guild Hall Preview with Decorations */}
                  <div className="relative w-full rounded-lg overflow-hidden bg-slate-900/50 border-2 border-amber-500/30 shadow-2xl">
                    <div className="relative" style={{ paddingBottom: '75%' }}>
                      <img 
                        src="/assets/generated/guild-hall-base.dim_800x600.png" 
                        alt="Guild Hall"
                        className="absolute inset-0 w-full h-full object-cover"
                      />
                      {/* Overlay decorations */}
                      {gameState.hallDecorations
                        .filter(d => d.purchased)
                        .map((decoration) => (
                          <div 
                            key={decoration.id}
                            className="absolute transition-all duration-300 hover:scale-110 cursor-pointer"
                            style={{
                              left: `${decoration.position?.x || 50}%`,
                              top: `${decoration.position?.y || 50}%`,
                              transform: 'translate(-50%, -50%)',
                              filter: 'drop-shadow(0 4px 8px rgba(0,0,0,0.5))'
                            }}
                            title={decoration.name}
                          >
                            <img 
                              src={decoration.image}
                              alt={decoration.name}
                              className="w-20 h-20 md:w-24 md:h-24 lg:w-28 lg:h-28 object-contain"
                            />
                          </div>
                        ))}
                      {/* Empty state message */}
                      {gameState.hallDecorations.filter(d => d.purchased).length === 0 && (
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="bg-slate-900/80 backdrop-blur-sm px-6 py-4 rounded-lg border border-slate-700">
                            <p className="text-slate-300 text-center">
                              Your guild hall is empty. Purchase decorations below to enhance it!
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Active Bonuses */}
                  {gameState.hallDecorations.some(d => d.purchased) && (
                    <div>
                      <h4 className="font-medium mb-3 flex items-center gap-2">
                        <Sparkles className="w-4 h-4 text-emerald-400" />
                        Active Bonuses
                      </h4>
                      <div className="grid gap-2 md:grid-cols-2">
                        {gameState.hallDecorations
                          .filter(d => d.purchased)
                          .map(decoration => (
                            <div key={decoration.id} className="flex items-center gap-2 p-3 rounded-lg bg-emerald-500/10 border border-emerald-500/30">
                              <TrendingUp className="w-4 h-4 text-emerald-400" />
                              <span className="text-sm text-emerald-400">{decoration.bonus.description}</span>
                            </div>
                          ))}
                      </div>
                    </div>
                  )}

                  <Separator className="bg-slate-700" />

                  {/* Available Decorations */}
                  <div>
                    <h4 className="font-medium mb-3">Available Decorations</h4>
                    <div className="grid gap-4 md:grid-cols-2">
                      {gameState.hallDecorations.map(decoration => (
                        <Card key={decoration.id} className={`${decoration.purchased ? 'bg-emerald-900/20 border-emerald-500/30' : 'bg-slate-700/50 border-slate-600'}`}>
                          <CardContent className="p-4">
                            <div className="flex gap-4">
                              <div className="flex-shrink-0">
                                <div className="w-24 h-24 rounded-lg bg-slate-800/50 border border-slate-600 flex items-center justify-center overflow-hidden">
                                  <img 
                                    src={decoration.image}
                                    alt={decoration.name}
                                    className="w-full h-full object-contain p-2"
                                  />
                                </div>
                              </div>
                              <div className="flex-1 space-y-2">
                                <div className="flex items-start justify-between">
                                  <div>
                                    <h5 className="font-medium">{decoration.name}</h5>
                                    {decoration.purchased && (
                                      <Badge className="mt-1 bg-emerald-500/20 text-emerald-400 border-emerald-500/30">
                                        ✓ Purchased
                                      </Badge>
                                    )}
                                  </div>
                                </div>
                                <p className="text-sm text-slate-400">{decoration.description}</p>
                                <div className="flex items-center gap-2 text-sm">
                                  <TrendingUp className="w-3 h-3 text-purple-400" />
                                  <span className="text-purple-400">{decoration.bonus.description}</span>
                                </div>
                                <div className="text-xs text-slate-500">
                                  Cost: {decoration.cost.gold}g
                                  {decoration.cost.items && Object.entries(decoration.cost.items).map(([itemName, quantity]) => (
                                    <span key={itemName}>, {quantity}x {itemName}</span>
                                  ))}
                                </div>
                                {!decoration.purchased && (
                                  <Button
                                    size="sm"
                                    onClick={() => purchaseDecoration(decoration.id)}
                                    disabled={
                                      gameState.gold < decoration.cost.gold ||
                                      (decoration.cost.items && Object.entries(decoration.cost.items).some(([itemName, quantity]) => 
                                        (gameState.items[itemName] || 0) < quantity
                                      ))
                                    }
                                    className="w-full bg-amber-600 hover:bg-amber-700"
                                  >
                                    Purchase
                                  </Button>
                                )}
                              </div>
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Adventurers Tab */}
          <TabsContent value="adventurers">
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {gameState.adventurers.map(adventurer => (
                <Card key={adventurer.id} className="bg-slate-800/50 border-slate-700 hover:bg-slate-800/70 transition-colors">
                  <CardHeader className="pb-3">
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center gap-2 text-lg">
                        {getClassIcon(adventurer.class)}
                        {adventurer.name}
                      </CardTitle>
                      <Badge variant="outline" className="text-xs">
                        Lv.{adventurer.level}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <Badge variant="secondary" className="text-xs">
                        {adventurer.class}
                      </Badge>
                      <Badge 
                        className={`text-xs ${
                          adventurer.status === 'available' ? 'bg-emerald-500/20 text-emerald-400' :
                          adventurer.status === 'on_mission' ? 'bg-blue-500/20 text-blue-400' :
                          'bg-red-500/20 text-red-400'
                        }`}
                      >
                        {adventurer.status === 'on_mission' ? 'On Mission' : 
                         adventurer.status === 'resting' ? 'Resting' : 'Available'}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="space-y-3">
                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span className="flex items-center gap-1">
                          <Heart className="w-3 h-3 text-red-400" />
                          Health
                        </span>
                        <span>{adventurer.health}/{adventurer.maxHealth}</span>
                      </div>
                      <Progress 
                        value={(adventurer.health / adventurer.maxHealth) * 100} 
                        className="h-2"
                      />
                    </div>

                    <div className="grid grid-cols-3 gap-2 text-sm">
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-red-400">
                          <Sword className="w-3 h-3" />
                          {adventurer.attack}
                          {adventurer.upgrades.attackUpgrades > 0 && (
                            <span className="text-xs text-emerald-400">+{adventurer.upgrades.attackUpgrades * 3}</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">ATK</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-blue-400">
                          <Shield className="w-3 h-3" />
                          {adventurer.defense}
                          {adventurer.upgrades.defenseUpgrades > 0 && (
                            <span className="text-xs text-emerald-400">+{adventurer.upgrades.defenseUpgrades * 3}</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">DEF</div>
                      </div>
                      <div className="text-center">
                        <div className="flex items-center justify-center gap-1 text-purple-400">
                          <Zap className="w-3 h-3" />
                          {adventurer.magic}
                          {adventurer.upgrades.magicUpgrades > 0 && (
                            <span className="text-xs text-emerald-400">+{adventurer.upgrades.magicUpgrades * 3}</span>
                          )}
                        </div>
                        <div className="text-xs text-slate-400">MAG</div>
                      </div>
                    </div>

                    <div className="space-y-1">
                      <div className="flex items-center justify-between text-sm">
                        <span>Experience</span>
                        <span>{adventurer.experience}/100</span>
                      </div>
                      <Progress value={(adventurer.experience % 100)} className="h-1" />
                    </div>

                    {adventurer.specialAbilities.length > 0 && (
                      <div className="space-y-1">
                        <div className="text-sm font-medium flex items-center gap-1">
                          <Sparkles className="w-3 h-3 text-amber-400" />
                          Special Abilities
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {adventurer.specialAbilities.map(ability => (
                            <Badge key={ability} variant="outline" className="text-xs bg-amber-500/20 text-amber-400">
                              {ability}
                            </Badge>
                          ))}
                        </div>
                      </div>
                    )}

                    {adventurer.status === 'on_mission' && adventurer.missionId && (
                      <div className="text-xs text-blue-400">
                        On: {gameState.missions.find(m => m.id === adventurer.missionId)?.name}
                      </div>
                    )}
                  </CardContent>
                </Card>
              ))}
            </div>
          </TabsContent>

          {/* Missions Tab */}
          <TabsContent value="missions">
            <div className="space-y-6">
              {gameState.missions.some(m => m.status === 'in_progress') && (
                <div>
                  <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                    <Clock className="w-5 h-5 text-blue-400" />
                    Active Missions
                  </h3>
                  <div className="grid gap-4 md:grid-cols-2">
                    {gameState.missions
                      .filter(mission => mission.status === 'in_progress')
                      .map(mission => (
                        <Card key={mission.id} className="bg-slate-800/50 border-slate-700">
                          <CardHeader>
                            <div className="flex items-center justify-between">
                              <CardTitle className="text-lg">{mission.name}</CardTitle>
                              <Badge className={getDifficultyColor(mission.difficulty)}>
                                {mission.difficulty}
                              </Badge>
                            </div>
                          </CardHeader>
                          <CardContent className="space-y-4">
                            <p className="text-sm text-slate-300">{mission.description}</p>
                            
                            <div className="space-y-2">
                              <div className="flex items-center justify-between text-sm">
                                <span>Progress</span>
                                <span className="text-blue-400">{getTimeRemaining(mission)} remaining</span>
                              </div>
                              <Progress value={getMissionProgress(mission)} className="h-2" />
                            </div>

                            <div className="text-sm">
                              <span className="text-slate-400">Assigned: </span>
                              {mission.assignedAdventurers.map(advId => {
                                const adv = gameState.adventurers.find(a => a.id === advId);
                                return adv ? adv.name : 'Unknown';
                              }).join(', ')}
                            </div>
                          </CardContent>
                        </Card>
                      ))}
                  </div>
                </div>
              )}

              <div>
                <h3 className="text-xl font-semibold mb-4 flex items-center gap-2">
                  <MapPin className="w-5 h-5 text-emerald-400" />
                  Available Missions
                </h3>
                <div className="grid gap-4 md:grid-cols-2">
                  {gameState.missions
                    .filter(mission => mission.status === 'available')
                    .map(mission => (
                      <Card key={mission.id} className="bg-slate-800/50 border-slate-700">
                        <CardHeader>
                          <div className="flex items-center justify-between">
                            <CardTitle className="text-lg">{mission.name}</CardTitle>
                            <Badge className={getDifficultyColor(mission.difficulty)}>
                              {mission.difficulty}
                            </Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <p className="text-sm text-slate-300">{mission.description}</p>
                          
                          <div className="grid grid-cols-2 gap-4 text-sm">
                            <div>
                              <span className="text-slate-400">Duration:</span>
                              <div className="flex items-center gap-1">
                                <Clock className="w-3 h-3" />
                                {mission.duration}m
                              </div>
                            </div>
                            <div>
                              <span className="text-slate-400">Min Level:</span>
                              <div>{mission.requirements.minLevel}</div>
                            </div>
                          </div>

                          <Separator className="bg-slate-700" />

                          <div className="space-y-2">
                            <div className="text-sm font-medium">Rewards:</div>
                            <div className="flex items-center gap-4 text-sm">
                              <div className="flex items-center gap-1 text-amber-400">
                                <Coins className="w-3 h-3" />
                                {mission.rewards.gold}
                                {getHallBonus('gold') > 0 && (
                                  <span className="text-xs text-emerald-400">+{getHallBonus('gold')}%</span>
                                )}
                              </div>
                              <div className="flex items-center gap-1 text-purple-400">
                                <Star className="w-3 h-3" />
                                {mission.rewards.experience} XP
                                {getHallBonus('experience') > 0 && (
                                  <span className="text-xs text-emerald-400">+{getHallBonus('experience')}%</span>
                                )}
                              </div>
                            </div>
                            {mission.rewards.items && (
                              <div className="text-xs text-slate-400">
                                Items: {mission.rewards.items.join(', ')}
                              </div>
                            )}
                          </div>

                          <div className="space-y-2">
                            <div className="text-sm font-medium">Send Adventurer:</div>
                            <div className="flex flex-wrap gap-2">
                              {gameState.adventurers
                                .filter(adv => adv.status === 'available')
                                .map(adventurer => (
                                  <Button
                                    key={adventurer.id}
                                    size="sm"
                                    variant={adventurer.level >= mission.requirements.minLevel ? "default" : "secondary"}
                                    disabled={adventurer.level < mission.requirements.minLevel}
                                    onClick={() => sendOnMission(mission.id, adventurer.id)}
                                    className="text-xs"
                                  >
                                    {adventurer.name} (Lv.{adventurer.level})
                                  </Button>
                                ))}
                            </div>
                            {gameState.adventurers.filter(adv => adv.status === 'available').length === 0 && (
                              <p className="text-xs text-slate-400">No available adventurers</p>
                            )}
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                </div>
              </div>
            </div>
          </TabsContent>

          {/* Inventory Tab */}
          <TabsContent value="inventory">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Package className="w-5 h-5" />
                  Guild Inventory
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-64">
                  <div className="space-y-2">
                    {Object.entries(gameState.items).map(([item, quantity]) => (
                      <div key={item} className="flex items-center justify-between p-3 rounded-lg bg-slate-700/50">
                        <div className="flex items-center gap-2">
                          <Gem className="w-4 h-4 text-emerald-400" />
                          <span>{item}</span>
                        </div>
                        <Badge variant="outline">{quantity}</Badge>
                      </div>
                    ))}
                    {Object.keys(gameState.items).length === 0 && (
                      <div className="text-center text-slate-400 py-8">
                        No items in inventory. Complete missions to earn rewards!
                      </div>
                    )}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>

          {/* Trading Tab */}
          <TabsContent value="trading">
            <div className="space-y-6">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ArrowUpDown className="w-5 h-5 text-emerald-400" />
                    Trading Post
                  </CardTitle>
                  <p className="text-sm text-slate-400">Exchange gold for items or sell items for gold</p>
                </CardHeader>
                <CardContent>
                  <ScrollArea className="h-96">
                    <div className="grid gap-4 md:grid-cols-2">
                      {tradeItems.map(item => {
                        const currentQuantity = gameState.items[item.name] || 0;
                        const tradeQuantity = tradeQuantities[item.name] || 1;
                        
                        return (
                          <Card key={item.name} className="bg-slate-700/50 border-slate-600">
                            <CardHeader className="pb-3">
                              <div className="flex items-center justify-between">
                                <CardTitle className="text-base">{item.name}</CardTitle>
                                <Badge variant="outline" className="text-amber-400">
                                  {item.goldValue}g
                                </Badge>
                              </div>
                              <p className="text-xs text-slate-400">{item.description}</p>
                            </CardHeader>
                            <CardContent className="space-y-3">
                              <div className="flex items-center justify-between text-sm">
                                <span>Owned:</span>
                                <span className="text-emerald-400">{currentQuantity}</span>
                              </div>
                              
                              <div className="space-y-2">
                                <Label className="text-xs">Quantity</Label>
                                <div className="flex items-center gap-2">
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setTradeQuantities(prev => ({
                                      ...prev,
                                      [item.name]: Math.max(1, tradeQuantity - 1)
                                    }))}
                                  >
                                    <Minus className="w-3 h-3" />
                                  </Button>
                                  <Input
                                    type="number"
                                    min="1"
                                    value={tradeQuantity}
                                    onChange={(e) => setTradeQuantities(prev => ({
                                      ...prev,
                                      [item.name]: Math.max(1, parseInt(e.target.value) || 1)
                                    }))}
                                    className="w-16 text-center"
                                  />
                                  <Button
                                    size="sm"
                                    variant="outline"
                                    onClick={() => setTradeQuantities(prev => ({
                                      ...prev,
                                      [item.name]: tradeQuantity + 1
                                    }))}
                                  >
                                    <Plus className="w-3 h-3" />
                                  </Button>
                                </div>
                              </div>

                              <div className="flex gap-2">
                                <Button
                                  size="sm"
                                  className="flex-1 bg-emerald-600 hover:bg-emerald-700"
                                  onClick={() => buyItem(item.name, tradeQuantity)}
                                  disabled={gameState.gold < item.goldValue * tradeQuantity}
                                >
                                  Buy ({item.goldValue * tradeQuantity}g)
                                </Button>
                                <Button
                                  size="sm"
                                  variant="outline"
                                  className="flex-1"
                                  onClick={() => sellItem(item.name, tradeQuantity)}
                                  disabled={currentQuantity < tradeQuantity}
                                >
                                  Sell (+{item.goldValue * tradeQuantity}g)
                                </Button>
                              </div>
                            </CardContent>
                          </Card>
                        );
                      })}
                    </div>
                  </ScrollArea>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Upgrades Tab */}
          <TabsContent value="upgrades">
            <div className="space-y-6">
              <Card className="bg-slate-800/50 border-slate-700">
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <TrendingUp className="w-5 h-5 text-purple-400" />
                    Character Upgrades
                  </CardTitle>
                  <p className="text-sm text-slate-400">Enhance your adventurers' abilities and unlock special powers</p>
                </CardHeader>
                <CardContent>
                  <div className="space-y-6">
                    {gameState.adventurers.map(adventurer => (
                      <Card key={adventurer.id} className="bg-slate-700/50 border-slate-600">
                        <CardHeader>
                          <div className="flex items-center gap-2">
                            {getClassIcon(adventurer.class)}
                            <CardTitle className="text-lg">{adventurer.name}</CardTitle>
                            <Badge variant="secondary">{adventurer.class}</Badge>
                          </div>
                        </CardHeader>
                        <CardContent className="space-y-4">
                          <div>
                            <h4 className="font-medium mb-3 flex items-center gap-2">
                              <TrendingUp className="w-4 h-4" />
                              Stat Upgrades
                            </h4>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                              {(['attack', 'defense', 'magic', 'health'] as const).map(stat => {
                                const upgrades = adventurer.upgrades[`${stat}Upgrades`];
                                const cost = (upgrades + 1) * 50;
                                const StatIcon = stat === 'attack' ? Sword : stat === 'defense' ? Shield : stat === 'magic' ? Zap : Heart;
                                
                                return (
                                  <div key={stat} className="text-center space-y-2">
                                    <div className="flex items-center justify-center gap-1 text-sm">
                                      <StatIcon className="w-4 h-4" />
                                      <span className="capitalize">{stat}</span>
                                    </div>
                                    <div className="text-xs text-slate-400">
                                      Level {upgrades}
                                    </div>
                                    <Button
                                      size="sm"
                                      variant="outline"
                                      onClick={() => upgradeAdventurerStat(adventurer.id, stat)}
                                      disabled={gameState.gold < cost}
                                      className="w-full"
                                    >
                                      {cost}g
                                    </Button>
                                  </div>
                                );
                              })}
                            </div>
                          </div>

                          <Separator className="bg-slate-600" />

                          <div>
                            <h4 className="font-medium mb-3 flex items-center gap-2">
                              <Sparkles className="w-4 h-4 text-amber-400" />
                              Special Abilities
                            </h4>
                            <div className="space-y-3">
                              {specialAbilities
                                .filter(ability => ability.class === 'all' || ability.class === adventurer.class)
                                .map(ability => {
                                  const hasAbility = adventurer.specialAbilities.includes(ability.name);
                                  const canAfford = gameState.gold >= ability.cost.gold &&
                                    Object.entries(ability.cost.items).every(([itemName, quantity]) => 
                                      (gameState.items[itemName] || 0) >= quantity
                                    );

                                  return (
                                    <Card key={ability.name} className="bg-slate-600/50 border-slate-500">
                                      <CardContent className="p-4">
                                        <div className="flex items-start justify-between">
                                          <div className="flex-1">
                                            <div className="flex items-center gap-2 mb-1">
                                              <h5 className="font-medium">{ability.name}</h5>
                                              {hasAbility && (
                                                <Badge className="bg-amber-500/20 text-amber-400">
                                                  Unlocked
                                                </Badge>
                                              )}
                                            </div>
                                            <p className="text-sm text-slate-400 mb-2">{ability.description}</p>
                                            <div className="text-xs text-slate-500">
                                              Cost: {ability.cost.gold}g
                                              {Object.entries(ability.cost.items).map(([itemName, quantity]) => (
                                                <span key={itemName}>, {quantity}x {itemName}</span>
                                              ))}
                                            </div>
                                          </div>
                                          <Button
                                            size="sm"
                                            onClick={() => unlockSpecialAbility(adventurer.id, ability.name)}
                                            disabled={hasAbility || !canAfford}
                                            className="ml-4"
                                          >
                                            {hasAbility ? 'Unlocked' : 'Unlock'}
                                          </Button>
                                        </div>
                                      </CardContent>
                                    </Card>
                                  );
                                })}
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </CardContent>
              </Card>
            </div>
          </TabsContent>

          {/* Events Tab */}
          <TabsContent value="events">
            <Card className="bg-slate-800/50 border-slate-700">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Scroll className="w-5 h-5 text-purple-400" />
                  Event History
                </CardTitle>
                <p className="text-sm text-slate-400">Past events and their outcomes</p>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-96">
                  {gameState.eventHistory.length > 0 ? (
                    <div className="space-y-3">
                      {gameState.eventHistory
                        .slice()
                        .reverse()
                        .map((event, index) => (
                          <div key={index} className="p-4 rounded-lg bg-slate-700/50 border border-slate-600">
                            <div className="flex items-start justify-between mb-2">
                              <h4 className="font-medium">{event.eventName}</h4>
                              <span className="text-xs text-slate-400">
                                {new Date(event.timestamp).toLocaleTimeString()}
                              </span>
                            </div>
                            <p className="text-sm text-slate-400">
                              Choice: <span className="text-slate-300">{event.choice}</span>
                            </p>
                          </div>
                        ))}
                    </div>
                  ) : (
                    <div className="text-center text-slate-400 py-12">
                      <Scroll className="w-12 h-12 mx-auto mb-4 opacity-50" />
                      <p>No events have occurred yet.</p>
                      <p className="text-sm mt-2">Random events will appear as you play!</p>
                    </div>
                  )}
                </ScrollArea>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* Random Event Dialog with AI Narrator */}
        <Dialog open={showEventDialog} onOpenChange={setShowEventDialog}>
          <DialogContent className="bg-slate-800 border-slate-700 max-w-2xl">
            {currentEvent && (
              <div className="relative">
                {/* Event background image */}
                <div className="absolute inset-0 opacity-20 rounded-lg overflow-hidden">
                  <img 
                    src="/assets/generated/event-popup-bg.dim_400x300.png"
                    alt="Event Background"
                    className="w-full h-full object-cover"
                  />
                </div>
                
                <div className="relative z-10">
                  <DialogHeader>
                    <DialogTitle className="flex items-center gap-2 text-2xl">
                      <AlertTriangle className="w-6 h-6 text-amber-400" />
                      {currentEvent.name}
                    </DialogTitle>
                    <DialogDescription className="text-slate-300 text-base mt-4">
                      {currentEvent.description}
                    </DialogDescription>
                  </DialogHeader>
                  
                  <div className="my-6">
                    <div className="rounded-lg overflow-hidden border-2 border-amber-500/30 shadow-2xl">
                      <img 
                        src={currentEvent.image}
                        alt={currentEvent.name}
                        className="w-full h-56 object-cover"
                      />
                    </div>
                  </div>

                  {/* AI Event Narrator Advice */}
                  {eventAIAdvice && (
                    <div className="mb-6">
                      <div className="flex items-start gap-3 p-4 rounded-lg bg-purple-900/20 border border-purple-500/30">
                        <div className="flex-shrink-0">
                          <div className="w-12 h-14 rounded-lg overflow-hidden border-2 border-purple-500/30">
                            <img 
                              src="/assets/generated/event-narrator-portrait.dim_200x250.png"
                              alt="Event Narrator"
                              className="w-full h-full object-cover"
                            />
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center gap-2 mb-1">
                            <Sparkles className="w-4 h-4 text-purple-400" />
                            <span className="text-sm font-medium text-purple-400">Event Narrator's Advice</span>
                          </div>
                          <p className="text-sm text-slate-300">{eventAIAdvice}</p>
                        </div>
                      </div>
                    </div>
                  )}

                  <div className="space-y-3">
                    <h4 className="font-medium text-slate-200">Choose your response:</h4>
                    {currentEvent.choices.map((choice, index) => (
                      <Button
                        key={index}
                        onClick={() => handleEventChoice(index)}
                        variant="outline"
                        className="w-full justify-start text-left h-auto py-4 px-4 bg-slate-700/50 hover:bg-slate-700 border-slate-600 hover:border-amber-500/50 transition-all"
                      >
                        <div className="flex items-start gap-3">
                          <div className="flex-shrink-0 w-6 h-6 rounded-full bg-purple-500/20 text-purple-400 flex items-center justify-center text-sm font-medium mt-0.5">
                            {index + 1}
                          </div>
                          <span className="flex-1">{choice.text}</span>
                        </div>
                      </Button>
                    ))}
                  </div>
                </div>
              </div>
            )}
          </DialogContent>
        </Dialog>

        {/* Footer */}
        <footer className="mt-12 text-center text-sm text-slate-400">
          <p>© 2025. Built with ❤️ using <a href="https://caffeine.ai" className="text-purple-400 hover:text-purple-300 transition-colors">caffeine.ai</a></p>
        </footer>
      </div>
    </div>
  );
};

export default GuildManagementGame;
