<script setup>
import { ref, onMounted } from 'vue'
import PhoneShell from '@/phoneapp/PhoneShell.vue'
import HomeView from '@/phoneapp/HomeView.vue'
import CreateProfileView from '@/phoneapp/CreateProfileView.vue'

const userId = ref(null)

// Prüfen, ob ein Nutzerprofil existiert, indem die userId aus dem localStorage geladen wird.
onMounted(() => {
    localStorage.clear() // --- IGNORE ---
  userId.value = localStorage.getItem('userId')
})

// Handler, der aufgerufen wird, wenn ein neues Profil erstellt wurde. Speichert die neue userId im localStorage und im State.
const handleProfileCreated = (newUserId) => {
  localStorage.setItem('userId', newUserId)
  userId.value = newUserId
}
</script>

<template>
  <div class="w-full h-full flex justify-center items-center p-4 box-border">
    <PhoneShell>
      <HomeView v-if="userId" />
      <CreateProfileView v-else @profile-created="handleProfileCreated" />
    </PhoneShell>
  </div>
</template>