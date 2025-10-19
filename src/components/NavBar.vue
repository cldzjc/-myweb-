<template>
  <el-menu mode="horizontal" router>
    <el-menu-item index="/">首页</el-menu-item>

    <!-- 同级动作 -->
    <el-menu-item v-if="user.token" index="/post/new">发贴</el-menu-item>
    <el-menu-item v-if="user.token" @click="openUpload">上传媒体</el-menu-item>

    <!-- 用户下拉只剩退出 -->
    <el-sub-menu v-if="user.token" index="user">
      <template #title>{{ user.userInfo?.username }}</template>
      <el-menu-item @click="user.logout">退出</el-menu-item>
    </el-sub-menu>

    <!-- 未登录 -->
    <el-menu-item v-if="!user.token" index="/login">登录</el-menu-item>
    <el-menu-item v-if="!user.token" index="/register">注册</el-menu-item>
  </el-menu>

  <!-- 上传弹窗 -->
  <MediaUploadDialog ref="uploadDlg" />
</template>

<script setup>
import { useUserStore } from '@/stores/user.js'
import { ref } from 'vue'
import MediaUploadDialog from '@/components/MediaUploadDialog.vue'

const user = useUserStore()
const uploadDlg = ref()
const openUpload = () => uploadDlg.value.open()
</script>