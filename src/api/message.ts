import request from "@/utils/request";
import type {Result} from "@/types/request";
import type {MessageVo} from "@/types/conversation";
import type {MessageQueryDto} from "@/types/message";
//获取消息列表
export const getMessageList = (data: MessageQueryDto): Promise<Result<MessageVo[]>> => {
    return request<any, Result<MessageVo[]>>({
        method: 'post',
        url: '/message/list',
        data
    })
}