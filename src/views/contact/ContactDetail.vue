<template>
  <div id="contact-detail-wrapper">
    <!--   右上角更多操作-->
    <div class="top-actions">
      <button class="more-btn">...</button>
    </div>
    <!--   好友详情-->
    <div class="profile-wrapper">
      <!--      好友头像和昵称-->
      <div class="profile-header">
        <img :src="contactInfo.avatar || DefaultAvatar" alt="图片加载失败...">
        <div class="base-info">
          <div class="name-row">
            <span class="name">{{ contactInfo.realName }}</span>
            <span v-if="contactInfo.sex === 1 || contactInfo.sex === 2"
                  :style="{ color: contactInfo.sex === 1 ? '#4096ff' : '#f26b98' }"
                  class="gender-icon"
            >{{ contactInfo.sex === 1 ? '♂' : '♀' }}</span>
          </div>
          <div class="meta-row">
            <div class="meta-nickname">昵称：{{ contactInfo.nickname }}</div>
            <div class="meta-username">账号：{{ contactInfo.username }}</div>
            <div class="meta-location">地区：{{ contactInfo.province }} {{ contactInfo.city }}</div>
          </div>
        </div>
      </div>
      <a-divider/>
      <!--详细资料区-->
      <div class="info-grid">
        <span class="label">备注</span>
        <div class="value remark-value">
          <span>{{ contactInfo.remark || '点击添加备注' }}</span>
          <span class="edit-icon">✎</span>
        </div>
        <span class="label">个性签名</span>
        <div class="value">{{ contactInfo.motto || '暂无个性签名' }}</div>
        <span class="label">来源</span>
        <div class="value">通过账号搜索添加</div>
      </div>
      <a-divider/>
      <!--底部操作区 -->
      <div class="action-bar">
        <a-button :icon="h(MessageOutlined)" type="primary" @click="handleSendMessage">
          发消息
        </a-button>
        <a-button :icon="h(PhoneOutlined)">
          音视频通话
        </a-button>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import DefaultAvatar from '@/assets/avatar/user-default.jpeg'
import {h} from 'vue'
import type {ContactDetailVo} from "@/types/contact";
import {getContactDetailApi} from "@/api/contact";
import {useRoute} from "vue-router";
import {MessageOutlined, PhoneOutlined} from '@ant-design/icons-vue'
import {openConversationApi} from "@/api/conversation";
import type {ConversationOpenDto} from "@/types/conversation";
import {ConversationType} from "@/enums/conversationEnum";
import {useRouter} from "vue-router";

const router = useRouter();
const sending = ref(false)
const route = useRoute()
const contactInfo = ref<ContactDetailVo>({})
//获取联系人详情信息接口
const getContactDetail = async (id: number) => {
  const res = await getContactDetailApi(id)
  contactInfo.value = res.data || {}
}
//处理发送消息按钮事件
const handleSendMessage = async () => {
  //如果当前联系人不存在或正在发送消息，直接返回
  if (!contactInfo.value.id || sending.value) {
    return
  }
  sending.value = true
  try { //调用后端获取会话id，有则复用无则新建会话id返回
    let dto: ConversationOpenDto = {
      targetId: route.query.id,
      conversationType: ConversationType.SINGLE
    }
    const res = await openConversationApi(dto)
    const conversationId = res.data
    //跳转到会话详情页
    await router.push({
      path: '/chat/detail',
      query: {
        id: conversationId,
        type: ConversationType.SINGLE
      }
    })
  } catch (e) {
    console.error(e)
  } finally {
    sending.value = false
  }
}

watch(
    () => route.query.id,
    (newId) => {
      if (newId) {
        getContactDetail(Number(newId))
      }
    },
    {immediate: true}
)
</script>
<style lang="scss" scoped>
#contact-detail-wrapper {
  height: 100%;
  background-color: #fff;
  overflow-y: auto;
  position: relative;

  .top-actions {
    position: absolute;
    top: 16px;
    right: 16px;

    .more-btn {
      border: none;
      background: transparent;
      padding: 4px 8px;
      border-radius: 6px;
      cursor: pointer;
      font-size: 18px;
      font-weight: bold;
      color: #595959;
    }
  }

  .profile-wrapper {
    width: 100%;
    max-width: 440px;
    margin: 0 auto;
    padding: 12vh 24px 40px;

    .profile-header {
      display: flex;
      align-items: flex-start;
      gap: 24px;

      img {
        width: 100px;
        height: 100px;
        border-radius: 12px;
        object-fit: cover;
        flex-shrink: 0;
      }

      .base-info {
        display: flex;
        flex-direction: column;

        .name-row {
          display: flex;
          align-items: center;
          gap: 8px;
          margin-bottom: 6px;
          min-height: 27px;

          .name {
            font-size: 22px;
            font-weight: 600;
            color: #1f2329;
            line-height: 1.2;
          }

          .gender-icon {
            font-size: 18px;
            line-height: 1;
          }
        }

        .meta-row {
          display: flex;
          flex-direction: column;
          gap: 2px;
          font-size: 14px;
          color: #8c8c8c;
          line-height: 1.5;
        }
      }
    }

    // 详细资料区
    .info-grid {
      display: grid;
      grid-template-columns: 84px 1fr;
      row-gap: 18px;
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

      .remark-value {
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
      gap: 18px;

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
