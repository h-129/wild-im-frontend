<template>
  <div id="side-bar-container">
    <!-- 头部 -->
    <div class="header">
      <!-- 只给头像这一处包一层 a-popover -->
      <div class="avatar-wrapper flex justify-center items-center">
        <a-popover
            v-model:open="profileCardOpen"
            :overlay-inner-style="{ padding: '0', borderRadius: '12px', overflow: 'hidden' }"
            placement="rightTop"
            trigger="click"
        >
          <template #content>
            <UserProfileCard
                :user="userStore.getUserInfo"
                mode="self"
                @edit="handleOpenEdit"
            />
          </template>
          <a-avatar :src="avatarUrl" alt="图片加载失败..." class="avatar-trigger"/>
        </a-popover>
      </div>

      <!-- 菜单 -->
      <div v-for="(item, index) in menuList" :key="index" class="menu" @click="handleNavTo(item.path)">
        <img :src="route.path === item.path ? item.iconSelected : item.icon" alt="加载失败..." class="icon">
      </div>
    </div>

    <!-- 底部：原样保留 -->
    <div class="footer">
      <a-popconfirm
          cancel-text="取消"
          ok-text="确认"
          title="确定退出登录吗？"
          @cancel="cancel"
          @confirm="confirm"
      >
        <LoginOutlined class="logout-icon" style="color:#ffffff"/>
      </a-popconfirm>
    </div>

    <!-- 把 EditProfileModal 挪到这里，和 a-popover 平级，避免关名片时弹窗跟着消失 -->
    <EditProfileModal :open="editProfileOpen" @update:open="handleOpenChange"/>
  </div>
</template>

<script lang="ts" setup>
import DefaultAvatar from '@/assets/avatar/user-default.jpeg'
import {useRoute, useRouter} from "vue-router";
import Chat from '@/assets/raw-icon/chat.svg'
import ChatFill from '@/assets/raw-icon/chat-fill.svg'
import Contact from '@/assets/raw-icon/contact.svg'
import ContactFill from '@/assets/raw-icon/contact-fill.svg'
import {message} from 'ant-design-vue';
import {useUserStore} from "@/store";
import {LoginOutlined} from "@ant-design/icons-vue";
import EditProfileModal from "@/components/user/EditProfileModal.vue";
import UserProfileCard from "@/components/user/UserProfileCard.vue";

// 两个独立开关：一个小名片，一个大弹窗
const profileCardOpen = ref(false)
const editProfileOpen = ref(false)

// 收到名片组件发出的 @edit 信号后：先关小名片，再开大弹窗
const handleOpenEdit = () => {
  profileCardOpen.value = false
  editProfileOpen.value = true
}

const handleOpenChange = (val: boolean) => {
  editProfileOpen.value = val
}

interface menuType {
  name: string,
  path: string,
  icon: string,
  iconSelected: string,
}

const route = useRoute();
const router = useRouter();
const userStore = useUserStore();
const avatarUrl = computed(() => {
  return userStore.getUserInfo?.avatar || DefaultAvatar;
})

const menuList: menuType[] = [
  {
    name: '消息',
    path: '/chat',
    icon: Chat,
    iconSelected: ChatFill
  },
  {
    name: '联系人',
    path: '/contact',
    icon: Contact,
    iconSelected: ContactFill
  }
]

const handleNavTo = (to: string): void => {
  router.push({
    path: to
  })
}

const confirm = () => {
  userStore.clear()
  router.replace({
    path: '/auth/login',
  })
  message.success('退出登录成功');
};

const cancel = () => {
  message.info('已取消');
};
</script>

<style lang="scss" scoped>
#side-bar-container {
  width: 80px;
  height: 100%;
  background: #262626;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0;
  box-sizing: border-box;

  .header {
    .avatar-wrapper {
      width: auto;
      height: 80px;
      margin: 20px auto;

      .avatar-trigger {
        cursor: pointer;
      }

      :deep(.ant-avatar) {
        width: 50px;
        height: 50px;
        transition: transform 0.3s;

        &:hover {
          transform: scale(1.1);
        }
      }
    }

    .menu {
      display: flex;
      justify-content: center;
      padding: 16px 0;
      cursor: pointer;

      .icon {
        width: 32px;
        height: 32px;
      }
    }
  }

  .footer {
    width: 100%;
    display: flex;
    justify-content: center;
    align-items: center;
    margin-bottom: 10px;
    font-size: 32px;

    .logout-icon {
      cursor: pointer;
    }
  }
}
</style>