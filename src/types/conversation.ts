import {ConversationType} from "@/enums/conversationEnum";
import {MessageType} from "@/enums/messageEnum";

/**
 * 消息视图对象（对齐后端 MessageVo）
 */
export interface MessageVo {
    id?: number;
    conversationId?: number;
    fromUserId?: number;
    fromUserName?: string;
    fromUserAvatar?: string | null;
    type: MessageType;
    content?: string | null;
    fileName?: string | null;
    fileSize?: number | null;
    fileType?: string | null;
    fileUrl?: string | null;
    thumbUrl?: string | null;
    duration?: number | null;
    extra?: string | null;
    sendTime?: string;
}

/**
 * 会话项（对齐后端 ConversationVo）
 */
export interface ConversationItem {
    id: number;
    type: ConversationType;
    status?: string;
    userId?: number;
    unreadMessageCount: number;
    targetId?: number;
    title: string;
    avatar?: string | null;
    groupMemberCount?: number | null;
    latestMessage?: MessageVo | null;
}