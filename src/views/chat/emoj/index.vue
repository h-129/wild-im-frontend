<template>
  <Teleport to="body">
    <div v-if="show" :style="panelStyle" class="emoji-wrapper" @click.stop>
      <div class="emoji-grid">
        <div
            v-for="(item, index) in emojis"
            :key="index"
            class="emoji-item"
            @click="handleChose(item)"
        >
          {{ item }}
        </div>
      </div>
    </div>
  </Teleport>
</template>

<script lang="ts" setup>
import {ref, onBeforeUnmount} from 'vue'
import emojis from './index.ts'

const show = ref(false)
const panelStyle = ref({left: '0px', bottom: '0px'})
const emit = defineEmits(['change'])

const close = () => {
  show.value = false
  document.removeEventListener('click', close)
}

const open = (e?: MouseEvent) => {
  if (show.value) {
    close()
    return
  }

  // 自动获取笑脸图标的位置，让面板左边缘对齐图标、底边缘停在图标上方 12px
  const target = (e?.currentTarget || e?.target) as HTMLElement | null
  if (target) {
    const rect = target.getBoundingClientRect()
    panelStyle.value = {
      left: `${rect.left}px`,
      bottom: `${window.innerHeight - rect.top + 12}px`,
    }
  }

  show.value = true
  document.removeEventListener('click', close)
  setTimeout(() => {
    document.addEventListener('click', close, {once: true})
  }, 0)
}

const handleChose = (emoji: string) => {
  emit('change', emoji)
  close()
}

onBeforeUnmount(() => {
  document.removeEventListener('click', close)
})

defineExpose({open, close})
</script>

<style lang="scss" scoped>
.emoji-wrapper {
  position: fixed;
  z-index: 9999;
  width: 344px;
  max-height: 220px;
  padding: 10px;
  overflow-y: auto;
  background-color: rgba(255, 255, 255, 0.82);
  backdrop-filter: blur(12px);
  -webkit-backdrop-filter: blur(12px);
  border: 1px solid rgba(255, 255, 255, 0.9);
  border-radius: 10px;
  box-shadow: 0 8px 24px rgba(0, 0, 0, 0.1);

  &::-webkit-scrollbar {
    width: 5px;
  }

  &::-webkit-scrollbar-thumb {
    background-color: rgba(0, 0, 0, 0.18);
    border-radius: 999px;
  }

  &::-webkit-scrollbar-track {
    background-color: transparent;
  }

  .emoji-grid {
    display: grid;
    grid-template-columns: repeat(8, 1fr);
    gap: 4px;
  }

  .emoji-item {
    height: 34px;
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 21px;
    line-height: 1;
    border-radius: 6px;
    cursor: pointer;
    user-select: none;
    transition: background-color 0.12s ease, transform 0.12s ease;

    &:hover {
      background-color: rgba(0, 0, 0, 0.06);
      transform: scale(1.12);
    }
  }
}
</style>