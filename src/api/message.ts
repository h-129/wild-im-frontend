import request from "@/utils/request";
import type {Result} from "@/types/request";
import type {MessageVo} from "@/types/conversation";
import type {MessageQueryDto, SendMessageDto, UploadVo} from "@/types/message";
//获取消息列表
export const getMessageList = (data: MessageQueryDto): Promise<Result<MessageVo[]>> => {
    return request<any, Result<MessageVo[]>>({
        method: 'post',
        url: '/message/list',
        data
    })
}
//发送信息接口
export const sendMessageApi = (data: SendMessageDto): Promise<Result<MessageVo>> => {
    return request<any, Result<MessageVo>>({
        method: 'post',
        url: '/message/send',
        data
    })
}
//上传图片接口(私有图片)
export const uploadPrivateImageApi = (file: File): Promise<Result<UploadVo>> => {
    const formData = new FormData();
    formData.append('file', file)
    return request<any, Result<UploadVo>>({
        method: 'post',
        url: '/upload/images/private',
        data: formData,
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}
