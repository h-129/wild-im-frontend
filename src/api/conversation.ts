import request from "@/utils/request";
import type {Result} from "@/types/request";
import type {ConversationItem} from "@/types/conversation";
//获取用户会话列表
export const getConversationList = (): Promise<Result<ConversationItem[]>> => {
    return request<any, Result<ConversationItem[]>>({
        method: 'get',
        url: '/conversation/list',
    })
}