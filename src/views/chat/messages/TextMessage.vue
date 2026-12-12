<template>
  <div id="wrapper">
    <!-- 动态切换发送者和接收者的样式 -->
    <div :class="message.isOwner ? 'owner' : 'target'">
      <div class="avatar-wrapper">
        <img :src="message.fromUserAvatar ?? DefaultAvatar" alt="图片加载失败..." class="avatar">
      </div>
      <div class="message-body">
        <!-- 只有别人的消息才显示昵称 -->
        <span v-if="!message.isOwner" class="nickname">{{ message.fromUserName }}</span>
        <div class="content-wrapper">
          <span>{{ message.content }}</span>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import DefaultAvatar from '@/assets/avatar/user-default.jpeg'

const props = defineProps({
  message: {
    type: Object,
    required: true,
  },
})
</script>

<style lang="scss" scoped>
#wrapper {
  .owner,
  .target {
    display: flex;
    align-items: flex-start;
    gap: 10px;
    box-sizing: border-box;

    .avatar-wrapper {
      font-size: 0;
      flex-shrink: 0;

      .avatar {
        width: 40px;
        height: 40px;
        border-radius: 5px;
        object-fit: cover;
      }
    }

    .message-body {
      display: flex;
      flex-direction: column;
      max-width: 65%;

      .nickname {
        font-size: 12px;
        color: #666;
        line-height: 1.2;
        margin-bottom: 4px;
      }

      .content-wrapper {
        background: #fff;
        border-radius: 5px;
        padding: 10px;
        min-height: 40px;
        color: #000;
        font-size: 14px;
        white-space: pre-line;
        word-break: break-word;
        box-sizing: border-box;
      }
    }
  }

  .owner {
    flex-direction: row-reverse;

    .message-body {
      align-items: flex-end;

      .content-wrapper {
        background: #95ec69;
      }
    }
  }

  .target {
    flex-direction: row;

    .message-body {
      align-items: flex-start;
    }
  }
}
</style>
