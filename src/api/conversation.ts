import request from "@/utils/request";
import type {Result} from "@/types/request";
import type {ConversationItem, ConversationOpenDto} from "@/types/conversation";
//获取用户会话列表
export const getConversationList = (): Promise<Result<ConversationItem[]>> => {
    return request<any, Result<ConversationItem[]>>({
        method: 'get',
        url: '/conversation/list',
    })
}
//打开会话接口
export const openConversationApi = (dto: ConversationOpenDto): Promise<Result<number>> => {
    return request<any, Result<number>>({
        method: 'post',
        url: '/conversation/open',
        data: dto
    })
}