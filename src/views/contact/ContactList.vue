<template>
  <div id="contact-list-container">
    <!-- 工具区域 -->
    <div class="toolbar">
      <div class="search-box">
        <a-input placeholder="搜索"/>
      </div>
      <a-tooltip title="添加好友 / 创建群聊">
        <button class="add-btn" type="button">
          <PlusOutlined/>
        </button>
      </a-tooltip>
    </div>

    <!-- 主体滚动区域：上下包含【联系人】和【群组】两个折叠面板 -->
    <div class="contact-main">
      <!-- 1. 联系人折叠面板 -->
      <div :class="{ 'is-expanded': contactAct }" class="contact-section">
        <div class="section-header" @click="contactAct = !contactAct">
          <div class="section-title-group">
            <span class="arrow-icon">
              <RightOutlined/>
            </span>
            <span class="section-title">联系人</span>
          </div>
          <span class="section-count">{{ contactList.length }}</span>
        </div>

        <div v-if="contactAct" class="contact-groups">
          <div
              v-for="[letter, contacts] in contactGroups"
              :key="letter"
              class="contact-group"
          >
            <div class="group-letter">{{ letter }}</div>
            <div class="group-list">
              <div
                  v-for="contact in contacts"
                  :key="contact.id"
                  class="contact-item"
                  @click="navToDetail(contact.id,ContactTargetType.FRIEND)"
              >
                <div class="contact-avatar">
                  <img :src="contact.contactAvatar || userDefaultAvatar" alt="头像"/>
                </div>
                <div class="contact-name">
                  {{ contact.contactRemark || contact.contactNickname }}
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <!-- 2. 群组折叠面板（完全复用相同结构与样式） -->
      <div :class="{ 'is-expanded': groupAct }" class="contact-section">
        <div class="section-header" @click="groupAct = !groupAct">
          <div class="section-title-group">
            <span class="arrow-icon">
              <RightOutlined/>
            </span>
            <span class="section-title">群组</span>
          </div>
          <span class="section-count">{{ groupList.length }}</span>
        </div>

        <div v-if="groupAct" class="contact-groups">
          <div
              v-for="[letter, groups] in groupChatGroups"
              :key="letter"
              class="contact-group"
          >
            <div class="group-letter">{{ letter }}</div>
            <div class="group-list">
              <div
                  v-for="group in groups"
                  :key="group.id"
                  class="contact-item"
                  @click="navToDetail(group.id,ContactTargetType.GROUP)"
              >
                <div class="contact-avatar">
                  <img :src="group.avatar || groupDefaultAvatar" alt="群头像"/>
                </div>
                <div class="contact-name">
                  {{ group.displayName }}
                  <span class="member-count">({{ group.memberCount }})</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  </div>
</template>
<script lang="ts" setup>
import userDefaultAvatar from "@/assets/avatar/user-default.jpeg"
import {PlusOutlined, RightOutlined} from "@ant-design/icons-vue";
import {pinyin} from "pinyin-pro";
import groupDefaultAvatar from '@/assets/avatar/group-default.jpeg'
import {useRouter} from "vue-router";
import {ContactTargetType} from "@/enums/contactEnum";
import {useContact} from "@/hooks/useContact";
import {useGroup} from "@/hooks/useGroup";
//标记箭头激活状态
const contactAct = ref<boolean>(false);
const groupAct = ref<boolean>(false);
const router = useRouter();
const {contactList, fetchContactList, resetContactList} = useContact()
const {groupList, fetchGroupList, resetGroupList} = useGroup()
/**
 * 通用拼音首字母分组与升序排序工具函数
 * @param list 原始数据列表
 * @param getName 提取用于排序的名称字段
 */
const groupByPinyin = <T>(
    list: T[] | undefined | null,
    getName: (item: T) => string
): [string, T[]][] => {
  const safeList = Array.isArray(list) ? list : [];
  const groupMap = new Map<string, T[]>();

  safeList.forEach((item) => {
    const name = getName(item)?.trim() || "#";
    const tmp = pinyin(name, {type: "array", toneType: "none"});
    const firstChar = tmp[0]?.charAt(0).toUpperCase() || "#";
    const firstLetter = /^[A-Z]$/.test(firstChar) ? firstChar : "#";

    if (!groupMap.has(firstLetter)) {
      groupMap.set(firstLetter, []);
    }
    groupMap.get(firstLetter)!.push(item);
  });

  return [...groupMap.entries()].sort(([key1], [key2]) => {
    if (key1 === "#") return 1;
    if (key2 === "#") return -1;
    return key1.localeCompare(key2);
  });
};
// 联系人分组结果
const contactGroups = computed(() =>
    groupByPinyin(contactList.value, (item) => item.contactRemark || item.contactNickname)
);

// 群组分组结果
const groupChatGroups = computed(() =>
    groupByPinyin(groupList.value, (item) => item.displayName)
);
const navToDetail = (id: number, type?: ContactTargetType) => {
  const path = type === ContactTargetType.FRIEND ? '/contact/friend' : '/contact/group';
  router.push({
    path,
    query: {
      id: id,
      type: type
    }
  });
}
onMounted(() => {
  //请求联系人列表
  fetchContactList()
  //请求群组列表
  fetchGroupList()
})
</script>
<style lang="scss" scoped>
#contact-list-container {
  width: 100%;
  height: 100%;
  display: flex;
  flex-direction: column;
  box-sizing: border-box;
  overflow: hidden;

  .toolbar {
    display: flex;
    width: 100%;
    flex-shrink: 0;
    align-items: center;
    box-sizing: border-box;
    padding: 16px;
    gap: 12px;

    .search-box {
      flex: 1;

      :deep(.ant-input) {
        width: 100%;
      }
    }

    .add-btn {
      display: flex;
      align-items: center;
      justify-content: center;
      flex-shrink: 0;
      height: 32px;
      width: 32px;
      padding: 4px;
      background-color: #ffffff;
      border: 1px solid #d9d9d9;
      border-radius: 6px;
      cursor: pointer;
      transition: all 0.2s;

      &:hover,
      &:focus {
        border-color: #4096ff;
      }
    }
  }

  .contact-main {
    flex: 1;
    min-height: 0;
    overflow-y: auto;
    padding: 12px;
    box-sizing: border-box;

    .contact-section {
      .section-header {
        display: flex;
        justify-content: space-between;
        align-items: center;
        cursor: pointer;
        padding: 4px 0;

        .section-title-group {
          display: flex;
          align-items: center;
          gap: 4px;

          .arrow-icon {
            display: flex;
            align-items: center;
            justify-content: center;
            transition: transform 0.2s ease;
          }
        }
      }

      &.is-expanded {
        .section-header .arrow-icon {
          transform: rotate(90deg);
        }
      }

      .contact-groups {
        margin-top: 8px;

        .contact-group {
          .group-letter {
            font-weight: bold;
            font-size: 16px;
            color: #8c8c8c;
            padding: 6px 4px 2px;
          }

          .group-list {
            .contact-item {
              display: flex;
              align-items: center;
              gap: 10px;
              padding: 6px 8px;
              border-radius: 6px;
              cursor: pointer;

              &:hover {
                background-color: rgba(0, 0, 0, 0.04);
              }

              .contact-avatar {
                width: 36px;
                height: 36px;
                flex-shrink: 0;
                border-radius: 50%;
                overflow: hidden;

                img {
                  width: 100%;
                  height: 100%;
                  object-fit: cover;
                  display: block;
                }
              }

              .contact-name {
                font-size: 14px;
                color: #333;
              }
            }
          }
        }
      }
    }
  }
}
</style>