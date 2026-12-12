<template>
  <div id="conversation-detail-container">
    <div class="header-wrapper">
      <div class="left">
        <span>{{ displayTitle }}</span>
      </div>
      <div class="right">
        <EllipsisOutlined :style="{fontSize: '24px',color: '#333'}"/>
      </div>
    </div>
    <MessagePanel :message-list="messageList" class="message-panel"/>
    <MessageInput :conversation="currentConversation" class="message-input" @sent="appendMessage"/>
  </div>
</template>
<script lang="ts" setup>
import MessagePanel from "@/views/chat/MessagePanel.vue";
import MessageInput from "@/views/chat/MessageInput.vue";
import {EllipsisOutlined} from "@ant-design/icons-vue";
import {useRoute} from "vue-router";
import {useConversation} from "@/hooks/useConversation";
import type {ConversationItem} from "@/types/conversation";
import type {MessageVo, TypingPushPayload} from "@/types/message";
import {on, off, SocketMessageType,} from "@/utils/socket"
import {useMessage} from "@/hooks/useMessage";

const {conversationList} = useConversation();
const {messageList, appendMessage} = useMessage()
const route = useRoute();
//根据当前路由参数传递过来的会话id来查询当前会话详情
const currentConversation = computed<ConversationItem>(() => {
  const currentTargetId = Number(route.query.id)
  //如果匹配到就返回命中的第一个数组
  const matched = conversationList.value.find((conversation) => conversation.id === currentTargetId)
  if (!matched) {
    return ""
  }
  return matched
})
//对方正在输入会话管理
const isPeerTyping = ref(false)
//对方正在输入定时器
let typingTimer = null;
//显示标题
const displayTitle = computed(() => {
  if (!currentConversation.value) {
    return ""
  }
  return isPeerTyping.value ? "对方正在输入..." : currentConversation.value.title
})
//清空对方正在输入会话管理
const clearPeerTyping = () => {
  isPeerTyping.value = false;
  if (typingTimer) {
    clearTimeout(typingTimer);
    typingTimer = null;
  }
}
//收到TYPING信令
const handlePeerTyping = (data) => {
  if (data.conversationId !== currentConversation.value?.id) {
    return;
  }
  //设置对方正在输入会话管理为true
  isPeerTyping.value = true;
  //如果定时器存在就清除定时器
  if (typingTimer) {
    clearTimeout(typingTimer);
  }
  //设置对方正在输入定时器为5秒
  typingTimer = setTimeout(() => {
    isPeerTyping.value = false;
    typingTimer = null;
  }, 5000)
}
//处理收到后端传递过来的消息信令 用于清除会话管理状态
const handleReceiveMessage = (msg) => {
  if (msg.conversationId === currentConversation.value?.id) {
    clearPeerTyping();//收到消息后清除会话管理状态
    //将接收到的消息追加到消息列表中
    appendMessage(msg)
  }
}
//切换会话时立即重置状态
watch(
    () => currentConversation.value?.id,
    () => clearPeerTyping(),
)
//组件挂载生命周期
onMounted(() => {
  //订阅TYPING信令
  on<TypingPushPayload>(SocketMessageType.TYPING, handlePeerTyping)
  //订阅MESSAGE信令用于清除会话管理状态
  on<MessageVo>(SocketMessageType.MESSAGE, handleReceiveMessage)
})
//组件销毁生命周期
onUnmounted(() => {
  off<TypingPushPayload>(SocketMessageType.TYPING, handlePeerTyping)
  off<MessageVo>(SocketMessageType.MESSAGE, handleReceiveMessage)
  clearPeerTyping()
})
</script>
<style lang="scss" scoped>
#conversation-detail-container {
  width: 100%;
  height: 100%;
  min-height: 0;
  display: flex;
  flex-direction: column;
  position: relative;
  overflow: hidden;
  box-sizing: border-box;

  .header-wrapper {
    width: 100%;
    flex: 0.8 1 0;
    min-height: 0;
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: 0 20px;
    box-sizing: border-box;
    background-color: #f5f6f7;
    opacity: 0.6;
    border-bottom: 1px solid #e8e9eb;

    .left {
      color: #FF5A22;
      font-weight: bold;
      font-size: 20px;
    }

    .right {
      cursor: pointer;
    }
  }

  .message-panel {
    flex: 6 1 0;
    min-height: 0;
    overflow-y: auto;
  }

  .message-input {
    flex: 2.2 1 0;
    min-height: 0;
    overflow: hidden;
  }

  @media (max-width: 768px) {
    .header-wrapper {
      flex: 0.8 1 0;
      padding: 0 12px;
    }

    .message-panel {
      flex: 6.2 1 0;
    }

    .message-input {
      flex: 3 1 0;
    }
  }
}
</style>