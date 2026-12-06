<template>
  <div id="message-panel-container">
    <div class="message-list">
      <!--      历史消息按钮 -->
      <div class="history-btn">
        <span>获取更多历史消息</span>
      </div>
      <!--      消息列表 -->
      <div v-for="(item,index) in messageList" :key="item.id" class="message-item">
        <!--        同一分钟内发送的消息，只显示一个发送时间-->
        <div v-if="item.createTime!==messageList[index-1]?.sendTime" class="time">{{ item.sendTime }}</div>
        <!--        根据消息类型采用不同的消息组件展示-->
        <component :is="components[item.type] || TextMessage" :message="item"/>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>

import TextMessage from "@/views/chat/messages/TextMessage.vue";
import ImageMessage from "@/views/chat/messages/ImageMessage.vue";
import FileMessage from "@/views/chat/messages/FileMessage.vue";
import type {MessageItem} from "@/hooks/useMessage";
import {useRoute} from "vue-router";
//接收父组件传递的消息列表
const props = defineProps<{
  messageList: MessageItem[]
}>()
const route = useRoute();
//缓存消息组件
const components = {
  TEXT: TextMessage,
  IMAGE: ImageMessage,
  FILE: FileMessage,
}
</script>
<style lang="scss" scoped>
#message-panel-container {
  .message-list {
    padding: 16px 16px 24px; // 上 16px，左右 16px，底部留 24px 避免贴死输入框
    min-height: 100%; // 确保消息列表高度至少为父容器高度 不能写 height: 100%，否则滚动时 padding-bottom 会失效
    display: flex;
    flex-direction: column;
    gap: 16px; // 统一控制所有消息项的间距

    .history-btn {
      font-size: 14px;
      background-color: #e5e5e5;
      width: 200px;
      text-align: center;
      padding: 10px 0;
      border-radius: 30px;
      margin: 0 auto 20px auto;

      &:hover {
        background-color: #e2e2e2;
        color: #000;
        cursor: pointer;
      }
    }

    .message-item {
      .time {
        font-size: 12px;
        text-align: center;
        color: #000;
        margin-bottom: 8px;
      }
    }
  }
}
</style>