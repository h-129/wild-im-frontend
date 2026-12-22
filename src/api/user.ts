import request from '@/utils/request'
import type {LoginRequest, LoginResponse, RegisterRequest, WsTicketVo} from "@/types/auth";
import type {Result} from "@/types/request";
import type {UserInfo} from "@/types/user";
import type {UploadVo} from "@/types/message";
//用户注册
export const userRegister = (data: RegisterRequest): Promise<Result> => {
    return request<any, Result>({
        method: 'post',
        url: '/auth/register',
        data,
    })
}
///用户登录接口开发
export const userLogin = (data: LoginRequest): Promise<Result<LoginResponse>> => {
    return request<any, Result<LoginResponse>>({
        method: 'post',
        url: '/auth/login',
        data,
    })
}
//获取用户信息
export const userInfo = (): Promise<Result<UserInfo>> => {
    return request<any, Result<UserInfo>>({
        method: 'get',
        url: '/user/info',
    })
}
//获取 websocket 临时票据接口
export const getWsTicketApi = (): Promise<Result<WsTicketVo>> => {
    return request<any, Result<WsTicketVo>>({
        url: '/im/ws-ticket',
        method: 'get'
    })
}
//上传头像接口
export const uploadAvatarApi = (file: File): Promise<Result<UploadVo>> => {
    const formData = new FormData();
    formData.append('file', file)
    return request<any, Result<UploadVo>>({
        method: 'post',
        data: formData,
        url: '/upload/images/common',
        headers: {
            'Content-Type': 'multipart/form-data'
        }
    })
}
//修改用户信息接口
export const updateUserInfoApi = (data: UserInfo): Promise<Result> => {
    return request<any, Result>({
        method: 'put',
        url: '/user/info',
        data,
    })
}
