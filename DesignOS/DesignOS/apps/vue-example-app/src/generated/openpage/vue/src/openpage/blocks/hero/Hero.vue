<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="(variant || 'centered') === 'split'">
      <section
        class="px-6 @md:px-10 py-16 @md:py-24 flex flex-col @2xl:flex-row items-center gap-10"
      >
        <div class="flex-1">
          <template v-if="badge">
            <div
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 border border-green/20 text-green text-[11px] font-medium mb-4"
            >
              <span aria-hidden="true">✦</span>{{ badge }}
            </div>
          </template>

          <h1
            class="text-3xl @md:text-5xl font-bold tracking-tight leading-[1.1] mb-4"
          >
            {{ headline }}
          </h1>
          <p class="text-text-2 text-base leading-relaxed mb-6 max-w-lg">
            {{ subheadline }}
          </p>
          <div class="flex flex-wrap items-center gap-3">
            <button
              type="button"
              class="px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold"
            >
              {{ primaryCta }}
            </button>
            <template v-if="secondaryCta">
              <button
                type="button"
                class="px-6 py-3 rounded-lg bg-bg-3 text-text-0 text-sm font-medium border border-border-default"
              >
                {{ secondaryCta }}
              </button>
            </template>
          </div>
        </div>
        <div class="flex-1 w-full">
          <div
            class="aspect-[4/3] rounded-xl bg-bg-2 border border-border-default overflow-hidden relative"
          >
            <div
              class="absolute inset-0 bg-gradient-to-br from-green/5 to-transparent"
            ></div>
            <div
              class="absolute inset-6 border border-dashed border-border-default rounded-lg flex items-center justify-center text-text-3 text-sm"
            >
              Preview
            </div>
          </div>
        </div>
      </section>
    </template>

    <template v-if="(variant || 'centered') === 'gradient'">
      <section
        class="px-6 @md:px-10 py-20 @md:py-32 text-center relative overflow-hidden"
      >
        <div
          class="absolute inset-0 bg-gradient-to-b from-green/5 via-transparent to-transparent pointer-events-none"
        ></div>
        <div class="relative z-10">
          <template v-if="badge">
            <div
              class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 border border-green/20 text-green text-[11px] font-medium mb-6"
            >
              <span aria-hidden="true">✦</span>{{ badge }}
            </div>
          </template>

          <h1
            class="text-4xl @md:text-5xl font-bold tracking-tight leading-[1.1] mb-4 max-w-3xl mx-auto"
          >
            {{ headline }}
          </h1>
          <p
            class="text-text-2 text-base @md:text-lg leading-relaxed max-w-xl mx-auto mb-8"
          >
            {{ subheadline }}
          </p>
          <div class="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              class="px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold"
            >
              {{ primaryCta }}
            </button>
            <template v-if="secondaryCta">
              <button
                type="button"
                class="px-6 py-3 rounded-lg bg-bg-3 text-text-0 text-sm font-medium border border-border-default"
              >
                {{ secondaryCta }}
              </button>
            </template>
          </div>
        </div>
      </section>
    </template>

    <template v-if="(variant || 'centered') === 'minimal'">
      <section class="px-6 @md:px-10 py-24 @md:py-36 text-center">
        <h1
          class="text-5xl @md:text-7xl font-bold tracking-tighter leading-[1.05] mb-6 max-w-4xl mx-auto"
        >
          {{ headline }}
        </h1>
        <p
          class="text-text-2 text-lg @md:text-xl leading-relaxed max-w-lg mx-auto mb-10"
        >
          {{ subheadline }}
        </p>
        <button
          type="button"
          class="px-8 py-4 rounded-lg bg-green text-black text-sm font-semibold"
        >
          {{ primaryCta }}
        </button>
      </section>
    </template>

    <template
      v-if="
        (variant || 'centered') !== 'split' &&
        (variant || 'centered') !== 'gradient' &&
        (variant || 'centered') !== 'minimal'
      "
    >
      <section class="px-6 @md:px-10 py-20 @md:py-28 text-center">
        <template v-if="badge">
          <div
            class="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-green/10 border border-green/20 text-green text-[11px] font-medium mb-6"
          >
            <span aria-hidden="true">✦</span>{{ badge }}
          </div>
        </template>

        <h1
          class="text-4xl @md:text-5xl font-bold tracking-tight leading-[1.1] mb-4 max-w-3xl mx-auto"
        >
          {{ headline }}
        </h1>
        <p
          class="text-text-2 text-base @md:text-lg leading-relaxed max-w-xl mx-auto mb-8"
        >
          {{ subheadline }}
        </p>
        <div class="flex flex-wrap items-center justify-center gap-3">
          <button
            type="button"
            class="px-6 py-3 rounded-lg bg-green text-black text-sm font-semibold"
          >
            {{ primaryCta }}
          </button>
          <template v-if="secondaryCta">
            <button
              type="button"
              class="px-6 py-3 rounded-lg bg-bg-3 text-text-0 text-sm font-medium border border-border-default"
            >
              {{ secondaryCta }}
            </button>
          </template>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "hero",

  props: [
    "variant",
    "badge",
    "headline",
    "subheadline",
    "primaryCta",
    "secondaryCta",
  ],
});
</script>