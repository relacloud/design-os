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
          {{ title || headline || logo || "Features" }}
        </h2>
        <template v-if="subtitle">
          <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
        </template>
      </div>
      <div
        :class="
          variant === 'list'
            ? 'max-w-2xl mx-auto space-y-4'
            : variant === 'bar'
            ? 'flex flex-wrap justify-center gap-8'
            : variant === 'comparison'
            ? 'overflow-x-auto'
            : 'grid grid-cols-1 @lg:grid-cols-2 @3xl:grid-cols-3 gap-4'
        "
      >
        <template v-if="items">
          <template
            :key="
              item.id ||
              item.key ||
              item.name ||
              item.title ||
              item.description ||
              `feature-${i}`
            "
            v-for="(item, i) in items"
          >
            <article
              :class="`reveal-fade-up reveal-d${Math.min(
                i + 2,
                8
              )} bg-bg-2 border border-border-default rounded-xl p-5`"
            >
              <h3 class="text-sm font-semibold mb-1">
                {{
                  item.name ||
                  item.title ||
                  item.question ||
                  item.value ||
                  item.logo
                }}
              </h3>
              <p class="text-[12.5px] text-text-2 leading-relaxed">
                {{
                  item.description ||
                  item.answer ||
                  item.quote ||
                  item.role ||
                  item.label
                }}
              </p>
              <template v-if="item.src">
                <img
                  class="w-full h-40 object-cover"
                  :src="item.src"
                  :alt="item.alt || ''"
                />
              </template>

              <template v-if="item.features">
                <ul>
                  <template
                    :key="f || `feature-${i}-item-${j}`"
                    v-for="(f, j) in item.features"
                  >
                    <li>✓ {{ f }}</li>
                  </template>
                </ul>
              </template>
            </article>
          </template>
        </template>
      </div>
    </section>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "features",

  props: ["variant", "title", "headline", "logo", "subtitle", "items"],
});
</script>