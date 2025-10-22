<template>
  <el-card class="box">
    <h2>用户注册</h2>
    <el-form @submit.prevent="handleRegister">
      <el-form-item label="用户名">
        <el-input v-model="form.username" required />
      </el-form-item>

      <el-form-item label="邮箱">
        <el-input v-model="form.email" type="email" required />
      </el-form-item>

      <el-form-item label="验证码">
        <div style="display: flex; gap: 8px; align-items: center;">
          <el-input v-model="form.code" placeholder="输入验证码" style="flex: 1" />
          <el-button 
            :disabled="sending || countdown > 0"
            @click="sendCode"
          >
            {{ countdown > 0 ? `${countdown}s后重发` : '发送验证码' }}
          </el-button>
        </div>
      </el-form-item>

      <el-form-item label="密码">
        <el-input v-model="form.password" type="password" required />
      </el-form-item>

      <el-button type="primary" native-type="submit">注册</el-button>
      <el-link @click="$router.push('/login')">去登录</el-link>
    </el-form>
  </el-card>
</template>

<script setup>
import { reactive, ref } from 'vue'
import { useRouter } from 'vue-router'
import { ElMessage } from 'element-plus'
import { request } from '@/api/request.js'

const form = reactive({
  username: '',
  email: '',
  code: '',
  password: ''
})

const router = useRouter()
const sending = ref(false)
const countdown = ref(0)
let timer = null

// 📨 发送验证码
async function sendCode() {
  if (!form.email) {
    ElMessage.warning('请先输入邮箱')
    return
  }

  sending.value = true
  try {
    const res = await request('/auth/send-code', 'POST', { email: form.email })
    if (res.code === 200) {
      ElMessage.success('验证码已发送')
      startCountdown()
    } else {
      ElMessage.error(res.msg || '发送失败')
    }
  } catch (e) {
    ElMessage.error('网络错误')
  } finally {
    sending.value = false
  }
}

// ⏳ 倒计时逻辑
function startCountdown() {
  countdown.value = 60
  timer = setInterval(() => {
    countdown.value--
    if (countdown.value <= 0) {
      clearInterval(timer)
    }
  }, 1000)
}

// 🧾 注册逻辑
async function handleRegister() {
  if (!form.code) {
    ElMessage.warning('请输入验证码')
    return
  }

  try {
    const res = await request('/auth/register', 'POST', form)
    if (res.code === 200) {
      ElMessage.success('注册成功')
      router.push('/login')
    } else {
      ElMessage.error(res.msg || '注册失败')
    }
  } catch (e) {
    ElMessage.error('网络错误')
  }
}
</script>

<style scoped>
.box {
  max-width: 400px;
  margin: 100px auto;
}
</style>
