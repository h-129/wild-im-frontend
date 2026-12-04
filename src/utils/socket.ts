import {getWsTicketApi} from "@/api/user";
//消息类型
export const SocketMessageType = {
    CONNECT_SUCCESS: 'CONNECT_SUCCESS',
    PING: 'PING',
    PONG: 'PONG',
    MESSAGE: 'MESSAGE',
    TYPING: 'TYPING',
    ERROR: 'ERROR',
} as const;
//导出为联合类型
export type SocketMessageType = (typeof SocketMessageType[keyof typeof SocketMessageType])

//响应消息对象
export interface ResponseMessage<T = any> {
    type: SocketMessageType
    data?: T,
    message?: string,
}

//订阅回调函数类型 用于处理响应消息 data: 响应数据 raw: 原始响应消息
type WsEventCallback<T = any> = (data: T, raw: ResponseMessage<T>) => void;
let socket: WebSocket | null = null
let connectPromise: Promise<void> | null = null;
let heartbeatTimer: number | null = null;
//缓存事件订阅回调函数(使用 Set 支持多个页面同时监听同一消息类型)
const event = new Map<SocketMessageType, Set<WsEventCallback>>()
//停止心跳
const stopHeartbeat = (): void => {
    if (heartbeatTimer != null) {
        clearInterval(heartbeatTimer)
        heartbeatTimer = null
    }
}
//开启心跳
const startHeartbeat = (): void => {
    stopHeartbeat()
    heartbeatTimer = setInterval(() => {
        send({type: SocketMessageType.PING})
    }, 25000)
}
//拿票据 + 建连接
const doConnect = async (appId: string): Promise<void> => {
    try { //获取一次性票据
        const res = await getWsTicketApi()
        const {ticket} = res.data
        //携带票据建立 WebSocket 连接并等待握手成功
        const protocol = location.protocol === "https:" ? "wss:" : "ws:"
        const host = location.host
        const wsUrl = `${protocol}//${host}/api/ws/${appId}?ticket=${encodeURIComponent(ticket)}`;
        await new Promise<void>((resolve, reject) => {
            const ws = new WebSocket(wsUrl);
            let isOpened = false //记录是否开启状态 区分“握手阶段就连接失败”和“连接成功使用了一段时间后才断开”
            //握手成功，保存连接，开始心跳，放行
            ws.onopen = () => {
                isOpened = true
                socket = ws
                startHeartbeat()//开启心跳
                resolve()
            }
            //收到服务器端消息，解析消息并且进行分发处理(执行对应的外部传递的回调函数，这里的实参当作外部的形参传递)
            ws.onmessage = (e: MessageEvent) => {
                try {
                    const msg: ResponseMessage = JSON.parse(e.data)
                    handleResult(msg.type, msg) //第一个参数为type，第二个原始参数
                } catch (err) {
                    console.error("WS 消息解析失败:", e.data, err)
                }
            }
            //连接关闭，停止心跳
            ws.onclose = (e: CloseEvent) => {
                stopHeartbeat()
                if (socket === ws) {
                    socket = null
                }
                //如果握手成功就被后端拒绝断开触发 reject 防止卡死
                if (!isOpened) {
                    reject(new Error(`WS 握手失败，关闭码: ${e.code}`))
                }
            }
            //关闭
            ws.onerror = (err) => {
                if (!isOpened) {
                    reject(err)
                }
            }
        })
    } catch (e) {
        console.error("WS 获取票据或者建立连接失败: ", e)
        throw e
    } finally {
        //释放锁
        connectPromise = null
    }
}
/**
 * 连接
 * 对外暴露的入口函数，只负责判重与锁管理
 * @param appId
 */
const connect = async (appId: string = "1"): Promise<void> => {
    //如果socket处于连接状态直接返回
    if (socket?.readyState === WebSocket.OPEN) {
        return;
    }
    //复用同一个 Promise 防止重复请求
    if (connectPromise) {
        return connectPromise;
    }
    //启动连接任务，并把返回的 Promise 存入锁变量
    connectPromise = doConnect(appId);
    return connectPromise
}
/**
 *断开连接
 */
const disconnect = (): void => {
    stopHeartbeat()
    if (socket) {
        socket.close(1000, "用户主动断开")
        socket = null
    }
}
/**
 * 处理响应消息并触发订阅回调函数
 * @param type
 * @param result
 */
const handleResult = <T = any>(type: SocketMessageType, result: ResponseMessage<T>): void => {
    //过滤服务端心跳响应
    if (type === SocketMessageType.PONG) {
        return
    }
    const handlers = event.get(type)
    if (!handlers || handlers.size == 0) {
        console.warn(`WS 收到未订阅的消息类型 [${type}]:`, result);
        return
    }
    // 遍历执行所有注册的回调，单条回调报错不影响其他监听者
    handlers.forEach((fn) => {
        try {
            fn(result.data as T, result);
        } catch (err) {
            console.error(`WS 处理 [${type}] 消息回调异常:`, err);
        }
    });

}
/**
 * 发送消息
 * @param msg 消息内容
 */
const send = <T = any>(msg: ResponseMessage<T>): boolean => {
    if (socket?.readyState !== WebSocket.OPEN) {
        console.warn("WS 连接未就绪，发送失败:", msg);
        return false;
    }
    socket.send(JSON.stringify(msg));
    return true;
}
/**
 * 订阅消息
 * @param type 消息类型
 * @param callback 回调函数
 */
const on = <T = any>(type: SocketMessageType, callback: WsEventCallback<T>): void => {
    if (!event.has(type)) {
        event.set(type, new Set<WsEventCallback>());
    }
    event.get(type)!.add(callback);
}
/**
 * 取消订阅
 * @param type 消息类型
 * @param callback 回调函数
 */
const off = <T = any>(type: SocketMessageType, callback: WsEventCallback<T>): void => {
    event.get(type)?.delete(callback);
}
//导出
export {connect, disconnect, send, on, off}
