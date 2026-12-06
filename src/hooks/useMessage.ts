import {useRoute} from "vue-router";
import {useUserStore} from "@/store";
import {getMessageList} from "@/api/message";
import type {MessageVo} from "@/types/message";

// 在后端 MessageVo 基础上，扩展前端展示用的 isOwner 字段
export type MessageItem = MessageVo & {
    isOwner: boolean;
};

export const useMessage = () => {
    const route = useRoute();
    const userStore = useUserStore();
    const messageList = ref<MessageItem[]>([]);
    // 统一把 MessageVo 转为带 isOwner 的 MessageItem
    const toMessageItem = (msg: MessageVo): MessageItem => ({
        ...msg,
        isOwner: msg.fromUserId === userStore.getUserInfo?.id,
    });
    //远程获取消息列表
    const fetchMessage = async (conversationId: number, lastMessageId?: number, size = 20) => {
        try {
            const res = await getMessageList({
                conversationId,
                lastMessageId,
                size,
            });
            // 只处理当前正在打开的会话
            if (conversationId !== Number(route.query.id)) return;
            const list: MessageItem[] = (res.data ?? []).map(toMessageItem);
            // 首次加载直接覆盖；后续上拉加载历史记录（传了 lastMessageId）时拼到数组最前面
            if (lastMessageId) {
                messageList.value = [...list, ...messageList.value];
            } else {
                messageList.value = list;
            }
        } catch (e) {
            // 拦截器已处理提示，这里兜底防止未捕获异常
        }
    };
    // 追加单条新消息（自己发送成功 & 对方 WS 推送 共用）
    const appendMessage = (msg: MessageVo) => {
        // 1. 只处理当前正在打开的会话
        if (msg.conversationId !== Number(route.query.id)) return;
        // 2. 按 id 去重，防止重复渲染
        if (messageList.value.some((item) => item.id === msg.id)) return;
        messageList.value.push(toMessageItem(msg));
    };
    // 监听路由参数 id 变化，自动拉取数据
    watch(
        () => route.query.id,
        (newId) => {
            if (!newId) {
                messageList.value = [];
                return;
            }
            void fetchMessage(Number(newId));
        },
        {immediate: true}
    );

    return {
        messageList,
        fetchMessage,
        appendMessage,
    };
};