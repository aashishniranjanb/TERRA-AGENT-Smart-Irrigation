import { useEffect, useRef, useCallback } from 'react';
import { useTerraStore } from '../store/useTerraStore';
import { toast } from 'sonner';

export const useTerraSocket = () => {
  const { isLive, setSensors, setDecision } = useTerraStore();
  const socketRef = useRef<WebSocket | null>(null);
  const reconnectTimeoutRef = useRef<any>(null);
  const messageQueue = useRef<any[]>([]);

  const connect = useCallback(() => {
    if (!isLive) return;

    const socket = new WebSocket('ws://localhost:8000/ws');
    socketRef.current = socket;

    socket.onopen = () => {
      console.log('WS Connected');
      // Send queued messages
      while (messageQueue.current.length > 0) {
        const msg = messageQueue.current.shift();
        socket.send(JSON.stringify(msg));
      }
    };

    socket.onmessage = (event) => {
      try {
        const data = JSON.parse(event.data);
        if (data.sensors) setSensors(data.sensors);
        if (data.decision) setDecision({ ...data.decision, loading: false });
        if (data.type === 'COMMAND_RESPONSE') {
          toast.info(`Manual Command: ${data.action}`, {
            description: `Status: ${data.status}`
          });
        }
      } catch (error) {
        console.error('WS Parse Error:', error);
      }
    };

    socket.onclose = () => {
      console.log('WS Disconnected');
      socketRef.current = null;
      if (isLive) {
        // Simple auto-reconnect logic
        reconnectTimeoutRef.current = setTimeout(connect, 3000);
      }
    };

    socket.onerror = (err) => {
      console.error('WS Socket Error:', err);
      socket.close();
    };
  }, [isLive, setSensors, setDecision]);

  useEffect(() => {
    connect();
    return () => {
      if (socketRef.current) socketRef.current.close();
      if (reconnectTimeoutRef.current) clearTimeout(reconnectTimeoutRef.current);
    };
  }, [connect]);

  const sendCommand = useCallback((action: string) => {
    const payload = { type: 'COMMAND', action };
    if (socketRef.current?.readyState === WebSocket.OPEN) {
      socketRef.current.send(JSON.stringify(payload));
      toast.loading(`Sending Override: ${action}...`);
    } else if (isLive) {
      messageQueue.current.push(payload);
      toast.warning('Bridge Offline', { description: 'Command queued for reconnection.' });
    } else {
      toast.error('Offline Mode', { description: 'Enable LIVE MODE to send commands.' });
    }
  }, [isLive]);

  return { sendCommand };
};
