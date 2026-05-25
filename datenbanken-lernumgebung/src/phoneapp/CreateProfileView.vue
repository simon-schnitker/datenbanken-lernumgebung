<script setup>
import { ref } from 'vue'
import { supabaseClient } from '@/lib/supabase'
import { Input } from '@/components/ui/input'
import Button from '@/components/ui/button/Button.vue'
import { UserPlus, AlertCircle } from 'lucide-vue-next'
import Spinner from '@/components/ui/spinner/Spinner.vue'
import Textarea from '@/components/ui/textarea/Textarea.vue'

const emit = defineEmits(['profile-created'])

const name = ref('')
const username = ref('')
const password = ref('')
const bio = ref('')

const isSubmitting = ref(false)
const errorMessage = ref('')

// Erstellt ein neues Nutzerprofil in der Datenbank und gibt die neue userId an den Parent zurück.
const createProfile = async () => {
  if (!name.value.trim() || !username.value.trim() || !password.value.trim()) {
    errorMessage.value = 'Bitte fülle alle Pflichtfelder aus.'
    return
  }

  isSubmitting.value = true
  errorMessage.value = ''

  try {
    const { data, error } = await supabaseClient
      .from('nutzer')
      .insert({
        name: name.value.trim(),
        nutzername: username.value.trim(),
        passwort: password.value,
        bio: bio.value.trim()
      })
      .select()

    if (error) throw error

    if (data && data.length > 0) {
      const newUser = data[0]
      // Emit an den Parent (PhoneApp.vue) mit der neuen UserId
      emit('profile-created', newUser.id)
    } else {
      throw new Error('Es wurden keine Nutzerdaten zurückgegeben.')
    }
  } catch (err) {
      console.error('Error creating profile:', err)
      errorMessage.value = err.message || 'Fehler beim Erstellen des Profils. Bitte versuche es erneut.'
  } finally {
    isSubmitting.value = false
  }
}
</script>

<template>
  <div class="h-full w-full flex flex-col bg-slate-50 min-w-0 overflow-hidden">
    <!-- Header -->
    <div class="p-4 bg-white border-b border-slate-100 shrink-0">
      <h2 class="text-xl font-bold text-slate-900 flex items-center gap-2">
        <UserPlus class="w-5.5 h-5.5 text-slate-900" />
        Profil erstellen
      </h2>
      <p class="text-xs text-slate-500 mt-1">Erstelle deinen Account, um der Community beizutreten.</p>
    </div>

    <!-- Formular-Bereich -->
    <div class="flex-1 overflow-y-auto p-4 flex flex-col gap-5 min-h-0 min-w-0 w-full">
      <!-- Fehler-Banner -->
      <div 
        v-if="errorMessage" 
        class="p-3.5 bg-rose-50 border border-rose-100 text-rose-650 rounded-2xl flex items-start gap-2.5 text-xs font-semibold"
      >
        <AlertCircle class="w-4 h-4 text-rose-500 shrink-0 mt-0.5" />
        <span>{{ errorMessage }}</span>
      </div>

      <!-- Vorname Feld -->
      <div class="flex flex-col gap-1.5 w-full">
        <label class="text-xs font-bold text-slate-700">Vorname *</label>
        <Input 
          v-model="name"
          type="text"
          placeholder="z.B. Max"
          class="bg-white border-slate-200 focus:bg-white text-sm h-10 rounded-xl w-full"
        />
        <span class="text-[10px] text-slate-400">Dein Name, wie er auf Beiträgen angezeigt wird.</span>
      </div>

      <!-- Nutzername Feld -->
      <div class="flex flex-col gap-1.5 w-full">
        <label class="text-xs font-bold text-slate-700">Nutzername *</label>
        <Input 
          v-model="username"
          type="text"
          placeholder="z.B. max_mustermann"
          class="bg-white border-slate-200 focus:bg-white text-sm h-10 rounded-xl w-full"
        />
        <span class="text-[10px] text-slate-400">Dein einzigartiger Benutzername (ohne Leerzeichen).</span>
      </div>

      <!-- Passwort Feld -->
      <div class="flex flex-col gap-1.5 w-full">
        <label class="text-xs font-bold text-slate-700">Passwort *</label>
        <Input 
          v-model="password"
          type="password"
          class="bg-white border-slate-200 focus:bg-white text-sm h-10 rounded-xl w-full"
        />
        <span class="text-[10px] text-slate-400">Wähle ein Passwort für dein Profil.</span>
      </div>

      <!-- Bio Feld -->
      <div class="flex flex-col gap-1.5 w-full">
        <label class="text-xs font-bold text-slate-700">Bio (Über mich)</label>
        <Textarea
          v-model="bio"
          placeholder="Erzähle etwas über dich..."
          class="bg-white border-slate-200 focus:bg-white text-sm h-10 rounded-xl w-full"
       ></Textarea>
        <span class="text-[10px] text-slate-400">Beschreibe dich kurz in ein paar Sätzen.</span>
      </div>
    </div>

    <!-- Footer mit Submit-Button -->
    <div class="p-4 bg-white border-t border-slate-100 flex justify-end shrink-0">
      <Button 
        @click="createProfile"
        :disabled="isSubmitting || !name.trim() || !username.trim() || !password.trim()"
        class="rounded-xl font-bold px-4 py-2 text-xs flex items-center gap-1.5 cursor-pointer"
      >
        <Spinner v-if="isSubmitting" class="w-3.5 h-3.5" />
        <span>Profil erstellen</span>
      </Button>
    </div>
  </div>
</template>
