<template>
  <el-card class="post" shadow="hover">
    <!-- 头部：标题 + 操作按钮 -->
    <template #header>
      <div class="header">
        <span class="title">{{ post.title }}</span>

        <!-- 仅作者显示操作 -->
        <el-dropdown v-if="isOwner" trigger="click">
          <el-icon style="cursor: pointer;"><MoreFilled /></el-icon>
          <template #dropdown>
            <el-dropdown-item @click="$emit('edit', post)">编辑</el-dropdown-item>
            <el-dropdown-item @click="$emit('del', post)">删除</el-dropdown-item>
          </template>
        </el-dropdown>
      </div>
    </template>

    <!-- 内容区 -->
    <div class="content">
      <!-- ✅ 所有帖子都显示正文内容 -->
      <div v-if="renderContent" v-html="renderContent" class="text-content"></div>

      <!-- 图片贴 -->
      <div v-if="post.postType === 'image' && imgUrl">
        <img :src="imgUrl" style="width:100%;cursor:pointer" />
      </div>

      <!-- 视频贴 -->
      <div v-if="post.postType === 'video' && videoUrl">
        <video controls :src="videoUrl" style="width:100%"></video>
      </div>

      <!-- 音频贴 -->
      <div v-if="post.postType === 'audio' && audioUrl">
        <audio controls :src="audioUrl"></audio>
      </div>
    </div>

    <!-- 元信息 -->
    <small class="meta">
      作者：{{ post.author }} · {{ formatTime(post.createTime) }}
    </small>
  </el-card>
</template>

<script setup>
import { computed, onMounted, ref } from 'vue'
import { useUserStore } from '@/stores/user.js'
import { MoreFilled } from '@element-plus/icons-vue'
import { request } from '@/api/request'

const props = defineProps({ post: Object })
const emit = defineEmits(['edit', 'del'])

const userStore = useUserStore()

// 是否作者
const isOwner = computed(() => userStore.userInfo?.username === props.post.author)

// 时间格式化
function formatTime(t) {
  return new Date(t).toLocaleString()
}

// ✅ 正文渲染（支持换行与空格）
const renderContent = computed(() =>
  props.post.content
    ?.replace(/\n/g, '<br>')
    .replace(/ {2}/g, '&nbsp;&nbsp;') || ''
)

// 媒体 URL
const imgUrl = ref('')
const videoUrl = ref('')
const audioUrl = ref('')

onMounted(async () => {
  try {
    // ✅ 后端返回的 post.medias 若存在，则取第一个 objectKey
    if (!props.post.medias || props.post.medias.length === 0) return
    const key = props.post.medias[0].objectKey

    // 请求 MinIO 预览 URL
    const res = await request('/api/media/preview', 'GET', { key })
    const url = res.data

    // ✅ 根据 postType 显示相应媒体
    const type = props.post.postType?.toLowerCase()
    if (type === 'image') imgUrl.value = url
    if (type === 'video') videoUrl.value = url
    if (type === 'audio') audioUrl.value = url

  } catch (err) {
    console.error('PostCard 媒体加载失败：', err)
  }
})
</script>

<style scoped>
.post {
  margin-bottom: 16px;
}
.header {
  display: flex;
  justify-content: space-between;
  align-items: center;
}
.title {
  font-weight: bold;
}
.meta {
  color: #999;
  display: block;
  margin-top: 8px;
}
.content {
  line-height: 1.6;
  white-space: pre-wrap;
}

/* ✅ 正文字体和媒体的间距 */
.text-content {
  margin-bottom: 10px;
}

/* 图片/视频圆角 */
.content img,
.content video,
.content audio {
  border-radius: 6px;
  margin-top: 4px;
  max-width: 100%;
  max-height: 400px;
  object-fit: contain;
  display: block;
  margin-left: auto;
  margin-right: auto;
}
</style>
