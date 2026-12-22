<template>
  <div id="side-bar-container">
    <!--    头部-->
    <div class="header">
      <!--      头像-->
      <div class="avatar-wrapper flex justify-center items-center">
        <a-avatar :src="avatarUrl" alt="图片加载失败..." @click="editProfileOpen = true"/>
        <EditProfileModal :open="editProfileOpen" @update:open="handleOpenChange"/>
      </div>
      <!--      菜单-->
      <div v-for="(item, index) in menuList" :key="index" class="menu" @click="handleNavTo(item.path)">
        <img :src="route.path===item.path?item.iconSelected:item.icon" alt="加载失败..." class="icon">
      </div>
    </div>
    <!--    底部-->
    <div class="footer">
      <!--      确认框-->
      <a-popconfirm
          cancel-text="取消"
          ok-text="确认"
          title="确定退出登录吗？"
          @cancel="cancel"
          @confirm="confirm"
      >
        <LoginOutlined style="color:#ffffff"/>
      </a-popconfirm>
    </div>
  </div>
</template>
<script lang="ts" setup>
import DefaultAvatar from '@/assets/avatar/user-default.jpeg'
import {useRoute} from "vue-router";
import {useRouter} from "vue-router";
import Chat from '@/assets/raw-icon/chat.svg'
import ChatFill from '@/assets/raw-icon/chat-fill.svg'
import Contact from '@/assets/raw-icon/contact.svg'
import ContactFill from '@/assets/raw-icon/contact-fill.svg'
import {message} from 'ant-design-vue';
import {useUserStore} from "@/store";
import {LoginOutlined} from "@ant-design/icons-vue";
import EditProfileModal from "@/components/user/EditProfileModal.vue";

const editProfileOpen = ref(false)
// 所有开关状态变更都收敛到父组件这里统一处理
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
//菜单数据
const menuList: menuType[] = [
  {
    name: '消息',
    path: '/chat',
    icon: Chat,
    iconSelected: ChatFill
  }, {
    name: '联系人',
    path: '/contact',
    icon: Contact,
    iconSelected: ContactFill
  }
]
//菜单跳转事件
const handleNavTo: void = (to: string) => {
  router.push({
    path: to
  })
}

//确认框确认事件
const confirm = () => {
  userStore.clear()
  router.replace({
    path: '/auth/login',
  })
  message.success('退出登录成功');
};
//确认框取消事件
const cancel = () => {
  message.info('已取消');
};
</script>
<style lang="scss" scoped>
#side-bar-container {
  width: 80px;
  height: 100%;
  background: #262626;
  cursor: pointer;
  display: flex;
  flex-direction: column;
  justify-content: space-between;
  align-items: center;
  padding: 20px 0; // 上下留出一些呼吸空间
  box-sizing: border-box;

  .header {
    .avatar-wrapper {
      width: auto;
      height: 80px;
      margin: 20px auto;

      :deep(.ant-avatar) {
        width: 50px;
        height: 50px;

        &:hover {
          transform: scale(1.1);
          transition: transform 0.5s;
        }
      }
    }

    .menu {
      display: flex;
      justify-content: center;
      padding: 16px 0;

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
  }

}
</style>