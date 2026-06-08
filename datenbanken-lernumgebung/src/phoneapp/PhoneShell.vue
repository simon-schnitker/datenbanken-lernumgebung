<template>
  <div
    class="h-full aspect-[9/18] border-8 border-black bg-white rounded-[3rem] box-border flex flex-col overflow-hidden shadow-2xl"
  >
    <!-- Status Bar -->
    <StatusBar />

    <!-- Phone Content -->
    <div class="flex-1 min-h-0 w-full relative">
      <div class="absolute inset-0">
        <slot></slot>
      </div>
    </div>
  </div>
</template>

<script setup>
import StatusBar from '@/phoneapp/StatusBar.vue'
</script>
