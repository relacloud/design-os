<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <section
      :class="
        variant === 'minimal'
          ? 'px-6 py-6'
          : variant === 'split'
          ? 'px-6 @md:px-10 py-16 @md:py-24 flex flex-col @2xl:flex-row gap-10'
          : 'px-6 @md:px-10 py-16 @md:py-20'
      "
    >
      <div class="reveal-fade-up reveal-d1 text-center mb-10">
        <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
          {{ title || headline || logo || "Logo Cloud" }}
        </h2>
        <template v-if="subtitle">
          <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
        </template>
      </div>
      <div class="flex flex-wrap justify-center gap-8">
        <template v-if="logos">
          <template :key="x || `logo-${i}`" v-for="(x, i) in logos">
            <span>{{ x }}</span>
          </template>
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "logocloud",

  props: ["variant", "title", "headline", "logo", "subtitle", "logos"],
});
</script>