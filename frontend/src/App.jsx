import React, { useState, useEffect } from 'react';
import { Camera, Compass, Layers, PlaySquare, Bookmark } from 'lucide-react';
import { motion } from 'framer-motion';
import Lenis from 'lenis';

import Header from './components/Header';
import Stepper from './components/Stepper';
import StepScan from './components/steps/StepScan';
import StepSuggest from './components/steps/StepSuggest';
import StepAudit from './components/steps/StepAudit';
import StepCook from './components/steps/StepCook';
import StepVault from './components/steps/StepVault';
import Dock from './components/reactbits/Dock';
import Landing from './components/Landing';
import AuthPage from './components/AuthPage';
import { getSession, saveSession, clearSession, authFetch } from './lib/session';

const STEPS = [
  { id: 'scan', label: 'SCAN', icon: Camera },
  { id: 'suggest', label: 'SUGGEST', icon: Compass },
  { id: 'audit', label: 'AUDIT', icon: Layers },
  { id: 'cook', label: 'COOK', icon: PlaySquare },
  { id: 'vault', label: 'SAVED', icon: Bookmark },
];

// Signed-in application shell.
function AppShell({ user, onLogout }) {
  const [currentStep, setCurrentStep] = useState(0);
  const [selectedRecipe, setSelectedRecipe] = useState(null);
  const [demoScenario, setDemoScenario] = useState(null);
  const [userInventory, setUserInventory] = useState([]);

  // Lenis smooth scroll
  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
    });

    function raf(time) {
      lenis.raf(time);
      requestAnimationFrame(raf);
    }
    requestAnimationFrame(raf);

    return () => lenis.destroy();
  }, []);

  const handleSelectRecipe = (recipe) => {
    setSelectedRecipe(recipe);
    setCurrentStep(2);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleProceedToCook = () => {
    setCurrentStep(3);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleCompleteRecipe = async (recipe) => {
    const entry = {
      id: `vault-${Date.now()}`,
      recipeId: recipe.id,
      title: recipe.title,
      cookedAt: new Date().toISOString(),
      rating: 5,
      image: recipe.image,
      culture: recipe.culture,
      prepTime: recipe.prepTime,
      difficulty: recipe.difficulty,
      dishType: recipe.dishType,
      imageCredit: recipe.imageCredit,
      description: recipe.description,
      ingredients: recipe.ingredients,
      steps: recipe.steps,
    };

    try {
      const res = await authFetch('/api/vault', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(entry),
      });
      if (!res.ok) throw new Error(`Vault save returned HTTP ${res.status}`);
    } catch (err) {
      console.error('Failed to log to vault API:', err);
      return false;
    }

    setCurrentStep(4);
    window.scrollTo({ top: 0, behavior: 'smooth' });
    return true;
  };

  // Audit and Cook need a selected recipe. Block jumping there from the dock.
  const canOpenStep = (idx) => {
    if ((idx === 2 || idx === 3) && !selectedRecipe) return false;
    return true;
  };

  const goToStep = (idx) => {
    if (idx < 0 || !canOpenStep(idx)) return;
    setCurrentStep(idx);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const stepVariants = {
    initial: { opacity: 0, y: 12, scale: 0.99 },
    animate: { opacity: 1, y: 0, scale: 1, transition: { duration: 0.25, ease: 'easeOut' } },
    exit: { opacity: 0, y: -12, scale: 0.99, transition: { duration: 0.18, ease: 'easeIn' } },
  };

  return (
    <div className="min-h-screen fluted-backdrop py-8 px-4 sm:px-6 lg:px-8 flex flex-col items-center justify-start pb-28">
      {/* Floating Canvas Container */}
      <main className="w-full max-w-5xl bg-[#FAFAFA] rounded-[36px] border border-neutral-800/80 shadow-2xl p-6 sm:p-10 lg:p-12 space-y-8 relative overflow-hidden transition-all">
        {/* Top Header */}
        <Header user={user} onLogout={onLogout} />

        {/* Minimalist Wizard Stepper */}
        <Stepper currentStep={currentStep} setStep={goToStep} steps={STEPS} />

        <>
          {currentStep === 0 && (
            <motion.div key="step-scan" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <StepScan
                userInventory={userInventory}
                setUserInventory={setUserInventory}
                onNext={() => setCurrentStep(1)}
                onDemoLoad={(photo) =>
                  setDemoScenario(photo ? { ...photo.context } : null)
                }
              />
            </motion.div>
          )}

          {currentStep === 1 && (
            <motion.div key="step-suggest" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <StepSuggest
                userInventory={userInventory}
                onSelectRecipe={handleSelectRecipe}
                initialContext={demoScenario}
              />
            </motion.div>
          )}

          {currentStep === 2 && (
            <motion.div key="step-audit" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <StepAudit
                recipe={selectedRecipe}
                userInventory={userInventory}
                setUserInventory={setUserInventory}
                onProceedToCook={handleProceedToCook}
                onBack={() => setCurrentStep(1)}
              />
            </motion.div>
          )}

          {currentStep === 3 && (
            <motion.div key="step-cook" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <StepCook
                recipe={selectedRecipe}
                onBack={() => setCurrentStep(2)}
                onCompleteRecipe={handleCompleteRecipe}
              />
            </motion.div>
          )}

          {currentStep === 4 && (
            <motion.div key="step-vault" variants={stepVariants} initial="initial" animate="animate" exit="exit">
              <StepVault
                onCookAgain={(recipe) => {
                  setSelectedRecipe(recipe);
                  setCurrentStep(2);
                }}
              />
            </motion.div>
          )}
        </>
      </main>

      {/* Animated Dock */}
      <Dock
        items={STEPS}
        activeTab={STEPS[currentStep].id}
        onSelectTab={(tabId) => {
          const idx = STEPS.findIndex((s) => s.id === tabId);
          if (idx !== -1) goToStep(idx);
        }}
      />
    </div>
  );
}

export default function App() {
  const [view, setView] = useState('landing'); // landing | auth | app
  const [authMode, setAuthMode] = useState('login');
  const [user, setUser] = useState(null);
  const [checkingSession, setCheckingSession] = useState(true);

  // Restore a saved session when the page reloads.
  useEffect(() => {
    const session = getSession();
    if (!session || !session.token) {
      setCheckingSession(false);
      return;
    }
    fetch('/api/auth/me', {
      headers: { Authorization: `Bearer ${session.token}` },
    })
      .then((res) => res.json().then((json) => ({ ok: res.ok, json })))
      .then(({ ok, json }) => {
        if (ok && json.success && json.user) {
          const fresh = { token: session.token, user: json.user };
          saveSession(fresh);
          setUser(json.user);
          setView('app');
        } else {
          clearSession();
        }
      })
      .catch(() => {
        // Backend unreachable: keep the saved session so the user can still retry.
        if (session.user) {
          setUser(session.user);
          setView('app');
        }
      })
      .finally(() => setCheckingSession(false));
  }, []);

  const openAuth = (mode) => {
    setAuthMode(mode);
    setView('auth');
    window.scrollTo({ top: 0 });
  };

  const handleAuthSuccess = (session) => {
    saveSession(session);
    setUser(session.user);
    setView('app');
    window.scrollTo({ top: 0 });
  };

  const handleLogout = () => {
    clearSession();
    setUser(null);
    setView('landing');
    window.scrollTo({ top: 0 });
  };

  if (checkingSession) {
    return (
      <div className="min-h-screen fluted-backdrop flex items-center justify-center">
        <div className="w-6 h-6 border-2 border-white border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (view === 'auth') {
    return (
      <AuthPage
        mode={authMode}
        onSwitchMode={setAuthMode}
        onBack={() => setView('landing')}
        onSuccess={handleAuthSuccess}
      />
    );
  }

  if (view === 'app' && user) {
    return <AppShell user={user} onLogout={handleLogout} />;
  }

  return (
    <Landing
      onSignIn={() => openAuth('login')}
      onGetStarted={() => openAuth('signup')}
    />
  );
}
