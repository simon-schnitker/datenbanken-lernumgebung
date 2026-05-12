<script setup>
import DatabaseModel from './components/DatabaseModel.vue';
import SqlBlockEditor from './components/SqlBlockEditor.vue';
import SqlTextEditor from './components/SqlTextEditor.vue'
</script>

<template>
  <h1>You did it!</h1>
  <p>
    Visit <a href="https://vuejs.org/" target="_blank" rel="noopener">vuejs.org</a> to read the
    documentation
  </p>
  <button class="btn">Klick mich!</button>
  <button class="btn btn-secondary">Klick mich!</button>
  <SqlTextEditor />
  <SqlBlockEditor />
  <DatabaseModel />
</template>

<style scoped></style>
