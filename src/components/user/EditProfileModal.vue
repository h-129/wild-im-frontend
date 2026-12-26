<template>
  <a-modal
      :closable="!submitting"
      :confirm-loading="submitting"
      :mask-closable="!submitting"
      :open="open"
      title="编辑个人资料"
      @cancel="handleCancel"
      @ok="handleOk"
  >
    <!--头像区域-->
    <div class="avatar-section">
      <a-upload
          :accept="acceptImage"
          :before-upload="handleBeforeUpload"
          :show-upload-list="false"
      >
        <div class="avatar-wrapper">
          <a-avatar :size="92" :src="displayAvatar" alt="头像加载失败..."/>
          <!--右下角相机角标 -->
          <span class="camera-badge">
              <CameraOutlined/>
            </span>
        </div>
      </a-upload>
    </div>
    <div class="form-wrapper">
      <a-form
          ref="formRef"
          :label-col="{ xs: { span: 24 }, sm: { span: 4 } }"
          :model="formState"
          :wrapper-col="{ xs: { span: 24 }, sm: { span: 20 } }"
          label-align="left"
      >
        <a-form-item label="账号">
          <div class="account-row">
            <span class="account-text">{{ formState.username }}</span>
            <a-tooltip title="复制账号">
              <CopyOutlined class="copy-icon" @click="copyUsername"/>
            </a-tooltip>
          </div>
        </a-form-item>
        <a-form-item label="昵称" name="nickname">
          <a-input v-model:value="formState.nickname" :maxlength="10" show-count/>
        </a-form-item>
        <a-form-item label="性别">
          <a-radio-group v-model:value="formState.sex" button-style="solid" class="gender-radio-group">
            <a-radio-button :value="0">保密</a-radio-button>
            <a-radio-button :value="1">男</a-radio-button>
            <a-radio-button :value="2">女</a-radio-button>
          </a-radio-group>
        </a-form-item>
        <a-form-item label="个性签名">
          <a-textarea v-model:value="formState.motto" :maxlength="20" :rows="2" placeholder="介绍一下自己吧"
                      show-count/>
        </a-form-item>
      </a-form>
    </div>
  </a-modal>
</template>
<script lang="ts" setup>
import {useUserStore} from "@/store";
import DefaultUserAvatar from "@/assets/avatar/user-default.jpeg";
import {CameraOutlined, CopyOutlined} from "@ant-design/icons-vue";
import {message, Upload} from "ant-design-vue";
import {updateUserInfoApi, uploadAvatarApi} from "@/api/user";

const userStore = useUserStore();
//  接收父组件 open，用于控制弹窗是否显示
const props = defineProps<{
  open: boolean
}>()
// 定义事件 emit，用于提交给父组件
const emit = defineEmits<
    {
      'update:open': [value: boolean]
    }
>()
const formRef = ref(null)
const acceptImage = "image/png, image/jpeg, image/webp"
// 暂存待上传的文件和本地预览地址
const pendingAvatarFile = ref<File | null>(null)
const previewAvatar = ref('')
//提交状态
const submitting = ref(false)
// 计算显示的头像
const displayAvatar = computed(() => {
  return previewAvatar.value || formState.avatar || DefaultUserAvatar
})
//清除暂存的头像，防止内存泄漏
const clearPendingAvatar = () => {
  if (previewAvatar.value) {
    URL.revokeObjectURL(previewAvatar.value)
    previewAvatar.value = ''
  }
  pendingAvatarFile.value = null
}
//复制账号
const copyUsername = async () => {
  const username = formState.username;
  if (!username) return;
  try {
    await navigator.clipboard.writeText(username);
    message.success("账号已复制");
  } catch {
    message.warning("复制失败，请手动复制");
  }
};
//处理上传组件前置校验
const handleBeforeUpload = (file: File) => {
  // 校验文件类型是否为图片
  const isImage = ['image/jpeg', 'image/png', 'image/webp'].includes(file.type)
  if (!isImage) {
    message.warn("仅支持 jpg / png / webp 格式的图片")
    return Upload.LIST_IGNORE
  }
  if (file.size > 1024 * 1024 * 2) {
    message.warn("图片大小不能超过 2MB")
    return Upload.LIST_IGNORE
  }
  //连续选择多张时，先释放掉上一张的
  clearPendingAvatar()
  pendingAvatarFile.value = file
  previewAvatar.value = URL.createObjectURL(file)
  return false //防止默认上传行为
}
//监听 open 变化，初始化表单数据
watch(
    () => props.open,
    (isOpen) => {
      if (isOpen) {
        const info = userStore.getUserInfo
        Object.assign(formState, info)
        clearPendingAvatar()
      } else {
        clearPendingAvatar()
      }
    }
)

// 定义表单状态类型
interface FormState {
  id: number,
  avatar: string,
  username: string
  nickname?: string,
  sex: number,
  motto?: string,
}

// 定义表单状态
const formState = reactive<FormState>({
  id: 0,
  username: "",
  avatar: "",
  nickname: '',
  sex: 0,
  motto: '',
})
//点击确认按钮时触发的事件
const handleOk = async () => {
  const nickname = (formState.nickname ?? "").trim();
  if (!nickname) {
    message.warning("请输入昵称");
    return;
  }
  if (nickname.length < 2) {
    message.warning("昵称长度至少 2 个字符");
    return;
  }
  submitting.value = true
  try {
    if (pendingAvatarFile.value) {
      const res = await uploadAvatarApi(pendingAvatarFile.value)
      formState.avatar = res.data.fileUrl
      pendingAvatarFile.value = null
    }
    const payload = {
      id: formState.id,
      nickname: nickname,
      avatar: formState.avatar,
      sex: formState.sex,
      motto: (formState.motto ?? "").trim()
    }
    await updateUserInfoApi(payload)
    //同步更新用户信息
    if (userStore.getUserInfo) {
      Object.assign(userStore.getUserInfo, payload)
    }
    message.success("个人资料更新成功")
    clearPendingAvatar()
    //提交给父组件，关闭弹窗
    emit('update:open', false)
  } catch (e) {
    message.error("个人资料更新失败")
  } finally {
    submitting.value = false
  }
}
const handleCancel = () => {
  if (submitting.value) {
    return
  }
  clearPendingAvatar()
  //点击取消按钮时触发的事件
  emit('update:open', false)
}
onUnmounted(() => {
  clearPendingAvatar()
})
</script>
<style lang="scss" scoped>
.avatar-section {
  display: flex;
  justify-content: center;
  padding: 16px 0 24px;
}

.avatar-wrapper {
  position: relative;
  width: 92px;
  height: 92px;
  cursor: pointer;

  .camera-badge {
    position: absolute;
    right: 2px;
    bottom: 2px;
    width: 26px;
    height: 26px;
    border-radius: 50%;
    background: #fff;
    border: 1px solid #e5e7eb;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.12);
    display: flex;
    align-items: center;
    justify-content: center;
    color: #374151;
    font-size: 13px;
  }
}

.form-wrapper {
  .account-row {
    display: flex;
    align-items: center;
    gap: 8px;
    min-height: 32px; // 与其他表单项输入框等高对齐

    .account-text {
      color: #4b5563;
      font-size: 14px;
      user-select: text; // 保留鼠标拖选复制
    }
  }

  .copy-icon {
    color: #8c8c8c;
    font-size: 14px;
    cursor: pointer;
    transition: color 0.2s;

    &:hover {
      color: #1677ff;
    }
  }

  .gender-radio-group {
    display: flex;
    gap: 8px;

    :deep(.ant-radio-button-wrapper) {
      min-width: 64px;
      text-align: center;
      border-radius: 999px;
      border-width: 1px;
    }

    :deep(.ant-radio-button-wrapper::before) {
      display: none;
    }
  }
}
</style>