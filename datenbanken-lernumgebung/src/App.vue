<script setup>
import {
  Tabs,
  TabsContent,
  TabsList,
  TabsTrigger,
} from '@/components/ui/tabs'
import LearningDashboard from '@/views/LearningDashboard.vue'
import PhoneApp from '@/views/PhoneApp.vue'
import 'vue-sonner/style.css'
import { Toaster } from '@/components/ui/sonner'
import { DatabaseSearch } from 'lucide-vue-next'
</script>

<template>
  <div>
    <main class="learning-screen">
      <Tabs default-value="phone" class="flex-1 flex flex-col min-h-0 gap-0">
        <!-- Titelleiste -->
        <header class="card p-4 mb-2 flex justify-between items-center shrink-0">
          <div class="flex items-center gap-4">
            <DatabaseSearch class="w-8 h-8 text-indigo-600" />
            <div>
              <h1 class="font-bold text-xl text-slate-800">Lernumgebung für Datenbanken</h1>
              <p class="text-sm text-slate-400 font-medium">© 2026 Simon Schnitker</p>
            </div>
          </div>
          <TabsList class="shrink-0">
            <TabsTrigger value="phone">
              Social Media-App
            </TabsTrigger>
            <TabsTrigger value="dashboard">
              Blick hinter die Kulissen
            </TabsTrigger>
          </TabsList>
        </header>

        <!-- Tab-Inhalte -->
        <TabsContent 
          value="dashboard"
          class="min-h-0 flex flex-col">
          <LearningDashboard />
        </TabsContent>
        <TabsContent 
          value="phone"
          class="min-h-0 flex flex-col">
          <PhoneApp />
        </TabsContent>
      </Tabs>
    </main>
    <Toaster position="top-center" closeButton />
  </div>
</template>

<style>
@reference "tailwindcss";

.learning-screen {
  @apply h-screen w-screen bg-slate-100 p-4 font-sans text-slate-800 flex flex-col;
}

.card {
  @apply bg-white rounded-2xl border border-slate-200 overflow-hidden;
}
</style>