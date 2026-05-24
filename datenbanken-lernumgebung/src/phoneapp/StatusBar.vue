<template>
  <div class="flex items-center justify-between h-14 px-8 font-medium bg-white select-none w-full">
    <!-- Links: Uhrzeit -->
    <div class="flex-1 flex justify-start items-center">
      <span class="text-xs">09:41</span>
    </div>
    
    <!-- Mitte: Notch -->
    <div class="flex-none flex justify-center items-center h-full">
      <div class="w-22 h-6 bg-black rounded-xl"></div>
    </div>
    
    <!-- Rechts: Icons -->
    <div class="flex-1 flex justify-end items-center gap-1.5">
      <Signal class="w-4 h-4" />
      <Wifi class="w-4 h-4" />
      <Battery class="w-4 h-4" />
    </div>
  </div>
</template>

<script setup>
import { Wifi, Signal, Battery } from 'lucide-vue-next'
</script>
