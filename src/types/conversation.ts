import {ConversationType} from "@/enums/conversationEnum";
import type {MessageVo} from "@/types/message";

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

/**
 * 打开会话请求参数
 */
export interface ConversationOpenDto {
    targetId: number;
    conversationType: ConversationType;
}