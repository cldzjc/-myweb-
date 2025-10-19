<template>
  <el-form @submit.prevent="submit">
    <el-form-item label="标题" required>
      <el-input v-model="title" placeholder="给媒体起个标题" />
    </el-form-item>

    <!-- 复用已有上传组件 -->
    <MediaUploadDialog @success="onMediaSuccess" />

    <el-button native-type="submit" type="primary" style="margin-top:12px">发布媒体</el-button>
  </el-form>
</template>

<script setup>
import { ref } from 'vue'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user'
import { request } from '@/api/request'
import MediaUploadDialog from '../components/MediaUploadDialog.vue'

const user = useUserStore()
const title = ref('')
const mediaKeys = ref([])

function onMediaSuccess(key) {
  mediaKeys.value.push(key)
}

async function submit() {
  if (!title.value || mediaKeys.value.length === 0) {
    ElMessage.warning('请填写标题并上传文件')
    return
  }
  await request('/posts', 'POST', {
    title: title.value,
    content: '',                       // 媒体贴正文为空
    mediaKeys: mediaKeys.value.join(',')
  })
  ElMessage.success('发布成功')
  emit('posted')                       // 通知父层刷新列表
  title.value = ''
  mediaKeys.value = []
}

const emit = defineEmits(['posted'])
</script>