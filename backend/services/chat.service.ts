import { store } from '../db/store';
import { ChatMessage } from '../types/index';

export interface RecentConversation {
  userId: string;
  username: string;
  displayName: string;
  avatar: string;
  title: string;
  lastMessage: string;
  lastMessageAt: string;
  unreadCount: number;
}

export class ChatService {
  public static async getUserConversations(currentUserId: string): Promise<RecentConversation[]> {
    try {
      const { pool } = await import('../db/mysql');
      // Find all DM rooms where current user participated
      const [rows] = await pool.query<any[]>(
        `SELECT room_id, content, author_id, author_username, author_avatar, created_at 
         FROM chat_messages 
         WHERE room_id LIKE ? 
         ORDER BY created_at DESC LIMIT 200`,
        [`%${currentUserId}%`]
      );

      const convMap = new Map<string, RecentConversation>();

      for (const row of rows) {
        // room_id is format: dm_ID1_ID2
        const raw = (row.room_id || '').replace(/^dm_/, '');
        let otherUserId: string | null = null;
        if (raw.startsWith(currentUserId + '_')) {
          otherUserId = raw.slice(currentUserId.length + 1);
        } else if (raw.endsWith('_' + currentUserId)) {
          otherUserId = raw.slice(0, -(currentUserId.length + 1));
        }

        if (!otherUserId || convMap.has(otherUserId)) continue;

        // Fetch other user info
        let otherUser = store.users.get(otherUserId);
        if (!otherUser) {
          const [uRows] = await pool.query<any[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [otherUserId]);
          if (uRows && uRows.length > 0) {
            const r = uRows[0];
            otherUser = {
              id: r.id,
              username: r.username,
              displayName: r.display_name || r.username,
              avatar: r.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${r.username}`,
              title: r.title || 'Freak',
            } as any;
          }
        }

        if (otherUser) {
          convMap.set(otherUserId, {
            userId: otherUser.id,
            username: otherUser.username,
            displayName: otherUser.displayName || otherUser.username,
            avatar: otherUser.avatar || `https://api.dicebear.com/7.x/bottts/svg?seed=${otherUser.username}`,
            title: otherUser.title || 'Freak',
            lastMessage: row.content,
            lastMessageAt: row.created_at,
            unreadCount: 0,
          });
        }
      }

      return Array.from(convMap.values());
    } catch (e: any) {
      console.warn('Failed to load user conversations:', e.message);
      return [];
    }
  }
  public static async getMessages(roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL', roomId: string): Promise<ChatMessage[]> {
    const key = `${roomType}_${roomId}`;

    // Fetch from MySQL to ensure all persisted and cross-user messages are always fresh
    try {
      const { pool } = await import('../db/mysql');
      const [rows] = await pool.query<any[]>(
        'SELECT * FROM chat_messages WHERE room_id = ? OR room_id = ? ORDER BY created_at ASC LIMIT 100',
        [roomId, key]
      );
      if (rows && rows.length > 0) {
        const msgs: ChatMessage[] = rows.map(r => ({
          id: r.id,
          roomType: r.room_type,
          roomId: r.room_id,
          authorId: r.author_id,
          authorUsername: r.author_username,
          authorAvatar: r.author_avatar,
          authorRole: r.author_role,
          authorLevel: r.author_level,
          content: r.content,
          createdAt: r.created_at,
        }));
        store.chatMessages.set(key, msgs);
        return msgs;
      }
    } catch (e: any) {
      console.warn('MySQL chat messages fetch error:', e.message);
    }

    const mem = store.chatMessages.get(key) || store.chatMessages.get(roomId);
    return mem || [];
  }

  public static async sendMessage(
    roomType: 'BATTLE' | 'COMMUNITY' | 'GLOBAL',
    roomId: string,
    authorId: string,
    content: string
  ): Promise<ChatMessage> {
    let user = store.users.get(authorId);
    if (!user) {
      // Find from MySQL if not in memory
      try {
        const { pool } = await import('../db/mysql');
        const [rows] = await pool.query<any[]>('SELECT * FROM users WHERE id = ? LIMIT 1', [authorId]);
        if (rows && rows.length > 0) {
          const r = rows[0];
          user = {
            id: r.id,
            username: r.username,
            avatar: r.avatar,
            role: r.role,
            level: r.level || 1,
          } as any;
        }
      } catch (err) {}
    }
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
    if (current.length > 100) current.shift();
    store.chatMessages.set(key, current);

    // Persist chat message to MySQL
    try {
      const { pool } = await import('../db/mysql');
      await pool.query(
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
      );

      // If this is a 1v1 direct message, notify the recipient!
      if (roomId.startsWith('dm_')) {
        const raw = roomId.replace(/^dm_/, '');
        let targetRecipientId: string | null = null;
        if (raw.startsWith(user.id + '_')) {
          targetRecipientId = raw.slice(user.id.length + 1);
        } else if (raw.endsWith('_' + user.id)) {
          targetRecipientId = raw.slice(0, -(user.id.length + 1));
        }

        if (targetRecipientId) {
          const notification = {
            id: `notif_${Date.now()}_${Math.random().toString(36).substring(2, 6)}`,
            userId: targetRecipientId,
            type: 'XP_EARNED',
            title: `💬 New Message from @${user.username}`,
            message: newMsg.content.length > 50 ? `${newMsg.content.slice(0, 47)}...` : newMsg.content,
            link: `/chat/dm/${user.username}`,
            read: false,
            meta: {
              senderId: user.id,
              senderUsername: user.username,
              senderAvatar: user.avatar,
              roomId: newMsg.roomId,
            },
            createdAt: new Date().toISOString(),
          };

          const targetNotifs = store.notifications.get(targetRecipientId) || [];
          store.notifications.set(targetRecipientId, [notification as any, ...targetNotifs]);

          pool.query(
            `INSERT INTO notifications (id, user_id, type, title, message, link, is_read, meta, created_at)
             VALUES (?, ?, ?, ?, ?, ?, 0, ?, NOW())`,
            [
              notification.id,
              notification.userId,
              notification.type,
              notification.title,
              notification.message,
              notification.link,
              JSON.stringify(notification.meta),
            ]
          ).catch(e => console.warn('Chat notification insert error:', e.message));
        }
      }
    } catch (e: any) {
      console.warn('Chat message DB insert error:', e.message);
    }

    return newMsg;
  }
}
