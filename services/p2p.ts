import { Peer } from 'peerjs';
import { NetworkMessage } from '../types';

// Simple unique ID generator for the session
export const generatePeerId = () => {
    // Generate a random 4 character string for easier sharing
    return Math.random().toString(36).substring(2, 6).toUpperCase();
};

export class P2PManager {
  peer: Peer | null = null;
  connections: any[] = [];
  onData: ((data: NetworkMessage) => void) | null = null;
  id: string = '';

  constructor(onData: (data: NetworkMessage) => void) {
    this.onData = onData;
  }

  init(customId?: string): Promise<string> {
    return new Promise((resolve, reject) => {
        // Note: In a real prod app we might use our own PeerServer, 
        // but for this demo we use the public cloud.
        const id = customId || generatePeerId();
        this.peer = new Peer(id, {
            debug: 1
        });

        this.peer.on('open', (id) => {
            console.log('My peer ID is: ' + id);
            this.id = id;
            resolve(id);
        });

        this.peer.on('connection', (conn) => {
            console.log('Incoming connection', conn);
            this.setupConnection(conn);
        });

        this.peer.on('error', (err) => {
            console.error(err);
            reject(err);
        });
    });
  }

  connectTo(hostId: string) {
      if (!this.peer) return;
      const conn = this.peer.connect(hostId);
      conn.on('open', () => {
          this.setupConnection(conn);
      });
  }

  setupConnection(conn: any) {
      this.connections.push(conn);
      
      conn.on('data', (data: NetworkMessage) => {
          console.log('Received data', data);
          if (this.onData) this.onData(data);
      });

      conn.on('close', () => {
          this.connections = this.connections.filter(c => c !== conn);
      });
  }

  broadcast(message: NetworkMessage) {
      this.connections.forEach(conn => {
          if (conn.open) {
              conn.send(message);
          }
      });
  }

  destroy() {
      if (this.peer) {
          this.peer.destroy();
          this.peer = null;
      }
      this.connections = [];
  }
}