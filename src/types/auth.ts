/**
 * 登录请求参数
 */
export interface LoginRequest {
    username: string;
    password: string;
    remember?: boolean;
}

/**
 * 注册请求参数
 */
export interface RegisterRequest {
    username: string;
    nickname: string;
    password: string;
    confirmPassword: string;
}

/**
 * 登录响应参数
 */
export interface LoginResponse {
    accessToken: string;
    refreshToken: string;
}

/**
 * 临时票据响应参数
 */
export interface WsTicketVo {
    ticket: string, //票据
    expireTime: number; //过期时间，单位s
}