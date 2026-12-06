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
          <a-image
              :preview="{ src: message.fileUrl || message.thumbUrl }"
              :src="message.thumbUrl || message.fileUrl"
              class="image"
          />
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import DefaultAvatar from '@/assets/avatar/user-default.jpg'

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
        border-radius: 6px;
        overflow: hidden;
        font-size: 0; // 消除 img 行内元素底部自带的 3~4px 缝隙
        box-shadow: 0 1px 4px rgba(0, 0, 0, 0.1);

        .image {
          display: block;
          max-width: 220px;
          max-height: 220px;
          min-width: 60px;
          min-height: 60px;
          object-fit: cover;
          cursor: pointer;
        }
      }
    }
  }

  .owner {
    flex-direction: row-reverse;

    .message-body {
      align-items: flex-end;

      .content-wrapper {
       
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
