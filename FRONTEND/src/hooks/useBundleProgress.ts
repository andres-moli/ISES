import { useEffect, useState, useCallback } from 'react';
import type { BundleProgress, WsProgressEvent } from '@/types';
// @ts-ignore
const WS_URL = import.meta.env.VITE_WS_URL ?? 'http://localhost:3000';

// Minimal socket.io-client simulation via native WebSocket fallback
// For full socket.io support, install socket.io-client
interface SocketLike {
  on: (event: string, cb: (data: unknown) => void) => void;
  emit: (event: string, data?: unknown) => void;
  disconnect: () => void;
}

export function useBundleProgress(
  bundleId: string | null,
  onProgress?: (data: WsProgressEvent) => void,
  onCompleted?: (data: WsProgressEvent) => void
): { connected: boolean } {
  const [connected, setConnected] = useState(false);

  const connect = useCallback(() => {
    if (!bundleId) return;

    // Dynamically load socket.io-client if available
    let socket: SocketLike | null = null;

    const tryConnect = async () => {
      try {
  
        const { io } = await import('socket.io-client');
        socket = io(WS_URL) as SocketLike;

        socket.on('connect', () => setConnected(true));
        socket.on('disconnect', () => setConnected(false));
        socket.on('connect_error', () => setConnected(false));

        socket.emit('subscribe:bundle', bundleId);

        socket.on('progress', (data) => {
          onProgress?.(data as WsProgressEvent);
        });

        socket.on('completed', (data) => {
          onCompleted?.(data as WsProgressEvent);
        });
      } catch {
        // socket.io-client not installed — polling fallback handled by components
        setConnected(false);
      }
    };

    void tryConnect();

    return () => {
      socket?.emit('unsubscribe:bundle', bundleId);
      socket?.disconnect();
      setConnected(false);
    };
  }, [bundleId, onProgress, onCompleted]);

  useEffect(() => {
    const cleanup = connect();
    return cleanup;
  }, [connect]);

  return { connected };
}

export type { BundleProgress };
