import {MessageType} from "@/enums/messageEnum";

/**
 * 消息查询对象dto
 */
export interface MessageQueryDto {
    conversationId: number;
    lastMessageId?: number;
    size?: number;
}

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