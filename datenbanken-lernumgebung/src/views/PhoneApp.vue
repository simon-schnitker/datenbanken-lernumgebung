<script setup>
import PhoneShell from '@/phoneapp/PhoneShell.vue'
import HomeView from '@/phoneapp/HomeView.vue'
</script>

<template>
  <div class="w-full h-full flex justify-center items-center p-4 box-border">
    <PhoneShell>
      <HomeView />
    </PhoneShell>
  </div>
</template>