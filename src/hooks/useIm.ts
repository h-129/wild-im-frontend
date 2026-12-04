import {on, off, SocketMessageType, connect, disconnect, type ResponseMessage} from "@/utils/socket";
import {message} from "ant-design-vue";
import type {MessageVo} from "@/types/message";

// 状态锁：确保全局监听器在单次登录周期内只注册一次
let isInitialized = false;

// 1. 抽成具名回调，方便 destroyIm 时精准 off，避免退出重登后重复触发
const handleConnectSuccess = (_data: unknown, raw: ResponseMessage) => {
    console.log("IM 通道就绪:", raw.message);
};

const handleError = (_data: unknown, raw: ResponseMessage) => {
    message.error(raw.message || "消息服务异常").then(r => {
        console.log(r);
    });
};

const handleGlobalMessage = (data: MessageVo) => {
    console.log("全局收到新消息:", data);
    // 后续在这里调用 Pinia conversationStore 更新会话列表和未读数
};

/**
 * 初始化全局 IM 监听并建立连接（幂等，可在路由守卫中安全重复调用）
 */
export const initIm = () => {
    if (!isInitialized) {
        on(SocketMessageType.CONNECT_SUCCESS, handleConnectSuccess);
        on(SocketMessageType.ERROR, handleError);
        on<MessageVo>(SocketMessageType.MESSAGE, handleGlobalMessage);
        isInitialized = true;
    }

    // 后台静默建连，不阻塞页面跳转
    connect().catch((err) => {
        console.error("IM 自动连接失败:", err);
    });
};

/**
 * 退出登录或 Token 失效（401）时调用：断连 + 卸载全局监听
 */
export const destroyIm = () => {
    disconnect();
    if (isInitialized) {
        off(SocketMessageType.CONNECT_SUCCESS, handleConnectSuccess);
        off(SocketMessageType.ERROR, handleError);
        off<MessageVo>(SocketMessageType.MESSAGE, handleGlobalMessage);
        isInitialized = false;
    }
};