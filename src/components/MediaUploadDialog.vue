<template>
  <!-- 上传媒体对话框 -->
  <el-dialog 
    v-model="visible" 
    title="发布媒体" 
    width="450px" 
    @close="visible=false"
  >
    <div>
      <!-- 标题输入框 -->
      <el-input 
        v-model="title" 
        placeholder="请输入标题" 
        clearable 
        style="margin-bottom:10px" 
      />

      <!-- 内容输入框 -->
      <el-input
        v-model="content"
        type="textarea"
        :rows="3"
        placeholder="请输入内容"
        clearable
        style="margin-bottom:10px"
      />

      <!-- 文件选择 -->
      <input type="file" @change="onFileChange" />
      
      <!-- 预览区 -->
      <div v-if="previewUrl" style="margin-top:10px;">
        <img v-if="isImage" :src="previewUrl" style="max-width:200px" />
        <audio v-if="isAudio" :src="previewUrl" controls></audio>
        <video v-if="isVideo" :src="previewUrl" controls style="max-width:250px"></video>
      </div>

      <!-- 上传进度 -->
      <div v-if="progress != null" style="margin-top:10px;">上传进度: {{ progress }}%</div>

      <!-- 上传按钮 -->
      <div style="margin-top:15px; text-align:right;">
        <el-button @click="visible=false">取消</el-button>
        <el-button type="primary" @click="upload" :disabled="!file">发布</el-button>
      </div>
    </div>
  </el-dialog>
</template>

<script setup>
/*
 * ✅ 功能说明：
 * 该组件负责：
 *  - 用户选择媒体文件
 *  - 输入标题与内容
 *  - 上传文件到 MinIO（预签名方式）
 *  - 创建帖子（与上传媒体关联）
 *  - 上传成功后关闭弹窗并通知父组件刷新帖子列表
 */

import { ref } from 'vue'
import axios from 'axios'
import { ElMessage } from 'element-plus'

// --- 对话框控制 ---
const visible = ref(false)
defineExpose({ open: () => visible.value = true }) // 供父组件调用 open()

// --- 输入数据 ---
const title = ref('')
const content = ref('')
const file = ref(null)
const previewUrl = ref('')
const progress = ref(null)

// --- 媒体类型判断 ---
const isImage = ref(false)
const isAudio = ref(false)
const isVideo = ref(false)
const mediaType = ref('text')

// 处理文件选择
function onFileChange(e) {
  const f = e.target.files[0]
  if (!f) return
  file.value = f
  previewUrl.value = URL.createObjectURL(f)

  // 根据 MIME 类型自动识别文件类型
  isImage.value = f.type.startsWith('image/')
  isAudio.value = f.type.startsWith('audio/')
  isVideo.value = f.type.startsWith('video/')

  if (isImage.value) mediaType.value = 'image'
  else if (isAudio.value) mediaType.value = 'audio'
  else if (isVideo.value) mediaType.value = 'video'
  else mediaType.value = 'file'

  console.log('检测到上传类型:', mediaType.value)
}

// 触发“刷新帖子列表”事件（父组件监听）
const emit = defineEmits(['refresh'])

async function upload() {
  if (!file.value) {
    ElMessage.warning('请选择要上传的文件')
    return
  }

  const token = localStorage.getItem('token')

  try {
    // 1️⃣ 获取预签名上传地址
    const presignResp = await axios.post('/api/media/presign', {
      filename: file.value.name,
      mimeType: file.value.type,
      mediaType: mediaType.value
    }, {
      headers: { Authorization: `Bearer ${token}` }
    })

    const { uploadUrl, objectKey } = presignResp.data

    // 2️⃣ PUT 上传文件至 MinIO
    await axios.put(uploadUrl, file.value, {
      headers: { 'Content-Type': file.value.type },
      onUploadProgress: (e) => {
        progress.value = Math.round((e.loaded / e.total) * 100)
      }
    })

    // 3️⃣ 通知后端上传完成
    await axios.post('/api/media/complete', {
      objectKey,
      filename: file.value.name,
      mediaType: mediaType.value,
      sizeBytes: file.value.size
    }, {
      headers: { Authorization: `Bearer ${token}` }
    })

    // 4️⃣ 创建帖子并绑定媒体（新增标题和内容）
    await axios.post('/api/media/post', null, {
      params: {
        title: title.value || '媒体分享-' + new Date().toLocaleString(),
        content: content.value || '',
        mediaKeys: objectKey,
        postType: mediaType.value
      },
      headers: { Authorization: `Bearer ${token}` }
    })

    // ✅ 5️⃣ 成功提示 + 自动刷新列表 + 清空状态
    ElMessage.success('上传并发布成功！')
    emit('refresh') // 通知父组件刷新帖子
    resetForm()
    visible.value = false
  } catch (err) {
    console.error('上传出错:', err)
    ElMessage.error('上传失败，请检查控制台日志')
  }
}

// 重置表单内容
function resetForm() {
  title.value = ''
  content.value = ''
  file.value = null
  previewUrl.value = ''
  progress.value = null
  isImage.value = false
  isAudio.value = false
  isVideo.value = false
}
</script>

<style scoped>
/* ✅ 简单美化 */
.el-input {
  width: 100%;
}
</style>
