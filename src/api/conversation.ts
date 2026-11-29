import request from "@/utils/request";
//获取用户会话列表
export const getConversationList = () => {
    return request({
        method: 'get',
        url: '/conversation/list',
    })
}