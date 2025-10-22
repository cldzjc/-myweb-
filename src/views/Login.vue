<template>
  <el-card class="box">
    <h2>用户登录</h2>
    <el-form @submit.prevent="handleLogin">
      <el-form-item label="邮箱">
        <el-input v-model="form.email" type="email" required />
      </el-form-item>
      <el-form-item label="密码">
        <el-input v-model="form.password" type="password" required />
      </el-form-item>
      <el-button type="primary" native-type="submit">登录</el-button>
    </el-form>
  </el-card>
</template>

<script setup>
import { reactive } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { useUserStore } from '@/stores/user.js'
import { request } from '@/api/request.js'
import {jwtDecode} from 'jwt-decode'

const form = reactive({
  email: 'zjc@example.com',
  password: '121800'
})

const router = useRouter()
const userStore = useUserStore()

async function handleLogin() {
  try {
    const res = await request('/auth/login', 'POST', form)

    if (res.code === 200) {
      // 兼容新旧两种返回结构
      const token = typeof res.data === 'string' ? res.data : res.data.token
      const payload = jwtDecode(token)

      // 使用后端返回的用户名和邮箱（如果有）
      if (res.data.username) payload.username = res.data.username
      if (res.data.email) payload.email = res.data.email

      localStorage.setItem('token', token)
      localStorage.setItem('userInfo', JSON.stringify(payload))
      userStore.setUserInfo(payload)
      userStore.setToken(token)

      ElMessage.success('登录成功')
      router.push('/')
    } else {
      ElMessage.error(res.msg || '登录失败')
    }
  } catch (e) {
    console.error(e)
    ElMessage.error('网络错误，请稍后再试')
  }
}

</script>

<style scoped>
.box {
  max-width: 400px;
  margin: 100px auto;
}
</style>
