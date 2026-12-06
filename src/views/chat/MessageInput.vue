<template>
  <div id="message-input-container">
    <div class="box-wrapper">
      <div class="menu-list">
        <div
            v-for="item in menus"
            :key="item.name"
            :title="item.title"
            class="menu-item"
            @click.stop="item.fn($event)"
        >
          <svg-icon
              :name="`icon-${item.name}`"
              class="menu-icon"
          />
        </div>
      </div>
      <div ref="inputWrapperRef" class="input-wrapper">
        <!-- 图片预览区 -->
        <div v-if="fileList.length > 0" class="preview-list">
          <div v-for="(item, index) in fileList" :key="item.previewUrl" class="preview-item">
            <img :src="item.previewUrl" alt="" class="preview-img"/>
            <span class="remove-btn" @click="removeImage(index)">×</span>
          </div>
        </div>
        <textarea
            v-model="inputText"
            placeholder="请输入消息内容"
            @input="handleInput"
            @paste="handlePaste"
            @keydown.enter="handleEnter"
        />
      </div>
      <div class="btn-wrapper">
        <a-tooltip>
          <template #title>Enter发送消息，Ctrl + Enter 换行</template>
          <a-button :loading="isSending" type="primary" @click="handleSend">{{ sendBtnText }}</a-button>
        </a-tooltip>
      </div>
      <!--    上传控件 允许多选-->
      <input ref="uploadRef" :accept="acceptType" hidden multiple type="file" @change="handleFileChange">
      <!--      表情包-->
      <Emoji ref="emojiRef" @change="handleEmojiChange"/>

    </div>
  </div>
</template>
<script lang="ts" setup>
import Emoji from '@/views/chat/emoj/index.vue'
import {nextTick} from "vue";
import {message} from "ant-design-vue";
import type {ConversationItem} from "@/types/conversation";
import {ConversationType} from "@/enums/conversationEnum";
import type {MessageVo, SendMessageDto, TypingSendPayload} from "@/types/message";
import {send, SocketMessageType} from "@/utils/socket";
import {sendMessageApi, uploadPrivateImageApi} from "@/api/message";
import {MessageType} from "@/enums/messageEnum";
//接收父组件传递过来的会话项
const props = defineProps<
    { conversation?: ConversationItem }
>()
//定义事件，用于发送消息后，触发父组件的事件
const emit = defineEmits<{
  sent: [msg: MessageVo]
}>()
const inputWrapperRef = ref(null);

//定义预览图片的接口类型
interface previewImage {
  file: File,
  previewUrl: string //浏览器本地生成的图片预览地址
}

const emojiRef = ref(null)
//输入的内容
const inputText = ref("")
const uploadRef = ref(null);
let lastTypingSentTime = 0 //记录上一次发送 typing 消息的时间
//控制允许的文件类型
const acceptType = ref('')
//记录选择的是文件还是图片，方便后续发送不同的消息类型
const uploadMode = ref('image')
//存储上传控件选择的图片
const fileList = ref<previewImage[]>([])
//添加图片
const addImages = (files: File[]) => {
  files.forEach((file) => {
    if (!file.type.startsWith("image/")) {
      return
    }
    //添加图片
    fileList.value.push({
      file,
      previewUrl: URL.createObjectURL(file)
    })
  })
  nextTick(() => {
    if (inputWrapperRef.value) {
      inputWrapperRef.value.scrollTop = inputWrapperRef.value.scrollHeight;
    }
  });
}
//删除图片
const removeImage = (index: number) => {
  const [removed] = fileList.value.splice(index, 1)
  if (removed) {
    //删除图片预览地址
    URL.revokeObjectURL(removed.previewUrl)
  }
}
//防止重复点击发送
const isSending = ref(false)
const sendBtnText = computed(() => {
  return isSending.value ? '发送中' : '发送'
})
const menus = [
  {
    name: "sticker",
    title: "选择表情",
    fn: openStickerBox
  },
  {
    name: "image",
    title: "选择图片",
    fn: pickPhoto
  },
  {
    name: "file",
    title: "选择文件",
    fn: attachFile
  },
  {
    name: "micro",
    title: "选择语音",
    fn: recordVoice
  },
  {
    name: "video",
    title: "打开视频",
    fn: loadVideo
  }
]
//处理上传组件改变事件
const handleFileChange = (e: Event) => {
  const input = e.target as HTMLInputElement
  const files = input.files
  if (!files || files.length === 0) {
    return
  }
  //为了方便处理，转换成数组
  const selectedFiles = Array.from(files)
  addImages(selectedFiles)
  //清空value,否则下一次不会触发change事件
  input.value = ''
}
//选择表情包变化时
const handleEmojiChange = (emoji) => {
  inputText.value += emoji
}

function openStickerBox(e?: MouseEvent) {
  emojiRef.value?.open(e)
}

function pickPhoto() {
  uploadMode.value = 'image'
  acceptType.value = 'image/*'
  //等 accept 更新到 DOM 后再触发点击
  nextTick(() => {
    uploadRef.value.click()
  })
}

function attachFile() {
  uploadMode.value = 'file'
  acceptType.value = ''
  nextTick(() => {
    uploadRef.value?.click()
  })
}

function recordVoice() {

}

function loadVideo() {

}

//处理文本域键盘回车事件
const handleEnter = (e: keyBoardEvent) => {
  // 1. 中文输入法选词期间按回车，直接放行，不拦截
  if (e.isComposing) return

  // 2. Ctrl + Enter（Mac 兼容 Command + Enter）：在当前光标处换行
  if (e.ctrlKey || e.metaKey) {
    e.preventDefault()
    const target = e.target as HTMLTextAreaElement
    const start = target.selectionStart
    const end = target.selectionEnd

    content.value = content.value.slice(0, start) + '\n' + content.value.slice(end)

    // 把光标移到新换行的位置
    nextTick(() => {
      target.selectionStart = target.selectionEnd = start + 1
    })
    return
  }

  // 3. 普通 Enter：阻止默认换行并发送
  e.preventDefault()
  handleSend()
}
//处理粘贴事件
const handlePaste = (event: ClipboardEvent) => {
  const data = event.clipboardData || (window as any).clipboardData
  if (!data?.items?.length) return

  for (const item of data.items) {
    // 只处理文件类型（跳过纯文本，让文本正常粘贴进输入框）
    if (item.kind !== 'file') continue

    const file = item.getAsFile()
    if (!file) continue

    event.preventDefault()

    const uploadType = file.type.startsWith('image/') ? 'image' : 'file'
    addImages([file])

    message.info(uploadType === 'image' ? '已粘贴图片' : '已粘贴文件')
    console.log('粘贴结果:', {uploadType, file})
  }
}
//释放内存，用于销毁已生成的图片预览地址
const releaseMemory = () => {
  fileList.value.forEach((item) => {
    URL.revokeObjectURL(item.previewUrl)
  })
}
//处理输入框内容变化事件
const handleInput = () => {
  console.log("正在输入", inputText.value)
  //获取父组件传递过来的会话项
  const conv = props.conversation
  if (!conv || conv.type !== ConversationType.SINGLE) {
    return
  }
  if (!inputText.value.trim()) {
    return;
  }
  const data: TypingSendPayload = {
    conversationId: conv.id,
    targetId: conv.targetId,
  }
  //防抖处理，避免频繁发送 typing 消息
  const now = Date.now();
  if (now - lastTypingSentTime < 2000) return;
  lastTypingSentTime = now;
  send({
    type: SocketMessageType.TYPING,
    data: data
  })
}
//处理发送事件
const handleSend = async () => {
  try {
    const conv = props.conversation
    if (!conv || isSending.value) return;
    const text = inputText.value.trim();
    if (!text && fileList.value.length === 0) return
    isSending.value = true
    //先处理图片上传
    while (fileList.value.length > 0) {
      //调用上传图片的接口进行图片上传
      const {file} = fileList.value[0]
      const uploadRes = await uploadPrivateImageApi(file)
      const fileUrl = uploadRes.data.fileUrl
      const thumbUrl = uploadRes.data.thumbUrl
      //封装图片载荷
      const imagePayload: SendMessageDto = {
        conversationId: conv.id,
        targetId: conv.targetId,
        conversationType: conv.type,
        type: MessageType.IMAGE,
        fileName: file.name,
        fileUrl: fileUrl,
        fileSize: file.size,
        fileType: file.type,
        thumbUrl: thumbUrl,
      }
      console.log(imagePayload)
      //发送图片消息
      const msgRes = await sendMessageApi(imagePayload);
      //将返回的消息对象触发 sent 事件，通知父组件更新消息列表
      emit('sent', msgRes.data)
      removeImage(0)//发送成功后，移除图片
    }
    //如果文本消息存在
    if (text) {
      //封装文本载荷
      const textPayload: SendMessageDto = {
        conversationId: conv.id,
        targetId: conv.targetId,
        conversationType: conv.type,
        type: MessageType.TEXT,
        content: text,
      }
      //发送文本消息
      const msgRes = await sendMessageApi(textPayload);
      emit('sent', msgRes.data)//将成功返回的消息对象触发 sent 事件，通知父组件更新消息列表
      inputText.value = ''
    }
    //发送完成后后，清空 typing 消息
    lastTypingSentTime = 0
  } catch (e) {
    console.error("发送消息失败:", e)
    message.error("发送消息失败,请稍后重试")
  } finally {
    isSending.value = false
  }
}

//切换会话时，清空 typing 消息
watch(
    () => props.conversation?.id,
    () => {
      lastTypingSentTime = 0
    }
)
//组件卸载时，释放内存
onUnmounted(() => {
  releaseMemory()
})
</script>
<style lang="scss" scoped>
#message-input-container {
  height: 100%;
  box-sizing: border-box;

  .box-wrapper {
    height: 100%;
    position: relative;
    display: flex;
    flex-direction: column;
    border-top: 1px solid #FFECCB;
    background-color: #f5f5f5;
    padding: 0 20px 0 10px;

    .menu-list {
      display: flex;
      justify-content: flex-start;
      align-items: center;
      font-size: 22px;

      .menu-item {
        width: 40px;
        height: 40px;
        display: flex;
        align-items: center;
        justify-content: center;
        flex-shrink: 0;

        .menu-icon {
          cursor: pointer;
        }

        &:hover {
          transform: scale(1.1);
          color: #9FA0FF;
        }
      }
    }

    .input-wrapper {
      flex: 1;
      min-height: 0;
      overflow-y: auto; // 图片和文字一起滚动，不再互相挤压
      display: flex;
      flex-direction: column;

      .preview-list {
        display: flex;
        flex-wrap: wrap; // 多图自动换行
        gap: 8px;
        padding: 8px 10px 4px;
        flex-shrink: 0;

        .preview-item {
          position: relative;
          flex-shrink: 0;

          .preview-img {
            width: 48px;
            height: 48px;
            object-fit: cover;
            border-radius: 6px;
            border: 1px solid #ddd;
            display: block;
          }

          .remove-btn {
            position: absolute;
            top: -6px;
            right: -6px;
            width: 18px;
            height: 18px;
            line-height: 16px;
            text-align: center;
            border-radius: 50%;
            background: rgba(0, 0, 0, 0.6);
            color: #fff;
            font-size: 12px;
            cursor: pointer;

            &:hover {
              background: #ff4d4f;
            }
          }
        }
      }

      textarea {
        flex: 1;
        min-height: 60px; // 保底高度，至少能完整显示 2~3 行文字
        width: 100%;
        border: none;
        outline: none;
        resize: none;
        background-color: transparent;
        box-sizing: border-box;
        font-size: 14px;
        line-height: 1.5;
        padding: 4px 10px;
      }
    }

    .btn-wrapper {
      text-align: right;
      padding: 6px 16px 10px;
    }
  }
}
</style>