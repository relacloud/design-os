<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="variant === 'comparison'">
      <section class="px-6 @md:px-10 py-16 @md:py-20">
        <div class="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
            {{ title || "Pricing" }}
          </h2>
          <template v-if="subtitle">
            <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
          </template>
        </div>
        <div class="max-w-3xl mx-auto overflow-x-auto">
          <table class="w-full text-left text-[12.5px]">
            <thead>
              <tr class="border-b border-border-default">
                <th class="py-3 px-3 text-text-3 font-medium">Feature</th>
                <template
                  :key="tier.id || tier.key || tier.name || `tier-${index}`"
                  v-for="(tier, index) in tiers"
                >
                  <th
                    :class="`py-3 px-3 text-center font-semibold ${
                      tier.featured ? 'text-green' : 'text-text-0'
                    }`"
                  >
                    {{ tier.name }}
                    <div class="text-lg font-bold mt-0.5">
                      {{ tier.price
                      }}<span class="text-xs font-normal text-text-3">{{
                        tier.period
                      }}</span>
                    </div>
                  </th>
                </template>
              </tr>
            </thead>
            <tbody>
              <template
                :key="sourceIndex"
                v-for="(sourceTier, sourceIndex) in tiers"
              >
                <template
                  :key="`${sourceTier.name || sourceIndex}-${
                    feature || featureIndex
                  }`"
                  v-for="(feature, featureIndex) in sourceTier.features"
                >
                  <tr class="border-b border-border-subtle">
                    <td class="py-2.5 px-3 text-text-1">{{ feature }}</td>
                    <template
                      :key="`${
                        tier.id || tier.key || tier.name || `tier-${tierIndex}`
                      }-${feature || featureIndex}`"
                      v-for="(tier, tierIndex) in tiers"
                    >
                      <td class="py-2.5 px-3 text-center">
                        <template v-if="tier.features?.includes(feature)">
                          <span aria-label="Included" class="text-green"
                            >✓</span
                          >
                        </template>

                        <template v-else>
                          <span aria-label="Not included" class="text-text-3"
                            >-</span
                          >
                        </template>
                      </td>
                    </template>
                  </tr>
                </template>
              </template>
            </tbody>
          </table>
        </div>
      </section>
    </template>

    <template v-else>
      <section class="px-6 @md:px-10 py-16 @md:py-20">
        <div class="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
            {{ title || "Pricing" }}
          </h2>
          <template v-if="subtitle">
            <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
          </template>
        </div>
        <div class="grid grid-cols-1 @2xl:grid-cols-3 gap-4 max-w-4xl mx-auto">
          <template
            :key="tier.id || tier.key || tier.name || `tier-${index}`"
            v-for="(tier, index) in tiers"
          >
            <article
              :class="`relative rounded-xl p-6 flex flex-col ${
                tier.featured
                  ? 'bg-bg-2 border-2 border-green'
                  : 'bg-bg-2 border border-border-default'
              }`"
            >
              <template v-if="tier.featured">
                <div
                  class="absolute -top-3 left-1/2 -translate-x-1/2 px-3 py-0.5 rounded-full bg-green text-black text-[10px] font-bold uppercase"
                >
                  Recommended
                </div>
              </template>

              <div class="mb-4">
                <h3 class="text-sm font-semibold mb-1">{{ tier.name }}</h3>
                <template v-if="tier.description">
                  <p class="text-[11px] text-text-3">{{ tier.description }}</p>
                </template>
              </div>
              <div class="mb-4">
                <span class="text-3xl font-bold tracking-tight">{{
                  tier.price
                }}</span>
                <template v-if="tier.period">
                  <span class="text-text-3 text-sm">{{ tier.period }}</span>
                </template>
              </div>
              <ul class="space-y-2 mb-6 flex-1">
                <template
                  :key="feature || `feature-${index}-${featureIndex}`"
                  v-for="(feature, featureIndex) in tier.features"
                >
                  <li class="flex items-start gap-2 text-[12.5px] text-text-1">
                    <span aria-hidden="true" class="text-green">✓</span
                    >{{ feature }}
                  </li>
                </template>
              </ul>
              <button
                type="button"
                :class="`w-full py-2.5 rounded-lg text-sm font-semibold ${
                  tier.featured
                    ? 'bg-green text-black'
                    : 'bg-bg-3 text-text-0 border border-border-default'
                }`"
              >
                {{ tier.cta || "Choose plan" }}
              </button>
            </article>
          </template>
        </div>
      </section>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "pricing",

  props: ["variant", "title", "subtitle", "tiers"],
});
</script>