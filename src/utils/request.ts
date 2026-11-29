import axios from 'axios';
import type {AxiosError, AxiosInstance, AxiosRequestConfig, AxiosResponse, InternalAxiosRequestConfig} from 'axios'
import type {Result} from "@/types/request";
import {useUserStore} from "@/store";
import {CacheConstant, HttpConstant} from "@/constants";
import router from '@/router';
// 配置axios请求
const config: AxiosRequestConfig = {
    baseURL: import.meta.env.VITE_BASE_URL, //基础地址
    timeout: 5000,//超时时间
}
// 创建axios实例
const request: AxiosInstance = axios.create(config)

//创建请求拦截器
request.interceptors.request.use(
    (config: InternalAxiosRequestConfig) => {
        //获取useUserStore中的token
        const token = useUserStore().getToken
        if (token) {
            config.headers[HttpConstant.TOKEN_HEADER] = CacheConstant.TOKEN_HEADER_PREFIX + token
        }
        return config
    },
    (error: AxiosError) => {
        return Promise.reject(error)
    }
)
// 创建响应拦截器
request.interceptors.response.use(
    (response: AxiosResponse<Result>) => {
        const {code, msg} = response.data
        switch (code) {
            case 200:
                return response.data as any
            case 401:
                handleUnauthorized()
                return Promise.reject(new Error(msg || '登录已过期'))
            default:
                return Promise.reject(new Error(msg || '请求失败'))
        }
    },
    (error: AxiosError) => {
        if (error.response?.status === 401) {
            handleUnauthorized()
        }
        return Promise.reject(error)
    }
)
let isRedirecting = false
const handleUnauthorized = () => {
    const userStore = useUserStore()
    if (isRedirecting) return
    isRedirecting = true
    userStore.clear()
    router.replace({
        path: '/auth/login',
        query: {redirect: router.currentRoute.value.fullPath}
    }).finally(() => {
        isRedirecting = false
    })
}
export default request
