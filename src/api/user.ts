import request from '@/utils/request'
import type {LoginRequest, LoginResponse, RegisterRequest, WsTicketVo} from "@/types/auth";
import type {Result} from "@/types/request";
import type {UserInfo} from "@/types/user";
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
