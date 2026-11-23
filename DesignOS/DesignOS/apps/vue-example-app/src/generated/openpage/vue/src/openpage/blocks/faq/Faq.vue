<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <section class="px-6 @md:px-10 py-16 @md:py-20">
      <div class="reveal-fade-up reveal-d1 text-center mb-10">
        <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
          {{ title || "Frequently Asked Questions" }}
        </h2>
        <template v-if="subtitle">
          <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
        </template>
      </div>
      <div class="max-w-2xl mx-auto">
        <template
          :key="item.id || item.key || item.question || `faq-${index}`"
          v-for="(item, index) in items"
        >
          <div class="border-b border-border-subtle">
            <button
              type="button"
              class="w-full flex items-center justify-between py-4 text-left"
              :aria-expanded="openIndex === index"
              @click="async (event) => toggle(index)"
            >
              <span class="text-[13.5px] font-medium">{{
                item.question || "Question"
              }}</span
              ><span aria-hidden="true" class="text-text-3">
                <template v-if="openIndex === index"> − </template>

                <template v-else> + </template>
              </span>
            </button>
            <template v-if="openIndex === index">
              <div class="pb-4">
                <p class="text-[12.5px] text-text-2 leading-relaxed">
                  {{ item.answer || "" }}
                </p>
              </div>
            </template>
          </div>
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "faq",

  props: ["title", "subtitle", "items"],

  data() {
    return { openIndex: 0 };
  },

  methods: {
    toggle(index = 0) {
      this.openIndex = this.openIndex === index ? -1 : index;
    },
  },
});
</script>