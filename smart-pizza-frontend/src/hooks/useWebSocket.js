import { useEffect } from 'react';
import SockJS from 'sockjs-client';
import { Client } from '@stomp/stompjs';

export const useWebSocket = (orderId, onMessageReceived) => {
  useEffect(() => {
    if (!orderId) return;

    // Connect to the /ws endpoint on the backend
    const socket = new SockJS('http://localhost:8080/ws');
    
    const stompClient = new Client({
      webSocketFactory: () => socket,
      debug: (str) => {
        console.log('[WS DEBUG]', str);
      },
      reconnectDelay: 5000,
      heartbeatIncoming: 4000,
      heartbeatOutgoing: 4000,
    });

    stompClient.onConnect = (frame) => {
      console.log('[WS] Connected successfully: ' + frame);
      
      // Subscribe to the order's specific tracking topic
      stompClient.subscribe(`/topic/tracking/${orderId}`, (message) => {
        if (message.body) {
          try {
            const data = JSON.parse(message.body);
            console.log('[WS] Received tracking message:', data);
            onMessageReceived(data);
          } catch (e) {
            console.error('[WS] Failed to parse message body', e);
          }
        }
      });
    };

    stompClient.onStompError = (frame) => {
      console.error('[WS] Broker error: ' + frame.headers['message']);
      console.error('[WS] Broker error details: ' + frame.body);
    };

    stompClient.onWebSocketClose = () => {
      console.log('[WS] Connection closed');
    };

    stompClient.activate();

    return () => {
      console.log('[WS] Deactivating WebSocket client...');
      stompClient.deactivate();
    };
  }, [orderId, onMessageReceived]);
};
