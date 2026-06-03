import React, { useState, useEffect, useRef } from 'react';
import StatsBanner from './components/StatsBanner';
import BigClicker from './components/BigClicker';
import MemeLab from './components/MemeLab';
import LiveFeed from './components/LiveFeed';
import ShopPanel from './components/ShopPanel';
import CrisisCenter from './components/CrisisCenter';
import NetworkFads from './components/NetworkFads';
import LoginScreen from './components/LoginScreen';
import { Upgrade, PublishedMeme, GameCrisis, CrisisOption, TrendingTopic, Platform, Milestone } from './types';
import { CRISIS_TEMPLATES } from './utils/crisisTemplates';
import { TRENDS_LIST } from './utils/memeGenerator';
import { setMuted, getMuted, playTack, playCoin, playSuccess, playFail } from './utils/audio';
import * as Icons from 'lucide-react';
import { onAuthStateChanged, User } from 'firebase/auth';
import { doc, getDoc, setDoc, collection, query, orderBy, limit, getDocs } from 'firebase/firestore';
import { auth, logOut, db, handleFirestoreError, OperationType } from './utils/firebase';

const INITIAL_UPGRADES: Upgrade[] = [
  {
    id: 'becario',
    name: 'Becario sin Pagar 🧑‍💻',
    description: 'Un estudiante de prácticas haciendo memes a cambio de "experiencia" y colas calientes.',
    cost: 15,
    baseCost: 15,
    count: 0,
    cpsBoost: 1,
    clickBoost: 0,
    icon: 'UserCheck'
  },
  {
    id: 'bot_farm',
    name: 'Bot Farms de la India 🤖',
    description: 'Cientos de móviles conectados pulsando "Me gusta" de forma ruidosa.',
    cost: 100,
    baseCost: 100,
    count: 0,
    cpsBoost: 5,
    clickBoost: 0,
    icon: 'Radio'
  },
  {
    id: 'reddit_copier',
    name: 'Copión de Reddit 🕵️',
    description: 'Robas memes de Reddit, les pegas tu marca de agua encima y los subes como tuyos.',
    cost: 250,
    baseCost: 250,
    count: 0,
    cpsBoost: 0,
    clickBoost: 2,
    icon: 'MousePointerClick'
  },
  {
    id: 'ai_writer',
    name: 'Redactor con IA Desesperado 🧠',
    description: 'Generas 40 hilos de tweets absurdos al día usando modelos obsoletos gratis.',
    cost: 1100,
    baseCost: 1100,
    count: 0,
    cpsBoost: 22,
    clickBoost: 0,
    icon: 'Cpu'
  },
  {
    id: 'red_arrows',
    name: 'Flechas y Círculos Rojos 🎯',
    description: 'Habilidades de Clickbait. Añade llamativos círculos rojos que atrapan la mirada.',
    cost: 2500,
    baseCost: 2500,
    count: 0,
    cpsBoost: 0,
    clickBoost: 7,
    icon: 'ChevronsUp'
  },
  {
    id: 'blue_check',
    name: 'Suscripción de Check Azul 👑',
    description: 'Paga una mensualidad para salir arriba e insultar con mayor rango normativo.',
    cost: 10000,
    baseCost: 10000,
    count: 0,
    cpsBoost: 140,
    clickBoost: 15,
    icon: 'Award'
  },
  {
    id: 'kitty_filter',
    name: 'Filtro Rejuvenecedor de Gatos 🐱',
    description: 'Vuelve irresistiblemente tiernos a tus gatos ante las abuelas en Facebook.',
    cost: 45000,
    baseCost: 45000,
    count: 0,
    cpsBoost: 650,
    clickBoost: 0,
    icon: 'Heart'
  },
  {
    id: 'secret_hack',
    name: 'Hack de Algoritmo Maestro 💻',
    description: 'Inyectas SQL que pone tus posts permanentemente en la pestaña "Para ti".',
    cost: 180000,
    baseCost: 180000,
    count: 0,
    cpsBoost: 3200,
    clickBoost: 0,
    icon: 'Terminal'
  },
  {
    id: 'junk_hq',
    name: 'Corporación Multinacional Basura 🏢',
    description: 'Tu propio rascacielos con servidores dedicados a propagar contenido basura.',
    cost: 1000000,
    baseCost: 1000000,
    count: 0,
    cpsBoost: 18000,
    clickBoost: 0,
    icon: 'Building'
  }
];

export default function App() {
  // Accounts, Cloud Syncing and Auto-Save States
  const [currentUser, setCurrentUser] = useState<User | null>(null);
  const [loadingUser, setLoadingUser] = useState<boolean>(true);
  const [saveStatus, setSaveStatus] = useState<'idle' | 'saving' | 'saved' | 'error'>('idle');
  const [lastSavedTime, setLastSavedTime] = useState<string | null>(null);

  const [clicks, setClicks] = useState<number>(0);
  const [upgrades, setUpgrades] = useState<Upgrade[]>(INITIAL_UPGRADES);
  const [memes, setMemes] = useState<PublishedMeme[]>([]);
  const [reputation, setReputation] = useState<number>(50);
  const [muted, setMutedState] = useState<boolean>(false);

  // Global Multiplayer Leaderboard States
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [loadingLeaderboard, setLoadingLeaderboard] = useState<boolean>(false);

  // Golden Meme Shower states
  const [goldenMemesShower, setGoldenMemesShower] = useState<{ id: string; x: number; y: number; text: string; reward: number; angle: number }[]>([]);
  const [goldenShowerTimeRemaining, setGoldenShowerTimeRemaining] = useState<number>(0);

  // Auth subscription to handle dynamic cloud profile imports
  useEffect(() => {
    const unsubscribe = onAuthStateChanged(auth, async (user) => {
      setLoadingUser(true);
      if (user) {
        setCurrentUser(user);
        try {
          const docRef = doc(db, 'users', user.uid);
          const docSnap = await getDoc(docRef);
          
          if (docSnap.exists()) {
            const data = docSnap.data();
            setClicks(data.clicks ?? 0);
            setReputation(data.reputation ?? 50);
            setPrestigeTimes(data.prestigeTimes ?? 0);
            
            // Re-inflate count stats into upgrades
            if (data.upgrades) {
              setUpgrades(prevUpgrades =>
                prevUpgrades.map(u => {
                  const cloudUp = data.upgrades.find((cu: any) => cu.id === u.id);
                  if (cloudUp) {
                    return {
                      ...u,
                      count: cloudUp.count ?? 0,
                      cost: cloudUp.cost ?? u.baseCost
                    };
                  }
                  return u;
                })
              );
            }
            if (data.platforms) {
              setPlatforms(data.platforms);
            }
            if (data.milestones) {
              setMilestones(data.milestones);
            }
            if (data.memes) {
              setMemes(data.memes);
            }
            
            if (data.lastSaved) {
              const savedDate = new Date(data.lastSaved);
              setLastSavedTime(savedDate.toLocaleTimeString());
            }

            setResolutionResult({
              title: '☁️ IMPERIO RESTAURADO',
              body: `¡Bienvenido de nuevo, ${user.displayName || user.email || 'Creador'}! Tu imperio humorístico, seguidores en redes y clicks en la nube han sido recuperados con éxito.`
            });
          } else {
            // New user account profile setup, initialize Firestore document
            const defaultProfile = {
              uid: user.uid,
              email: user.email || '',
              clicks: 0,
              reputation: 50,
              prestigeTimes: 0,
              upgrades: INITIAL_UPGRADES.map(u => ({ id: u.id, count: 0, cost: u.baseCost })),
              platforms: [
                { id: 'fb', name: 'Facebook Abuelitas', icon: 'Users', followers: 100, campaignCost: 400, colorName: 'blue' },
                { id: 'tw', name: 'Twitter/X Controversias', icon: 'Zap', followers: 60, campaignCost: 1200, colorName: 'cyan' },
                { id: 'tk', name: 'TikTok Cerebros Fritos', icon: 'Video', followers: 200, campaignCost: 6500, colorName: 'pink' },
                { id: 'rd', name: 'Reddit Sabelotodos', icon: 'MessageSquare', followers: 150, campaignCost: 16000, colorName: 'red' }
              ],
              milestones: [
                { id: 'm1', title: 'Cancelado en Twitter', description: 'Consigue 500 seguidores acumulados para recibir hordas de insultos.', requiredFollowers: 500, unlocked: false, rewardText: '+4,000 clics' },
                { id: 'm2', title: 'Vlog en Andorra', description: 'Llega a 3,000 seguidores en total para tributar bajo el sol del Pirineo.', requiredFollowers: 3000, unlocked: false, rewardText: '+25,050 clics' },
                { id: 'm3', title: 'Bebida de Cafeína Sospechosa', description: 'Consigue 15,000 seguidores. Vende botes verdes radioactivos.', requiredFollowers: 15000, unlocked: false, rewardText: '+150,000 clics' },
                { id: 'm4', title: 'La Velada del Ring', description: 'Consigue 45,000 seguidores. Te muelen a golpes por millones de views.', requiredFollowers: 45000, unlocked: false, rewardText: '+650,000 clics' }
              ],
              memes: [],
              lastSaved: new Date().toISOString()
            };
            
            await setDoc(docRef, defaultProfile);
            
            // Explicitly set matching default states
            setClicks(0);
            setReputation(50);
            setPrestigeTimes(0);
            setUpgrades(INITIAL_UPGRADES);
            setPlatforms(defaultProfile.platforms);
            setMilestones(defaultProfile.milestones);
            setMemes([]);
          }
        } catch (error) {
          console.error(error);
          handleFirestoreError(error, OperationType.GET, 'users/' + user.uid);
        }

        // Fetch initial global ranks
        try {
          const q = query(collection(db, 'leaderboard'), orderBy('clicks', 'desc'), limit(10));
          const querySnapshot = await getDocs(q);
          const list: any[] = [];
          querySnapshot.forEach((docSnap) => {
            list.push(docSnap.data());
          });
          setLeaderboard(list);
        } catch (e) {
          console.error("Initial leaderboard pull failed:", e);
        }
      } else {
        setCurrentUser(null);
      }
      setLoadingUser(false);
    });
    return () => unsubscribe();
  }, []);

  // Periodic Auto-Save Cloud Routine (runs every 15 seconds)
  useEffect(() => {
    if (!currentUser) return;
    const saveTimer = setInterval(() => {
      saveGameToCloud(false);
    }, 15000); 
    return () => clearInterval(saveTimer);
  }, [currentUser]);

  const fetchLeaderboard = async () => {
    if (!currentUser) return;
    setLoadingLeaderboard(true);
    try {
      const q = query(collection(db, 'leaderboard'), orderBy('clicks', 'desc'), limit(10));
      const querySnapshot = await getDocs(q);
      const list: any[] = [];
      querySnapshot.forEach((docSnap) => {
        list.push(docSnap.data());
      });
      setLeaderboard(list);
    } catch (err) {
      console.error("Error loading global leaderboard: ", err);
    } finally {
      setLoadingLeaderboard(false);
    }
  };

  const saveGameToCloud = async (isManual = false) => {
    if (!currentUser) return;
    setSaveStatus('saving');
    try {
      const { clicks, reputation, prestigeTimes, upgrades, platforms, milestones, memes } = stateRef.current;
      
      // Keep lightweight representation of upgrades in cloud doc to avoid massive sizing
      const cloudUpgrades = upgrades.map(u => ({ id: u.id, count: u.count, cost: u.cost }));
      
      const profileDoc = {
        uid: currentUser.uid,
        email: currentUser.email || '',
        clicks: Math.floor(clicks),
        reputation,
        prestigeTimes,
        upgrades: cloudUpgrades,
        platforms,
        milestones,
        memes,
        lastSaved: new Date().toISOString()
      };
      
      await setDoc(doc(db, 'users', currentUser.uid), profileDoc);

      // Save to global comparative leaderboard
      const totalFollowersCalculated = platforms.reduce((sum, p) => sum + p.followers, 0);
      const leaderboardDocVal = {
        uid: currentUser.uid,
        displayName: currentUser.displayName || currentUser.email?.split('@')[0] || 'Creador de élite',
        clicks: Math.floor(clicks),
        followers: totalFollowersCalculated,
        lastSaved: new Date().toISOString()
      };
      await setDoc(doc(db, 'leaderboard', currentUser.uid), leaderboardDocVal);

      setSaveStatus('saved');
      setLastSavedTime(new Date().toLocaleTimeString());
      
      if (isManual) {
        playSuccess();
      }
      
      // Switch status back to idle after display timeout
      setTimeout(() => setSaveStatus('idle'), 3000);
    } catch (err) {
      console.error(err);
      setSaveStatus('error');
    }
  };

  const handleCloudLogout = async () => {
    // Attempt final save prior to logout
    await saveGameToCloud(false);
    playTack();
    await logOut();
    setClicks(0);
    setUpgrades(INITIAL_UPGRADES);
    setMemes([]);
    setReputation(50);
  };

  // Active crisis state
  const [activeCrisis, setActiveCrisis] = useState<GameCrisis | null>(null);
  
  // Crisis Resolution Result popup
  const [resolutionResult, setResolutionResult] = useState<{ title: string; body: string } | null>(null);

  // Active temporary boosts state (from clearing crises!)
  const [activeBoost, setActiveBoost] = useState<{
    target: 'manual' | 'passive' | 'all';
    multiplier: number;
    timeLeft: number;
  } | null>(null);

  // Trend, Platforms, Milestones, Prestige and Floating clickable objects
  const [activeTrend, setActiveTrend] = useState<TrendingTopic>(TRENDS_LIST[0]);
  const [trendTimeRemaining, setTrendTimeRemaining] = useState<number>(20);
  const [prestigeTimes, setPrestigeTimes] = useState<number>(0);

  const [platforms, setPlatforms] = useState<Platform[]>([
    { id: 'fb', name: 'Facebook Abuelitas', icon: 'Users', followers: 100, campaignCost: 400, colorName: 'blue' },
    { id: 'tw', name: 'Twitter/X Controversias', icon: 'Zap', followers: 60, campaignCost: 1200, colorName: 'cyan' },
    { id: 'tk', name: 'TikTok Cerebros Fritos', icon: 'Video', followers: 200, campaignCost: 6500, colorName: 'pink' },
    { id: 'rd', name: 'Reddit Sabelotodos', icon: 'MessageSquare', followers: 150, campaignCost: 16000, colorName: 'red' }
  ]);

  const [milestones, setMilestones] = useState<Milestone[]>([
    { id: 'm1', title: 'Cancelado en Twitter', description: 'Consigue 500 seguidores acumulados para recibir hordas de insultos.', requiredFollowers: 500, unlocked: false, rewardText: '+4,000 clics' },
    { id: 'm2', title: 'Vlog en Andorra', description: 'Llega a 3,000 seguidores en total para tributar bajo el sol del Pirineo.', requiredFollowers: 3000, unlocked: false, rewardText: '+25,050 clics' },
    { id: 'm3', title: 'Bebida de Cafeína Sospechosa', description: 'Consigue 15,000 seguidores. Vende botes verdes radioactivos.', requiredFollowers: 15000, unlocked: false, rewardText: '+150,000 clics' },
    { id: 'm4', title: 'La Velada del Ring', description: 'Consigue 45,000 seguidores. Te muelen a golpes por millones de views.', requiredFollowers: 45000, unlocked: false, rewardText: '+650,000 clics' }
  ]);

  // Save current states reference to bypass react closures during periodic auto-save
  const stateRef = useRef({ clicks, reputation, prestigeTimes, upgrades, platforms, milestones, memes });
  
  // Keep stateRef in sync with the latest values
  useEffect(() => {
    stateRef.current = { clicks, reputation, prestigeTimes, upgrades, platforms, milestones, memes };
  }, [clicks, reputation, prestigeTimes, upgrades, platforms, milestones, memes]);

  const [floatingClickable, setFloatingClickable] = useState<{ x: number; y: number; type: 'like' | 'crypto' | 'cat'; icon: string } | null>(null);

  // Load sound state initial
  useEffect(() => {
    setMutedState(getMuted());
  }, []);

  // Compute calculated values using platform metrics
  const totalFollowers = platforms.reduce((sum, p) => sum + p.followers, 0);
  const prestigeMultiplier = 1 + (prestigeTimes * 1.5); // +150% power per prestige

  const getCpsFromUpgrades = () => {
    return upgrades.reduce((sum, u) => sum + (u.count * u.cpsBoost), 0);
  };

  const getCpsFromMemes = () => {
    return memes.reduce((sum, m) => sum + m.cps, 0);
  };

  // Base CPS counts both shop upgrades + your written premium memes streams
  const baseCps = getCpsFromUpgrades() + getCpsFromMemes();

  // Passive CPS including temporary crisis boost, followers boost and prestige!
  const currentCps = (() => {
    const followerFactor = 1 + (totalFollowers / 1000);
    const scaledBase = baseCps * followerFactor * prestigeMultiplier;
    if (!activeBoost) return scaledBase;
    if (activeBoost.target === 'passive' || activeBoost.target === 'all') {
      return scaledBase * activeBoost.multiplier;
    }
    return scaledBase;
  })();

  const baseClickPower = (() => {
    const boostPower = upgrades.reduce((sum, u) => sum + (u.count * u.clickBoost), 0);
    const followerFactor = 1 + (totalFollowers / 2200);
    return Math.ceil((1 + boostPower) * followerFactor * prestigeMultiplier);
  })();

  // Click power including temporary manual multiplier boosts!
  const currentClickPower = (() => {
    if (!activeBoost) return baseClickPower;
    if (activeBoost.target === 'manual' || activeBoost.target === 'all') {
      return Math.ceil(baseClickPower * activeBoost.multiplier);
    }
    return baseClickPower;
  })();

  // Core Game passive increment loop (Ticks every 100 milliseconds for liquid numbers rendering)
  useEffect(() => {
    const tickInterval = setInterval(() => {
      // 100ms increment: (CPS / 10)
      if (currentCps > 0) {
        setClicks(prev => prev + (currentCps / 10));
      }

      // Simultaneously tick up views of individual published memes to animate the timeline
      setMemes(prevMemes => {
        if (prevMemes.length === 0) return prevMemes;
        return prevMemes.map(m => {
          // Progressviews according to its own individual CPS and small randomized noise
          const viewTick = Math.max(1, Math.floor((m.cps * 0.12) + Math.random() * 4));
          const likeTick = Math.max(0, Math.floor((m.cps * 0.04) + Math.random() * 2));
          return {
            ...m,
            views: m.views + viewTick,
            likes: m.likes + likeTick
          };
        });
      });
    }, 100);

    return () => clearInterval(tickInterval);
  }, [currentCps]);

  // Handle temporary alert/boost duration clock ticking every 1 second
  useEffect(() => {
    const secondTimer = setInterval(() => {
      // 1. Tick boost timer
      if (activeBoost) {
        setActiveBoost(prev => {
          if (!prev) return null;
          if (prev.timeLeft <= 1) return null;
          return { ...prev, timeLeft: prev.timeLeft - 1 };
        });
      }

      // 2. Tick trend timer
      setTrendTimeRemaining(prev => {
        if (prev <= 1) {
          // Time to change the trend!
          const otherTrends = TRENDS_LIST.filter(t => t.title !== activeTrend.title);
          const nextTrend = otherTrends[Math.floor(Math.random() * otherTrends.length)] || TRENDS_LIST[0];
          setActiveTrend(nextTrend);
          playSuccess(); // Notify user that algorithmic trend changed!
          return 20; // reset to 20 seconds
        }
        return prev - 1;
      });

      // 3. Randomly spawn interactive floating bubbles if none exists
      setFloatingClickable(prev => {
        if (prev) {
          // Small chance to disappear if ignored for too long
          if (Math.random() < 0.15) return null;
          return prev;
        }

        // 12% hourly/second chance to spawn a bubble
        if (Math.random() < 0.12) {
          const types: ('like' | 'crypto' | 'cat')[] = ['like', 'crypto', 'cat'];
          const pickedType = types[Math.floor(Math.random() * types.length)];
          const emojis = { like: '👍', crypto: '🪙', cat: '🐈' };
          
          return {
            x: Math.floor(Math.random() * 80) + 10, // grid percent
            y: Math.floor(Math.random() * 70) + 15,
            type: pickedType,
            icon: emojis[pickedType]
          };
        }
        return null;
      });

      // 4. Tick down golden shower countdown
      setGoldenShowerTimeRemaining(prevVal => {
        if (prevVal <= 0) {
          // 1.5% chance to start a Golden Meme Rain!
          if (Math.random() < 0.015) {
            playSuccess();
            // Trigger shower start
            const words = [
              "Choripán Cósmico 🪐",
              "Chems de Oro 🐕",
              "Doge Supremo 📈",
              "Wojak Millonario 👑",
              "Perrito Triste Fino 🎩",
              "El Pibe de Facebook 👽",
              "Tiburón Supremo 🦈",
              "Gatito Cohete 🚀"
            ];
            // Select 6 random elements
            const shuffledWords = [...words].sort(() => 0.5 - Math.random()).slice(0, 6);
            
            // Calculate a reward that is proportional to status clicks and multiplier
            const followersCalculated = stateRef.current.platforms.reduce((sum, p) => sum + p.followers, 0);
            const calculatedReward = Math.ceil(
              3500 * (1 + stateRef.current.prestigeTimes) * (1 + followersCalculated / 1200)
            );

            const drops = shuffledWords.map((word, i) => ({
              id: `golden_drop_${i}_${Date.now()}`,
              x: Math.floor(Math.random() * 70) + 12,
              y: Math.floor(Math.random() * 60) + 15,
              text: word,
              reward: calculatedReward,
              angle: Math.floor(Math.random() * 30) - 15
            }));
            
            setGoldenMemesShower(drops);
            
            // Show alert popup
            setResolutionResult({
              title: "✨🍃 ¡LLUVIA GENTIL DE CREATIVIDAD DORADA!",
              body: "Un pacífico viento de optimismo sopla en internet. ¡Hermosos pensamientos dorados flotan suavemente por la pantalla! Saborea el momento con calma pulsando en los 6 globos flotantes pacíficos antes de que pasen los 35 segundos para ganar abundantes clicks con total serenidad."
            });

            return 35; // 35 seconds of cozy time
          }
          return 0;
        }

        if (prevVal === 1) {
          // Clear remaining drops when time runs out
          setGoldenMemesShower([]);
        }
        return prevVal - 1;
      });

    }, 1000);
    return () => clearInterval(secondTimer);
  }, [activeBoost, activeTrend]);

  // Periodic random crisis generator loop (runs dice evaluation every 18 seconds)
  useEffect(() => {
    const crisisTimer = setInterval(() => {
      if (activeCrisis) return; // Do not stack challenges

      // 30% chance to summon internet drama
      if (Math.random() < 0.35) {
        const rawTemplate = CRISIS_TEMPLATES[Math.floor(Math.random() * CRISIS_TEMPLATES.length)];
        setActiveCrisis({
          ...rawTemplate,
          id: 'crisis_' + Date.now(),
          durationSeconds: 18
        });
      }
    }, 18000);

    return () => clearInterval(crisisTimer);
  }, [activeCrisis]);

  // Core click event handler
  const handleManualClick = (power: number) => {
    setClicks(prev => prev + currentClickPower);
  };

  // Sound toggle handler
  const handleToggleMute = () => {
    const newState = !muted;
    setMuted(newState);
    setMutedState(newState);
  };

  // Upgrades shop purchasing action
  const handleBuyUpgrade = (id: string) => {
    const upgrade = upgrades.find(u => u.id === id);
    if (!upgrade || clicks < upgrade.cost) return;

    setClicks(prev => prev - upgrade.cost);
    playCoin();

    // Scale cost exponentially and increments acquired counter
    setUpgrades(prevUpgrades =>
      prevUpgrades.map(u => {
        if (u.id === id) {
          const nextCount = u.count + 1;
          const nextCost = Math.floor(u.baseCost * Math.pow(1.18, nextCount));
          return {
            ...u,
            count: nextCount,
            cost: nextCost
          };
        }
        return u;
      })
    );
  };

  // Meme production publishing action
  const handlePublishMeme = (meme: PublishedMeme) => {
    setMemes(prev => [meme, ...prev].slice(0, 10)); // Cap live queue to latest 10
    setReputation(prev => Math.max(0, Math.min(100, prev + meme.reputationEffect)));

    // Extract audience keywords or default to Active Trend target
    let targetPlatform = activeTrend.targetId;
    const lowerTitle = meme.title.toLowerCase();
    
    if (lowerTitle.includes('abuelas') || lowerTitle.includes('facebook') || lowerTitle.includes('gato')) {
      targetPlatform = 'fb';
    } else if (lowerTitle.includes('cripto') || lowerTitle.includes('twitter') || lowerTitle.includes('hilo')) {
      targetPlatform = 'tw';
    } else if (lowerTitle.includes('zillennial') || lowerTitle.includes('tiktok') || lowerTitle.includes('split') || lowerTitle.includes('cerebro')) {
      targetPlatform = 'tk';
    } else if (lowerTitle.includes('intelectual') || lowerTitle.includes('reddit') || lowerTitle.includes('wojak')) {
      targetPlatform = 'rd';
    }

    // Give some direct followers on the target platform!
    setPlatforms(prevPlats =>
      prevPlats.map(p => {
        if (p.id === targetPlatform) {
          const directGain = meme.isTrendMatch ? 245 : 45;
          const noise = Math.floor(Math.random() * 20);
          return {
            ...p,
            followers: p.followers + directGain + noise
          };
        }
        return p;
      })
    );
  };

  // Spend clicks
  const deductClicks = (amount: number): boolean => {
    if (clicks < amount) return false;
    setClicks(prev => prev - amount);
    return true;
  };

  // Launch timing-based platform campaign
  const handleTriggerCampaign = (platformId: string, successMultiplier: number) => {
    const platform = platforms.find(p => p.id === platformId);
    if (!platform || clicks < platform.campaignCost) return;

    // Deduct clicks
    setClicks(prev => Math.max(0, prev - platform.campaignCost));

    // Increase followers & scale up campaign price
    setPlatforms(prev =>
      prev.map(p => {
        if (p.id === platformId) {
          const currentFollowers = p.followers;
          const boostFollowers = Math.ceil(currentFollowers * successMultiplier) - currentFollowers;
          // Ensure at least a decent bump if multiplier was low or zero followers
          const nextFollowers = Math.max(10, currentFollowers + Math.max(boostFollowers, Math.floor(Math.random() * 40) + 10));
          const nextCost = Math.floor(p.campaignCost * 1.48);
          return {
            ...p,
            followers: nextFollowers,
            campaignCost: nextCost
          };
        }
        return p;
      })
    );
  };

  // Claim a Generational Milestone
  const handleClaimMilestone = (milestoneId: string) => {
    const milestone = milestones.find(m => m.id === milestoneId);
    if (!milestone || milestone.unlocked || totalFollowers < milestone.requiredFollowers) return;

    playSuccess();

    // Reward click bonuses dynamically based on ID
    if (milestoneId === 'm1') {
      setClicks(prev => prev + 4000);
    } else if (milestoneId === 'm2') {
      setClicks(prev => prev + 25050);
    } else if (milestoneId === 'm3') {
      setClicks(prev => prev + 150000);
    } else if (milestoneId === 'm4') {
      setClicks(prev => prev + 650000);
    }

    setMilestones(prev =>
      prev.map(m => (m.id === milestoneId ? { ...m, unlocked: true } : m))
    );
  };

  // Sell Portal shares to corporate vultures (Prestige)
  const handlePrestige = () => {
    if (clicks < 75000) return;

    playSuccess();
    setPrestigeTimes(prev => prev + 1);
    
    // Clear inventory & state
    setClicks(0);
    setUpgrades(INITIAL_UPGRADES);
    setMemes([]);
    setReputation(50);
    setActiveCrisis(null);
    setActiveBoost(null);
    
    // Reset platform followers to baselines + update campaign scale costs
    setPlatforms([
      { id: 'fb', name: 'Facebook Abuelitas', icon: 'Users', followers: 100, campaignCost: 400, colorName: 'blue' },
      { id: 'tw', name: 'Twitter/X Controversias', icon: 'Zap', followers: 60, campaignCost: 1200, colorName: 'cyan' },
      { id: 'tk', name: 'TikTok Cerebros Fritos', icon: 'Video', followers: 200, campaignCost: 6500, colorName: 'pink' },
      { id: 'rd', name: 'Reddit Sabelotodos', icon: 'MessageSquare', followers: 150, campaignCost: 16000, colorName: 'red' }
    ]);

    // Reset Milestones
    setMilestones([
      { id: 'm1', title: 'Cancelado en Twitter', description: 'Consigue 500 seguidores acumulados para recibir hordas de insultos.', requiredFollowers: 500, unlocked: false, rewardText: '+4,000 clics' },
      { id: 'm2', title: 'Vlog en Andorra', description: 'Llega a 3,000 seguidores en total para tributar bajo el sol del Pirineo.', requiredFollowers: 3000, unlocked: false, rewardText: '+25,050 clics' },
      { id: 'm3', title: 'Bebida de Cafeína Sospechosa', description: 'Consigue 15,000 seguidores. Vende botes verdes radioactivos.', requiredFollowers: 15000, unlocked: false, rewardText: '+150,000 clics' },
      { id: 'm4', title: 'La Velada del Ring', description: 'Consigue 45,000 seguidores. Te muelen a golpes por millones de views.', requiredFollowers: 45000, unlocked: false, rewardText: '+650,000 clics' }
    ]);

    // Clear active interactive bubbles
    setFloatingClickable(null);

    // Summons outcome alert
    setResolutionResult({
      title: '💼 PORTAL ADQUIRIDO POR CAPITAL CORPORATIVO',
      body: '¡Enhorabuena! Has vendido tus acciones a un fondo buitre por una riqueza efímera. Has reiniciado las operaciones con contactos de élite corporativos. ¡Tus clics y producción pasiva ahora tienen un multiplicador permanente del +150%!'
    });
  };

  // Click on golden bubble
  const handleCollectFloatingBubble = () => {
    if (!floatingClickable) return;

    playCoin();
    const type = floatingClickable.type;

    if (type === 'crypto') {
      const reward = Math.ceil(400 * (1 + prestigeTimes) * (1 + totalFollowers / 1500));
      setClicks(prev => prev + reward);
      setResolutionResult({
        title: '🚀 ESPECULACIÓN CRIPTO EXITOSA',
        body: `¡Has atrapado la tendencia voladora del tuitero canalla! Consigues un repunte instantáneo de 🪙 ${reward.toLocaleString('es-ES')} clics antes del temido colapso de mercado.`
      });
    } else if (type === 'like') {
      // Direct followers injection across active platforms
      setPlatforms(prev =>
        prev.map(p => ({
          ...p,
          followers: p.followers + Math.floor(Math.random() * 45) + 35
        }))
      );
      setResolutionResult({
        title: '🔥 RETUIT SANGRIENTO EN CADENA',
        body: '¡Atrapaste el retuit rabioso! El algoritmo te bendice con +40 seguidores orgánicos nuevos de golpe en cada una de tus plataformas.'
      });
    } else if (type === 'cat') {
      setReputation(prev => Math.min(100, prev + 15));
      setClicks(prev => prev + Math.ceil(baseClickPower * 12));
      setResolutionResult({
        title: '🐈 EL SALVADOR FELINO',
        body: 'Rescatas virtualmente a un gato atascado en un PDF defectuoso de LinkedIn. La audiencia llora de conmiseración: ganas +15 de Reputación y jugosas views.'
      });
    }

    setFloatingClickable(null);
  };

  const handleCollectGoldenDrop = (dropId: string) => {
    const drop = goldenMemesShower.find(d => d.id === dropId);
    if (!drop) return;

    playCoin();
    setClicks(prev => prev + drop.reward);

    // Remove it from the list
    setGoldenMemesShower(prev => {
      const filtered = prev.filter(d => d.id !== dropId);
      // If we clicked the final one and shower hasn't expired yet:
      if (filtered.length === 0) {
        // Giant bonus trigger!
        const boostDuration = 35;
        setActiveBoost({
          target: 'all',
          multiplier: 4.0, // x4 mega click + passive multiplier booster!
          timeLeft: boostDuration
        });
        setResolutionResult({
          title: "🌸 ¡ESTADO DE PAZ Y BIENESTAR COLECTIVO!",
          body: "¡Maravilloso! Has recolectado pacíficamente todas las flores doradas. Tu estudio entra en un estado de gracia y fluidez creativa absoluta: ¡gozas de un impulso relajante de x4 de todos tus ingresos activos y pasivos por 35 segundos!"
        });
        playSuccess();
      }
      return filtered;
    });
  };

  // Drifting simulation animations loop for golden flying memes
  useEffect(() => {
    if (goldenMemesShower.length === 0) return;
    const movementTimer = setInterval(() => {
      setGoldenMemesShower(prev =>
        prev.map(d => {
          const dx = (Math.random() - 0.5) * 1.6;
          const dy = (Math.random() - 0.5) * 1.6;
          let nextX = d.x + dx;
          let nextY = d.y + dy;
          if (nextX < 4) nextX = 4;
          if (nextX > 88) nextX = 88;
          if (nextY < 12) nextY = 12;
          if (nextY > 82) nextY = 82;
          return {
            ...d,
            x: nextX,
            y: nextY,
            angle: d.angle + (Math.random() - 0.5) * 4
          };
        })
      );
    }, 150);
    return () => clearInterval(movementTimer);
  }, [goldenMemesShower.length]);

  // Crisis success choices action resolver
  const handleSolveCrisis = (option: CrisisOption) => {
    if (!activeCrisis) return;

    // Apply instantaneous clicks effect (flat and proportional)
    let clickReward = option.statEffect.clicks || 0;
    if (option.statEffect.clicksPercent) {
      const addedPercent = clicks * (option.statEffect.clicksPercent - 1);
      clickReward += Math.floor(addedPercent);
    }

    if (clickReward !== 0) {
      setClicks(prev => Math.max(0, prev + clickReward));
    }

    // Apply reputation index modification
    if (option.statEffect.reputation !== undefined) {
      setReputation(prev => Math.max(0, Math.min(100, prev + option.statEffect.reputation!)));
    }

    // Activate temporary click modifiers in state!
    if (option.statEffect.durationBoost) {
      const boost = option.statEffect.durationBoost;
      setActiveBoost({
        target: boost.target,
        multiplier: boost.multiplier,
        timeLeft: boost.durationSeconds
      });
    }

    // Close crisis layout panel and play win chime
    setActiveCrisis(null);
    setResolutionResult({
      title: activeCrisis.title,
      body: option.narrativeText
    });
    playSuccess();
  };

  // Crisis expiration resolver
  const handleExpireCrisis = () => {
    if (!activeCrisis) return;
    setActiveCrisis(null);
    setReputation(prev => Math.max(0, prev - 12)); // Negligence reduces reputation
    setResolutionResult({
      title: '🚨 CRISIS IRRELEVANTE / EXPIRADA',
      body: 'No reaccionaste en absoluto. El tema pasó de moda rápido y tus seguidores te tildaron de viejo soso indiferente. Pierdes -12 de Reputación.'
    });
    playFail();
  };

  // Reduce metrics to get totals views
  const totalViewsCalculated = memes.reduce((sum, m) => sum + m.views, 0);

  if (loadingUser) {
    return (
      <div className="bg-slate-950 text-slate-100 min-h-screen flex flex-col items-center justify-center font-sans">
        <Icons.Loader2 className="w-12 h-12 text-cyan-400 animate-spin mb-4" />
        <h2 className="text-sm font-mono uppercase tracking-widest text-slate-400 animate-pulse">
          Sincronizando con la Nube de Memes...
        </h2>
      </div>
    );
  }

  if (!currentUser) {
    return <LoginScreen onLoginSuccess={(user) => setCurrentUser(user)} />;
  }

  return (
    <div className="bg-slate-950 text-slate-100 min-h-screen py-5 px-4 font-sans flex flex-col justify-between selection:bg-cyan-500 selection:text-slate-950" id="tycoon-mainframe">
      
      {/* Top Cockpit Frame Header Layout */}
      <header className="max-w-7xl mx-auto w-full border-b-2 border-slate-700 pb-4 flex flex-col lg:flex-row lg:items-center lg:justify-between gap-4 font-sans">
        <div className="flex items-center gap-3">
          <div className="p-2.5 bg-gradient-to-tr from-cyan-500 to-indigo-600 rounded-xl shadow-[0_0_15px_rgba(34,211,238,0.2)] border border-cyan-400 shrink-0">
            <Icons.MonitorPlay className="w-8 h-8 text-white animate-pulse" />
          </div>
          <div>
            <h1 className="text-2xl font-black uppercase tracking-tight flex items-center gap-2 flex-wrap">
              La Fábrica de Memes Tycoon
              <span className="text-[10px] bg-cyan-950 text-cyan-400 font-mono tracking-widest uppercase border border-cyan-500/30 px-2 py-0.5 rounded align-middle">
                v1.0 Retro
              </span>
            </h1>
            <p className="text-xs text-slate-400 font-mono">
              La simulación definitiva donde la basura cotiza al alza.
            </p>
          </div>
        </div>

        {/* Temporary Multiplier Indicators Banner */}
        {activeBoost && (
          <div className="bg-yellow-950/60 border-2 border-yellow-500 text-yellow-300 text-xs px-3.5 py-1.5 rounded-lg flex items-center gap-2.5 animate-pulse font-mono max-w-sm">
            <Icons.Flame className="w-4 h-4 text-yellow-400 animate-spin" />
            <span>
              ¡BOOST ACTIVO! <strong>x{activeBoost.multiplier} {activeBoost.target === 'manual' ? 'Clic' : activeBoost.target === 'passive' ? 'Pasivos' : 'Total'}</strong> ({activeBoost.timeLeft}s)
            </span>
          </div>
        )}

        {/* User Account & Cloud Sync Controls */}
        <div className="flex flex-wrap items-center gap-4 bg-slate-900 border border-slate-800 p-2 py-2 px-3.5 rounded-xl self-stretch justify-between lg:self-auto shrink-0 select-none">
          {/* Cloud Auto-save Status Badge */}
          <div className="flex items-center gap-2.5">
            {saveStatus === 'saving' && (
              <div className="flex items-center gap-1.5 text-yellow-400 animate-pulse text-xs font-mono">
                <Icons.Loader2 className="w-3.5 h-3.5 animate-spin" />
                <span>Guardando...</span>
              </div>
            )}
            {saveStatus === 'saved' && (
              <div className="flex items-center gap-1.5 text-emerald-400 text-xs font-mono">
                <Icons.CheckCircle2 className="w-3.5 h-3.5 animate-bounce" />
                <span>¡Sincronizado! ({lastSavedTime})</span>
              </div>
            )}
            {saveStatus === 'error' && (
              <div className="flex items-center gap-1.5 text-red-400 text-xs font-mono">
                <Icons.WifiOff className="w-3.5 h-3.5 text-red-500 animate-bounce" />
                <span>Error de Nube</span>
              </div>
            )}
            {saveStatus === 'idle' && (
              <div className="flex items-center gap-1.5 text-slate-400 text-xs font-mono">
                <Icons.Cloud className="w-3.5 h-3.5 text-cyan-400" />
                <span>Nube Activa {lastSavedTime ? `(${lastSavedTime})` : ''}</span>
              </div>
            )}

            <button
              onClick={() => saveGameToCloud(true)}
              disabled={saveStatus === 'saving'}
              className="text-[10px] bg-slate-800 hover:bg-slate-700 text-slate-200 px-2 py-1 rounded border border-slate-700 transition-all font-mono font-bold hover:scale-[1.02] cursor-pointer flex items-center gap-1 active:scale-[0.98]"
              title="Guardar estado de juego en el servidor de forma inmediata."
              id="btn-manual-cloud-save"
            >
              <Icons.Save className="w-3.5 h-3.5 text-cyan-400" />
              Guardar 💾
            </button>
          </div>

          {/* User Profile Card & Sign-out Trigger */}
          <div className="flex items-center gap-2.5 pl-2.5 border-l border-slate-850">
            {currentUser.photoURL ? (
              <img
                src={currentUser.photoURL}
                alt="Avatar"
                className="w-7 h-7 rounded-full border border-cyan-500/40"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="w-7 h-7 rounded-full bg-indigo-950 border border-indigo-800 text-indigo-400 flex items-center justify-center font-bold text-xs uppercase">
                {currentUser.displayName ? currentUser.displayName[0] : (currentUser.email ? currentUser.email[0] : 'C')}
              </div>
            )}

            <div className="hidden sm:block text-left text-xs leading-none">
              <span className="text-[11px] text-slate-200 block max-w-[120px] truncate font-sans font-bold mb-0.5">
                {currentUser.displayName || 'Creador de élite'}
              </span>
              <span className="text-[9px] text-slate-500 block max-w-[120px] truncate font-mono">
                {currentUser.email}
              </span>
            </div>

            <button
              onClick={handleCloudLogout}
              className="p-1.5 hover:bg-red-950/40 text-slate-400 hover:text-red-400 rounded-lg transition-all border border-transparent hover:border-red-950/30 cursor-pointer"
              title="Cerrar sesión de forma segura"
              id="btn-cloud-logout"
            >
              <Icons.LogOut className="w-3.5 h-3.5" />
            </button>
          </div>
        </div>
      </header>

      {/* Main Stats and Scoreboard Interface */}
      <main className="max-w-7xl mx-auto w-full flex-1 py-4 space-y-4">
        <StatsBanner
          clicks={clicks}
          cps={currentCps}
          reputation={reputation}
          clickMultiplier={currentClickPower}
          onToggleMute={handleToggleMute}
          muted={muted}
        />

        {/* Triple Column Bento Dashboard Control Grid */}
        {goldenShowerTimeRemaining > 0 && (
          <div className="bg-gradient-to-r from-emerald-500 via-teal-500 to-emerald-600 border-2 border-emerald-300 text-slate-950 font-black px-4 py-3 sm:py-3.5 rounded-xl shadow-[0_0_25px_rgba(16,185,129,0.25)] animate-pulse flex flex-col sm:flex-row items-center justify-between gap-3 text-xs sm:text-sm select-none uppercase tracking-wide">
            <div className="flex items-center gap-2">
              <Icons.Sparkles className="w-5 h-5 text-slate-950 animate-spin" />
              <span>✨ ¡LLUVIA GENTIL DE CREATIVIDAD ACTIVA! Saborea el momento pulsando en las burbujas doradas con calma</span>
            </div>
            <div className="bg-slate-950 text-emerald-400 px-3 py-1 rounded-lg font-mono text-xs tracking-wider border border-slate-800 shrink-0">
              🍃 QUEDAN {goldenShowerTimeRemaining} SEGUNDOS
            </div>
          </div>
        )}

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-4 items-stretch">
          
          {/* Column A: Manual Inputs Clicker and Combinatorics Lab (4 Columns) */}
          <section className="lg:col-span-4 flex flex-col gap-4">
            <BigClicker
              onManualClick={handleManualClick}
              clickMultiplier={currentClickPower}
            />
            <MemeLab
              clicks={clicks}
              baseCps={baseCps}
              onPublishMeme={handlePublishMeme}
              deductClicks={deductClicks}
              activeTrend={activeTrend}
            />
          </section>
 
          {/* Column B: Real-Time PR Crisis Center & Platforms Network Panel (4 Columns) */}
          <section className="lg:col-span-4 flex flex-col gap-4">
            <CrisisCenter
              activeCrisis={activeCrisis}
              onSolveCrisis={handleSolveCrisis}
              onExpireCrisis={handleExpireCrisis}
            />
            <NetworkFads
              activeTrend={activeTrend}
              trendTimeRemaining={trendTimeRemaining}
              platforms={platforms}
              milestones={milestones}
              onTriggerCampaign={handleTriggerCampaign}
              onClaimMilestone={handleClaimMilestone}
              clicks={clicks}
              totalFollowers={totalFollowers}
              onPrestige={handlePrestige}
              prestigeTimes={prestigeTimes}
            />
          </section>
 
          {/* Column C: Upgrades Hiring Shop Panel and Content Live Feed (4 Columns) */}
          <section className="lg:col-span-4 flex flex-col gap-4 select-none">
            <ShopPanel
              upgrades={upgrades}
              clicks={clicks}
              onBuyUpgrade={handleBuyUpgrade}
            />
            <LiveFeed
              memes={memes}
              totalViews={totalViewsCalculated}
              leaderboard={leaderboard}
              currentUserUid={currentUser ? currentUser.uid : undefined}
              loadingLeaderboard={loadingLeaderboard}
              onRefreshLeaderboard={fetchLeaderboard}
            />
          </section>
 
        </div>
      </main>

      {/* Interactive Floating Reaction Bubble */}
      {floatingClickable && (
        <button
          onClick={handleCollectFloatingBubble}
          className="fixed z-40 bg-gradient-to-br from-yellow-400 to-amber-500 border-2 border-yellow-300 text-slate-950 font-black p-3.5 rounded-full shadow-[0_0_20px_rgba(234,179,8,0.6)] cursor-pointer text-xl animate-bounce hover:scale-110 active:scale-95 transition-all select-none duration-300"
          style={{
            left: `${floatingClickable.x}%`,
            top: `${floatingClickable.y}%`,
          }}
        >
          <span className="relative">
            {floatingClickable.icon}
            <span className="absolute -top-1.5 -right-1.5 flex h-3 w-3">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
            </span>
          </span>
        </button>
      )}

      {/* Floating Golden Meme Rain Event Drops */}
      {goldenMemesShower.map(drop => (
        <button
          key={drop.id}
          onClick={() => handleCollectGoldenDrop(drop.id)}
          className="fixed z-40 bg-gradient-to-r from-yellow-400 via-amber-450 to-yellow-500 border-2 border-yellow-200 text-slate-950 font-sans font-black px-3 py-1.5 sm:px-4 sm:py-2.5 rounded-xl shadow-[0_0_20px_rgba(234,179,8,0.7)] cursor-pointer hover:scale-105 active:scale-95 transition-all select-none duration-150 border-dashed text-[10px] sm:text-xs uppercase tracking-wide flex items-center gap-1.5"
          style={{
            left: `${drop.x}%`,
            top: `${drop.y}%`,
            transform: `rotate(${drop.angle}deg)`
          }}
        >
          <Icons.Sparkles className="w-3.5 h-3.5 text-slate-950 animate-bounce" />
          <span>{drop.text}</span>
          <span className="bg-slate-950 text-yellow-400 text-[8px] sm:text-[9.5px] font-mono px-1 py-0.5 rounded ml-0.5 tracking-tight">🪙 +{drop.reward.toLocaleString('es-ES')}</span>
        </button>
      ))}

      {/* Narrative Outcomes Modal Popup Dialog */}
      {resolutionResult && (
        <div className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 z-50 select-none animate-fadeIn">
          <div className="bg-slate-900 border-2 border-slate-700 p-5 rounded-2xl max-w-md w-full shadow-[0_0_35px_rgba(0,0,0,0.8)] relative">
            <button
              onClick={() => {
                setResolutionResult(null);
                playTack();
              }}
              className="absolute top-3.5 right-3.5 text-slate-400 hover:text-white bg-slate-850 p-1 rounded-full cursor-pointer border border-slate-750"
            >
              <Icons.X className="w-4 h-4" />
            </button>

            <div className="flex items-center gap-2 mb-3 border-b border-slate-800 pb-2.5">
              <Icons.Newspaper className="w-5 h-5 text-cyan-400" />
              <h4 className="text-xs font-mono font-bold text-cyan-400 uppercase tracking-wider">
                GACETA SENSACIONALISTA
              </h4>
            </div>

            <h5 className="text-sm font-bold text-slate-100 uppercase mb-2 font-sans">
              {resolutionResult.title}
            </h5>

            <p className="text-xs text-slate-300 leading-relaxed bg-slate-955 p-3 rounded-lg border border-slate-850 italic font-mono mb-4">
              {resolutionResult.body}
            </p>

            <button
              onClick={() => {
                setResolutionResult(null);
                playTack();
              }}
              className="w-full py-2.5 text-center bg-cyan-600 hover:bg-cyan-500 text-slate-950 font-bold uppercase text-xs rounded-xl border border-cyan-400 cursor-pointer shadow transition-all active:scale-[0.98]"
            >
              Omitir / Volver a la Fábrica 🚀
            </button>
          </div>
        </div>
      )}

      {/* Tiny clean Humorous Footer */}
      <footer className="text-center py-2 border-t border-slate-850 mt-4 text-[10px] text-slate-450 font-mono tracking-wider">
        <span>© 2026 BASURA BROADCASTING CORP. TODO EL CONTENIDO ES SATÍRICO Y SENSACIONISTA.</span>
      </footer>
    </div>
  );
}
