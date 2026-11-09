<template>
  <div class="example-ribbon">
    <span>DESIGNOS</span>
    <span>Vue renderer · shared PageDocument</span>
  </div>
  <Render :data="openPageExample" :components="vueComponents" />
</template>

<script setup lang="ts">
import type { PageDocument } from "@designos/core";
import { Render } from "@designos/renderer-vue";
import { vueComponents } from "./components";
import openPageExampleJson from "../../shared-designos/openpage-page.json";

const openPageExample = openPageExampleJson as PageDocument;
</script>
