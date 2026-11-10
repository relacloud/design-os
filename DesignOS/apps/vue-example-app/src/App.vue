<template>
  <div class="example-ribbon">
    <span>DESIGNOS</span>
    <span>Vue renderer · shared PageDocument</span>
  </div>
  <Render :data="openPageExample" :components="vueComponents" />
</template>

<script setup lang="ts">
import { Render } from "@designos/renderer-vue";
import { vueComponents } from "./components";
import { openPageExample } from "./page";
</script>
