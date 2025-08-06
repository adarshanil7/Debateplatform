import React from 'react';
import VoiceRoom from '../../components/learner/VoiceRoom';

export default function TestVoice() {
  // Hardcoded test session info
  const now = new Date();
  const date = now.toISOString().slice(0, 10);
  const time = now.toTimeString().slice(0, 5);
  return (
    <VoiceRoom
      roomId="test-room"
      sessionTitle="Test Voice Room"
      sessionDate={date}
      sessionTime={time}
      sessionDuration={120}
    />
  );
} 