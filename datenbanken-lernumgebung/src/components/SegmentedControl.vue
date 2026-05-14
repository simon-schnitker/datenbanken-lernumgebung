<template>
  <!-- Hauptcontainer (Pillenförmig) -->
  <div class="relative flex p-1 rounded-full bg-slate-200/80 backdrop-blur shadow-inner cursor-pointer select-none">
    
    <!-- Animierte Slider (Weiße Pille) -->
    <div
      class="absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] bg-white rounded-full shadow-sm transition-transform duration-300 ease-out"
      :class="activeIndex === 1 ? 'translate-x-full' : 'translate-x-0'"
    ></div>

    <!-- Klickbare Text-Labels -->
    <div
      v-for="option in options"
      :key="option.value"
      @click="selectOption(option.value)"
      class="relative z-10 w-1/2 flex justify-center items-center py-1.5 text-[11px] font-bold uppercase tracking-wider transition-colors duration-300"
      :class="modelValue === option.value ? 'text-slate-800' : 'text-slate-400 hover:text-slate-500'"
    >
      {{ option.label }}
    </div>
  </div>
</template>

<script setup>
import { computed } from 'vue';

// Definiert, welche Daten die Komponente empfangen kann
const props = defineProps({
  modelValue: {
    type: [String, Number],
    required: true
  },
  options: {
    type: Array,
    required: true,
  }
});

// Erlaubt das Verändern der Variable im Eltern-Element (v-model fähig)
const emit = defineEmits(['update:modelValue']);

// Berechnet, welcher Index gerade aktiv ist
const activeIndex = computed(() => {
  return props.options.findIndex(opt => opt.value === props.modelValue);
});

// Wird beim Klick ausgeführt
const selectOption = (value) => {
  emit('update:modelValue', value);
};
</script>