<template>
  <div id="group-detail-wrapper">
    <!-- 顶部栏 -->
    <div class="top-actions">
      <div class="title">群聊详情</div>
      <button class="more-btn" type="button">...</button>
    </div>

    <!-- 主体内容区 -->
    <div class="profile-wrapper">
      <!-- 1. 群基本信息 -->
      <div class="profile-header">
        <img :src="groupInfo.avatar || DefaultGroupAvatar" alt="群头像"/>
        <div class="base-info">
          <div class="name-row">
            <span class="name">{{ groupInfo.name }}</span>
            <span class="count">({{ groupInfo.memberCount || 0 }})</span>
          </div>
          <div class="meta-row">
            <div>群号：{{ groupInfo.id }}</div>
            <div>创建于 {{ groupInfo.createTime }}</div>
          </div>
        </div>
      </div>

      <a-divider/>

      <!-- 2. 群成员网格 -->
      <div class="member-section">
        <div class="section-header">
          <span class="title">群成员 ({{ groupInfo.memberCount || 0 }})</span>
          <span class="more" @click="handleViewAllMembers">查看全部 &gt;</span>
        </div>

        <div class="member-grid">
          <div v-for="member in previewMembers" :key="member.userId" class="member-item">
            <div class="avatar-box">
              <img :src="member.avatar || DefaultGroupAvatar" alt="成员头像"/>
              <span
                  v-if="ROLE_TEXT_MAP[member.role]"
                  :class="['role-badge', member.role === 'OWNER' ? 'is-owner' : 'is-admin']"
              >
                {{ ROLE_TEXT_MAP[member.role] }}
              </span>
            </div>
            <span :title="member.nickname" class="nickname">{{ member.nickname }}</span>
          </div>

          <div class="member-item" @click="handleInvite">
            <div class="avatar-box invite-box">
              <PlusOutlined/>
            </div>
            <span class="nickname">邀请</span>
          </div>
        </div>
      </div>

      <a-divider/>

      <!-- 3. 群资料明细 -->
      <div class="info-grid">
        <span class="label">群公告</span>
        <div class="value">{{ groupInfo.notice || '暂无群公告' }}</div>

        <span class="label">我在本群昵称</span>
        <div class="value editable-value">
          <span>{{ groupInfo.myGroupNickname || '未设置' }}</span>
          <span class="edit-icon">✎</span>
        </div>

        <span class="label">群主</span>
        <div class="value">{{ groupInfo.ownerName }}</div>
      </div>

      <a-divider/>

      <!-- 4. 底部操作栏 -->
      <div class="action-bar">
        <a-button :icon="h(MessageOutlined)" type="primary" @click="handleSendMessage">
          发消息
        </a-button>
        <a-button :icon="h(PlusOutlined)" @click="handleInvite">
          邀请成员
        </a-button>
      </div>
    </div>
  </div>
</template>

<script lang="ts" setup>
import {h} from 'vue'
import type {GroupDetailVo} from '@/types/group'
import {MessageOutlined, PlusOutlined} from '@ant-design/icons-vue'
import DefaultGroupAvatar from '@/assets/avatar/group-default.jpeg'
import {getGroupDetailApi} from '@/api/group'
import {useRoute} from 'vue-router'

const route = useRoute()
// 群成员角色映射
const ROLE_TEXT_MAP: Record<string, string> = {
  OWNER: '群主',
  ADMIN: '管理员',
}

const groupInfo = ref<GroupDetailVo>({})
const previewMembers = computed(() => groupInfo.value.previewMembers ?? [])

const handleSendMessage = () => {
}

const handleInvite = () => {
}

const handleViewAllMembers = () => {
}
//获取群组详情
const getGroupDetail = async (groupId: number) => {
  const res = await getGroupDetailApi(groupId)
  groupInfo.value = res.data || {}
}
watch(
    () => route.query.id,
    (newVal) => {
      if (newVal) {
        getGroupDetail(Number(newVal))
      }
    },
    {immediate: true}
)
</script>

<style lang="scss" scoped>
#group-detail-wrapper {
  height: 100%;
  background-color: #fff;
  overflow-y: auto;

  .top-actions {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 14px 24px;
    border-bottom: 1px solid #f0f0f0;

    .title {
      font-size: 15px;
      font-weight: 600;
      color: #1f2329;
    }

    .more-btn {
      border: none;
      background: transparent;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 18px;
      font-weight: bold;
      color: #595959;

      &:hover {
        background-color: #f5f5f5;
      }
    }
  }

  .profile-wrapper {
    width: 100%;
    max-width: 460px;
    margin: 0 auto;
    padding: 5vh 24px 40px;

    .profile-header {
      display: flex;
      align-items: center;
      gap: 20px;

      img {
        width: 76px;
        height: 76px;
        border-radius: 14px;
        object-fit: cover;
        flex-shrink: 0;
        border: 1px solid #f0f0f0;
      }

      .base-info {
        display: flex;
        flex-direction: column;
        gap: 6px;

        .name-row {
          display: flex;
          align-items: baseline;
          gap: 6px;

          .name {
            font-size: 20px;
            font-weight: 600;
            color: #1f2329;
            line-height: 1.3;
          }

          .count {
            font-size: 15px;
            color: #8c8c8c;
          }
        }

        .meta-row {
          display: flex;
          flex-direction: column;
          gap: 2px;
          font-size: 13px;
          color: #8c8c8c;
          line-height: 1.5;
        }
      }
    }

    .member-section {
      .section-header {
        display: flex;
        align-items: center;
        justify-content: space-between;

        .title {
          font-size: 15px;
          font-weight: 600;
          color: #1f2329;
        }

        .more {
          font-size: 13px;
          color: #8c8c8c;
          cursor: pointer;

          &:hover {
            color: #1677ff;
          }
        }
      }

      .member-grid {
        display: grid;
        grid-template-columns: repeat(5, minmax(0, 1fr));
        row-gap: 16px;
        column-gap: 12px;
        margin-top: 16px;

        .member-item {
          display: flex;
          flex-direction: column;
          align-items: center;
          gap: 6px;
          cursor: pointer;

          .avatar-box {
            position: relative;
            width: 52px;
            height: 52px;
            border-radius: 10px;
            overflow: hidden;
            border: 1px solid #f0f0f0;
            flex-shrink: 0;

            img {
              width: 100%;
              height: 100%;
              object-fit: cover;
              display: block;
            }

            .role-badge {
              position: absolute;
              left: 0;
              right: 0;
              bottom: 0;
              text-align: center;
              font-size: 10px;
              line-height: 16px;
              font-weight: 500;

              &.is-owner {
                color: #d46b08;
                background: rgba(255, 247, 230, 0.92);
              }

              &.is-admin {
                color: #1677ff;
                background: rgba(230, 244, 255, 0.92);
              }
            }
          }

          .invite-box {
            display: flex;
            align-items: center;
            justify-content: center;
            border: 1px dashed #d9d9d9;
            color: #8c8c8c;
            font-size: 18px;
            transition: all 0.2s;

            &:hover {
              border-color: #1677ff;
              color: #1677ff;
            }
          }

          .nickname {
            width: 100%;
            text-align: center;
            font-size: 12px;
            color: #595959;
            white-space: nowrap;
            overflow: hidden;
            text-overflow: ellipsis;
          }
        }
      }
    }

    .info-grid {
      display: grid;
      grid-template-columns: 96px 1fr;
      row-gap: 16px;
      column-gap: 16px;
      align-items: baseline;
      font-size: 14px;
      line-height: 1.5;

      .label {
        color: #8c8c8c;
      }

      .value {
        color: #1f2329;
        min-height: 21px;
        word-break: break-all;
      }

      .editable-value {
        display: flex;
        align-items: center;
        gap: 8px;

        .edit-icon {
          color: #8c8c8c;
          cursor: pointer;
          transition: color 0.2s;

          &:hover {
            color: #1677ff;
          }
        }
      }
    }

    .action-bar {
      display: flex;
      align-items: center;
      gap: 16px;

      :deep(.ant-btn) {
        display: inline-flex;
        align-items: center;
        justify-content: center;
        line-height: 1;
      }
    }
  }
}
</style>