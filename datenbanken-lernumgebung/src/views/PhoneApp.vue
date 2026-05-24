<script setup lang="ts">
import PhoneShell from '@/phoneapp/PhoneShell.vue'
import SearchView from '@/phoneapp/SearchView.vue'
</script>

<template>
  <div class="w-full h-full flex justify-center items-center p-4 box-border">
    <PhoneShell>
      <SearchView />
    </PhoneShell>
  </div>
</template>