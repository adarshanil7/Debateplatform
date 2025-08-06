import React from 'react';
import { Mic, MicOff } from 'lucide-react';

const SpeakingIndicator = ({ isSpeaking, isMuted, speakingLevel = 0, size = 'medium' }) => {
  const getSizeClasses = () => {
    switch (size) {
      case 'small':
        return 'w-6 h-6';
      case 'large':
        return 'w-12 h-12';
      default:
        return 'w-8 h-8';
    }
  };

  const getSpeakingLevelColor = () => {
    if (speakingLevel > 50) return 'bg-red-500';
    if (speakingLevel > 30) return 'bg-yellow-500';
    if (speakingLevel > 10) return 'bg-green-500';
    return 'bg-gray-300';
  };

  return (
    <div className="relative">
      {/* Main indicator */}
      <div className={`
        ${getSizeClasses()} 
        rounded-full 
        flex items-center justify-center
        transition-all duration-200 ease-in-out
        ${isSpeaking ? 'bg-green-500 shadow-lg shadow-green-500/50' : 'bg-gray-200'}
        ${isMuted ? 'bg-red-500' : ''}
      `}>
        {isMuted ? (
          <MicOff size={size === 'small' ? 12 : size === 'large' ? 20 : 16} className="text-white" />
        ) : (
          <Mic size={size === 'small' ? 12 : size === 'large' ? 20 : 16} className="text-white" />
        )}
      </div>

      {/* Speaking level indicator */}
      {!isMuted && (
        <div className="absolute -bottom-1 -right-1 w-3 h-3 rounded-full bg-white border-2 border-white">
          <div 
            className={`w-full h-full rounded-full transition-all duration-100 ${getSpeakingLevelColor()}`}
            style={{ 
              transform: `scale(${Math.min(speakingLevel / 50, 1)})`,
              opacity: speakingLevel > 5 ? 1 : 0.3
            }}
          />
        </div>
      )}

      {/* Pulse animation when speaking */}
      {isSpeaking && !isMuted && (
        <div className="absolute inset-0 rounded-full bg-green-400 animate-ping opacity-75" />
      )}
    </div>
  );
};

export default SpeakingIndicator; 