<template>
  <div
    data-openpage-block-wrapper="true"
    class="scroll-revealed"
    :style="{
      display: 'contents',
    }"
  >
    <template v-if="variant === 'carousel'">
      <section class="px-6 @md:px-10 py-16 @md:py-20">
        <div class="reveal-fade-up reveal-d1 text-center mb-10">
          <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
            {{ title || "What people say" }}
          </h2>
          <template v-if="subtitle">
            <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
          </template>
        </div>
        <template v-if="(items || []).length > 0">
          <div class="max-w-2xl mx-auto text-center">
            <p class="text-lg text-text-0 leading-relaxed mb-4 italic">
              &quot;{{ items?.[activeIndex]?.quote || "" }}&quot;
            </p>
            <span
              :aria-label="`${
                items?.[activeIndex]?.rating || 0
              } out of 5 stars`"
              >{{ items?.[activeIndex]?.rating || 0 }}/5</span
            >
            <p class="text-sm font-semibold mt-4">
              {{ items?.[activeIndex]?.name || "Customer" }}
            </p>
            <p class="text-[11px] text-text-3">
              {{ items?.[activeIndex]?.role || "" }}
            </p>
            <div class="flex items-center justify-center gap-4 mt-6">
              <button
                type="button"
                aria-label="Previous testimonial"
                @click="async (event) => previous()"
              >
                Previous</button
              ><template
                :key="
                  item.id ||
                  item.key ||
                  item.name ||
                  item.quote ||
                  `testimonial-control-${index}`
                "
                v-for="(item, index) in items"
              >
                <button
                  type="button"
                  :aria-label="`Show testimonial ${index + 1}`"
                  @click="async (event) => select(index)"
                >
                  <template v-if="index === activeIndex"> ● </template>

                  <template v-else> ○ </template>
                </button> </template
              ><button
                type="button"
                aria-label="Next testimonial"
                @click="async (event) => next()"
              >
                Next
              </button>
            </div>
          </div>
        </template>
      </section>
    </template>

    <template v-else>
      <template v-if="variant === 'spotlight'">
        <section class="px-6 @md:px-10 py-16 @md:py-24">
          <template v-if="(items || []).length > 0">
            <div class="max-w-2xl mx-auto text-center">
              <p
                class="text-xl @md:text-2xl text-text-0 leading-relaxed mb-8 italic"
              >
                &quot;{{ items?.[0]?.quote || "" }}&quot;
              </p>
              <span :aria-label="`${items?.[0]?.rating || 0} out of 5 stars`"
                >{{ items?.[0]?.rating || 0 }}/5</span
              >
              <div class="flex items-center justify-center gap-3 mt-6">
                <div
                  class="w-12 h-12 rounded-full bg-bg-4 flex items-center justify-center text-sm font-semibold"
                >
                  <span aria-hidden="true">{{
                    (items?.[0]?.name || "Customer").charAt(0)
                  }}</span>
                </div>
                <div class="text-left">
                  <div class="text-sm font-semibold">
                    {{ items?.[0]?.name || "Customer" }}
                  </div>
                  <div class="text-[12px] text-text-3">
                    {{ items?.[0]?.role || "" }}
                  </div>
                </div>
              </div>
            </div>
          </template>
        </section>
      </template>

      <template v-else>
        <section class="px-6 @md:px-10 py-16 @md:py-20">
          <div class="reveal-fade-up reveal-d1 text-center mb-10">
            <h2 class="text-2xl @md:text-3xl font-bold tracking-tight mb-2">
              {{ title || "What people say" }}
            </h2>
            <template v-if="subtitle">
              <p class="text-text-2 text-sm max-w-lg mx-auto">{{ subtitle }}</p>
            </template>
          </div>
          <div class="grid grid-cols-1 @2xl:grid-cols-3 gap-4">
            <template
              :key="
                item.id ||
                item.key ||
                item.name ||
                item.quote ||
                `testimonial-${index}`
              "
              v-for="(item, index) in items"
            >
              <article
                class="bg-bg-2 border border-border-default rounded-xl p-5"
              >
                <p class="text-[13px] text-text-1 leading-relaxed mb-4 italic">
                  &quot;{{ item.quote || "" }}&quot;
                </p>
                <span :aria-label="`${item.rating || 0} out of 5 stars`"
                  >{{ item.rating || 0 }}/5</span
                >
                <div
                  class="flex items-center gap-3 mt-4 pt-4 border-t border-border-subtle"
                >
                  <template v-if="item.avatar">
                    <img
                      class="w-9 h-9 rounded-full object-cover"
                      :src="item.avatar"
                      :alt="item.name || 'Customer'"
                    />
                  </template>

                  <template v-else>
                    <div
                      class="w-9 h-9 rounded-full bg-bg-4 flex items-center justify-center text-[11px] font-semibold"
                    >
                      <span aria-hidden="true">{{
                        (item.name || "Customer").charAt(0)
                      }}</span>
                    </div>
                  </template>
                  <div>
                    <div class="text-[12.5px] font-semibold">
                      {{ item.name || "Customer" }}
                    </div>
                    <div class="text-[11px] text-text-3">
                      {{ item.role || "" }}
                    </div>
                  </div>
                </div>
              </article>
            </template>
          </div>
        </section>
      </template>
    </template>
  </div>
</template>

<script>
import { defineComponent } from "vue";

export default defineComponent({
  name: "testimonials",

  props: ["items", "variant", "title", "subtitle"],

  data() {
    return { activeIndex: 0 };
  },

  methods: {
    previous() {
      const length = (this.items || []).length;
      this.activeIndex =
        length === 0 ? 0 : (this.activeIndex - 1 + length) % length;
    },
    next() {
      const length = (this.items || []).length;
      this.activeIndex = length === 0 ? 0 : (this.activeIndex + 1) % length;
    },
    select(index = 0) {
      this.activeIndex = index;
    },
  },
});
</script>