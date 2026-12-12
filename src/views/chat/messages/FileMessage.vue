<template>
  <div id="wrapper">
    <div :class="message.isOwner ? 'owner' : 'target'">
      <div class="avatar-wrapper">
        <img :src="message.fromUserAvatar ?? DefaultAvatar" alt="头像" class="avatar">
      </div>
      <div class="message-body">
        <span v-if="!message.isOwner" class="nickname">{{ message.fromUserName }}</span>

        <!-- 文件卡片 -->
        <div class="file-card" @click="handleDownload">
          <div class="file-info">
            <div :title="message.fileName" class="file-name">
              {{ message.fileName || '未知文件' }}
            </div>
            <div class="file-meta">
              <span>{{ formatFileSize(message.fileSize) }}</span>
              <span class="download-tip">点击下载</span>
            </div>
          </div>
          <!-- 右侧文件类型徽章 -->
          <div :style="{ backgroundColor: fileBadge.color }" class="file-icon">
            {{ fileBadge.label }}
          </div>
        </div>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {computed} from 'vue'
import DefaultAvatar from '@/assets/avatar/user-default.jpeg'

const props = defineProps({
  message: {
    type: Object,
    required: true,
  },
})

// 1. 格式化文件大小
const formatFileSize = (bytes?: number) => {
  if (!bytes || bytes <= 0) return '0 B'
  const units = ['B', 'KB', 'MB', 'GB']
  const i = Math.min(Math.floor(Math.log(bytes) / Math.log(1024)), units.length - 1)
  return `${(bytes / Math.pow(1024, i)).toFixed(i === 0 ? 0 : 1)} ${units[i]}`
}

// 2. 根据文件后缀匹配右侧图标颜色和文字
const fileBadge = computed(() => {
  const name: string = props.message.fileName || ''
  const ext = name.includes('.') ? name.split('.').pop()!.toLowerCase() : ''
  const map: Record<string, { label: string; color: string }> = {
    pdf: {label: 'PDF', color: '#e53935'},
    doc: {label: 'DOC', color: '#1e88e5'},
    docx: {label: 'DOC', color: '#1e88e5'},
    xls: {label: 'XLS', color: '#43a047'},
    xlsx: {label: 'XLS', color: '#43a047'},
    ppt: {label: 'PPT', color: '#fb8c00'},
    pptx: {label: 'PPT', color: '#fb8c00'},
    zip: {label: 'ZIP', color: '#8e24aa'},
    rar: {label: 'RAR', color: '#8e24aa'},
    txt: {label: 'TXT', color: '#546e7a'},
  }
  return map[ext] || {label: ext ? ext.slice(0, 4).toUpperCase() : 'FILE', color: '#78909c'}
})

// 3. 点击下载 / 打开
const handleDownload = () => {
  const url = props.message.fileUrl
  if (!url) return
  const a = document.createElement('a')
  a.href = url
  a.download = props.message.fileName || 'download'
  a.target = '_blank'
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
}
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

      .nickname {
        font-size: 12px;
        color: #666;
        line-height: 1.2;
        margin-bottom: 4px;
      }

      .file-card {
        width: 240px;
        padding: 12px;
        background: #fff;
        border-radius: 6px;
        display: flex;
        align-items: center;
        justify-content: space-between;
        gap: 12px;
        cursor: pointer;
        box-sizing: border-box;
        box-shadow: 0 1px 3px rgba(0, 0, 0, 0.06);
        transition: background-color 0.15s;

        &:hover {
          background-color: #fafafa;
        }

        .file-info {
          flex: 1;
          min-width: 0; // 配合省略号必备
          display: flex;
          flex-direction: column;
          justify-content: space-between;
          gap: 6px;

          .file-name {
            font-size: 14px;
            color: #222;
            line-height: 1.4;
            word-break: break-all;
            display: -webkit-box;
            -webkit-line-clamp: 2;
            -webkit-box-orient: vertical;
            overflow: hidden;
          }

          .file-meta {
            display: flex;
            align-items: center;
            justify-content: space-between;
            font-size: 12px;
            color: #999;

            .download-tip {
              color: #1677ff;
            }
          }
        }

        .file-icon {
          width: 42px;
          height: 48px;
          border-radius: 6px;
          flex-shrink: 0;
          display: flex;
          align-items: center;
          justify-content: center;
          color: #fff;
          font-size: 12px;
          font-weight: bold;
          letter-spacing: 0.5px;
        }
      }
    }
  }

  .owner {
    flex-direction: row-reverse;

    .message-body {
      align-items: flex-end;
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
