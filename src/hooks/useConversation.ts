import type {ConversationItem} from "@/types/conversation";
import {ConversationType} from "@/enums/conversationEnum";
import {getConversationList} from "@/api/conversation";

// 提升为模块级共享状态
const keyword = ref<string>("");
const conversations = ref<ConversationItem[]>([]);

// 从后端拉取会话列表（字段完全一致，直接赋值）
const fetchConversations = async () => {
    const res = await getConversationList();
    conversations.value = res.data ?? [];
};

// 过滤关键字（系统消息置顶排在最前，其余按顺序平铺）
const conversationList = computed<ConversationItem[]>(() => {
    const filtered = !keyword.value
        ? conversations.value
        : conversations.value.filter((item) => {
            const displayName =
                item.type === ConversationType.SYSTEM ? "系统消息" : item.title;
            return displayName.includes(keyword.value);
        });

    return [...filtered].sort((a, b) => {
        if (a.type === ConversationType.SYSTEM) return -1;
        if (b.type === ConversationType.SYSTEM) return 1;
        return 0;
    });
});

// 新增或更新会话（系统消息自动聚合，普通会话独立平铺）
const upsertConversation = (incoming: ConversationItem) => {
    if (incoming.type === ConversationType.SYSTEM) {
        const systemItem = conversations.value.find(
            (item) => item.type === ConversationType.SYSTEM
        );
        if (systemItem) {
            systemItem.latestMessage = incoming.latestMessage;
            systemItem.unreadMessageCount = (systemItem.unreadMessageCount ?? 0) + 1;
            return;
        }
        conversations.value.unshift({
            ...incoming,
            title: "系统消息",
            unreadMessageCount: incoming.unreadMessageCount ?? 1,
        });
        return;
    }

    const existingIndex = conversations.value.findIndex(
        (item) => item.id === incoming.id
    );
    if (existingIndex !== -1) {
        const existing = conversations.value[existingIndex];
        existing.latestMessage = incoming.latestMessage;
        existing.unreadMessageCount = (existing.unreadMessageCount ?? 0) + 1;
    } else {
        conversations.value.push({
            ...incoming,
            unreadMessageCount: incoming.unreadMessageCount ?? 0,
        });
    }
};

// 点击会话时清空未读数
const clearUnread = (conversationId: ConversationItem["id"]) => {
    const target = conversations.value.find((item) => item.id === conversationId);
    if (target) {
        target.unreadMessageCount = 0;
    }
};

// 删除会话（系统消息一般不删除，仅清空未读；普通会话直接移除）
const removerConversation = (conversationId: ConversationItem["id"]) => {
    const index = conversations.value.findIndex(
        (item) => item.id === conversationId
    );
    if (index !== -1) {
        if (conversations.value[index].type === ConversationType.SYSTEM) {
            conversations.value[index].unreadMessageCount = 0;
            return;
        }
        conversations.value.splice(index, 1);
    }
};

export function useConversation() {
    return {
        keyword,
        conversations,
        conversationList,
        fetchConversations,
        upsertConversation,
        clearUnread,
        removerConversation,
    };
}