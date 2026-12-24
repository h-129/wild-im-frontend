<template>
  <div class="user-profile-card">
    <!-- 头部：头像 + 昵称/性别 + 账号 -->
    <div class="card-header">
      <a-avatar :size="56" :src="avatarUrl" alt="头像"/>
      <div class="user-meta">
        <div class="name-row">
          <span class="display-name">{{ user?.nickname || user?.username || '未知用户' }}</span>
          <ManOutlined v-if="user?.sex === 1" class="sex-icon male"/>
          <WomanOutlined v-else-if="user?.sex === 2" class="sex-icon female"/>
        </div>
        <div v-if="user?.username" class="sub-info">
          账号：{{ user.username }}
          <CopyOutlined class="copy-btn" @click.stop="copyUsername"/>
        </div>
      </div>
    </div>

    <a-divider class="card-divider"/>

    <!-- 中间：个性签名 -->
    <div class="info-row">
      <span class="label">个性签名</span>
      <span :class="['value', { empty: !user?.motto }]">
        {{ user?.motto || '暂无个性签名' }}
      </span>
    </div>

    <a-divider class="card-divider"/>

    <!-- 底部：按 mode 决定显示什么按钮，点击只发 emit 通知外层 -->
    <div class="card-actions">
      <a-button v-if="mode === 'self'" block @click="emit('edit')">
        <template #icon>
          <EditOutlined/>
        </template>
        编辑资料
      </a-button>

      <a-button
          v-else-if="mode === 'friend'"
          block
          type="primary"
          @click="emit('send-message')"
      >
        <template #icon>
          <MessageOutlined/>
        </template>
        发消息
      </a-button>

      <a-button
          v-else-if="mode === 'stranger'"
          block
          type="primary"
          @click="emit('add-friend')"
      >
        <template #icon>
          <UserAddOutlined/>
        </template>
        加好友
      </a-button>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {message} from "ant-design-vue";
import {
  CopyOutlined,
  EditOutlined,
  ManOutlined,
  MessageOutlined,
  UserAddOutlined,
  WomanOutlined,
} from "@ant-design/icons-vue";
import DefaultUserAvatar from "@/assets/avatar/user-default.jpeg";

// 只定义当前展示用到的字段
interface UserCardInfo {
  id?: number;
  username?: string;
  nickname?: string;
  avatar?: string;
  sex?: number; // 0:保密, 1:男, 2:女
  motto?: string;
}

const props = defineProps<{
  user?: UserCardInfo | null;
  mode: "self" | "friend" | "stranger";
}>();

// 告诉父组件“按钮被点了”，具体怎么关名片、开弹窗由父组件决定
const emit = defineEmits<{
  edit: [];
  "send-message": [];
  "add-friend": [];
}>();

const avatarUrl = computed(() => props.user?.avatar || DefaultUserAvatar);

const copyUsername = async () => {
  const username = props.user?.username;
  if (!username) return;
  try {
    await navigator.clipboard.writeText(username);
    message.success("账号已复制");
  } catch {
    message.warning("复制失败，请手动复制");
  }
};
</script>

<style lang="scss" scoped>
.user-profile-card {
  width: 280px;
  padding: 18px;
  background: #fff;
  border-radius: 12px;
  box-sizing: border-box;

  .card-header {
    display: flex;
    align-items: center;
    gap: 14px;

    :deep(.ant-avatar) {
      flex-shrink: 0;
    }

    .user-meta {
      min-width: 0;
      flex: 1;
    }

    .name-row {
      display: flex;
      align-items: center;
      gap: 6px;

      .display-name {
        font-size: 16px;
        font-weight: 600;
        color: #1f2937;
        overflow: hidden;
        text-overflow: ellipsis;
        white-space: nowrap;
      }

      .sex-icon {
        font-size: 14px;
        flex-shrink: 0;

        &.male {
          color: #1677ff;
        }

        &.female {
          color: #ec4899;
        }
      }
    }

    .sub-info {
      margin-top: 4px;
      font-size: 12px;
      color: #8c8c8c;
      display: flex;
      align-items: center;
      gap: 4px;

      .copy-btn {
        cursor: pointer;

        &:hover {
          color: #1677ff;
        }
      }
    }
  }

  .card-divider {
    margin: 14px 0;
  }

  .info-row {
    display: flex;
    align-items: flex-start;
    font-size: 13px;
    line-height: 1.5;

    .label {
      width: 64px;
      flex-shrink: 0;
      color: #8c8c8c;
    }

    .value {
      flex: 1;
      min-width: 0;
      color: #374151;
      word-break: break-word;
      display: -webkit-box;
      -webkit-box-orient: vertical;
      -webkit-line-clamp: 2;
      overflow: hidden;

      &.empty {
        color: #bfbfbf;
      }
    }
  }
}
</style>
