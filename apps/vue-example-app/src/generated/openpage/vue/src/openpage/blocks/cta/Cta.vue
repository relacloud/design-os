<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="variant === 'split'">
      <section class="px-6 @md:px-10 py-12 @md:py-16">
        <div
          class="reveal-scale reveal-d1 flex flex-col @lg:flex-row items-center justify-between gap-6 p-8 rounded-xl bg-bg-2 border border-border-default relative overflow-hidden"
        >
          <div
            class="absolute inset-0 bg-gradient-to-r from-green/5 to-transparent pointer-events-none"
          ></div>
          <div class="relative z-10">
            <h2 class="text-xl @md:text-2xl font-bold tracking-tight mb-1">
              {{ headline }}
            </h2>
            <template v-if="subheadline">
              <p class="text-text-2 text-sm">{{ subheadline }}</p>
            </template>
          </div>
          <button
            class="relative z-10 px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-all shrink-0 flex items-center gap-2"
          >
            {{ buttonText
            }}<svg
              aria-hidden="true"
              width="16"
              height="16"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M5 12h14"></path>
              <path d="m12 5 7 7-7 7"></path>
            </svg>
          </button>
        </div>
      </section>
    </template>

    <template v-else>
      <section
        class="px-6 @md:px-10 py-16 @md:py-20 text-center relative overflow-hidden"
      >
        <div
          class="absolute inset-0 bg-gradient-to-b from-green/6 via-green/3 to-transparent pointer-events-none"
        ></div>
        <div class="relative z-10">
          <h2
            class="reveal-fade-up reveal-d1 text-2xl @md:text-3xl font-bold tracking-tight mb-3"
          >
            {{ headline }}
          </h2>
          <template v-if="subheadline">
            <p
              class="reveal-fade-up reveal-d2 text-text-2 text-sm mb-6 max-w-md mx-auto"
            >
              {{ subheadline }}
            </p>
          </template>

          <div class="reveal-fade-up reveal-d3">
            <button
              class="px-8 py-3 rounded-lg bg-green text-black text-sm font-semibold hover:bg-green-dim transition-all hover:accent-glow-xl inline-flex items-center gap-2"
            >
              {{ buttonText
              }}<svg
                aria-hidden="true"
                width="16"
                height="16"
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
              >
                <path d="M5 12h14"></path>
                <path d="m12 5 7 7-7 7"></path>
              </svg>
            </button>
          </div>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "cta",

  props: ["variant", "headline", "subheadline", "buttonText"],
});
</script>