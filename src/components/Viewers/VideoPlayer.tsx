import { useEffect, useRef, useState } from 'react';
import videojs from 'video.js';
import Player from 'video.js/dist/types/player';
import 'video.js/dist/video-js.css';
import './VideoPlayer.css';
import { videoService } from '../../services';
import { useToast } from '../../context/ToastContext';

interface VideoPlayerProps {
  fileId: string;
  fileName: string;
  streamUrl: string;
  onClose: () => void;
  autoResume?: boolean;
}

export default function VideoPlayer({
  fileId,
  fileName,
  streamUrl,
  onClose,
  autoResume = true,
}: VideoPlayerProps) {
  const videoRef = useRef<HTMLVideoElement>(null);
  const playerRef = useRef<Player | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [showResumePrompt, setShowResumePrompt] = useState(false);
  const [savedPosition, setSavedPosition] = useState(0);
  const [duration, setDuration] = useState(0);
  const lastSaveTimeRef = useRef(0);
  const saveIntervalRef = useRef<NodeJS.Timeout>();
  const { showToast } = useToast();

  useEffect(() => {
    if (!videoRef.current) return;

    const player = videojs(videoRef.current, {
      controls: true,
      responsive: true,
      fluid: true,
      preload: 'auto',
      playbackRates: [0.5, 0.75, 1, 1.25, 1.5, 1.75, 2],
      controlBar: {
        children: [
          'playToggle',
          'volumePanel',
          'currentTimeDisplay',
          'timeDivider',
          'durationDisplay',
          'progressControl',
          'playbackRateMenuButton',
          'fullscreenToggle',
        ],
      },
    });

    playerRef.current = player;

    player.src({
      src: streamUrl,
      type: 'video/mp4',
    });

    loadVideoProgress();

    player.on('loadedmetadata', () => {
      const videoDuration = player.duration();
      if (videoDuration && !isNaN(videoDuration)) {
        setDuration(videoDuration);
      }
      setIsLoading(false);
    });

    player.on('play', () => {
      startAutoSave();
    });

    player.on('pause', () => {
      saveProgress();
    });

    player.on('timeupdate', () => {
      checkIfCompleted();
    });

    player.on('ended', () => {
      markAsCompleted();
    });

    const handleBeforeUnload = () => {
      saveProgress();
    };

    window.addEventListener('beforeunload', handleBeforeUnload);

    return () => {
      window.removeEventListener('beforeunload', handleBeforeUnload);

      if (saveIntervalRef.current) {
        clearInterval(saveIntervalRef.current);
      }

      if (playerRef.current) {
        saveProgress();
        playerRef.current.dispose();
        playerRef.current = null;
      }
    };
  }, [fileId, streamUrl]);

  const loadVideoProgress = async () => {
    try {
      const progress = await videoService.getVideoProgress(fileId);

      if (progress && progress.position_seconds > 0) {
        setSavedPosition(progress.position_seconds);

        if (autoResume) {
          setShowResumePrompt(true);
        }
      }
    } catch (error) {
      console.error('Error loading video progress:', error);
    }
  };

  const saveProgress = async () => {
    if (!playerRef.current) return;

    const currentTime = playerRef.current.currentTime();
    const videoDuration = playerRef.current.duration();

    if (!currentTime || !videoDuration || isNaN(currentTime) || isNaN(videoDuration)) {
      return;
    }

    if (currentTime < 1) {
      return;
    }

    try {
      await videoService.updateVideoProgress(
        fileId,
        Math.floor(currentTime),
        Math.floor(videoDuration)
      );
      lastSaveTimeRef.current = Date.now();
    } catch (error) {
      console.error('Error saving video progress:', error);
    }
  };

  const startAutoSave = () => {
    if (saveIntervalRef.current) {
      clearInterval(saveIntervalRef.current);
    }

    saveIntervalRef.current = setInterval(() => {
      saveProgress();
    }, 10000);
  };

  const checkIfCompleted = async () => {
    if (!playerRef.current) return;

    const currentTime = playerRef.current.currentTime();
    const videoDuration = playerRef.current.duration();

    if (!currentTime || !videoDuration || isNaN(currentTime) || isNaN(videoDuration)) {
      return;
    }

    if (currentTime >= videoDuration * 0.95) {
      await markAsCompleted();
    }
  };

  const markAsCompleted = async () => {
    try {
      await videoService.markAsComplete(fileId);
    } catch (error) {
      console.error('Error marking video as complete:', error);
    }
  };

  const handleResume = () => {
    if (playerRef.current && savedPosition > 0) {
      playerRef.current.currentTime(savedPosition);
      setShowResumePrompt(false);
      playerRef.current.play();
    }
  };

  const handleStartFromBeginning = () => {
    if (playerRef.current) {
      playerRef.current.currentTime(0);
      setShowResumePrompt(false);
      playerRef.current.play();
    }
  };

  const formatTime = (seconds: number): string => {
    const hours = Math.floor(seconds / 3600);
    const minutes = Math.floor((seconds % 3600) / 60);
    const secs = Math.floor(seconds % 60);

    if (hours > 0) {
      return `${hours}:${String(minutes).padStart(2, '0')}:${String(secs).padStart(2, '0')}`;
    }

    return `${minutes}:${String(secs).padStart(2, '0')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-black flex items-center justify-center">
      <div className="relative w-full h-full flex flex-col">
        <div className="bg-bg-elevated border-b border-border-primary px-4 py-3 flex items-center justify-between">
          <h2 className="text-text-primary font-semibold truncate flex-1">
            {fileName}
          </h2>
          <button
            onClick={onClose}
            className="ml-4 p-2 rounded-md text-text-tertiary hover:text-text-primary hover:bg-bg-hover transition-colors"
            title="Закрыть"
          >
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <line x1="18" y1="6" x2="6" y2="18"></line>
              <line x1="6" y1="6" x2="18" y2="18"></line>
            </svg>
          </button>
        </div>

        <div className="flex-1 flex items-center justify-center bg-black">
          {isLoading && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-50 z-10">
              <div className="text-center">
                <div className="inline-block animate-spin rounded-full h-16 w-16 border-4 border-accent-primary border-t-transparent mb-4"></div>
                <p className="text-white text-lg">Загрузка видео...</p>
              </div>
            </div>
          )}

          {showResumePrompt && savedPosition > 0 && (
            <div className="absolute inset-0 flex items-center justify-center bg-black bg-opacity-70 z-20 animate-fade-in">
              <div className="bg-bg-elevated rounded-lg shadow-2xl border border-border-primary p-8 max-w-md mx-4 animate-scale-in">
                <h3 className="text-2xl font-bold text-text-primary mb-4">
                  Продолжить просмотр?
                </h3>
                <p className="text-text-secondary mb-6">
                  Вы остановились на {formatTime(savedPosition)}
                </p>
                <div className="flex gap-3">
                  <button
                    onClick={handleResume}
                    className="flex-1 px-6 py-3 rounded-md bg-accent-primary hover:bg-accent-hover text-text-inverse font-semibold transition-all shadow-sm hover:shadow-md"
                  >
                    Продолжить
                  </button>
                  <button
                    onClick={handleStartFromBeginning}
                    className="flex-1 px-6 py-3 rounded-md border border-border-primary text-text-primary hover:bg-bg-hover transition-all"
                  >
                    Начать сначала
                  </button>
                </div>
              </div>
            </div>
          )}

          <div data-vjs-player className="w-full h-full flex items-center justify-center">
            <video
              ref={videoRef}
              className="video-js vjs-big-play-centered vjs-theme-custom"
            />
          </div>
        </div>
      </div>
    </div>
  );
}
