import type { WebSocket } from 'ws';

interface ClientEntry {
  socket: WebSocket;
  workspaceId: string;
  conversationId?: string;
  role: 'agent' | 'visitor';
}

class RealtimeHub {
  private clients = new Set<ClientEntry>();

  register(entry: ClientEntry) {
    this.clients.add(entry);
  }

  unregister(entry: ClientEntry) {
    this.clients.delete(entry);
  }

  broadcastToWorkspace(workspaceId: string, event: string, payload: unknown) {
    const frame = JSON.stringify({ event, payload });
    for (const c of this.clients) {
      if (c.workspaceId === workspaceId && c.role === 'agent' && c.socket.readyState === 1) {
        c.socket.send(frame);
      }
    }
  }

  broadcastToConversation(
    workspaceId: string,
    conversationId: string,
    event: string,
    payload: unknown
  ) {
    const frame = JSON.stringify({ event, payload });
    for (const c of this.clients) {
      const matchAgent = c.role === 'agent' && c.workspaceId === workspaceId;
      const matchVisitor =
        c.role === 'visitor' &&
        c.workspaceId === workspaceId &&
        c.conversationId === conversationId;
      if ((matchAgent || matchVisitor) && c.socket.readyState === 1) {
        c.socket.send(frame);
      }
    }
  }
}

export const realtimeHub = new RealtimeHub();
