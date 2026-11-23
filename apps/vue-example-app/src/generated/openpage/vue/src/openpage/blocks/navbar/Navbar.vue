<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <section class="px-6 @md:px-10 py-3">
      <nav class="flex items-center justify-between max-w-6xl mx-auto">
        <a href="/" class="font-semibold tracking-tight text-text-0">{{
          logo || "Brand"
        }}</a>
        <div class="hidden @lg:flex items-center gap-7">
          <template :key="`${link}-${index}`" v-for="(link, index) in links">
            <a
              class="text-sm text-text-2 hover:text-text-0 transition-colors"
              :href="link === 'Home' ? '/' : `/${link.toLowerCase()}`"
              >{{ link }}</a
            >
          </template>
        </div>
        <template v-if="ctaText">
          <a
            href="/pricing"
            class="inline-flex items-center justify-center px-4 py-2 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-colors"
            >{{ ctaText }}</a
          >
        </template>
      </nav>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "navbar",

  props: ["logo", "links", "ctaText"],
});
</script>