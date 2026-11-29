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

    const fetchMessage = async (conversationId: number, lastMessageId?: number, size = 20) => {
        try {
            const currentUserId = userStore.getUserInfo?.id;
            const res = await getMessageList({
                conversationId,
                lastMessageId,
                size,
            });

            const list: MessageItem[] = (res.data ?? []).map((item) => ({
                ...item,
                isOwner: item.fromUserId === currentUserId,
            }));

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
    };
};