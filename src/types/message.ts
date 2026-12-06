import {MessageType, ConversationType} from "@/enums/messageEnum";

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

/**
 * 发送消息对象dto
 */
export interface SendMessageDto {
    /**
     * 会话ID
     */
    conversationId: number;
    /**
     * 目标ID（单聊为对方 userId，群聊为 groupId）
     */
    targetId: number;
    /**
     * 会话类型：SINGLE / GROUP
     */
    conversationType: ConversationType;
    /**
     * 消息类型：TEXT / FILE / IMAGE / VOICE / VIDEO
     */
    type: MessageType;
    /**
     * 文本消息内容（TEXT 必填）
     */
    content?: string;
    /**
     * 媒体/文件通用字段（FILE / IMAGE / VOICE / VIDEO 按需传递）
     */
    fileName?: string;
    fileSize?: number;
    fileType?: string;
    fileUrl?: string;
    /**
     * 图片/视频缩略图或封面图 URL
     */
    thumbUrl?: string;
    /**
     * 语音/视频时长（单位：秒）
     */
    duration?: number;
    /**
     * 扩展字段（JSON 字符串）
     */
    extra?: string;
}

/**
 * 前端发给后端的载荷
 */
export interface TypingSendPayload {
    conversationId: number,
    targetId: number,//仅限单聊
}

/**
 * 后端推送给前端的载荷
 */
export interface TypingPushPayload {
    conversationId: number;
    fromUserId: number;
}

/**
 * 上传图片返回类型
 */
export interface UploadVo {
    fileUrl: string
    thumbnailUrl: string
}