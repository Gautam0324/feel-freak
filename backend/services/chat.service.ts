import { store } from '../db/store';
import { ChatMessage } from '../types/index';

export class ChatService {
  public static getMessages(roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL', roomId: string): ChatMessage[] {
    const key = `${roomType}_${roomId}`;
    return store.chatMessages.get(key) || store.chatMessages.get(roomId) || [];
  }

  public static sendMessage(
    roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL',
    roomId: string,
    authorId: string,
    content: string
  ): ChatMessage {
    const user = store.users.get(authorId);
    if (!user) throw new Error('User not found');

    const key = `${roomType}_${roomId}`;
    const newMsg: ChatMessage = {
      id: `c_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
      roomType,
      roomId,
      authorId: user.id,
      authorUsername: user.username,
      authorAvatar: user.avatar,
      authorRole: user.role,
      authorLevel: user.level,
      content: content.trim(),
      createdAt: new Date().toISOString(),
    };

    const current = store.chatMessages.get(key) || [];
    current.push(newMsg);
    // Keep last 100 messages
    if (current.length > 100) current.shift();
    store.chatMessages.set(key, current);

    // Persist chat message to MySQL
    import('../db/mysql').then(({ pool }) => {
      pool.query(
        `INSERT INTO chat_messages (id, room_type, room_id, author_id, author_username, author_avatar, author_role, author_level, content, created_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        [
          newMsg.id,
          newMsg.roomType,
          newMsg.roomId,
          newMsg.authorId,
          newMsg.authorUsername,
          newMsg.authorAvatar,
          newMsg.authorRole,
          newMsg.authorLevel,
          newMsg.content,
          newMsg.createdAt,
        ]
      ).catch(e => console.warn('Chat message DB insert error:', e.message));
    });

    return newMsg;
  }
}
