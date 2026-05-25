<script setup>
import { User } from 'lucide-vue-next'
</script>

<template>
  <div class="h-full w-full flex flex-col items-center justify-center bg-slate-50 p-6 text-center">
    <div class="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mb-4 text-blue-500 shadow-inner">
      <User class="w-7 h-7" />
    </div>
    <h3 class="font-bold text-slate-800 text-sm">Mein Profil</h3>
    <p class="text-xs text-slate-450 mt-1.5 max-w-[200px] leading-relaxed font-semibold">
      hier kommt später die profilansicht hin
    </p>
  </div>
</template>
