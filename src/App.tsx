import { useState } from 'react';
import type { ActId, MemberProfile, SessionStats } from './engine/types';
import {
  DEFAULT_PROFILE,
  INITIAL_SESSION_STATS,
  createPointEvent,
} from './engine/studioState';
import { MENTOR_TREAT_COST } from './engine/munchMenu';
import { studioAudio } from './engine/audioEngine';
import { SceneBackdrop } from './components/SceneBackdrop';
import { StudioHUD } from './components/StudioHUD';
import { CastDirectoryModal } from './components/CastDirectoryModal';
import { ExerciseLibraryModal } from './components/ExerciseLibraryModal';
import { ActLobby } from './components/ActLobby';
import { ActWarmup } from './components/ActWarmup';
import { ActCircuit } from './components/ActCircuit';
import { ActMilestone } from './components/ActMilestone';
import { ActMunchBar } from './components/ActMunchBar';
import { LivingStudioFloor } from './components/LivingStudioFloor';

export default function App() {
  const [mode, setMode] = useState<'member' | 'living'>('member');
  const [act, setAct] = useState<ActId>('lobby');
  const [profile, setProfile] = useState<MemberProfile>(DEFAULT_PROFILE);
  const [stats, setStats] = useState<SessionStats>(INITIAL_SESSION_STATS);
  const [muted, setMuted] = useState(false);
  const [voiceEnabled, setVoiceEnabled] = useState(true);
  const [castOpen, setCastOpen] = useState(false);
  const [exerciseLibraryOpen, setExerciseLibraryOpen] = useState(false);

  const handleToggleMute = () => {
    const next = !muted;
    setMuted(next);
    studioAudio.setMuted(next);
  };

  const handleToggleVoice = () => {
    const next = !voiceEnabled;
    setVoiceEnabled(next);
    studioAudio.setVoiceEnabled(next);
    if (next && !muted) {
      studioAudio.unlockAndStartAmbience();
    }
  };

  const handleUpdateProfile = (patch: Partial<MemberProfile>) => {
    setProfile((prev) => ({ ...prev, ...patch }));
  };

  const handleAwardWarmupPoints = (label: string, points: number) => {
    setStats((prev) => {
      const ev = createPointEvent(label, points, 1.0, 'warmup');
      return {
        ...prev,
        totalPointsEarned: prev.totalPointsEarned + ev.points,
        pointEvents: [...prev.pointEvents, ev],
      };
    });
  };

  const handleUnlockLongevityMultiplier = () => {
    setStats((prev) => ({
      ...prev,
      longevityMultiplier: 1.25,
    }));
  };

  const handleRecordRep = (
    label: string,
    basePoints: number,
    perfectBonus: number,
    isPerfect: boolean
  ) => {
    setStats((prev) => {
      const raw = basePoints + (isPerfect ? perfectBonus : 0);
      const ev = createPointEvent(
        label,
        raw,
        prev.longevityMultiplier,
        isPerfect ? 'form' : 'effort'
      );
      return {
        ...prev,
        totalPointsEarned: prev.totalPointsEarned + ev.points,
        perfectReps: prev.perfectReps + (isPerfect ? 1 : 0),
        totalReps: prev.totalReps + 1,
        pointEvents: [...prev.pointEvents, ev],
      };
    });
  };

  const handleUseJointSwap = (stationName: string) => {
    setStats((prev) => {
      const ev = createPointEvent(
        `Joint-Smart Swap: ${stationName}`,
        15,
        1.0,
        'joint-care'
      );
      return {
        ...prev,
        totalPointsEarned: prev.totalPointsEarned + ev.points,
        jointSwapsUsed: prev.jointSwapsUsed + 1,
        pointEvents: [...prev.pointEvents, ev],
      };
    });
  };

  const handleMentorHighFive = () => {
    setStats((prev) => {
      const ev = createPointEvent('Mentor Buddy High-Five', 20, 1.0, 'mentor');
      return {
        ...prev,
        totalPointsEarned: prev.totalPointsEarned + ev.points,
        mentorHighFives: prev.mentorHighFives + 1,
        mentorBondLevel: prev.mentorBondLevel + 1,
        pointEvents: [...prev.pointEvents, ev],
      };
    });
  };

  const handleOrderItem = (itemId: string, cost: number) => {
    setStats((prev) => {
      const available = prev.totalPointsEarned - prev.pointsSpent;
      if (available < cost) return prev;
      return {
        ...prev,
        pointsSpent: prev.pointsSpent + cost,
        orderedItemIds: [...prev.orderedItemIds, itemId],
      };
    });
  };

  const handleBuyMentorTreat = () => {
    setStats((prev) => {
      const available = prev.totalPointsEarned - prev.pointsSpent;
      if (prev.boughtMentorTreat || available < MENTOR_TREAT_COST) return prev;
      return {
        ...prev,
        pointsSpent: prev.pointsSpent + MENTOR_TREAT_COST,
        boughtMentorTreat: true,
        mentorBondLevel: prev.mentorBondLevel + 2,
      };
    });
  };

  const handleRestartSession = () => {
    setStats(INITIAL_SESSION_STATS);
    setAct('lobby');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const goAct = (nextAct: ActId) => {
    setAct(nextAct);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openLivingStudio = () => {
    setMode('living');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const openMemberSession = () => {
    setMode('member');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  return (
    <div className="relative min-h-screen w-full text-stone-100">
      <SceneBackdrop act={mode === 'living' ? 'circuit' : act} />

      <StudioHUD
        mode={mode}
        onChangeMode={(nextMode) => {
          studioAudio.unlockAndStartAmbience();
          studioAudio.playSoftClick();
          setMode(nextMode);
          window.scrollTo({ top: 0, behavior: 'smooth' });
        }}
        act={act}
        profile={profile}
        stats={stats}
        muted={muted}
        voiceEnabled={voiceEnabled}
        onToggleMute={handleToggleMute}
        onToggleVoice={handleToggleVoice}
        onToggleFollowAlong={() => {
          studioAudio.playSoftClick();
          handleUpdateProfile({ followAlongMode: !profile.followAlongMode });
        }}
        onOpenCast={() => {
          studioAudio.playSoftClick();
          setCastOpen(true);
        }}
        onOpenExerciseLibrary={() => {
          studioAudio.playSoftClick();
          setExerciseLibraryOpen(true);
        }}
      />

      <main className="relative z-10">
        {mode === 'living' ? (
          <LivingStudioFloor onJumpToMemberMode={openMemberSession} />
        ) : (
          <>
            {act === 'lobby' && (
              <ActLobby
                profile={profile}
                onUpdateProfile={handleUpdateProfile}
                onBeginSession={() => goAct('warmup')}
                onOpenLivingStudio={openLivingStudio}
              />
            )}

            {act === 'warmup' && (
              <ActWarmup
                profile={profile}
                onAwardWarmupPoints={handleAwardWarmupPoints}
                onUnlockLongevityMultiplier={handleUnlockLongevityMultiplier}
                onCompleteWarmup={() => goAct('circuit')}
              />
            )}

            {act === 'circuit' && (
              <ActCircuit
                profile={profile}
                stats={stats}
                onRecordRep={handleRecordRep}
                onUseJointSwap={handleUseJointSwap}
                onMentorHighFive={handleMentorHighFive}
                onCompleteCircuit={() => goAct('milestone')}
              />
            )}

            {act === 'milestone' && (
              <ActMilestone
                profile={profile}
                stats={stats}
                onGoToMunchBar={() => goAct('munchbar')}
              />
            )}

            {act === 'munchbar' && (
              <ActMunchBar
                profile={profile}
                stats={stats}
                onOrderItem={handleOrderItem}
                onBuyMentorTreat={handleBuyMentorTreat}
                onRestartSession={handleRestartSession}
                onOpenLivingStudio={openLivingStudio}
              />
            )}
          </>
        )}
      </main>

      <CastDirectoryModal
        open={castOpen}
        onClose={() => setCastOpen(false)}
        selectedMentorId={profile.mentorId}
      />

      <ExerciseLibraryModal
        open={exerciseLibraryOpen}
        onClose={() => setExerciseLibraryOpen(false)}
      />
    </div>
  );
}
